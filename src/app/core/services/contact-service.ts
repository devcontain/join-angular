import { Service, signal, computed, inject } from '@angular/core';
import { Contact as ContactModel } from '../../models/contact-models';
import { Task } from './task-service';
import * as guest from '../../data/guest-contacts';

@Service()
export class Contact {
    private readonly taskService = inject(Task);

    readonly contacts = signal<ContactModel[]>(structuredClone(guest.contacts));

    readonly sortedContacts = computed(() =>
        [...this.contacts()].sort((a, b) =>
            a.firstname.localeCompare(b.firstname, 'de')
        )
    );

    deleteContact(id: number): void {
        this.contacts.update(contacts =>
            contacts.filter(contact => contact.id !== id)
        );

        this.taskService.removeAssignedContact(id);
    }

    updateContact(updatedContact: ContactModel): void {
        this.contacts.update(contacts =>
            contacts.map(contact =>
                contact.id === updatedContact.id
                    ? updatedContact
                    : contact
            )
        );

        this.taskService.updateAssignedContact(updatedContact);
    }

    addContact(contact: ContactModel): void {
        this.contacts.update(contacts => [...contacts, contact]);
    }
}