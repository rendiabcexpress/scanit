export function detectType(value, format) {
  const v = value.trim();
  const isUrl = /^https?:\/\//i.test(v) || /^www\./i.test(v);

  if (isUrl) return { label: 'URL', icon: 'url', isUrl: true };

  const f = (format || '').toString().toLowerCase();
  if (f.includes('qr')) return { label: 'QR CODE', icon: 'qr', isUrl: false };
  if (f.includes('ean_13') || f === 'ean-13') return { label: 'EAN-13', icon: 'barcode', isUrl: false };
  if (f.includes('ean_8') || f === 'ean-8') return { label: 'EAN-8', icon: 'barcode', isUrl: false };
  if (f.includes('code_128') || f === 'code-128') return { label: 'CODE 128', icon: 'barcode', isUrl: false };
  if (f.includes('code_39')) return { label: 'CODE 39', icon: 'barcode', isUrl: false };
  if (f.includes('upc')) return { label: 'UPC', icon: 'barcode', isUrl: false };

  if (/^\d{13}$/.test(v)) return { label: 'EAN-13', icon: 'barcode', isUrl: false };
  if (/^\d{8}$/.test(v)) return { label: 'EAN-8', icon: 'barcode', isUrl: false };
  if (/^\d{12}$/.test(v)) return { label: 'UPC-A', icon: 'barcode', isUrl: false };
  if (/^mailto:/i.test(v)) return { label: 'EMAIL', icon: 'qr', isUrl: false };
  if (/^tel:/i.test(v)) return { label: 'PHONE', icon: 'qr', isUrl: false };
  if (/^wifi:/i.test(v)) return { label: 'WIFI', icon: 'qr', isUrl: false };
  if (/^begin:vcard/i.test(v)) return { label: 'VCARD', icon: 'qr', isUrl: false };

  return { label: 'BARCODE', icon: 'barcode', isUrl: false };
}

export function formatTime(ts) {
  const d = new Date(ts);
  const diffMin = Math.floor((Date.now() - d) / 60000);

  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  if (diffMin < 1440) return `${Math.floor(diffMin / 60)} jam lalu`;

  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
