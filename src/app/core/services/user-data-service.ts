import { Service, inject, signal, computed, effect, untracked } from '@angular/core';
import { Observable, map, catchError, of, finalize, firstValueFrom, defer } from 'rxjs';
import { ApiService } from './api-service';
import { AuthService } from './auth-service';
import { Task } from './task-service';
import { Contact } from './contact-service';
import { UserData } from '../../models/api-models';
import { Contact as ContactModel } from '../../models/contact-models';
import { Task as TaskModel, Subtask } from '../../models/task-models';

@Service()
export class UserDataService {
    private readonly apiService = inject(ApiService);
    private readonly authService = inject(AuthService);
    private readonly taskService = inject(Task);
    private readonly contactService = inject(Contact);

    private readonly loaded = signal(false);
    private readonly loading = signal(false);
    private readonly error = signal(false);
    private readonly saving = signal(false);
    private readonly saveError = signal(false);

    private readonly savedSnapshot = signal('');
    private pendingSnapshot = '';
    private savePromise: Promise<boolean> | null = null;
    private generation = 0;

    readonly isLoaded = this.loaded.asReadonly();
    readonly isLoading = this.loading.asReadonly();
    readonly hasError = this.error.asReadonly();
    readonly isSaving = this.saving.asReadonly();
    readonly hasSaveError = this.saveError.asReadonly();

    readonly hasUnsavedChanges = computed(() =>
        this.authService.isAuthenticated() &&
        this.loaded() &&
        this.createSnapshot() !== this.savedSnapshot()
    );

    constructor() {
        effect(() => {
            if (!this.authService.isAuthenticated() || !this.loaded()) {
                return;
            }

            const snapshot = this.createSnapshot();

            untracked(() => {
                if (snapshot === this.pendingSnapshot) {
                    return;
                }

                this.pendingSnapshot = snapshot;
                void this.startSave();
            });
        });
    }

    loadUserData(): Observable<boolean> {
        return defer(() => {
            if (!this.authService.isAuthenticated() || this.saving()) {
                return of(false);
            }

            this.resetData();
            this.loading.set(true);

            const generation = this.generation;
            const userId = this.authService.userId();

            return this.apiService.getUserData().pipe(
                map(data => this.handleLoadedData(data, generation, userId)),
                catchError(error => this.handleLoadError(error, generation)),
                finalize(() => this.finishLoading(generation))
            );
        });
    }

    private handleLoadedData(
        data: UserData,
        generation: number,
        userId: number | null
    ): boolean {
        if (!this.isCurrentSession(generation, userId)) {
            return false;
        }

        if (!this.isValidUserData(data)) {
            throw new Error('Invalid user data structure');
        }

        this.applyUserData(data);

        return true;
    }

    private isCurrentSession(
        generation: number,
        userId: number | null
    ): boolean {
        return generation === this.generation &&
            this.authService.isAuthenticated() &&
            this.authService.userId() === userId;
    }

    private applyUserData(data: UserData): void {
        this.taskService.loadUserTasks(data);
        this.contactService.loadUserContacts(data.contacts);

        const snapshot = this.createSnapshot();

        this.savedSnapshot.set(snapshot);
        this.pendingSnapshot = snapshot;
        this.loaded.set(true);
    }

    private handleLoadError(
        error: unknown,
        generation: number
    ): Observable<boolean> {
        if (generation === this.generation) {
            this.resetData();
            this.error.set(true);
            console.error('Loading user data failed:', error);
        }

        return of(false);
    }

    private finishLoading(generation: number): void {
        if (generation === this.generation) {
            this.loading.set(false);
        }
    }

    loadGuestData(): void {
        this.resetData();
        this.taskService.loadGuestTasks();
        this.contactService.loadGuestContacts();
        this.loaded.set(true);
    }

    resetData(): void {
        this.generation++;

        this.loaded.set(false);
        this.loading.set(false);
        this.error.set(false);
        this.saveError.set(false);

        this.savedSnapshot.set('');
        this.pendingSnapshot = '';

        this.taskService.clearTasks();
        this.contactService.clearContacts();
    }

    flushChanges(): Promise<boolean> {
        if (!this.authService.isAuthenticated()) {
            return Promise.resolve(true);
        }

        if (!this.loaded()) {
            return Promise.resolve(true);
        }

        this.pendingSnapshot = this.createSnapshot();

        return this.startSave();
    }

    private startSave(): Promise<boolean> {
        if (this.savePromise) {
            return this.savePromise;
        }

        if (
            !this.authService.isAuthenticated() ||
            !this.loaded() ||
            this.pendingSnapshot === this.savedSnapshot()
        ) {
            return Promise.resolve(true);
        }

        this.savePromise = this.savePendingData().finally(() => {
            this.savePromise = null;
        });

        return this.savePromise;
    }

