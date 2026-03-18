const { Book, User, Location } = require('../models');
const { Op } = require('sequelize');
const log = require('../utils/logger');

// Получение всех книг (для админа)
const getAllBooks = async (req, res) => {
  try {
    const books = await Book.findAll({
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    res.json({
      success: true,
      data: { books }
    });

  } catch (error) {
    log.error('Ошибка получения всех книг', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении книг',
      error: error.message
    });
  }
};

// Получение доступных книг (для пользователей)
const getAvailableBooks = async (req, res) => {
  try {
    const books = await Book.findAll({
      where: { 
        status: {
          [Op.notIn]: ['забронирована', 'нет в наличии']
        }
      },
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    res.json({
      success: true,
      data: { books }
    });

  } catch (error) {
    log.error('Ошибка получения доступных книг', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении книг',
      error: error.message
    });
  }
};

// Получение книги по ID
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;
    const book = await Book.findByPk(id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ]
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    res.json({
      success: true,
      data: { book }
    });

  } catch (error) {
    log.error('Ошибка получения книги по ID', { error: error.message, bookId: id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении книги',
      error: error.message
    });
  }
};

// Создание новой книги
const createBook = async (req, res) => {
  try {
    const { title, author, isbn, description, genre, publicationYear, condition, status, locationId } = req.body;
    const ownerId = req.user.id;
    let photo = null;

    // Обработка загруженной обложки
    if (req.file) {
      photo = req.file.filename;
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      description,
      genre,
      publicationYear,
      condition,
      ownerId,
      locationId,
      photo
    });

    log.userAction(ownerId, 'создание книги', { 
      bookId: book.id, 
      bookTitle: book.title 
    });

    res.status(201).json({
      success: true,
      message: 'Книга успешно создана',
      data: { book }
    });

  } catch (error) {
    log.error('Ошибка создания книги', { error: error.message, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании книги',
      error: error.message
    });
  }
};

// Обновление книги
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, isbn, description, genre, publicationYear, condition, status, locationId } = req.body;
    const userId = req.user.id;
    let photo = null;

    const book = await Book.findByPk(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    // Проверка прав доступа (только владелец или админ могут редактировать)
    if (book.ownerId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для редактирования этой книги'
      });
    }

    // Обработка загруженной обложки
    if (req.file) {
      photo = req.file.filename;
    }

    await book.update({
      title: title || book.title,
      author: author || book.author,
      isbn: isbn || book.isbn,
      description: description || book.description,
      genre: genre || book.genre,
      publicationYear: publicationYear || book.publicationYear,
      condition: condition || book.condition,
      status: status || book.status,
      locationId: locationId || book.locationId,
      photo: photo || book.photo
    });

    log.userAction(userId, 'обновление книги', { 
      bookId: book.id, 
      bookTitle: book.title 
    });

    res.json({
      success: true,
      message: 'Книга успешно обновлена',
      data: { book }
    });

  } catch (error) {
    log.error('Ошибка обновления книги', { error: error.message, bookId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении книги',
      error: error.message
    });
  }
};

// Удаление книги
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const book = await Book.findByPk(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    // Проверка прав доступа (только владелец или админ могут удалять)
    if (book.ownerId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для удаления этой книги'
      });
    }

    await book.destroy();

    log.userAction(userId, 'удаление книги', { 
      bookId: book.id, 
      bookTitle: book.title 
    });

    res.json({
      success: true,
      message: 'Книга успешно удалена'
    });

  } catch (error) {
    log.error('Ошибка удаления книги', { error: error.message, bookId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении книги',
      error: error.message
    });
  }
};

// Поиск книг
const searchBooks = async (req, res) => {
  try {
    const { query, status } = req.query;

    let where = {};

    // Фильтр по статусу (только для админа или если указан)
    if (status && req.user.role === 'admin') {
      where.status = status;
    } else {
      // Для пользователей показываем только доступные книги (не забронированные)
      where.status = {
        [Op.notIn]: ['забронирована', 'нет в наличии']
      };
    }

    // Поиск по названию, автору или описанию
    if (query) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${query}%` } },
        { author: { [Op.iLike]: `%${query}%` } },
        { description: { [Op.iLike]: `%${query}%` } }
      ];
    }

    const books = await Book.findAll({
      where,
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    res.json({
      success: true,
      data: { books, query }
    });

  } catch (error) {
    log.error('Ошибка поиска книг', { error: error.message, query: req.query.query });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при поиске книг',
      error: error.message
    });
  }
};

// Получение книг по локации
const getBooksByLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    const books = await Book.findAll({
      where: { 
        status: 'доступна',
        locationId 
      },
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    res.json({
      success: true,
      data: { books, locationId }
    });

  } catch (error) {
    log.error('Ошибка получения книг по локации', { error: error.message, locationId: req.params.locationId });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении книг по локации',
      error: error.message
    });
  }
};

// Получение забронированных книг (для админа)
const getReservedBooks = async (req, res) => {
  try {
    const books = await Book.findAll({
      where: { status: 'забронирована' },
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] },
        { model: User, as: 'current', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    res.json({
      success: true,
      data: { books }
    });

  } catch (error) {
    log.error('Ошибка получения забронированных книг', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении забронированных книг',
      error: error.message
    });
  }
};

// Получение локаций для книги
const getBookLocations = async (req, res) => {
  try {
    const { id } = req.params;

    // Проверяем, существует ли книга
    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    // Получаем все локации, где доступна эта книга
    const locations = await Location.findAll({
      include: [
        {
          model: Book,
          as: 'books',
          where: { id: id },
          attributes: []
        }
      ],
      attributes: ['id', 'name', 'address', 'description', 'workingHours', 'contactInfo', 'latitude', 'longitude']
    });

    res.json({
      success: true,
      data: {
        locations: locations
      }
    });
  } catch (error) {
    log.error('Error getting book locations:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении локаций для книги',
      error: error.message
    });
  }
};

// Загрузка обложки книги
const uploadBookCover = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Файл обложки не загружен'
      });
    }

    const book = await Book.findByPk(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    // Проверка прав доступа (только владелец или админ могут загружать обложку)
    if (book.ownerId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для загрузки обложки этой книги'
      });
    }

    const coverFilename = req.file.filename;

    await book.update({
      photo: coverFilename
    });

    log.userAction(userId, 'загрузка обложки книги', { 
      bookId: book.id, 
      bookTitle: book.title,
      coverFilename: coverFilename
    });

    res.json({
      success: true,
      message: 'Обложка книги успешно загружена',
      data: { 
        book: {
          ...book.toJSON(),
          photo: coverFilename
        },
        coverFilename: coverFilename
      }
    });

  } catch (error) {
    log.error('Ошибка загрузки обложки книги', { error: error.message, bookId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при загрузке обложки книги',
      error: error.message
    });
  }
};

// Получение книг пользователя
const getUserBooks = async (req, res) => {
  try {
    const userId = req.params.userId;
    const books = await Book.findAll({
      where: { ownerId: userId },
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    res.json({
      success: true,
      data: { books, userId }
    });

  } catch (error) {
    log.error('Ошибка получения книг пользователя', { error: error.message, userId: req.params.userId });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении книг пользователя',
      error: error.message
    });
  }
};

module.exports = {
  getAllBooks,
  getAvailableBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  searchBooks,
  getUserBooks,
  uploadBookCover,
  getBooksByLocation,
  getReservedBooks,
  getBookLocations
};
