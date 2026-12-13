import { Component, input, output, inject } from '@angular/core';
import { Contact as ContactModel } from '../../../models/contact-models';
import { LanguageService } from '../../../core/services/language-service';
import { Contact as ContactService } from '../../../core/services/contact-service';

@Component({
  imports: [],
  selector: 'app-contact-modal',
  styleUrl: './contact-modal.scss',
  templateUrl: './contact-modal.html',
})
export class ContactModal {
  private readonly contactService = inject(ContactService);

  readonly contact = input<ContactModel | null>(null);
  readonly isCreating = input(false);

  readonly close = output<void>();
  readonly delete = output<ContactModel>();
  readonly save = output<ContactModel>();

  readonly languageService = inject(LanguageService);

  closeModal(): void {
    this.close.emit();
  }

  deleteContact(): void {
    const contact = this.contact();

    if (contact) {
      this.delete.emit(contact);
    }
  }

  saveContact(name: string, email: string, phone: string): void {
    const [firstname, ...lastname] = name.trim().split(/\s+/);

    if (!firstname || !lastname.length || !email.trim() || !phone.trim()) return;

    const contact = this.isCreating() ? null : this.contact();

    this.save.emit({
      id: contact?.id ?? this.contactService.generateContactId(),
      firstname,
      lastname: lastname.join(' '),
      email: email.trim(),
      phone: phone.trim(),
      color: contact?.color ?? this.getRandomColor()
    });
  }

  private getRandomColor(): string {
    const colors = [
      '#ff7a00',
      '#9327ff',
      '#6e52ff',
      '#fc71ff',
      '#ffbb2b',
      '#1fd7c1',
      '#462f8a',
      '#ff4646',
      '#00bee8'
    ];

    return colors[Math.floor(Math.random() * colors.length)];
  }
}