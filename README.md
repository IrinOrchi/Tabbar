# Scheduler App - Angular 18 with Tailwind CSS

A modern scheduling application built with Angular 18 and Tailwind CSS, featuring a scrollable calendar view with multiple venues and time slots.

## Features

- **7-Day Week View**: Scrollable tab bar showing days of the week with dates
- **Multiple Venues**: Display and manage events across multiple venues
- **15-Minute Time Slots**: Precise time scheduling with 15-minute intervals
- **Event Management**: Create, view, and manage events with duration-based sizing
- **Local Storage**: All data persists in browser local storage
- **Responsive Design**: Smooth scrolling with sticky headers

## Requirements

- Node.js 18+ and npm
- Angular CLI 18+

## Installation

1. Install dependencies:
```bash
npm install
```

## Development

Run the development server:
```bash
npm start
```

Navigate to `http://localhost:4200/` in your browser.

## Build

Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── scheduler/
│   │       ├── scheduler.component.ts
│   │       ├── scheduler.component.html
│   │       └── scheduler.component.css
│   ├── models/
│   │   └── event.model.ts
│   ├── services/
│   │   └── storage.service.ts
│   ├── utils/
│   │   └── date.utils.ts
│   └── app.component.ts
├── styles.css
└── main.ts
```

## Usage

- **View Events**: Events are displayed in the grid based on their time and venue
- **Create Event**: Click on any time slot in a venue to create a new event
- **Navigate Days**: Use the tab bar to switch between different days of the week
- **Scroll**: 
  - Horizontal scroll for venues (venue header stays sticky)
  - Vertical scroll for time slots (time axis syncs with event grid)

## Data Persistence

All events and venues are stored in browser local storage and persist across page refreshes.

