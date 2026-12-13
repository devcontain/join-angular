import { Service, signal, inject } from '@angular/core';
import { Task as TaskModel } from '../../models/task-models';
import * as guest from '../../data/guest-tasks';
import { Contact as ContactModel } from '../../models/contact-models';
import { UserData } from '../../models/api-models';
import { IdService } from './id-service';

export type TaskStatus = 'todo' | 'tasksinprogress' | 'awaitingfeedback' | 'done';

@Service()
export class Task {
    private readonly idService = inject(IdService);

    readonly todo = signal<TaskModel[]>([]);
    readonly tasksinprogress = signal<TaskModel[]>([]);
    readonly awaitingfeedback = signal<TaskModel[]>([]);
    readonly done = signal<TaskModel[]>([]);

    generateTaskId(): number {
        const existingIds = [
            ...this.todo(),
            ...this.tasksinprogress(),
            ...this.awaitingfeedback(),
            ...this.done()
        ].map(task => task.id);

        return this.idService.generateId(existingIds);
    }

    loadUserTasks(data: UserData): void {
        this.todo.set(structuredClone(data.todo));
        this.tasksinprogress.set(structuredClone(data.tasksinprogress));
        this.awaitingfeedback.set(structuredClone(data.awaitingfeedback));
        this.done.set(structuredClone(data.done));
    }

    loadGuestTasks(): void {
        this.todo.set(structuredClone(guest.todo));
        this.tasksinprogress.set(structuredClone(guest.tasksinprogress));
        this.awaitingfeedback.set(structuredClone(guest.awaitingfeedback));
        this.done.set(structuredClone(guest.done));
    }

    clearTasks(): void {
        this.todo.set([]);
        this.tasksinprogress.set([]);
        this.awaitingfeedback.set([]);
        this.done.set([]);
    }

    addTask(task: TaskModel, status: TaskStatus = 'todo'): void {
        this[status].update(tasks => [...tasks, task]);
    }

    updateTask(updatedTask: TaskModel): void {
        const lists = [
            this.todo,
            this.tasksinprogress,
            this.awaitingfeedback,
            this.done
        ];

        for (const list of lists) {
            if (!list().some(task => task.id === updatedTask.id)) continue;

            list.update(tasks =>
                tasks.map(task =>
                    task.id === updatedTask.id
                        ? updatedTask
                        : task
                )
            );

            return;
        }
    }

    toggleSubtask(taskId: number, subtaskId: number): void {
        const lists = [
            this.todo,
            this.tasksinprogress,
            this.awaitingfeedback,
            this.done
        ];

        for (const list of lists) {
            list.update(tasks =>
                tasks.map(task =>
                    task.id === taskId
                        ? {
                            ...task,
                            subtasks: task.subtasks.map(subtask =>
                                subtask.id === subtaskId
                                    ? { ...subtask, isChecked: !subtask.isChecked }
                                    : subtask
                            )
                        }
                        : task
                )
            );
        }
    }

    updateAssignedContact(updatedContact: ContactModel): void {
        const lists = [
            this.todo,
            this.tasksinprogress,
            this.awaitingfeedback,
            this.done
        ];

        for (const list of lists) {
            list.update(tasks =>
                tasks.map(task => ({
                    ...task,
                    contacts: task.contacts.map(contact =>
                        contact.id === updatedContact.id
                            ? { ...contact, ...updatedContact }
                            : contact
                    )
                }))
            );
        }
    }

    removeAssignedContact(id: number): void {
        const lists = [
            this.todo,
            this.tasksinprogress,
            this.awaitingfeedback,
            this.done
        ];

        for (const list of lists) {
            list.update(tasks =>
                tasks.map(task => ({
                    ...task,
                    contacts: task.contacts.filter(contact =>
                        contact.id !== id
                    )
                }))
            );
        }
    }
}