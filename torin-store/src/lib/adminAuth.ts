import { useSyncExternalStore } from 'react';

/** Token admin disimpan di sessionStorage: hilang otomatis saat tab ditutup. */
const TOKEN_KEY = 'minishop-admin-token';
const listeners = new Set<() => void>();

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

let currentToken = readToken();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getAdminToken(): string | null {
  return currentToken;
}

export function setAdminToken(token: string) {
  currentToken = token;
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // sessionStorage diblokir: token tetap di memori
  }
  emit();
}

export function clearAdminToken() {
  currentToken = null;
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // abaikan
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Token admin reaktif: komponen ikut render ulang saat login/logout/401. */
export function useAdminToken(): string | null {
  return useSyncExternalStore(subscribe, getAdminToken);
}
