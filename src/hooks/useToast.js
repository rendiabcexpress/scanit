import { useState, useCallback, useRef } from 'react';

export function useToast(duration = 2000) {
  const [toast, setToast] = useState('');
  const timer = useRef(null);

  const showToast = useCallback((msg) => {
    clearTimeout(timer.current);
    setToast(msg);
    timer.current = setTimeout(() => setToast(''), duration);
  }, [duration]);

  return { toast, showToast };
}
