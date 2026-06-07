import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConsultationSessionService {
  readonly savedNotes = signal<string[]>([]);
  readonly sessionDuration = signal('28:14');
  private startedAt: Date | null = null;

  startSession(): void {
    this.startedAt = new Date();
  }

  addNote(text: string): void {
    const trimmed = text.trim();
    if (trimmed) {
      this.savedNotes.update((notes) => [...notes, trimmed]);
    }
  }

  endSession(): void {
    if (this.startedAt) {
      const elapsed = Math.floor((Date.now() - this.startedAt.getTime()) / 1000);
      const mins = Math.floor(elapsed / 60);
      const secs = elapsed % 60;
      this.sessionDuration.set(`${mins}:${secs.toString().padStart(2, '0')}`);
    }
  }

  reset(): void {
    this.savedNotes.set([]);
    this.sessionDuration.set('28:14');
    this.startedAt = null;
  }
}
