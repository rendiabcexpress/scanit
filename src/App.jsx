import { useState, useCallback } from 'react';
import Header from './components/Header';
import Scanner from './components/Scanner';
import StatusBar from './components/StatusBar';
import ResultCard from './components/ResultCard';
import History from './components/History';
import Toast from './components/Toast';
import { useHistory } from './hooks/useHistory';
import { useToast } from './hooks/useToast';
import { detectType } from './utils';

export default function App() {
  const [status, setStatus] = useState({ text: 'Memulai kamera...', active: false });
  const [result, setResult] = useState(null);
  const { history, addItem, clearAll } = useHistory();
  const { toast, showToast } = useToast();

  const handleDetected = useCallback((value, format) => {
    const type = detectType(value, format);
    setResult({ value, type });
    addItem(value, type);

    if (navigator.vibrate) navigator.vibrate(100);
    playBeep();
  }, [addItem]);

  const handleCopy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Disalin ke clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Disalin!');
    }
  }, [showToast]);

  const handleOpen = useCallback((url) => {
    let href = url.trim();
    if (!/^https?:\/\//i.test(href)) href = 'https://' + href;
    window.open(href, '_blank', 'noopener');
  }, []);

  const handleHistoryClick = useCallback((item) => {
    const type = detectType(item.value, '');
    setResult({ value: item.value, type: { ...type, label: item.type } });
  }, []);

  const handleClearHistory = useCallback(() => {
    clearAll();
    showToast('Riwayat dihapus');
  }, [clearAll, showToast]);

  return (
    <>
      <Header />
      <Scanner onDetected={handleDetected} onStatusChange={setStatus} />
      <StatusBar text={status.text} active={status.active} />
      <ResultCard
        result={result}
        onCopy={handleCopy}
        onOpen={handleOpen}
      />
      <History
        items={history}
        onItemClick={handleHistoryClick}
        onCopy={handleCopy}
        onClear={handleClearHistory}
      />
      <Toast message={toast} />
    </>
  );
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 1200;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  } catch { /* ignore */ }
}
