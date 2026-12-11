import { Component, input, output } from '@angular/core';
import { Contact as ContactModel } from '../../../models/contact-models';

@Component({
  imports: [],
  selector: 'app-contact-modal',
  styleUrl: './contact-modal.scss',
  templateUrl: './contact-modal.html',
})
export class ContactModal {
  readonly contact = input.required<ContactModel>();
  readonly close = output<void>();
  readonly delete = output<ContactModel>();
  readonly save = output<ContactModel>();

  closeModal(): void {
    this.close.emit();
  }

  deleteContact(): void {
    this.delete.emit(this.contact());
  }

  saveContact(name: string, email: string, phone: string): void {
    const [firstname, ...lastname] = name.trim().split(/\s+/);

    if (!firstname || !lastname.length || !email.trim() || !phone.trim()) return;

    this.save.emit({
      ...this.contact(),
      firstname,
      lastname: lastname.join(' '),
      email: email.trim(),
      phone: phone.trim()
    });
  }
}