import { Injectable } from '@angular/core';
import { Event, Venue } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly EVENTS_KEY = 'scheduler_events';
  private readonly VENUES_KEY = 'scheduler_venues';

  getEvents(): Event[] {
    const data = localStorage.getItem(this.EVENTS_KEY);
    return data ? JSON.parse(data) : [];
  }

  saveEvents(events: Event[]): void {
    localStorage.setItem(this.EVENTS_KEY, JSON.stringify(events));
  }

  getVenues(): Venue[] {
    const data = localStorage.getItem(this.VENUES_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [
      { id: '1', name: 'Venue 1' },
      { id: '2', name: 'Venue 2' },
      { id: '3', name: 'Venue 3' },
      { id: '4', name: 'Venue 4' },
      { id: '5', name: 'Venue 5' },
      { id: '6', name: 'Venue 6' },
      { id: '7', name: 'Venue 7' }
    ];
  }

  saveVenues(venues: Venue[]): void {
    localStorage.setItem(this.VENUES_KEY, JSON.stringify(venues));
  }

  addEvent(event: Event): void {
    const events = this.getEvents();
    events.push(event);
    this.saveEvents(events);
  }

  updateEvent(event: Event): void {
    const events = this.getEvents();
    const index = events.findIndex(e => e.id === event.id);
    if (index !== -1) {
      events[index] = event;
      this.saveEvents(events);
    }
  }

  deleteEvent(eventId: string): void {
    const events = this.getEvents();
    const filtered = events.filter(e => e.id !== eventId);
    this.saveEvents(filtered);
  }
}

