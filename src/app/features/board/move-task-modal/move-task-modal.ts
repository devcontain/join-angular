import { Component, input, output, inject } from '@angular/core';
import { TaskStatus } from '../../../core/services/task-service';
import { LanguageService } from '../../../core/services/language-service';

@Component({
  imports: [],
  selector: 'app-move-task-modal',
  templateUrl: './move-task-modal.html',
  styleUrl: './move-task-modal.scss',
})
export class MoveTaskModal {
  readonly currentStatus = input.required<TaskStatus>();
  readonly moved = output<TaskStatus>();
  readonly closed = output<void>();
  readonly languageService = inject(LanguageService);

  readonly statuses: { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: 'To do' },
    { value: 'tasksinprogress', label: 'In progress' },
    { value: 'awaitingfeedback', label: 'Await feedback' },
    { value: 'done', label: 'Done' }
  ];

  moveTask(status: TaskStatus): void {
    this.moved.emit(status);
  }

  close(): void {
    this.closed.emit();
  }
}