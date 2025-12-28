export interface Event {
  id: string;
  venueId: string;
  title: string;
  startTime: string; // Format: "HH:mm"
  endTime: string; // Format: "HH:mm"
  date: string; // Format: "YYYY-MM-DD"
  color?: string;
}

export interface Venue {
  id: string;
  name: string;
}

export interface DayInfo {
  dayName: string;
  date: string; // Format: "YYYY-MM-DD"
}

