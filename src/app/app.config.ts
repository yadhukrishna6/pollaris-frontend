import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';
import { jwtInterceptor } from './core/auth/interceptors/jwt.interceptor';
import { PollarisThemePreset } from './shared/styles/primeng-preset';

export const appConfig: ApplicationConfig = {
  providers: [
    // Optimized ZoneJS tuning or Zoneless transition base
    provideZoneChangeDetection({ eventCoalescing: true }),
    
    // Standalone Routing mapping with explicit router component bindings
    provideRouter(routes, withComponentInputBinding()),
    
    // Resilient HTTP Client with Interceptors pipeline
    provideHttpClient(
      withInterceptors([jwtInterceptor])
    ),
    
    // Core Animation Providers
    provideAnimationsAsync(),
    
    // Global Redux State (Root Store Reducers & Side Effects)
    provideStore({}),
    provideEffects([]),
    
    // PrimeNG Core Presets Setup mapped to design presets
    providePrimeNG({
      theme: {
        preset: PollarisThemePreset,
        options: {
          darkModeSelector: '.dark',
          cssLayer: false
        }
      }
    })
  ]
};
