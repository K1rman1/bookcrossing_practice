import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import BookRequestForm from './BookRequestForm';
import styles from './Maps.module.css';
import api from '../utils/api';

// Yandex Maps API script loader
const loadYandexMaps = () => {
  return new Promise((resolve, reject) => {
    if (window.ymaps) {
      resolve(window.ymaps);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=5804b579-8abc-4bbb-bb2d-691f9a2ae541';
    script.onload = () => resolve(window.ymaps);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const Maps = () => {
  const [map, setMap] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [cityFilter, setCityFilter] = useState('');
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [bookImage, setBookImage] = useState(null);
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  // Загрузка локаций
  useEffect(() => {
    const loadLocations = async () => {
      try {
        const response = await api.get('/locations');
        if (response.data.success) {
          setLocations(response.data.data.locations || []);
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLocations();
  }, []);

  // Инициализация карты
  useEffect(() => {
    let isMounted = true;

    const initMap = () => {
      if (!isMounted) return;

      const mapContainer = document.getElementById('map');
      if (!mapContainer || !window.ymaps) return;

      const myMap = new window.ymaps.Map('map', {
        center: [55.751574, 37.573856],
        zoom: 10,
        controls: ['zoomControl', 'fullscreenControl', 'geolocationControl', 'typeSelector']
      });

      myMap.setType('yandex#map');
      setMap(myMap);
    };

    loadYandexMaps()
      .then(() => {
        window.ymaps.ready(initMap);
      })
      .catch(console.error);

    return () => {
      isMounted = false;
    };
  }, []);

  // Обработка параметров URL
  useEffect(() => {
    const bookId = searchParams.get('bookId');
    const bookTitle = searchParams.get('bookTitle');
    const bookAuthor = searchParams.get('bookAuthor');

    if (bookId && bookTitle && bookAuthor) {
      setSelectedBook({
        id: parseInt(bookId),
        title: decodeURIComponent(bookTitle),
        author: decodeURIComponent(bookAuthor)
      });
    } else {
      setSelectedBook(null);
      setAvailableLocations([]);
    }
  }, [searchParams]);

  // Загрузка изображения выбранной книги
  useEffect(() => {
    if (!selectedBook?.id) return;

    const fetchBookImage = async () => {
      try {
        const response = await api.get(`/books/${selectedBook.id}`);
        if (response.data.success && response.data.data.book.photo) {
          setBookImage(response.data.data.book.photo);
        }
      } catch (error) {
        console.error('Ошибка загрузки изображения книги:', error);
      }
    };

    fetchBookImage();
  }, [selectedBook]);

  // Подсветка доступных локаций при выборе книги
  useEffect(() => {
    if (!selectedBook?.id || !map || !locations || locations.length === 0) return;

    const highlightAvailableLocations = async () => {
      try {
        const response = await api.get(`/books/${selectedBook.id}/locations`);

        if (response.data.success && response.data.data.locations) {
          const availableIds = response.data.data.locations.map(loc => loc.id);
          setAvailableLocations(availableIds);

          // Очищаем предыдущие метки
          map.geoObjects.removeAll();

          // Добавляем метки для всех локаций с разными цветами
          locations.forEach(location => {
            if (!location) return;

            const isAvailable = availableIds.includes(location.id);

            const placemark = new window.ymaps.Placemark(
              [location.latitude, location.longitude],
              {
                balloonContentHeader: location.name,
                balloonContentBody: `
                  <p>${location.address || ''}</p>
                  <p>${location.description || ''}</p>
                  <p>Режим работы: ${location.workingHours || 'круглосуточно'}</p>
                  <p>Контакты: ${location.contactInfo || 'нет информации'}</p>
                  <p><strong>${isAvailable ? 'Книга доступна' : 'Книга недоступна'}</strong></p>
                `
              },
              {
                preset: isAvailable ? 'islands#greenIcon' : 'islands#redIcon',
                iconColor: isAvailable ? '#27ae60' : '#e74c3c'
              }
            );

            placemark.events.add('click', () => {
              setSelectedLocationId(location.id);
              setSelectedLocation(location);
              map.setCenter([location.latitude, location.longitude], 15, {
                duration: 500,
                flying: true
              });
            });

            map.geoObjects.add(placemark);
          });

          // Центрируем карту на доступные локации
          if (map.geoObjects.getBounds()) {
            map.setBounds(map.geoObjects.getBounds(), {
              checkZoomRange: true,
              duration: 1000
            });
          }
        }
      } catch (error) {
        console.error('Error fetching book locations:', error);
      }
    };

    highlightAvailableLocations();
  }, [selectedBook, map, locations]);

  // Добавление меток без выбранной книги
  useEffect(() => {
    if (!map || !locations || locations.length === 0 || selectedBook) return;

    map.geoObjects.removeAll();

    locations.forEach(location => {
      if (!location) return;

      const placemark = new window.ymaps.Placemark(
        [location.latitude, location.longitude],
        {
          balloonContentHeader: location.name,
          balloonContentBody: `
            <p>${location.address || ''}</p>
            <p>${location.description || ''}</p>
            <p>Режим работы: ${location.workingHours || 'круглосуточно'}</p>
            <p>Контакты: ${location.contactInfo || 'нет информации'}</p>
          `
        },
        {
          preset: 'islands#redIcon',
          iconColor: '#e74c3c'
        }
      );

      placemark.events.add('click', () => {
        setSelectedLocationId(location.id);
        setSelectedLocation(location);
        map.setCenter([location.latitude, location.longitude], 15, {
          duration: 500,
          flying: true
        });
      });

      map.geoObjects.add(placemark);
    });

    if (locations.length > 0 && map.geoObjects.getBounds()) {
      map.setBounds(map.geoObjects.getBounds(), {
        checkZoomRange: true,
        duration: 1000
      });
    }
  }, [map, locations, selectedBook]);

  // Фильтрация локаций по городу
  useEffect(() => {
    if (!locations || !Array.isArray(locations)) {
      setFilteredLocations([]);
      return;
    }

    if (cityFilter.trim() === '') {
      setFilteredLocations(locations);
    } else {
      const filtered = locations.filter(location =>
        location?.address?.toLowerCase().includes(cityFilter.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  }, [cityFilter, locations]);

  const centerMapOnLocation = (location) => {
    if (map && location) {
      map.setCenter([location.latitude, location.longitude], 15, {
        duration: 500,
        flying: true
      });
    }
  };

  const handleLocationCardClick = (location) => {
    if (!location) return;

    // Проверяем, есть ли данные о доступности
    const hasAvailabilityData = selectedBook &&
      availableLocations &&
      Array.isArray(availableLocations) &&
      availableLocations.length > 0;

    // Если есть данные и локация недоступна
    if (hasAvailabilityData && !availableLocations.includes(location.id)) {
      alert('К сожалению, выбранная книга недоступна в этой локации. Пожалуйста, выберите другую локацию.');
      return;
    }

    setSelectedLocationId(location.id);
    setSelectedLocation(location);
    centerMapOnLocation(location);
  };

  const handleRequestBook = () => {
    if (!selectedLocation) {
      alert('Выберите локацию для бронирования');
      return;
    }
    setRequestModalVisible(true);
  };

  const handleCloseRequestModal = () => {
    setRequestModalVisible(false);
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка карты...</div>;
  }

  return (
    <div className={styles.maps}>
      <div className={styles.mapHeader}>
        <h1>Пункты Книгарни</h1>
      </div>

      {/* Форма бронирования в верхней части страницы */}
      <div className={styles.bookingFormContainer}>
        {selectedBook ? (
          <div className={styles.selectedBookInfo}>
            <h2>Выбранная книга</h2>
            <div className={styles.bookDetails}>
              <img
                src={`http://localhost:3000/uploads/books/${bookImage || 'placeholder.jpg'}`}
                alt={selectedBook.title}
                className={styles.bookCoverImage}
              />
              <div className={styles.bookInfo}>
                <h3>{selectedBook.title}</h3>
                <p><strong>Автор:</strong> {selectedBook.author}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.noBookSelected}>
            <h2>Выберите книгу для бронирования</h2>
            <p>Перейдите в каталог и нажмите "Забронировать" на интересующей вас книге</p>
          </div>
        )}

        {selectedLocation && (
          <div className={styles.bookingPanel}>
            <div className={styles.selectedLocationInfo}>
              <h3>Выбранная локация</h3>
              <p><strong>{selectedLocation.name}</strong></p>
              <p>{selectedLocation.address}</p>
              <p>{selectedLocation.description}</p>
              <p>Режим работы: {selectedLocation.workingHours}</p>
              <p>Контакты: {selectedLocation.contactInfo}</p>
            </div>
            <div className={styles.bookingActions}>
              {user ? (
                <>
                  <button
                    onClick={handleRequestBook}
                    className={styles.requestBtn}
                    disabled={!selectedBook}
                  >
                    Забронировать книгу
                  </button>
                  <button
                    onClick={() => {
                      setSelectedLocation(null);
                      setSelectedLocationId(null);
                    }}
                    className={styles.changeLocationBtn}
                  >
                    Выбрать другой постамат
                  </button>
                </>
              ) : (
                <div className={styles.authRequired}>
                  <p>Для бронирования книги необходимо авторизоваться</p>
                  <button
                    onClick={() => window.location.href = '/login'}
                    className={styles.loginBtn}
                  >
                    Войти
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {!selectedLocation && selectedBook && (
          <div className={styles.locationHint}>
            <p>💡 Для бронирования выберите постамат на карте или в списке ниже</p>
          </div>
        )}
      </div>

      <div id="map" className={styles.mapContainer}></div>

      {/* Поиск по городам */}
      <div className={styles.searchSection}>
        <div className={styles.searchContainer}>
          <div className={styles.searchGroup}>
            <input
              type="text"
              placeholder="Поиск по городу (например: Оренбург, Москва, Санкт-Петербург)"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className={styles.searchInput}
            />
            <button
              onClick={() => setCityFilter('')}
              className={styles.clearBtn}
            >
              Очистить фильтр
            </button>
          </div>
        </div>
      </div>

      <div className={styles.locationsList}>
        <div className={styles.locationsHeader}>
          <h2>Список постаматов</h2>
          {cityFilter && (
            <p className={styles.filterInfo}>
              Найдено {filteredLocations.length} локаций по запросу "{cityFilter}"
            </p>
          )}
        </div>

        <div className={styles.locationsGrid}>
          {filteredLocations.map((location) => {
            if (!location) return null;

            // Проверка доступности с защитой от null/undefined
            const hasAvailabilityData = selectedBook &&
              availableLocations &&
              Array.isArray(availableLocations) &&
              availableLocations.length > 0;

            const isUnavailable = hasAvailabilityData && !availableLocations.includes(location.id);

            return (
              <div
                key={location.id}
                className={`${styles.locationCard} 
                  ${selectedLocationId === location.id ? styles.selected : ''} 
                  ${isUnavailable ? styles.unavailable : ''}`}
                onClick={() => handleLocationCardClick(location)}
                style={{
                  cursor: isUnavailable ? 'not-allowed' : 'pointer',
                  opacity: isUnavailable ? 0.5 : 1
                }}
              >
                <div className={styles.locationHeader}>
                  <h3>{location.name}</h3>
                  {isUnavailable && (
                    <div className={styles.unavailableBadge}>
                      Книга недоступна
                    </div>
                  )}
                </div>

                <div className={styles.locationDetails}>
                  <div className={styles.locationInfo}>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Адрес:</span>
                      <span className={styles.infoValue}>{location.address}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Режим работы:</span>
                      <span className={styles.infoValue}>{location.workingHours}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>Контакты:</span>
                      <span className={styles.infoValue}>{location.contactInfo}</span>
                    </div>
                  </div>

                  <div className={styles.locationDescription}>
                    <p>{location.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {requestModalVisible && (
        <div className={styles.requestModal}>
          <div className={styles.requestModalContent}>
            <button onClick={handleCloseRequestModal} className={styles.closeBtn}>×</button>
            <BookRequestForm
              book={selectedBook}
              selectedLocationId={selectedLocationId}
              onClose={handleCloseRequestModal}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Maps;