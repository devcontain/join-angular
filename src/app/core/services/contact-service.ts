import { Service, signal, computed, inject } from '@angular/core';
import { Contact as ContactModel } from '../../models/contact-models';
import { Task } from './task-service';
import * as guest from '../../data/guest-contacts';
import { IdService } from './id-service';

@Service()
export class Contact {
    private readonly taskService = inject(Task);
    private readonly idService = inject(IdService);

    readonly contacts = signal<ContactModel[]>([]);

    readonly sortedContacts = computed(() =>
        [...this.contacts()].sort((a, b) =>
            a.firstname.localeCompare(b.firstname, 'de')
        )
    );

    generateContactId(): number {
        const existingIds = this.contacts().map(contact => contact.id);

        return this.idService.generateId(existingIds);
    }

    loadUserContacts(contacts: ContactModel[]): void {
        this.contacts.set(structuredClone(contacts));
    }

    loadGuestContacts(): void {
        this.contacts.set(structuredClone(guest.contacts));
    }

    clearContacts(): void {
        this.contacts.set([]);
    }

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