import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

export interface EventModalData {
  mode: 'create' | 'edit' | 'delete';
  title?: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
}

@Component({
  selector: 'app-event-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule
  ],
  templateUrl: './event-modal.component.html',
  styleUrl: './event-modal.component.css'
})
export class EventModalComponent {
  title: string = '';
  duration: number = 30;
  startTime: string = '';
  endTime: string = '';
  isDeleteMode: boolean = false;
  calculatedEndTime: string = '';

  constructor(
    public dialogRef: MatDialogRef<EventModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EventModalData
  ) {
    this.isDeleteMode = data.mode === 'delete';
    if (data.mode === 'edit') {
      this.title = data.title || '';
      this.startTime = data.startTime || '';
      this.endTime = data.endTime || '';
    }
    if (data.mode === 'create') {
      this.startTime = data.startTime || '';
      if (data.duration) {
        this.duration = data.duration;
      }
      this.updateEndTime();
    }
  }

  updateEndTime(): void {
    if (this.data.mode === 'create' && this.data.startTime) {
      const startMinutes = this.timeToMinutes(this.data.startTime);
      const endMinutes = startMinutes + this.duration;
      if (endMinutes <= 1440) {
        this.calculatedEndTime = this.minutesToTime(endMinutes);
      } else {
        this.calculatedEndTime = '24:00 (max)';
      }
    }
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }

  onSave(): void {
    if (this.isDeleteMode) {
      this.dialogRef.close('delete');
    } else if (this.title.trim()) {
      if (this.data.mode === 'edit') {
        if (this.startTime && this.endTime) {
          const startMinutes = this.timeToMinutes(this.startTime);
          const endMinutes = this.timeToMinutes(this.endTime);
          if (endMinutes <= startMinutes) {
            alert('End time must be after start time');
            return;
          }
          if (endMinutes > 1440 || startMinutes < 0) {
            alert('Time must be between 00:00 and 24:00');
            return;
          }
        }
        this.dialogRef.close({
          title: this.title.trim(),
          startTime: this.startTime,
          endTime: this.endTime
        });
      } else {
        this.dialogRef.close({
          title: this.title.trim(),
          duration: this.duration
        });
      }
    }
  }

  onDelete(): void {
    this.dialogRef.close('delete');
  }
}

