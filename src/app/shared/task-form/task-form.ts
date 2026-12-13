import { Component, computed, input, output, OnInit, inject, signal, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Contact } from '../../core/services/contact-service';
import { Subtask } from '../../models/task-models';
import { Contact as ContactModel } from '../../models/task-models';
import { Task as TaskModel } from '../../models/task-models';
import { Task as TaskService, TaskStatus } from '../../core/services/task-service';
import { Router } from '@angular/router';
import { LanguageService } from '../../core/services/language-service';
import { IdService } from '../../core/services/id-service';

@Component({
  imports: [FormsModule],
  selector: 'app-task-form',
  styleUrl: './task-form.scss',
  templateUrl: './task-form.html',
})
export class TaskForm implements OnInit {
  readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly idService = inject(IdService);
  readonly languageService = inject(LanguageService);

  readonly title = signal('');
  readonly description = signal('');
  readonly dueDate = signal('');
  readonly priority = signal('medium');
  readonly category = signal('');

  readonly categories = ['Technical Task', 'User Story'];
  readonly categoryDropdownOpen = signal(false);

  readonly contactService = inject(Contact);
  readonly assignedToDropdownOpen = signal(false);
  readonly selectedContacts = signal<number[]>([]);

  readonly subtasks = signal<Subtask[]>([]);
  readonly subtaskInput = signal('');
  readonly subtaskInputActive = signal(false);
  readonly editingSubtaskIndex = signal<number | null>(null);
  readonly editingSubtaskTitle = signal('');

  readonly formSubmitted = signal(false);
  readonly taskCreated = signal(false);

  readonly status = input<TaskStatus>('todo');
  readonly isModal = input(false);
  readonly editTask = input<TaskModel | null>(null);
  readonly isEditing = computed(() => this.editTask() !== null);

  readonly closed = output<void>();

  ngOnInit(): void {
    const task = this.editTask();

    if (task) {
      this.loadTaskData(task);
    }
  }

  loadTaskData(task: TaskModel): void {
    this.title.set(task.title);
    this.description.set(task.description);
    this.dueDate.set(task.date);
    this.priority.set(task.prio);
    this.category.set(task.category);

    this.selectedContacts.set(
      task.contacts.map(contact => contact.id)
    );

    this.subtasks.set(
      task.subtasks.map(subtask => ({ ...subtask }))
    );
  }

  onDateChange(date: string): void {
    if (!date) return;

    const [year, month, day] = date.split('-');
    this.dueDate.set(`${day}/${month}/${year}`);
  }

  selectCategory(category: string): void {
    this.category.set(category);
    this.categoryDropdownOpen.set(false);
  }

  @HostListener('click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.add-task-category')) {
      this.categoryDropdownOpen.set(false);
    }

    if (!target.closest('.add-task-assigned-to')) {
      this.assignedToDropdownOpen.set(false);
    }
  }

  toggleContact(id: number): void {
    this.selectedContacts.update(contacts => {
      if (contacts.includes(id)) {
        return contacts.filter(contact => contact !== id);
      } else {
        return [...contacts, id];
      }
    });
  }

  isContactSelected(id: number): boolean {
    return this.selectedContacts().includes(id);
  }

  confirmSubtask(): void {
    const title = this.subtaskInput().trim();
    if (!title) return;

    this.subtasks.update(tasks => [
      ...tasks,
      {
        id: this.idService.generateId(tasks.map(task => task.id)),
        name: title,
        isChecked: false
      }
    ]);

    this.clearSubtaskInput();
  }

  editSubtask(index: number): void {
    this.editingSubtaskIndex.set(index);
    this.editingSubtaskTitle.set(this.subtasks()[index].name);
  }

  saveEditedSubtask(): void {
    const title = this.editingSubtaskTitle().trim();
    const index = this.editingSubtaskIndex();

    if (!title || index === null) return;

    this.subtasks.update(tasks =>
      tasks.map((task, i) =>
        i === index ? { ...task, name: title } : task
      )
    );

    this.cancelEditSubtask();
  }

  cancelEditSubtask(): void {
    this.editingSubtaskIndex.set(null);
    this.editingSubtaskTitle.set('');
  }

  clearSubtaskInput(): void {
    this.subtaskInput.set('');
    this.subtaskInputActive.set(false);
  }

  deleteSubtask(index: number): void {
    this.subtasks.update(tasks =>
      tasks.filter((_, i) => i !== index)
    );

    this.cancelEditSubtask();
  }

  clearForm(): void {
    this.title.set('');
    this.description.set('');
    this.dueDate.set('');
    this.priority.set('medium');
    this.category.set('');

    this.selectedContacts.set([]);
    this.subtasks.set([]);

    this.clearSubtaskInput();
    this.cancelEditSubtask();

    this.categoryDropdownOpen.set(false);
    this.assignedToDropdownOpen.set(false);
    this.formSubmitted.set(false);
  }

  isDueDateValid(date: string): boolean {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(date.trim())) return false;

    const [day, month, year] = date.trim().split('/').map(Number);
    const parsedDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isOriginalDate = this.editTask()?.date === date.trim();

    if (parsedDate < today && !isOriginalDate) return false;

    return (
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month - 1 &&
      parsedDate.getDate() === day
    );
  }

  isCategoryValid(): boolean {
    return this.categories.includes(this.category().trim());
  }

  isTitleValid(): boolean {
    const title = this.title().trim();

    return title.length > 0 && title.length <= 35;
  }

  getTaskSubtasks(): Subtask[] {
    return this.subtasks().map(task => ({ ...task }));
  }

  getTaskContacts(): ContactModel[] {
    return this.contactService.sortedContacts().filter(contact =>
      this.selectedContacts().includes(contact.id)
    );
  }

  getTaskData(): TaskModel {
    return {
      id: this.editTask()?.id ?? this.taskService.generateTaskId(),
      title: this.title().trim(),
      description: this.description().trim(),
      date: this.dueDate(),
      category: this.category(),
      prio: this.priority() as TaskModel['prio'],
      subtasks: this.getTaskSubtasks(),
      contacts: this.getTaskContacts()
    };
  }

  createTask(): void {
    if (this.taskCreated()) return;

    this.formSubmitted.set(true);

    if (!this.isFormValid() || !this.prepareSubtasks()) return;

    const task = this.getTaskData();

    if (this.isEditing()) {
      this.taskService.updateTask(task);
      this.closed.emit();
      return;
    }

    this.addNewTask(task);
  }

  private isFormValid(): boolean {
    return this.isTitleValid() &&
      this.isDueDateValid(this.dueDate()) &&
      this.isCategoryValid();
  }

  private prepareSubtasks(): boolean {
    if (this.editingSubtaskIndex() !== null) {
      if (!this.editingSubtaskTitle().trim()) return false;

      this.saveEditedSubtask();
    }

    if (this.subtaskInput().trim()) {
      this.confirmSubtask();
    }

    return true;
  }

  private addNewTask(task: TaskModel): void {
    this.taskService.addTask(task, this.status());
    this.clearForm();
    this.taskCreated.set(true);

    setTimeout(() => this.finishTaskCreation(), 1500);
  }

  private finishTaskCreation(): void {
    this.taskCreated.set(false);

    if (this.isModal()) {
      this.closed.emit();
    } else {
      this.router.navigate(['/board']);
    }
  }

  closeForm(): void {
    this.closed.emit();
  }
}