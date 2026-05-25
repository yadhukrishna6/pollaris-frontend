import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly storageKey = 'pollaris-theme-preference';
  
  // High-performance reactive Signal managing dark preference
  isDarkMode = signal<boolean>(this.loadPreference());

  constructor() {
    // Dynamic styling repaint triggered on signal alterations
    effect(() => {
      const isDark = this.isDarkMode();
      const root = document.documentElement;

      if (isDark) {
        root.classList.add('dark');
        root.classList.remove('light');
        localStorage.setItem(this.storageKey, 'dark');
      } else {
        root.classList.add('light');
        root.classList.remove('dark');
        localStorage.setItem(this.storageKey, 'light');
      }
    });
  }

  toggleTheme(): void {
    this.isDarkMode.update(current => !current);
  }

  private loadPreference(): boolean {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      return saved === 'dark';
    }
    // Fallback to operational system default preferences
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
