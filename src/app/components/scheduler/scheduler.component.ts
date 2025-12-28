import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule, MatTabLabel } from '@angular/material/tabs';
import { MatDialog } from '@angular/material/dialog';
import { StorageService } from '../../services/storage.service';
import { DateUtils } from '../../utils/date.utils';
import { Event, Venue, DayInfo } from '../../models/event.model';
import { EventModalComponent, EventModalData } from '../event-modal/event-modal.component';

@Component({
  selector: 'app-scheduler',
  standalone: true,
  imports: [CommonModule, MatTabsModule],
  templateUrl: './scheduler.component.html',
  styleUrl: './scheduler.component.css'
})
export class SchedulerComponent implements OnInit, AfterViewInit {
  @ViewChild('timeAxis', { static: false }) timeAxisRef!: ElementRef;
  @ViewChild('eventGrid', { static: false }) eventGridRef!: ElementRef;
  @ViewChild('venueHeader', { static: false }) venueHeaderRef!: ElementRef;

  days: DayInfo[] = [];
  venues: Venue[] = [];
  events: Event[] = [];
  timeSlots: string[] = [];
  selectedDayIndex = 0;
  todayDate: string = '';
  DateUtils = DateUtils; // Expose DateUtils to template

  constructor(
    private storageService: StorageService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.days = DateUtils.getDaysOfWeek();
    this.todayDate = DateUtils.formatDate(new Date());
    this.venues = this.storageService.getVenues();
    this.events = this.storageService.getEvents();
    this.timeSlots = DateUtils.generateTimeSlots();
    
    const todayIndex = this.days.findIndex(day => day.date === this.todayDate);
    if (todayIndex !== -1) {
      this.selectedDayIndex = todayIndex;
    }
    
    if (this.events.length === 0) {
      this.initializeSampleData();
    }
  }

  isToday(date: string): boolean {
    return date === this.todayDate;
  }

  private initializeSampleData(): void {
    const today = new Date();
    const todayStr = DateUtils.formatDate(today);
    
    // Sample events
    const sampleEvents: Event[] = [
      {
        id: '1',
        venueId: '1',
        title: 'Event 1',
        startTime: '08:00',
        endTime: '08:30',
        date: todayStr,
        color: '#3b82f6'
      },
      {
        id: '2',
        venueId: '2',
        title: 'Event 2',
        startTime: '10:00',
        endTime: '10:30',
        date: todayStr,
        color: '#10b981'
      },
      {
        id: '3',
        venueId: '3',
        title: 'Event 3',
        startTime: '09:45',
        endTime: '11:00',
        date: todayStr,
        color: '#f59e0b'
      }
    ];
    
    sampleEvents.forEach(event => this.storageService.addEvent(event));
    this.events = this.storageService.getEvents();
  }

  ngAfterViewInit(): void {
    this.syncScrolls();
  }

  syncScrolls(): void {
    if (this.eventGridRef && this.timeAxisRef && this.venueHeaderRef) {
      const eventGrid = this.eventGridRef.nativeElement;
      const timeAxis = this.timeAxisRef.nativeElement;
      const venueHeader = this.venueHeaderRef.nativeElement;

      eventGrid.addEventListener('scroll', () => {
        timeAxis.scrollTop = eventGrid.scrollTop;
      });

      timeAxis.addEventListener('scroll', () => {
        eventGrid.scrollTop = timeAxis.scrollTop;
      });

      eventGrid.addEventListener('scroll', () => {
        venueHeader.scrollLeft = eventGrid.scrollLeft;
      });

      venueHeader.addEventListener('scroll', () => {
        eventGrid.scrollLeft = venueHeader.scrollLeft;
      });
    }
  }

  getSelectedDate(): string {
    return this.days[this.selectedDayIndex]?.date || '';
  }

  getEventsForDateAndVenue(date: string, venueId: string): Event[] {
    return this.events.filter(
      event => event.date === date && event.venueId === venueId
    );
  }

  getEventStyle(event: Event): any {
    const startPos = DateUtils.getPositionFromTime(event.startTime);
    const duration = DateUtils.getDurationInMinutes(event.startTime, event.endTime);
    const height = (duration / 15) * 60; // Each 15-min slot is 60px

    return {
      top: `${startPos}px`,
      height: `${height}px`,
      backgroundColor: event.color || '#3b82f6'
    };
  }

  onDayChange(index: number): void {
    this.selectedDayIndex = index;
  }

  onEventClick(event: Event, $event: MouseEvent): void {
    $event.stopPropagation(); 
    
    const dialogData: EventModalData = {
      mode: 'edit',
      title: event.title,
      startTime: event.startTime,
      endTime: event.endTime
    };

    const dialogRef = this.dialog.open(EventModalComponent, {
      width: '450px',
      data: dialogData,
      position: {
        top: '50%',
        left: '50%'
      },
      panelClass: 'event-modal-panel'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'delete') {
        const deleteDialogData: EventModalData = {
          mode: 'delete'
        };
        const deleteDialogRef = this.dialog.open(EventModalComponent, {
          width: '400px',
          data: deleteDialogData,
          position: {
            top: '50%',
            left: '50%'
          },
          panelClass: 'event-modal-panel'
        });
        
        deleteDialogRef.afterClosed().subscribe(deleteResult => {
          if (deleteResult === 'delete') {
            this.storageService.deleteEvent(event.id);
            this.events = this.storageService.getEvents();
          }
        });
      } else if (result && result.title) {
        event.title = result.title;
        if (result.startTime) {
          event.startTime = result.startTime;
        }
        if (result.endTime) {
          event.endTime = result.endTime;
        }
        this.storageService.updateEvent(event);
        this.events = this.storageService.getEvents();
      }
    });
  }

  onTimeSlotClick(venueId: string, time: string): void {
    const dialogData: EventModalData = {
      mode: 'create',
      startTime: time,
      duration: 30
    };

    const dialogRef = this.dialog.open(EventModalComponent, {
      width: '450px',
      data: dialogData,
      position: {
        top: '50%',
        left: '50%'
      },
      panelClass: 'event-modal-panel'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.title && result.duration) {
        const duration = result.duration;
        
        if (duration <= 0 || isNaN(duration)) {
          return;
        }
        
        const startMinutes = DateUtils.timeToMinutes(time);
        const endMinutes = startMinutes + duration;
        
        if (endMinutes > 1440) {
          alert('Event end time cannot exceed 24:00. Please choose a shorter duration.');
          // Reopen modal with previous values
          this.onTimeSlotClick(venueId, time);
          return;
        }
        
        const endTime = DateUtils.minutesToTime(endMinutes);
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        const newEvent: Event = {
          id: Date.now().toString(),
          venueId,
          title: result.title,
          startTime: time,
          endTime,
          date: this.getSelectedDate(),
          color: randomColor
        };
        this.storageService.addEvent(newEvent);
        this.events = this.storageService.getEvents();
      }
    });
  }
}

