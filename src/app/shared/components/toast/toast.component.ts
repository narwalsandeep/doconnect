import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      @for (msg of toast.messages(); track msg.id) {
        <div
          class="flex min-w-[280px] items-center gap-3 rounded-button border px-4 py-3 shadow-dropdown"
          [ngClass]="{
            'border-success bg-success/10': msg.type === 'success',
            'border-danger bg-danger/10': msg.type === 'error',
            'border-info bg-info/10': msg.type === 'info',
            'border-warning bg-warning/10': msg.type === 'warning'
          }"
        >
          <span class="text-sm text-content">{{ msg.message }}</span>
          <button type="button" class="ml-auto text-content-muted hover:text-content" (click)="toast.dismiss(msg.id)">✕</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
