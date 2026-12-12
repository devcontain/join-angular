import { Component, inject, signal } from '@angular/core';
import { Contact } from '../../core/services/contact-service';
import { Contact as ContactModel } from '../../models/contact-models';
import { ContactModal } from './contact-modal/contact-modal';
import { LanguageService } from '../../core/services/language-service';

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
  readonly isCreatingContact = signal(false);
  readonly languageService = inject(LanguageService);

  selectContact(contact: ContactModel): void {
    this.selectedContact.set(contact);
  }

  openContactModal(): void {
    this.isCreatingContact.set(false);
    this.contactModalOpen.set(true);
  }

  openAddContactModal(): void {
    this.isCreatingContact.set(true);
    this.contactModalOpen.set(true);
  }

  closeContactModal(): void {
    this.contactModalOpen.set(false);
    this.isCreatingContact.set(false);
  }

  deleteContact(contact: ContactModel): void {
    this.contactService.deleteContact(contact.id);
    this.selectedContact.set(null);
    this.closeContactModal();
  }

  saveContact(contact: ContactModel): void {
    if (this.isCreatingContact()) {
      this.contactService.addContact(contact);
    } else {
      this.contactService.updateContact(contact);
    }

    this.selectedContact.set(contact);
    this.closeContactModal();
  }
}