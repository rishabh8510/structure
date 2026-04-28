import { useSyncExternalStore } from 'react';
import type { User } from '../types';

interface AuthState {
  user:            User | null;
  isAuthenticated: boolean;
  isLoading:       boolean;
}

type Listener = () => void;

let state: AuthState = {
  user:            null,
  isAuthenticated: false, // localStorage nahi, server se hydrate hoga
  isLoading:       true,
};

const listeners = new Set<Listener>();

function setState(partial: Partial<AuthState>) {
  state = { ...state, ...partial };
  listeners.forEach((fn) => fn());
}

export const authStore = {
  getState: () => state,

  subscribe: (fn: Listener) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  setUser: (user: User) => {
    // Koi token localStorage me nahi — sirf state update
    setState({ user, isAuthenticated: true, isLoading: false });
  },

  setLoading: (isLoading: boolean) => setState({ isLoading }),

  hydrateUser: (user: User) => setState({ user, isAuthenticated: true, isLoading: false }),

  logout: () => {
    setState({ user: null, isAuthenticated: false, isLoading: false });
  },
};

export function useAuthStore() {
  return useSyncExternalStore(authStore.subscribe, authStore.getState);
}