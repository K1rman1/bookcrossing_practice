import { useEffect } from 'react';
import styles from './Notification.module.css';

// XSS protection: sanitize HTML content
const sanitizeHTML = (str) => {
  if (typeof str !== 'string') return '';
  
  return str
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
};

const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message) return null;

  // Sanitize the message to prevent XSS attacks
  const sanitizedMessage = sanitizeHTML(message);

  return (
    <div className={`${styles.notification} ${styles[type]}`}>
      <div className={styles.content}>
        <span className={styles.message}>{sanitizedMessage}</span>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close notification">&times;</button>
      </div>
      <div className={styles.progress}></div>
    </div>
  );
};

export default Notification;
