import { Component, inject, signal } from '@angular/core';
import { Contact } from '../../core/services/contact-service';
import { Contact as ContactModel } from '../../models/contact-models';
import { ContactModal } from './contact-modal/contact-modal';
import { LanguageService } from '../../core/services/language-service';
import { ClickOutside } from '../../core/directives/click-outside';

@Component({
  imports: [ContactModal, ClickOutside],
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
  readonly mobileDetailOpen = signal(false);
  readonly mobileMenuOpen = signal(false);

  selectContact(contact: ContactModel): void {
    this.selectedContact.set(contact);
    this.mobileDetailOpen.set(true);
    this.mobileMenuOpen.set(false);
  }

  openContactModal(): void {
    this.mobileMenuOpen.set(false);
    this.isCreatingContact.set(false);
    this.contactModalOpen.set(true);
  }

  openAddContactModal(): void {
    this.mobileMenuOpen.set(false);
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
    this.closeMobileDetail();
    this.closeContactModal();
  }

  saveContact(contact: ContactModel): void {
    if (this.isCreatingContact()) {
      this.contactService.addContact(contact);
    } else {
      this.contactService.updateContact(contact);
    }

    this.selectedContact.set(contact);
    this.mobileDetailOpen.set(true);
    this.closeContactModal();
  }

  closeMobileDetail(): void {
    this.mobileMenuOpen.set(false);
    this.mobileDetailOpen.set(false);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(open => !open);
  }
}