import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import styles from './Login.module.css';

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

const Login = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login: loginUser } = useAuth();
  const { showError, showSuccess } = useNotification();
  const navigate = useNavigate();
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Sanitize inputs to prevent XSS
    const sanitizedLogin = sanitizeHTML(login.trim());
    const sanitizedPassword = sanitizeHTML(password);
    
    // Валидация формы
    if (!sanitizedLogin) {
      showError('Пожалуйста, введите email или никнейм');
      return;
    }
    
    if (!sanitizedPassword) {
      showError('Пожалуйста, введите пароль');
      return;
    }
    
    if (sanitizedPassword.length < 6) {
      showError('Пароль должен содержать не менее 6 символов');
      return;
    }

    setLoading(true);
    
    try {
      const result = await loginUser(sanitizedLogin, sanitizedPassword);
      if (result.success) {
        showSuccess('Добро пожаловать!');
        navigate('/');
      } else {
        showError(result.message || 'Неверный логин или пароль');
      }
    } catch (error) {
      showError('Произошла ошибка при входе. Пожалуйста, попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadCover = (book) => {
    setSelectedBook(book);
    setUploadModalVisible(true);
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedBook) return;

    const formData = new FormData();
    formData.append('cover', selectedFile);

    try {
      setCoverLoading(prev => ({ ...prev, [selectedBook.id]: true }));
      const response = await api.post(`/books/${selectedBook.id}/cover`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.data.success) {
        setBooks(prev => prev.map(book => 
          book.id === selectedBook.id ? { ...book, photo: response.data.data.coverPath } : book
        ));
        setUploadModalVisible(false);
      }
    } catch (error) {
      console.error('Error uploading cover:', error);
      setCoverLoading(prev => ({ ...prev, [selectedBook.id]: false }));
    }
  };

  const handleCancelUpload = () => {
    setUploadModalVisible(false);
    setSelectedBook(null);
    setSelectedFile(null);
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authForm}>
        <h1>Вход</h1>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="login">Email или никнейм</label>
            <input
              type="text"
              id="login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Введите email или никнейм"
              disabled={loading}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите ваш пароль"
              disabled={loading}
            />
          </div>
          <button 
            type="submit" 
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={loading}
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        <p className={styles.authLink}>
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
