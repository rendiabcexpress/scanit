import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>ScanIt</h1>
      <div className={styles.badge}>PWA</div>
    </header>
  );
}
