import { Directive, ElementRef, inject, output } from '@angular/core';

@Directive({
    selector: '[appClickOutside]',
    host: {
        '(document:click)': 'onDocumentClick($event)'
    }
})
export class ClickOutside {
    private readonly element = inject(ElementRef<HTMLElement>);

    readonly outsideClick = output<void>();

    onDocumentClick(event: MouseEvent): void {
        if (event.target instanceof Node &&
            !this.element.nativeElement.contains(event.target)) {
            this.outsideClick.emit();
        }
    }
}