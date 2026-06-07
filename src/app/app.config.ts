import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideLucideConfig } from '@lucide/angular';
import { routes } from './app.routes';
import { APP_LUCIDE_ICONS } from './core/config/icons.config';
import { provideApiCore } from './core/api/providers/api.providers';
import { provideAppDataLayer } from './core/data/providers/data.providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideLucideConfig({ strokeWidth: 1.75 }),
    APP_LUCIDE_ICONS,
    provideApiCore(),
    provideAppDataLayer(),
  ],
};
