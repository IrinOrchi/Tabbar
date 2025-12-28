import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { StorageService } from '../../services/storage.service';
import { DateUtils } from '../../utils/date.utils';
import { Event, Venue, DayInfo } from '../../models/event.model';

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
  DateUtils = DateUtils; // Expose DateUtils to template

  constructor(private storageService: StorageService) {}

  ngOnInit(): void {
    this.days = DateUtils.getDaysOfWeek();
    this.venues = this.storageService.getVenues();
    this.events = this.storageService.getEvents();
    this.timeSlots = DateUtils.generateTimeSlots();
    
    // Initialize with sample data if no events exist
    if (this.events.length === 0) {
      this.initializeSampleData();
    }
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

      // Sync vertical scroll between time axis and event grid
      eventGrid.addEventListener('scroll', () => {
        timeAxis.scrollTop = eventGrid.scrollTop;
      });

      timeAxis.addEventListener('scroll', () => {
        eventGrid.scrollTop = timeAxis.scrollTop;
      });

      // Sync horizontal scroll between venue header and event grid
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
    $event.stopPropagation(); // Prevent triggering time slot click
    
    const action = prompt(`Event: ${event.title}\n\nEnter new title (or leave empty to delete):`);
    if (action === null) {
      return; // User cancelled
    }
    
    if (action.trim() === '') {
      // Delete event
      if (confirm('Delete this event?')) {
        this.storageService.deleteEvent(event.id);
        this.events = this.storageService.getEvents();
      }
    } else {
      // Update event title
      event.title = action.trim();
      this.storageService.updateEvent(event);
      this.events = this.storageService.getEvents();
    }
  }

  onTimeSlotClick(venueId: string, time: string): void {
    // Handle time slot click (create new event)
    const title = prompt('Enter event title:');
    if (!title || title.trim() === '') {
      return; // User cancelled or entered empty title
    }
    
    const endTime = DateUtils.minutesToTime(DateUtils.timeToMinutes(time) + 30);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    const newEvent: Event = {
      id: Date.now().toString(),
      venueId,
      title: title.trim(),
      startTime: time,
      endTime,
      date: this.getSelectedDate(),
      color: randomColor
    };
    this.storageService.addEvent(newEvent);
    this.events = this.storageService.getEvents();
  }
}

