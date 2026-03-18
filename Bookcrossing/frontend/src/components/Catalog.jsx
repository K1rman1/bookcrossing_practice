import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import styles from './Catalog.module.css';
import { useAuth } from '../context/AuthContext';

const Catalog = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchAuthor, setSearchAuthor] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    // Фильтрация книг по поисковым запросам
    const filtered = books.filter(book => {
      const titleMatch = book.title.toLowerCase().includes(searchTerm.toLowerCase());
      const authorMatch = book.author.toLowerCase().includes(searchAuthor.toLowerCase());
      return titleMatch && authorMatch;
    });
    setFilteredBooks(filtered);
  }, [books, searchTerm, searchAuthor]);

  const fetchBooks = async () => {
    try {
      const response = await api.get('/books/available');
      if (response.data.success) {
        setBooks(response.data.data.books);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestBook = (book) => {
    // Перенаправляем на страницу карт с выбранной книгой
    navigate(`/maps?bookId=${book.id}&bookTitle=${encodeURIComponent(book.title)}&bookAuthor=${encodeURIComponent(book.author)}`);
  };


  const handleCatalogClick = () => {
    navigate('/catalog');
  };

  const handleMapsClick = () => {
    navigate('/maps');
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleAuthorSearchChange = (e) => {
    setSearchAuthor(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchAuthor('');
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка книг...</div>;
  }

  return (
    <div className={styles.catalog}>
      <div className={styles.catalogHeader}>
        <h1>Каталог книг</h1>
        <div className={styles.catalogActions}>
          <button onClick={handleCatalogClick} className={styles.btnPrimary}>Обновить каталог</button>
          <button onClick={handleMapsClick} className={styles.btnSecondary}>Найти постамат</button>
        </div>
      </div>

      <div className={styles.searchSection}>
        <div className={styles.searchContainer}>
          <div className={styles.searchGroup}>
            <input
              type="text"
              placeholder="Поиск по названию книги..."
              value={searchTerm}
              onChange={handleSearchChange}
              className={styles.searchInput}
            />
            <input
              type="text"
              placeholder="Поиск по автору..."
              value={searchAuthor}
              onChange={handleAuthorSearchChange}
              className={styles.searchInput}
            />
            <button onClick={clearSearch} className={styles.clearBtn}>
              Очистить
            </button>
          </div>
        </div>
      </div>
      
      <div className={styles.booksGrid}>
        {filteredBooks.map((book) => (
          <div key={book.id} className={styles.bookCard}>
            <div className={styles.bookCover}>
              {book.photo && book.photo !== 'null' ? (
                <img 
                  src={`http://localhost:3000/uploads/books/${book.photo}`}
                  alt={book.title}
                  className={styles.bookCoverImage}
                />
              ) : (
                <div className={styles.bookCoverPlaceholder}>
                  Нет обложки
                </div>
              )}
            </div>
            <h3>{book.title}</h3>
            <p className={styles.bookAuthor}>{book.author}</p>
            <p className={styles.bookGenre}>{book.genre}</p>
            <p className={styles.bookCondition}>Состояние: {book.condition}</p>
            <p className={styles.bookCondition}>Описание: {book.description}</p>
            <span className={`status-badge ${book.status === 'доступна' ? 'available' : 'reserved'}`}>
              {book.status === 'доступна' ? 'Доступна' : book.status === 'забронирована' ? 'Забронирована' : 'Нет в наличии'}
            </span>
            <button
              onClick={() => handleRequestBook(book)}
              className={styles.requestBtn}
            >
              Забронировать
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Catalog;
