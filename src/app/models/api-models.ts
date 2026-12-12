import { Task } from './task-models';
import { Contact } from './contact-models';

export interface UserData {
    todo: Task[];
    tasksinprogress: Task[];
    awaitingfeedback: Task[];
    done: Task[];
    Urgent: Task[];
    contacts: Contact[];
}

export interface ApiResponse {
    success: boolean;
}

export interface ApiError {
    error: string;
}