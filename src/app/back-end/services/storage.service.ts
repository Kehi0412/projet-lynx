import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class StorageService {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  setItem(key: string, value: any): void {
    if (!this.isBrowser()) return;

    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Erreur écriture localStorage (${key}) :`, error);
    }
  }

  getItem<T = any>(key: string): T | null {
    if (!this.isBrowser()) return null;

    try {
      const item = localStorage.getItem(key);
      if (item === null) return null;
      return JSON.parse(item) as T;
    } catch {
      return localStorage.getItem(key) as unknown as T;
    }
  }

  removeItem(key: string): void {
    if (!this.isBrowser()) return;

    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Erreur suppression localStorage (${key}) :`, error);
    }
  }

  clear(): void {
    if (!this.isBrowser()) return;

    try {
      localStorage.clear();
    } catch (error) {
      console.error('Erreur nettoyage localStorage :', error);
    }
  }
}
