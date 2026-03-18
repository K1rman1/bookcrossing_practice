import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.footerInfo}>
          <h3>Контактная информация</h3>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>Телефон:</span>
            <span className={styles.contactValue}>+7 (905) 432-45-67</span>
          </div>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>Email:</span>
            <span className={styles.contactValue}>info@knigarnya.ru</span>
          </div>
        </div>
        <div className={styles.footerLinks}>
          <p>&copy; 2026 Книгарня. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;