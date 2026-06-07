import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (open) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-black/50" (click)="close.emit()"></div>
        <div class="relative z-10 w-full max-w-lg rounded-card border border-border bg-surface shadow-dropdown">
          <div class="flex items-center justify-between border-b border-border px-5 py-4">
            <h3 class="text-lg font-semibold text-content">{{ title }}</h3>
            <button type="button" class="ui-btn-ghost px-2 py-1" (click)="close.emit()">✕</button>
          </div>
          <div class="px-5 py-4">
            <ng-content />
          </div>
          @if (showFooter) {
            <div class="flex justify-end gap-2 border-t border-border px-5 py-4">
              <button type="button" class="ui-btn-secondary" (click)="close.emit()">Cancel</button>
              <button type="button" class="ui-btn-primary" (click)="confirm.emit()">{{ confirmLabel }}</button>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class ModalComponent {
  @Input() open = false;
  @Input({ required: true }) title!: string;
  @Input() showFooter = true;
  @Input() confirmLabel = 'Confirm';

  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();
}
