import { Component, forwardRef, Input, signal, ElementRef, HostListener, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="relative w-full">
      @if (label) {
        <label class="ui-label">{{ label }}</label>
      }
      <button type="button" class="ui-select-trigger" (click)="toggle()">
        <span [class.text-content-muted]="!selectedLabel()">{{ selectedLabel() || placeholder }}</span>
        <app-icon name="chevron-down" [size]="16" [className]="'ui-icon transition-transform ' + (open() ? 'rotate-180' : '')" />
      </button>

      @if (open()) {
        <div class="ui-select-menu">
          @for (opt of options; track opt.value) {
            <button
              type="button"
              class="ui-select-option w-full text-left"
              [class.ui-select-option-active]="value() === opt.value"
              (click)="select(opt)"
            >
              <span class="flex-1">
                <span class="block">{{ opt.label }}</span>
                @if (opt.description) {
                  <span class="mt-0.5 block text-xs text-content-muted">{{ opt.description }}</span>
                }
              </span>
              @if (value() === opt.value) {
                <app-icon name="check" [size]="14" className="text-brand-600" />
              }
            </button>
          }
        </div>
      }
    </div>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
})
export class SelectComponent implements ControlValueAccessor {
  private readonly el = inject(ElementRef);

  @Input() label = '';
  @Input() placeholder = 'Select...';
  @Input({ required: true }) options: SelectOption[] = [];

  readonly open = signal(false);
  readonly value = signal('');

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  selectedLabel(): string {
    return this.options.find((o) => o.value === this.value())?.label ?? '';
  }

  writeValue(value: string): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  select(opt: SelectOption): void {
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.onTouched();
    this.open.set(false);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target)) {
      this.open.set(false);
    }
  }
}
