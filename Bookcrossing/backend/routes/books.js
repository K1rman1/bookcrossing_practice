const express = require('express');
const router = express.Router();
const { validateBookCreation, validateBookUpdate } = require('../middleware/validation');
const { authenticateToken, requireOwnership } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const bookController = require('../controllers/bookController');

const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  searchBooks,
  getUserBooks,
  uploadBookCover,
  getAvailableBooks,
  getBooksByLocation,
  getReservedBooks,
  getBookLocations
} = bookController;



// Получение всех книг (публичный доступ)
router.get('/', getAllBooks);

// Поиск книг (публичный доступ)
router.get('/search', searchBooks);

// Получение доступных книг (публичный доступ)
router.get('/available', getAvailableBooks);

// Получение книги по ID (публичный доступ)
router.get('/:id', getBookById);

// Загрузка обложки книги (требуется аутентификация)
router.post('/:id/cover', authenticateToken, upload.single('cover'), bookController.uploadBookCover);

// Создание новой книги (требуется аутентификация)
router.post('/', authenticateToken, validateBookCreation, upload.single('cover'), createBook);

// Обновление книги (требуется аутентификация и права владельца)
router.put('/:id/update', authenticateToken, validateBookUpdate, upload.single('cover'), updateBook);

// Удаление книги (требуется аутентификация и права владельца)
router.delete('/:id', authenticateToken, deleteBook);

// Получение книг пользователя (требуется аутентификация)
router.get('/user/:userId', authenticateToken, getUserBooks);

// Получение книг по локации (требуется аутентификация)
router.get('/location/:locationId', authenticateToken, getBooksByLocation);

// Получение забронированных книг (только для админа)
router.get('/reserved', authenticateToken, getReservedBooks);

// Получение локаций для книги (публичный доступ)
router.get('/:id/locations', getBookLocations);

module.exports = router;
