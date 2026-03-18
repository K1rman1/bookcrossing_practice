import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import styles from './Profile.module.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coverLoading, setCoverLoading] = useState({});
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (user) {
      fetchOrders();
      fetchBooks();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await api.get(`/requests/user/${user.id}`);
      if (response.data.success) {
        setOrders(response.data.data.requests);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBooks = async () => {
    try {
      const response = await api.get('/books?ownerId=' + user.id);
      if (response.data.success) {
        setBooks(response.data.data.books);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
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

  const uploadCover = async (bookId, file) => {
    if (!user) return;

    const formData = new FormData();
    formData.append('cover', file);

    try {
      setCoverLoading(prev => ({ ...prev, [bookId]: true }));
      const response = await api.post(`/books/${bookId}/cover`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.data.success) {
        // Обновляем книгу в списке
        setBooks(prev => prev.map(book => 
          book.id === bookId ? { ...book, photo: response.data.data.coverPath } : book
        ));
        setCoverLoading(prev => ({ ...prev, [bookId]: false }));
      }
    } catch (error) {
      console.error('Error uploading cover:', error);
      setCoverLoading(prev => ({ ...prev, [bookId]: false }));
    }
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка профиля...</div>;
  }

  return (
    <div className={styles.profile}>
      <div className={styles.profileHeader}>
        <h1>Профиль</h1>
      </div>
      
      <div className={styles.profileInfo}>
        <div className={styles.profileCard}>
          <h2>Личная информация</h2>
          <div className={styles.userInfo}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Никнейм:</span>
              <span className={styles.infoValue}>{user.username}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Email:</span>
              <span className={styles.infoValue}>{user.email}</span>
            </div>
          </div>
        </div>
        
        <div className={styles.profileCard}>
          <h2>История заказов</h2>
          {orders.length === 0 ? (
            <div className={styles.noOrders}>
              <p>Нет заказов</p>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className={styles.orderItem}>
                <div className={styles.orderHeader}>
                  <h3>{order.book.title}</h3>
                  <span className={`${styles.statusBadge} ${styles[order.status]}`}>
                    {order.status === 'ожидает' ? 'Ожидает' : 
                     order.status === 'одобрено' ? 'Одобрено' : 
                     order.status === 'отменено' ? 'Отменено' : order.status}
                  </span>
                </div>
                <div className={styles.orderDetails}>
                  <div className={styles.orderInfo}>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Автор:</span>
                      <span className={styles.infoValue}>{order.book.author}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>ФИО:</span>
                      <span className={styles.infoValue}>{order.message || 'Не указано'}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Локация:</span>
                      <span className={styles.infoValue}>
                        {order.pickupLocation ? `${order.pickupLocation.name} (${order.pickupLocation.address})` : 'Не указана'}
                      </span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Дата бронирования:</span>
                      <span className={styles.infoValue}>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Статус изменен:</span>
                      <span className={styles.infoValue}>
                        {order.pickupDeadline ? new Date(order.pickupDeadline).toLocaleString() : 'Не указан'}
                      </span>
                    </div>
                    {order.status === 'одобрено' && (
                      <div className={styles.infoRow}>
                        <span className={styles.infoLabel}>Владелец:</span>
                        <span className={styles.infoValue}>
                          {order.owner ? `${order.owner.firstName} ${order.owner.lastName}` : 'Не указан'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {uploadModalVisible && (
        <div className={styles.uploadModal}>
          <div className={styles.uploadModalContent}>
            <h3>Загрузка обложки для "{selectedBook?.title}"</h3>
            <div className={styles.booksGrid}>
              <div className={styles.bookCard}>
                <div className={styles.bookCover}>
                  {selectedBook?.photo ? (
                    <img src={`http://localhost:3000${selectedBook.photo}`} alt={selectedBook.title} className={styles.bookCoverImage} />
                  ) : (
                    <div className={styles.bookCoverPlaceholder}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className={styles.coverUploadInput}
                      />
                    </div>
                  )}
                </div>
                <div className={styles.bookDetails}>
                  <h3>{selectedBook?.title}</h3>
                  <p className={styles.bookAuthor}>{selectedBook?.author}</p>
                </div>
              </div>
            </div>
            <div className={styles.formActions}>
              <button onClick={handleCancelUpload} className={styles.cancelBtn}>Отмена</button>
              <button onClick={handleUpload} className={styles.saveBtn} disabled={!selectedFile}>
                {coverLoading[selectedBook?.id] ? 'Загрузка...' : 'Загрузить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
