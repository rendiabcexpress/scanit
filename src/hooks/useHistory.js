import { useState, useCallback } from 'react';

const STORAGE_KEY = 'scanHistory';
const MAX_ITEMS = 50;

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function save(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useHistory() {
  const [history, setHistory] = useState(load);

  const addItem = useCallback((value, type) => {
    setHistory(prev => {
      let next;
      if (prev.length > 0 && prev[0].value === value) {
        next = [{ ...prev[0], time: Date.now() }, ...prev.slice(1)];
      } else {
        next = [{ value, type: type.label, icon: type.icon, time: Date.now() }, ...prev];
      }
      if (next.length > MAX_ITEMS) next = next.slice(0, MAX_ITEMS);
      save(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  }, []);

  return { history, addItem, clearAll };
}
