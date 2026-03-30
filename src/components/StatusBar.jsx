import styles from './StatusBar.module.css';

export default function StatusBar({ text, active }) {
  return (
    <div className={styles.bar}>
      <div className={`${styles.dot} ${active ? styles.active : ''}`} />
      <span className={styles.text}>{text}</span>
    </div>
  );
}
