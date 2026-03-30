import { useRef, useEffect, useCallback, useState } from 'react';
import styles from './Scanner.module.css';

export default function Scanner({ onDetected, onStatusChange }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanningRef = useRef(false);
  const lastRef = useRef({ value: '', time: 0 });
  const [detected, setDetected] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [hasFlash, setHasFlash] = useState(false);
  const [error, setError] = useState(null);

  const handleResult = useCallback((value, format) => {
    const now = Date.now();
    if (value === lastRef.current.value && now - lastRef.current.time < 3000) return;
    lastRef.current = { value, time: now };

    setDetected(true);
    setTimeout(() => setDetected(false), 800);
    onDetected(value, format);
  }, [onDetected]);

  useEffect(() => {
    let cancelled = false;
    let animId;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });

        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        video.srcObject = stream;
        await video.play();
        scanningRef.current = true;
        onStatusChange({ text: 'Memindai...', active: true });

        // Check flash
        const track = stream.getVideoTracks()[0];
        const caps = track.getCapabilities?.();
        if (caps?.torch) setHasFlash(true);

        // Use BarcodeDetector if available
        if ('BarcodeDetector' in window) {
          const formats = await BarcodeDetector.getSupportedFormats();
          const detector = new BarcodeDetector({ formats });

          const detect = async () => {
            if (!scanningRef.current || cancelled) return;
            try {
              const barcodes = await detector.detect(video);
              if (barcodes.length > 0) {
                handleResult(barcodes[0].rawValue, barcodes[0].format);
              }
            } catch { /* ignore */ }
            animId = requestAnimationFrame(detect);
          };
          detect();
        } else {
          onStatusChange({ text: 'Memindai (memuat library)...', active: true });
          // Dynamically import html5-qrcode
          const { Html5Qrcode } = await import('html5-qrcode');
          if (cancelled) return;

          // Hide native video, use library's scanner
          video.style.display = 'none';

          let container = document.getElementById('html5qr-reader');
          if (!container) {
            container = document.createElement('div');
            container.id = 'html5qr-reader';
            container.style.cssText = 'width:100%;height:100%;position:absolute;inset:0;';
            video.parentElement.insertBefore(container, video);
          }

          const scanner = new Html5Qrcode('html5qr-reader');
          await scanner.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: (vw, vh) => ({ width: Math.floor(vw * 0.7), height: Math.floor(vh * 0.4) }), aspectRatio: 1.0 },
            (text, res) => {
              handleResult(text, res?.result?.format?.formatName || 'UNKNOWN');
            },
            () => {}
          );

          onStatusChange({ text: 'Memindai...', active: true });

          // Style internal video
          const iv = container.querySelector('video');
          if (iv) iv.style.objectFit = 'cover';
          const sr = container.querySelector('#qr-shaded-region');
          if (sr) sr.style.display = 'none';
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Tidak bisa mengakses kamera');
          onStatusChange({ text: 'Kamera tidak tersedia', active: false });
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      scanningRef.current = false;
      if (animId) cancelAnimationFrame(animId);
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, [onStatusChange, handleResult]);

  const toggleFlash = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const next = !flashOn;
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setFlashOn(next);
    } catch { /* ignore */ }
  };

  if (error) {
    return (
      <div className={styles.section}>
        <div className={styles.container}>
          <div className={styles.error}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="48" height="48">
              <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
            <p>Tidak bisa mengakses kamera.<br />{error}</p>
            <button onClick={() => location.reload()}>Coba Lagi</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.section}>
      <div className={`${styles.container} ${detected ? styles.detected : ''}`}>
        <video ref={videoRef} autoPlay playsInline muted className={styles.video} />
        <div className={styles.overlay}>
          <div className={styles.scanRegion}>
            <div className={`${styles.corner} ${styles.tl}`} />
            <div className={`${styles.corner} ${styles.tr}`} />
            <div className={`${styles.corner} ${styles.bl}`} />
            <div className={`${styles.corner} ${styles.br}`} />
          </div>
        </div>
        {hasFlash && (
          <button className={`${styles.flashBtn} ${flashOn ? styles.flashActive : ''}`} onClick={toggleFlash}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="20" height="20">
              <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
            </svg>
          </button>
        )}
        <div className={styles.hint}>Arahkan kamera ke barcode</div>
      </div>
    </div>
  );
}
