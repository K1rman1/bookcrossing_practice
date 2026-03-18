import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import styles from './UserEditModal.module.css';

const UserEditModal = ({ user, isOpen, onClose }) => {
  const { user: currentUser } = useAuth();
  const [formData, setFormData] = useState({
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone || '',
    address: user.address || '',
    role: user.role,
    isActive: user.isActive
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.put(`/auth/users/${user.id}`, formData);
      
      if (response.data.success) {
        onClose(true); // Передаем true для обновления данных
      } else {
        setError('Ошибка при обновлении данных');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={() => onClose()}>×</button>
        <h2>Редактировать пользователя</h2>
        {error && <div className={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>
              Никнейм:
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Email:
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Имя:
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Фамилия:
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Телефон:
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Адрес:
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Роль:
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                disabled={currentUser.id === user.id}
              >
              <option value="user">Пользователь</option>
              <option value="admin">Администратор</option>
              </select>
            </label>
          </div>
          <div className={styles.formGroup}>
            <label>
              Активен:
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                disabled={currentUser.id === user.id}
              />
            </label>
          </div>
          <div className={styles.formActions}>
            <button type="button" onClick={() => onClose()} className={styles.cancelBtn}>
              Отмена
            </button>
            <button type="submit" disabled={loading} className={styles.saveBtn}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEditModal;