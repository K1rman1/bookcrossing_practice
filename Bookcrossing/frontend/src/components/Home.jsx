import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import styles from './Home.module.css';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import biblioFon from '../public/biblioFon.png';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAvailableOnly, setShowAvailableOnly] = useState(true); // По умолчанию показываем только доступные

  const handleCatalogClick = () => {
    navigate('/catalog');
  };

  const handleMapsClick = () => {
    navigate('/maps');
  };

  useEffect(() => {
    fetchFeaturedBooks();
  }, [showAvailableOnly]); // Перезагружаем при изменении фильтра

  const fetchFeaturedBooks = async () => {
    setLoading(true);
    try {
      // Если включен фильтр "только доступные", используем соответствующий эндпоинт
      const endpoint = showAvailableOnly
        ? '/books/available?limit=6'
        : '/books?limit=6';

      const response = await api.get(endpoint);
      if (response.data.success) {
        setFeaturedBooks(response.data.data.books);
      }
    } catch (error) {
      console.error('Error fetching featured books:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailableOnly = () => {
    setShowAvailableOnly(!showAvailableOnly);
  };

  return (
    <div className={styles.home}>
      <div className={styles.welcomeSection}>
        <div className={styles.welcomeContent}>
          <div className={styles.welcomeImage}>
            <img src={biblioFon} alt="Fokich Library" className={styles.welcomeImage} />
          </div>
          <h1>Добро пожаловать в Книгарню!</h1>
          <p>Сервис обмена книгами в вашем городе</p>
          <div className={styles.welcomeButtons}>
            <button onClick={handleCatalogClick} className={styles.btnPrimary}>Посмотреть каталог</button>
            <button onClick={handleMapsClick} className={styles.btnSecondary}>Найти постамат</button>
          </div>
        </div>
      </div>

      <div className={styles.homeFeatures}>
        <div className={styles.featuresGrid}>
          <div className={styles.feature}>
            <h3>Создайте свой аккаунт</h3>
            <p>Зарегистрируйтесь, чтобы получить доступ ко всем функциям сервиса. Бронируйте книги и смотрите статус в профиле, станьте частью сообщества читателей</p>
            <div className={styles.featureActions}>
              <button className={styles.featureBtn} onClick={() => navigate('/register')}>Зарегистрироваться</button>
              <a href="/login" className={styles.featureLink}>Уже есть аккаунт? Войти →</a>
            </div>
          </div>

          <div className={styles.feature}>
            <h3>Найдите удобный постамат</h3>
            <p>Выбирайте наиболее подходящие точки для встречи. Все постаматы расположены в удобных местах: возле метро, в торговых центрах и университетах</p>
            <div className={styles.featureActions}>
              <button className={styles.featureBtn} onClick={handleMapsClick}>Посмотреть на карте</button>
              <a href="/maps" className={styles.featureLink}>Все точки обмена →</a>
            </div>
          </div>

          <div className={styles.feature}>
            <h3>Забронируйте книгу</h3>
            <p>Выберите интересующую вас книгу из каталога, отправьте запрос на бронирование и договоритесь о встрече в удобном для вас постамате</p>
            <div className={styles.featureActions}>
              <button className={styles.featureBtn} onClick={handleCatalogClick}>Посмотреть каталог</button>
              <a href="/catalog" className={styles.featureLink}>Найти книгу мечты →</a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.homeHero}>
        <h1>Начните обмен прямо сейчас</h1>
        <p>Выберите книгу из рекомендуемых и начните процесс обмена</p>
        <div className={styles.homeButtons}>
          <button onClick={handleCatalogClick} className={styles.btnPrimary}>Посмотреть каталог</button>
          <button onClick={handleMapsClick} className={styles.btnSecondary}>Найти постамат</button>
        </div>
      </div>

      <div className={styles.featuredSection}>
        <div className={styles.featuredHeader}>
          <h2>Рекомендуемые книги</h2>
          <div className={styles.filterWrapper}>
          </div>
        </div>

        {loading ? (
          <div className={styles.loading}>Загрузка рекомендуемых книг...</div>
        ) : (
          <>
            <div className={styles.featuredBooks}>
              {featuredBooks.length > 0 ? (
                featuredBooks.slice(0, 5).map((book) => (
                  <div key={book.id} className={styles.featuredBook}>
                    <div className={styles.featuredBookCover}>
                      {book.photo && book.photo !== 'null' ? (
                        <img
                          src={`http://localhost:3000/uploads/books/${book.photo}`}
                          alt={book.title}
                          className={styles.featuredBookImage}
                        />
                      ) : (
                        <div className={styles.featuredBookPlaceholder}>
                          <span>Нет обложки</span>
                        </div>
                      )}
                    </div>
                    <h3>{book.title}</h3>
                    <p className={styles.featuredBookAuthor}>{book.author}</p>
                    <span className={`status-badge ${book.status === 'доступна' ? 'available' : book.status === 'забронирована' ? 'reserved' : 'unavailable'}`}>
                      {book.status === 'доступна' ? 'Доступна' : book.status === 'забронирована' ? 'Забронирована' : 'Нет в наличии'}
                    </span>
                  </div>
                ))
              ) : (
                <div className={styles.noBooks}>
                  <p>Книги не найдены</p>
                </div>
              )}
            </div>
            <div className={styles.viewAllLink}>
              <a href="/catalog" className={styles.viewAllBtn}>Смотреть все книги →</a>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
