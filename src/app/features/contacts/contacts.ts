import { Component, inject, signal } from '@angular/core';
import { Contact } from '../../core/services/contact-service';
import { Contact as ContactModel } from '../../models/contact-models';
import { ContactModal } from './contact-modal/contact-modal';

@Component({
  imports: [ContactModal],
  selector: 'app-contacts',
  styleUrl: './contacts.scss',
  templateUrl: './contacts.html',
})
export class Contacts {
  readonly contactService = inject(Contact);
  readonly selectedContact = signal<ContactModel | null>(null);
  readonly contactModalOpen = signal(false);

  selectContact(contact: ContactModel): void {
    this.selectedContact.set(contact);
  }

  openContactModal(): void {
    this.contactModalOpen.set(true);
  }

  closeContactModal(): void {
    this.contactModalOpen.set(false);
  }

  deleteContact(contact: ContactModel): void {
    this.contactService.deleteContact(contact.id);
    this.selectedContact.set(null);
    this.closeContactModal();
  }

  updateContact(contact: ContactModel): void {
    this.contactService.updateContact(contact);
    this.selectedContact.set(contact);
    this.closeContactModal();
  }
}
