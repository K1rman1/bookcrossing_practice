import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import styles from './Register.module.css';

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

const Register = () => {
  const [userData, setUserData] = useState({
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { showError, showSuccess, showWarning } = useNotification();
  const navigate = useNavigate();
  const handleChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    // Валидация имени
    if (!userData.firstName.trim()) {
      showWarning('Пожалуйста, введите имя');
      return false;
    }
    
    if (userData.firstName.length < 2) {
      showWarning('Имя должно содержать не менее 2 символов');
      return false;
    }
    
    // Валидация фамилии
    if (!userData.lastName.trim()) {
      showWarning('Пожалуйста, введите фамилию');
      return false;
    }
    
    if (userData.lastName.length < 2) {
      showWarning('Фамилия должна содержать не менее 2 символов');
      return false;
    }
    
    // Валидация никнейма
    if (!userData.username.trim()) {
      showWarning('Пожалуйста, введите никнейм');
      return false;
    }
    
    if (userData.username.length < 3) {
      showWarning('Никнейм должен содержать не менее 3 символов');
      return false;
    }
    
    // Валидация email
    if (!userData.email.trim()) {
      showWarning('Пожалуйста, введите email');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      showWarning('Пожалуйста, введите корректный email адрес');
      return false;
    }
    
    // Валидация пароля
    if (!userData.password) {
      showWarning('Пожалуйста, введите пароль');
      return false;
    }
    
    if (userData.password.length < 6) {
      showWarning('Пароль должен содержать не менее 6 символов');
      return false;
    }
    
    // Проверка на сложность пароля
    const passwordRegex = /^(?=.*[a-zA-Zа-яА-Я])(?=.*\d)/;
    if (!passwordRegex.test(userData.password)) {
      showWarning('Пароль должен содержать хотя бы одну букву (латинскую или кириллическую) и одну цифру');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Sanitize inputs to prevent XSS
    const sanitizedData = {
      firstName: sanitizeHTML(userData.firstName.trim()),
      lastName: sanitizeHTML(userData.lastName.trim()),
      username: sanitizeHTML(userData.username.trim()),
      email: sanitizeHTML(userData.email.trim()),
      password: sanitizeHTML(userData.password)
    };
    
    // Validate sanitized data
    if (!sanitizedData.firstName) {
      showWarning('Пожалуйста, введите имя');
      return false;
    }
    
    if (sanitizedData.firstName.length < 2) {
      showWarning('Имя должно содержать не менее 2 символов');
      return false;
    }
    
    if (!sanitizedData.lastName) {
      showWarning('Пожалуйста, введите фамилию');
      return false;
    }
    
    if (sanitizedData.lastName.length < 2) {
      showWarning('Фамилия должна содержать не менее 2 символов');
      return false;
    }
    
    if (!sanitizedData.username) {
      showWarning('Пожалуйста, введите никнейм');
      return false;
    }
    
    if (sanitizedData.username.length < 3) {
      showWarning('Никнейм должен содержать не менее 3 символов');
      return false;
    }
    
    if (!sanitizedData.email) {
      showWarning('Пожалуйста, введите email');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(sanitizedData.email)) {
      showWarning('Пожалуйста, введите корректный email адрес');
      return false;
    }
    
    if (!sanitizedData.password) {
      showWarning('Пожалуйста, введите пароль');
      return false;
    }
    
    if (sanitizedData.password.length < 6) {
      showWarning('Пароль должен содержать не менее 6 символов');
      return false;
    }
    
    const passwordRegex = /^(?=.*[a-zA-Zа-яА-Я])(?=.*\d)/;
    if (!passwordRegex.test(sanitizedData.password)) {
      showWarning('Пароль должен содержать хотя бы одну букву (латинскую или кириллическую) и одну цифру');
      return false;
    }

    setLoading(true);
    
    try {
      const result = await register(sanitizedData);
      if (result.success) {
        showSuccess('Регистрация прошла успешно! Добро пожаловать!');
        navigate('/');
      } else {
        showError(result.message || 'Произошла ошибка при регистрации');
      }
    } catch (error) {
      showError('Произошла ошибка при регистрации. Пожалуйста, попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authForm}>
        <h1>Регистрация</h1>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="firstName">Имя</label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={userData.firstName}
              onChange={handleChange}
              placeholder="Введите ваше имя"
              disabled={loading}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="lastName">Фамилия</label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={userData.lastName}
              onChange={handleChange}
              placeholder="Введите вашу фамилию"
              disabled={loading}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="username">Никнейм</label>
            <input
              type="text"
              id="username"
              name="username"
              value={userData.username}
              onChange={handleChange}
              placeholder="Придумайте уникальный никнейм"
              disabled={loading}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={userData.email}
              onChange={handleChange}
              placeholder="Введите ваш email"
              disabled={loading}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              name="password"
              value={userData.password}
              onChange={handleChange}
              placeholder="Придумайте надежный пароль"
              disabled={loading}
            />
            <div className={styles.passwordHint}>
              Пароль должен содержать не менее 6 символов, включая буквы (латинские или кириллические) и цифры
            </div>
          </div>
          <button 
            type="submit" 
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={loading}
          >
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        <p className={styles.authLink}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;