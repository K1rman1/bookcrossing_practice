import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './AdminBookings.module.css';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/requests/admin');
      const data = await response.json();
      if (data.success) {
        setBookings(data.data.requests);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:3000/api/requests/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        // Обновляем локальное состояние и перезагружаем данные с сервера
        await fetchBookings();
      }
    } catch (error) {
      console.error('Error updating booking status:', error);
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту бронь?')) {
      try {
        const response = await fetch(`http://localhost:3000/api/requests/${bookingId}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          setBookings(bookings.filter(b => b.id !== bookingId));
        }
      } catch (error) {
        console.error('Error deleting booking:', error);
      }
    }
  };

  const toggleDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetails(!showDetails);
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка броней...</div>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className={styles.error}>
        <h2>Доступ запрещен</h2>
        <p>Эта страница доступна только администраторам</p>
      </div>
    );
  }

  return (
    <div className={styles.adminBookings}>
      <h1>Управление бронями</h1>
      <div className={styles.controls}>
        <button onClick={() => fetchBookings()} className={styles.refreshBtn}>
          Обновить список
        </button>
      </div>
      <div className={styles.bookingsList}>
        {bookings.length === 0 ? (
          <div className={styles.noBookings}>
            <p>Нет активных броней</p>
          </div>
        ) : (
          bookings.map((booking) => (
            <div key={booking.id} className={styles.bookingCard}>
              <div className={styles.bookingHeader}>
                <h3>
                  {booking.book.title} ({booking.book.author})
                </h3>
                <span className={styles.bookingId}>ID: {booking.id}</span>
              </div>
              <div className={styles.bookingInfo}>
                <p>
                  <strong>Пользователь:</strong> {booking.user.name} ({booking.user.email})
                </p>
                <p>
                  <strong>Статус:</strong> 
                  <span className={`status-badge ${booking.status === 'ожидает' ? 'pending' : booking.status === 'одобрено' ? 'approved' : 'cancelled'}`}>
                    {booking.status === 'ожидает' ? 'Ожидает' : booking.status === 'одобрено' ? 'Одобрено' : booking.status === 'отменено' ? 'Отменено' : booking.status}
                  </span>
                </p>
                <p>
                  <strong>Период:</strong> {booking.start_date} - {booking.end_date}
                </p>
                <p>
                  <strong>Локация:</strong> {booking.location.name}
                </p>
                <p>
                  <strong>Стоимость:</strong> {booking.total_cost} ₽
                </p>
              </div>
              <div className={styles.bookingActions}>
                <button 
                  onClick={() => toggleDetails(booking)}
                  className={styles.detailsBtn}
                >
                  {showDetails && selectedBooking?.id === booking.id ? 'Скрыть' : 'Подробнее'}
                </button>
                <select 
                  value={booking.status} 
                  onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                  className={styles.statusSelect}
                >
                  <option value="ожидает">Ожидает</option>
                  <option value="одобрено">Одобрено</option>
                  <option value="отменено">Отменено</option>
                </select>
                <button 
                  onClick={() => handleDeleteBooking(booking.id)}
                  className={styles.deleteBtn}
                >
                  Удалить
                </button>
              </div>
              {showDetails && selectedBooking?.id === booking.id && (
                <div className={styles.bookingDetails}>
                  <h4>Детали брони</h4>
                  <p><strong>Описание:</strong> {booking.book.description}</p>
                  <p><strong>ISBN:</strong> {booking.book.isbn}</p>
                  <p><strong>Год:</strong> {booking.book.year}</p>
                  <p><strong>Издательство:</strong> {booking.book.publisher}</p>
                  <p><strong>Жанры:</strong> {booking.book.genres.join(', ')}</p>
                  <p><strong>Создана:</strong> {booking.created_at}</p>
                  <p><strong>Обновлена:</strong> {booking.updated_at}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminBookings;