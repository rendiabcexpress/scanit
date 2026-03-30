import { formatTime } from '../utils';
import styles from './History.module.css';

const ICONS = {
  qr: '\u25A9',
  url: '\u2197',
  barcode: '\u2588',
};

export default function History({ items, onItemClick, onCopy, onClear }) {
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <span className={styles.title}>Riwayat Scan</span>
        {items.length > 0 && (
          <button className={styles.clearBtn} onClick={onClear}>Hapus Semua</button>
        )}
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="48" height="48">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
          </svg>
          <p>Belum ada riwayat scan</p>
        </div>
      ) : (
        <div className={styles.list}>
          {items.map((item, i) => (
            <div key={`${item.value}-${item.time}`} className={styles.item} onClick={() => onItemClick(item)}>
              <div className={`${styles.icon} ${styles[item.icon] || styles.barcode}`}>
                {ICONS[item.icon] || ICONS.barcode}
              </div>
              <div className={styles.info}>
                <div className={styles.value}>{item.value}</div>
                <div className={styles.meta}>{item.type} &middot; {formatTime(item.time)}</div>
              </div>
              <button
                className={styles.copyBtn}
                onClick={(e) => { e.stopPropagation(); onCopy(item.value); }}
                title="Salin"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="16" height="16">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
