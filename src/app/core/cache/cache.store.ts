import { Injectable } from '@angular/core';

type CacheEntry<T> = {
  expiresAt: number;
  value: T;
};

@Injectable({ providedIn: 'root' })
export class CacheStore {
  private map = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const entry = this.map.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return null;
    }
    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs: number) {
    this.map.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  invalidate(prefixOrKey: string) {
    // Invalida una key exacta o por prefijo
    for (const key of this.map.keys()) {
      if (key === prefixOrKey || key.startsWith(prefixOrKey)) {
        this.map.delete(key);
      }
    }
  }

  clear() {
    this.map.clear();
  }
}
