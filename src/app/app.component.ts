import { Component } from '@angular/core';
import { SchedulerComponent } from './components/scheduler/scheduler.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SchedulerComponent],
  template: `
    <div class="w-full h-screen overflow-hidden">
      <app-scheduler></app-scheduler>
    </div>
  `,
  styles: []
})
export class AppComponent {
  title = 'Scheduler App';
}

