import { Service, signal } from '@angular/core';
import { Task as TaskModel } from '../../models/task-models';
import * as guest from '../../data/guest-tasks';
import { Contact as ContactModel } from '../../models/contact-models';

export type TaskStatus = 'todo' | 'tasksinprogress' | 'awaitingfeedback' | 'done';

@Service()
export class Task {
    readonly todo = signal<TaskModel[]>(structuredClone(guest.todo));
    readonly tasksinprogress = signal<TaskModel[]>(structuredClone(guest.tasksinprogress));
    readonly awaitingfeedback = signal<TaskModel[]>(structuredClone(guest.awaitingfeedback));
    readonly done = signal<TaskModel[]>(structuredClone(guest.done));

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