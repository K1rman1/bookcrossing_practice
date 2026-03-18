import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Notification from './Notification';
import styles from './Maps.module.css';

const BookRequestForm = ({ book, selectedLocationId }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    locationId: selectedLocationId || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [locations, setLocations] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      if (response.data.success) {
        setLocations(response.data.data.locations);
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const fetchAvailableLocations = async () => {
    if (!book?.id) return;

    try {
      const response = await api.get(`/books/${book.id}/locations`);
      if (response.data.success) {
        setAvailableLocations(response.data.data.locations.map(loc => loc.id));
      }
    } catch (error) {
      console.error('Error fetching available locations:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('Необходимо войти в систему для бронирования книги');
      return;
    }

    if (!formData.fullName.trim()) {
      setError('Необходимо указать ФИО');
      return;
    }

    if (!formData.locationId) {
      setError('Необходимо выбрать локацию');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const requestData = {
        bookId: book.id,
        message: formData.fullName.trim(),
        pickupLocationId: formData.locationId
      };

      const response = await api.post('/requests', requestData);
      if (response.data.success) {
        setSuccess('Книга успешно забронирована!');
        setTimeout(() => {
          navigate('/profile');
        }, 2000);
      } else {
        setError(response.data.message || 'Ошибка при бронировании книги');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Ошибка при бронировании книги');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (book?.id) {
      fetchLocations();
      fetchAvailableLocations();
    }
  }, [book?.id]);

  if (!book) return null;

  return (
    <div className="book-request-form">
      <h2>Забронировать книгу</h2>
      <p>
        <strong>{book.title}</strong> от {book.author}
      </p>
      <span className={`status-badge ${book.status === 'доступна' ? 'available' : 'reserved'}`}>
        {book.status === 'доступна' ? 'Доступна' : book.status === 'забронирована' ? 'Забронирована' : 'Есть в наличии'}
      </span>
      {error && <Notification type="error" message={error} onClose={() => setError('')} />}
      {success && <Notification type="success" message={success} onClose={() => setSuccess('')} />}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="fullName">ФИО:</label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            placeholder="Введите ваше ФИО"
          />
        </div>

        <div className="form-group" >
          <label htmlFor="locationId">Местоположение:</label>
          <select
            id="locationId"
            name="locationId"
            value={formData.locationId}
            onChange={handleChange}
            required
            disabled={!!selectedLocationId}
          >
            <option value="">Выберите местоположение</option>
            {locations.map(location => {
              const isAvailable = availableLocations.length === 0 || availableLocations.includes(location.id);

              return (
                <option
                  key={location.id}
                  value={location.id}
                  disabled={!isAvailable}
                  style={{
                    color: !isAvailable ? '#ccc' : 'inherit',
                    fontStyle: !isAvailable ? 'italic' : 'normal'
                  }}
                >
                  {location.name} ({location.address}) {!isAvailable ? ' - книга недоступна' : ''}
                </option>
              );
            })}
          </select>
        </div>

        <button type="submit" disabled={loading} className={styles.btnPrimary}>
          {loading ? 'Бронирование...' : 'Забронировать книгу'}
        </button>
      </form>
    </div>
  );
};

export default BookRequestForm;