import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../utils/api';
import UserEditModal from './UserEditModal';
import styles from './Admin.module.css';

const BookEditModal = ({ book, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    genre: '',
    publicationYear: '',
    condition: '',
    status: '',
    locationId: ''
  });
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title || '',
        author: book.author || '',
        isbn: book.isbn || '',
        description: book.description || '',
        genre: book.genre || '',
        publicationYear: book.publicationYear || '',
        condition: book.condition || 'хорошее',
        status: book.status || 'доступна',
        locationId: book.locationId || ''
      });
    }
    fetchLocations();
  }, [book]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const bookData = {
        ...formData,
        publicationYear: formData.publicationYear ? parseInt(formData.publicationYear) : null
      };

      const response = await api.put(`/books/${book.id}/update`, bookData);

      if (response.data.success) {
        onUpdate(response.data.data.book);
        onClose();
      }
    } catch (error) {
      console.error('Error updating book:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !book) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <button className={styles.closeBtn} onClick={onClose}>×</button>
        <h3>Редактировать книгу</h3>
        <form onSubmit={handleSubmit}>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Название:</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>Автор:</label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>ISBN:</label>
              <input
                type="text"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
                placeholder="10 или 13 цифр"
              />
            </div>
            <div className={styles.formGroup}>
              <label>Год издания:</label>
              <input
                type="number"
                name="publicationYear"
                value={formData.publicationYear}
                onChange={handleChange}
                min="1000"
                max={new Date().getFullYear()}
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Жанр:</label>
              <input
                type="text"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Состояние:</label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleChange}
              >
                <option value="отличное">Отличное</option>
                <option value="хорошее">Хорошее</option>
                <option value="удовлетворительное">Удовлетворительное</option>
                <option value="плохое">Плохое</option>
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Статус:</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="доступна">Доступна</option>
                <option value="забронирована">Забронирована</option>
                <option value="нет в наличии">Нет в наличии</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label>Местоположение:</label>
              <select
                name="locationId"
                value={formData.locationId}
                onChange={handleChange}
              >
                <option value="">Выберите место</option>
                {locations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name} - {location.address}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Описание:</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div className={styles.modalActions}>
            <button type="submit" disabled={loading} className={styles.saveBtn}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CreateBookForm = ({ onSuccess }) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    genre: '',
    publicationYear: '',
    condition: 'хорошее',
    locationId: ''
  });
  const [coverFile, setCoverFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    fetchLocations();
  }, []);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    setCoverFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const bookData = {
        ...formData,
        publicationYear: formData.publicationYear ? parseInt(formData.publicationYear) : null
      };

      const response = await api.post('/books', bookData);

      if (response.data.success) {
        const book = response.data.data.book;

        // Если выбрана обложка, загружаем её
        if (coverFile) {
          const formData = new FormData();
          formData.append('cover', coverFile);

          await api.post(`/books/${book.id}/cover`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
        }

        showSuccess('Книга успешно создана');
        // Очистка формы
        setFormData({
          title: '',
          author: '',
          isbn: '',
          description: '',
          genre: '',
          publicationYear: '',
          condition: 'хорошее',
          locationId: ''
        });
        setCoverFile(null);
        onSuccess();
      } else {
        showError(response.data.message || 'Ошибка при создании книги');
      }
    } catch (error) {
      console.error('Error creating book:', error);
      showError('Ошибка при создании книги');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.createBookForm}>
      <h3>Создать новую книгу</h3>
      <form onSubmit={handleSubmit}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Название:</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label>Автор:</label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>ISBN:</label>
            <input
              type="text"
              name="isbn"
              value={formData.isbn}
              onChange={handleChange}
              placeholder="10 или 13 цифр"
            />
          </div>
          <div className={styles.formGroup}>
            <label>Год издания:</label>
            <input
              type="number"
              name="publicationYear"
              value={formData.publicationYear}
              onChange={handleChange}
              min="1000"
              max={new Date().getFullYear()}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Жанр:</label>
            <input
              type="text"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label>Состояние:</label>
            <select
              name="condition"
              value={formData.condition}
              onChange={handleChange}
            >
              <option value="отличное">Отличное</option>
              <option value="хорошее">Хорошее</option>
              <option value="удовлетворительное">Удовлетворительное</option>
              <option value="плохое">Плохое</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>Описание:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Местоположение:</label>
            <select
              name="locationId"
              value={formData.locationId}
              onChange={handleChange}
            >
              <option value="">Выберите место</option>
              {locations.map(location => (
                <option key={location.id} value={location.id}>
                  {location.name} - {location.address}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Обложка:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className={styles.createBtn}>
          {loading ? 'Создание...' : 'Создать книгу'}
        </button>
      </form>
    </div>
  );
};

const RequestEditModal = ({ request, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    status: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (request) {
      setFormData({
        status: request.status || '',
        message: request.message || ''
      });
    }
  }, [request]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put(`/requests/${request.id}/status`, {
        status: formData.status,
        message: formData.message
      });

      if (response.data.success) {
        onUpdate(response.data.data.request);
        onClose();
      }
    } catch (error) {
      console.error('Error updating request:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !request) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <button className={styles.closeBtn} onClick={onClose}>×</button>
        <h3>Редактировать заявку</h3>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label>Статус:</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="">Выберите статус</option>
              <option value="ожидает">Ожидает</option>
              <option value="одобрено">Одобрено</option>
              <option value="отменено">Отменено</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Сообщение:</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows="4"
              placeholder="Введите сообщение для пользователя..."
            />
          </div>

          <div className={styles.modalActions}>
            <button type="submit" disabled={loading} className={styles.saveBtn}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Admin = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState({
    isOpen: false,
    user: null
  });
  const [bookEditModal, setBookEditModal] = useState({
    isOpen: false,
    book: null
  });
  const [requestEditModal, setRequestEditModal] = useState({
    isOpen: false,
    request: null
  });
  const [coverLoading, setCoverLoading] = useState({});
  const [searchUsers, setSearchUsers] = useState('');
  const [searchBooks, setSearchBooks] = useState('');
  const [searchRequests, setSearchRequests] = useState('');

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    try {
      const [usersResponse, booksResponse, requestsResponse] = await Promise.all([
        api.get('/auth/users'),
        api.get('/books'),
        api.get('/requests/admin')
      ]);

      if (usersResponse.data.success) {
        setUsers(usersResponse.data.data.users);
      }
      if (booksResponse.data.success) {
        setBooks(booksResponse.data.data.books);
      }
      if (requestsResponse.data.success) {
        setRequests(requestsResponse.data.data.requests);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchUsers.toLowerCase()) ||
    user.email.toLowerCase().includes(searchUsers.toLowerCase()) ||
    user.role.toLowerCase().includes(searchUsers.toLowerCase())
  );

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchBooks.toLowerCase()) ||
    book.author.toLowerCase().includes(searchBooks.toLowerCase()) ||
    book.genre?.toLowerCase().includes(searchBooks.toLowerCase()) ||
    book.condition.toLowerCase().includes(searchBooks.toLowerCase()) ||
    book.status.toLowerCase().includes(searchBooks.toLowerCase())
  );

  const filteredRequests = requests.filter(request => 
    request.book?.title.toLowerCase().includes(searchRequests.toLowerCase()) ||
    request.requester?.username.toLowerCase().includes(searchRequests.toLowerCase()) ||
    request.owner?.username.toLowerCase().includes(searchRequests.toLowerCase()) ||
    request.status.toLowerCase().includes(searchRequests.toLowerCase())
  );

  const handleEdit = (user) => {
    setEditModal({
      isOpen: true,
      user
    });
  };

  const handleCloseModal = (shouldUpdate) => {
    setEditModal({
      isOpen: false,
      user: null
    });
    if (shouldUpdate) {
      fetchAdminData();
    }
  };

  const handleBookEdit = (book) => {
    setBookEditModal({
      isOpen: true,
      book
    });
  };

  const handleCloseBookModal = () => {
    setBookEditModal({
      isOpen: false,
      book: null
    });
  };

  const handleRequestEdit = (request) => {
    setRequestEditModal({
      isOpen: true,
      request
    });
  };

  const handleCloseRequestModal = () => {
    setRequestEditModal({
      isOpen: false,
      request: null
    });
  };

  const handleRequestUpdate = async (requestId, status, message) => {
    try {
      const response = await api.put(`/requests/${requestId}/status`, {
        status,
        message
      });

      if (response.data.success) {
        setRequests(prev => prev.map(request =>
          request.id === requestId ? { ...request, status, message } : request
        ));
        handleCloseRequestModal();
      }
    } catch (error) {
      console.error('Error updating request:', error);
    }
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту заявку?')) {
      return;
    }

    try {
      const response = await api.delete(`/requests/${requestId}`);
      
      if (response.data.success) {
        setRequests(prev => prev.filter(request => request.id !== requestId));
      }
    } catch (error) {
      console.error('Error deleting request:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя? Это действие нельзя отменить.')) {
      return;
    }

    try {
      const response = await api.delete(`/auth/users/${userId}`);
      
      if (response.data.success) {
        setUsers(prev => prev.filter(user => user.id !== userId));
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту книгу? Это действие нельзя отменить.')) {
      return;
    }

    try {
      // Проверяем наличие связанных заявок
      const requestsResponse = await api.get(`/requests/book/${bookId}`);
      
      if (requestsResponse.data.success && requestsResponse.data.data.requests.length > 0) {
        if (!window.confirm(`На эту книгу есть ${requestsResponse.data.data.requests.length} активных заявок. Отменить их и удалить книгу?`)) {
          return;
        }
        
        // Отменяем все связанные заявки
        for (const request of requestsResponse.data.data.requests) {
          await api.put(`/requests/${request.id}/status`, { status: 'отменено' });
        }
      }

      const response = await api.delete(`/books/${bookId}`);
      
      if (response.data.success) {
        setBooks(prev => prev.filter(book => book.id !== bookId));
      }
    } catch (error) {
      console.error('Error deleting book:', error);
      if (error.response?.status === 500) {
        alert('Не удалось удалить книгу. Возможно, на нее есть активные заявки или другие связи.');
      }
    }
  };

  const handleBookUpdate = (updatedBook) => {
    setBooks(prev => prev.map(book =>
      book.id === updatedBook.id ? updatedBook : book
    ));
  };

  if (loading) {
    return <div className={styles.loading}>Загрузка данных...</div>;
  }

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

  if (!user || user.role !== 'admin') {
    return <div className={styles.admin}>Доступ запрещен</div>;
  }

  return (
    <div className={styles.admin}>
      <div className={styles.adminHeader}>
        <h1>Админ панель</h1>
      </div>
      
      <div className={styles.adminStats}>
        <div className={styles.statCard}>
          <h3>Пользователи</h3>
          <p>{users.length}</p>
        </div>
        <div className={styles.statCard}>
          <h3>Книги</h3>
          <p>{books.length}</p>
        </div>
      </div>
      
      <div className={styles.adminContent}>
        <CreateBookForm onSuccess={fetchAdminData} />

        <div className={styles.section}>
          <h2>Пользователи</h2>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Поиск по пользователям..."
              value={searchUsers}
              onChange={(e) => setSearchUsers(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.usersTable}>
            <table>
              <thead>
                <tr>
                  <th>Никнейм</th>
                  <th>Email</th>
                  <th>Роль</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          onClick={() => handleEdit(user)}
                          className={styles.editBtn}
                        >
                          Редактировать
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className={styles.deleteBtn}
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className={styles.section}>
          <h2>Книги</h2>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Поиск по книгам..."
              value={searchBooks}
              onChange={(e) => setSearchBooks(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.booksTable}>
            <table>
              <thead>
                <tr>
                  <th>Обложка</th>
                  <th>Название</th>
                  <th>Автор</th>
                  <th>Жанр</th>
                  <th>Состояние</th>
                  <th>Статус</th>
                  <th>Владелец</th>
                  <th>Местоположение</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.id}>
                    <td className={styles.coverCell}>
                      {book.photo && book.photo !== 'null' ? (
                        <img src={`http://localhost:3000/uploads/books/${book.photo}`} alt={book.title} className={styles.tableCoverImage} />
                      ) : (
                        <div className={styles.tableCoverPlaceholder}>Нет</div>
                      )}
                    </td>
                    <td>
                      <div className={styles.titleCell}>
                        <strong>{book.title}</strong>
                        {book.isbn && <span className={styles.isbn}>ISBN: {book.isbn}</span>}
                        {book.publicationYear && <span className={styles.year}>Год: {book.publicationYear}</span>}
                      </div>
                    </td>
                    <td>{book.author}</td>
                    <td>{book.genre || 'Не указан'}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[book.condition]}`}>
                        {book.condition}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${book.status === 'доступна' ? styles.available : styles.reserved}`}>
                        {book.status === 'доступна' ? 'Доступна' : book.status === 'забронирована' ? 'Забронирована' : 'Нет в наличии'}
                      </span>
                    </td>
                    <td>{book.owner?.username || 'Неизвестно'}</td>
                    <td>{book.location?.name || 'Не указано'}</td>
                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          onClick={() => handleBookEdit(book)}
                          className={styles.editBtn}
                        >
                          Редактировать
                        </button>
                        <button
                          onClick={() => handleDeleteBook(book.id)}
                          className={styles.deleteBtn}
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.section}>
          <h2>Бронирования</h2>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Поиск по бронированиям..."
              value={searchRequests}
              onChange={(e) => setSearchRequests(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.requestsTable}>
            <table>
              <thead>
                <tr>
                  <th>Книга</th>
                  <th>Запрашивает</th>
                  <th>Владелец</th>
                  <th>Статус</th>
                  <th>Сообщение</th>
                  <th>Точка выдачи</th>
                  <th>Срок выдачи</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <div className={styles.requestBookInfo}>
                        <strong>{request.book?.title}</strong>
                        <span className={styles.requestBookAuthor}>{request.book?.author}</span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.requestUserInfo}>
                        <strong>{request.requester?.username}</strong>
                        <span>{request.requester?.firstName} {request.requester?.lastName}</span>
                      </div>
                    </td>
                    <td>
                      <div className={styles.requestUserInfo}>
                        <strong>{request.owner?.username}</strong>
                        <span>{request.owner?.firstName} {request.owner?.lastName}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[request.status]}`}>
                        {request.status}
                      </span>
                    </td>
                    <td>{request.message || 'Нет сообщения'}</td>
                    <td>{request.pickupLocation?.name || 'Не указано'}</td>
                    <td>
                      {request.pickupDeadline 
                        ? new Date(request.pickupDeadline).toLocaleString('ru-RU')
                        : 'Не указан'
                      }
                    </td>
                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          onClick={() => handleRequestEdit(request)}
                          className={styles.editBtn}
                        >
                          Редактировать
                        </button>
                        <button
                          onClick={() => handleDeleteRequest(request.id)}
                          className={styles.deleteBtn}
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {editModal.isOpen && (
        <UserEditModal
          user={editModal.user}
          isOpen={editModal.isOpen}
          onClose={handleCloseModal}
        />
      )}
      {bookEditModal.isOpen && (
        <BookEditModal
          book={bookEditModal.book}
          isOpen={bookEditModal.isOpen}
          onClose={handleCloseBookModal}
          onUpdate={handleBookUpdate}
        />
      )}
      {requestEditModal.isOpen && (
        <RequestEditModal
          request={requestEditModal.request}
          isOpen={requestEditModal.isOpen}
          onClose={handleCloseRequestModal}
          onUpdate={handleRequestUpdate}
        />
      )}
    </div>
  );
};

export default Admin;