    private async savePendingData(): Promise<boolean> {
        const generation = this.generation;
        const userId = this.authService.userId();

        this.saving.set(true);
        this.saveError.set(false);

        try {
            while (this.pendingSnapshot !== this.savedSnapshot()) {
                if (!this.canSaveData(generation, userId)) {
                    return false;
                }

                const snapshot = this.pendingSnapshot;

                await this.saveSnapshot(snapshot);

                if (!this.isCurrentSession(generation, userId)) {
                    return false;
                }

                this.savedSnapshot.set(snapshot);
            }

            return true;
        } catch (error) {
            return this.handleSaveError(error);
        } finally {
            this.saving.set(false);
        }
    }

    private canSaveData(
        generation: number,
        userId: number | null
    ): boolean {
        return this.isCurrentSession(generation, userId) &&
            this.loaded();
    }

    private async saveSnapshot(snapshot: string): Promise<void> {
        const data = this.parseSnapshot(snapshot);

        const response = await firstValueFrom(
            this.apiService.saveUserData(data)
        );

        if (!response.success) {
            throw new Error('Saving user data failed');
        }
    }

    private parseSnapshot(snapshot: string): UserData {
        const data: UserData = JSON.parse(snapshot);

        if (!this.isValidUserData(data)) {
            throw new Error('Invalid data before saving');
        }

        return data;
    }

    private handleSaveError(error: unknown): boolean {
        this.saveError.set(true);
        console.error('Saving user data failed:', error);

        return false;
    }

    private createSnapshot(): string {
        const data: UserData = {
            todo: this.taskService.todo(),
            tasksinprogress: this.taskService.tasksinprogress(),
            awaitingfeedback: this.taskService.awaitingfeedback(),
            done: this.taskService.done(),
            contacts: this.contactService.contacts()
        };

        return JSON.stringify(data);
    }

    private isValidUserData(data: UserData): boolean {
        if (!data || typeof data !== 'object') {
            return false;
        }

        const lists = [
            data.todo,
            data.tasksinprogress,
            data.awaitingfeedback,
            data.done
        ];

        if (!this.isValidTaskLists(lists) ||
            !this.isValidContactList(data.contacts)) {
            return false;
        }

        const tasks = lists.flat();

        return this.hasUniqueIds(tasks) &&
            this.hasUniqueIds(data.contacts) &&
            this.hasValidTaskRelations(tasks, data.contacts);
    }

    private isValidTaskLists(lists: TaskModel[][]): boolean {
        return lists.every(list =>
            Array.isArray(list) &&
            list.every(task => this.isValidTask(task))
        );
    }

    private isValidContactList(contacts: ContactModel[]): boolean {
        return Array.isArray(contacts) &&
            contacts.every(contact => this.isValidContact(contact));
    }

    private hasValidTaskRelations(
        tasks: TaskModel[],
        contacts: ContactModel[]
    ): boolean {
        const contactIds = new Set(
            contacts.map(contact => contact.id)
        );

        return tasks.every(task =>
            this.hasUniqueIds(task.subtasks) &&
            this.hasUniqueIds(task.contacts) &&
            task.contacts.every(contact => contactIds.has(contact.id))
        );
    }
    private hasUniqueIds(items: { id: number }[]): boolean {
        const ids = items.map(item => item.id);

        return new Set(ids).size === ids.length;
    }

    private isValidId(id: number): boolean {
        return Number.isSafeInteger(id) && id > 0;
    }

    private isValidTask(task: TaskModel): boolean {
        return !!task &&
            this.isValidId(task.id) &&
            typeof task.title === 'string' &&
            typeof task.description === 'string' &&
            typeof task.date === 'string' &&
            typeof task.category === 'string' &&
            ['urgent', 'medium', 'low'].includes(task.prio) &&
            Array.isArray(task.subtasks) &&
            task.subtasks.every(subtask => this.isValidSubtask(subtask)) &&
            Array.isArray(task.contacts) &&
            task.contacts.every(contact => this.isValidContact(contact));
    }

    private isValidContact(contact: ContactModel): boolean {
        return !!contact &&
            this.isValidId(contact.id) &&
            typeof contact.firstname === 'string' &&
            typeof contact.lastname === 'string' &&
            typeof contact.email === 'string' &&
            typeof contact.phone === 'string' &&
            typeof contact.color === 'string';
    }

    private isValidSubtask(subtask: Subtask): boolean {
        return !!subtask &&
            this.isValidId(subtask.id) &&
            typeof subtask.name === 'string' &&
            typeof subtask.isChecked === 'boolean';
    }
}