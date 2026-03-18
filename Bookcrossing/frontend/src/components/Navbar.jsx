import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate('/');
    }
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContainer}>
        <button onClick={() => handleNavigation('/')} className={styles.navLogo}>Книгарня</button>
        
        {/* Бургер меню для мобильных устройств */}
        <button 
          className={styles.burgerMenu} 
          onClick={toggleMenu}
          aria-label="Меню"
        >
          <div className={`${styles.burgerLine} ${isMenuOpen ? styles.burgerLineActive : ''}`}></div>
          <div className={`${styles.burgerLine} ${isMenuOpen ? styles.burgerLineActive : ''}`}></div>
          <div className={`${styles.burgerLine} ${isMenuOpen ? styles.burgerLineActive : ''}`}></div>
        </button>

        {/* Мобильное меню */}
        <div className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuActive : ''}`}>
          <button onClick={() => handleNavigation('/catalog')} className={styles.navLink}>Каталог</button>
          <button onClick={() => handleNavigation('/maps')} className={styles.navLink}>Карты</button>
          {user ? (
            <>
              <button onClick={() => handleNavigation('/profile')} className={styles.navLink}>Профиль</button>
              {user.role === 'admin' && (
                <button onClick={() => handleNavigation('/admin')} className={styles.navLink}>Админ</button>
              )}
              <button onClick={handleLogout} className={styles.navBtn}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <button onClick={() => handleNavigation('/login')} className={styles.navLink}>Вход</button>
              <button onClick={() => handleNavigation('/register')} className={styles.navBtn}>Регистрация</button>
            </>
          )}
        </div>

        {/* Десктоп меню */}
        <div className={styles.navMenu}>
          <button onClick={() => handleNavigation('/catalog')} className={styles.navLink}>Каталог</button>
          <button onClick={() => handleNavigation('/maps')} className={styles.navLink}>Карты</button>
          {user ? (
            <div className={styles.navUser}>
              <button onClick={() => handleNavigation('/profile')} className={styles.navLink}>Профиль</button>
              {user.role === 'admin' && (
                <button onClick={() => handleNavigation('/admin')} className={styles.navLink}>Админ</button>
              )}
              <button onClick={handleLogout} className={styles.navBtn}>
                Выйти
              </button>
            </div>
          ) : (
            <div className={styles.navGuest}>
              <button onClick={() => handleNavigation('/login')} className={styles.navLink}>Вход</button>
              <button onClick={() => handleNavigation('/register')} className={styles.navBtn}>Регистрация</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
