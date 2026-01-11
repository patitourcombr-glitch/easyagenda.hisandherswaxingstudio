
import { AppData } from '../types';
import { INITIAL_DATA } from '../constants';

const STORAGE_KEY = 'easy_agenda_data';

export const storageService = {
  save: (data: AppData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event('storage_updated'));
  },

  load: (): AppData => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Erro ao carregar dados do localStorage", e);
      }
    }
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  },

  clear: () => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('storage_updated'));
  }
};
