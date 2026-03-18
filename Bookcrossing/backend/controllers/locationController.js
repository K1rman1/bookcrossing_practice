const { Book, Location, User } = require('../models'); // Добавьте User
const { Op } = require('sequelize');
const sequelize = require('sequelize'); // Добавьте для getLocationsStats
const log = require('../utils/logger');

// ... остальной код
// Получение всех локаций
const getAllLocations = async (req, res) => {
  try {
    const locations = await Location.findAll({
      include: [
        {
          model: Book,
          as: 'books',
          where: { status: 'доступна' },
          attributes: ['id', 'title', 'author']
        }
      ],
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: { locations }
    });

    // Проверяем результат
    if (!locations || locations.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Локации не найдены'
      });
    }

  } catch (error) {
    log.error('Ошибка получения всех локаций', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении локаций',
      error: error.message
    });
  }
};

// Получение локации по ID
const getLocationById = async (req, res) => {
  try {
    const { id } = req.params;
    const location = await Location.findByPk(id, {
      include: [
        {
          model: Book,
          as: 'books',
          where: { status: 'доступна' },
          attributes: ['id', 'title', 'author']
        }
      ]
    });

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Локация не найдена'
      });
    }

    res.json({
      success: true,
      data: { location }
    });

  } catch (error) {
    log.error('Ошибка получения локации по ID', { error: error.message, locationId: id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении локации',
      error: error.message
    });
  }
};

// Создание новой локации
const createLocation = async (req, res) => {
  try {
    const { name, address, description, latitude, longitude, workingHours, contactInfo } = req.body;
    const userId = req.user.id;

    const location = await Location.create({
      name,
      address,
      description,
      latitude,
      longitude,
      workingHours,
      contactInfo
    });

    log.userAction(userId, 'создание локации', {
      locationId: location.id,
      locationName: location.name
    });

    res.status(201).json({
      success: true,
      message: 'Локация успешно создана',
      data: { location }
    });

  } catch (error) {
    log.error('Ошибка создания локации', { error: error.message, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании локации',
      error: error.message
    });
  }
};

// Обновление локации
const updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, description, latitude, longitude, workingHours, contactInfo } = req.body;
    const userId = req.user.id;

    const location = await Location.findByPk(id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Локация не найдена'
      });
    }

    // Проверка прав доступа (только админ может редактировать)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для редактирования этой локации'
      });
    }

    await location.update({
      name: name || location.name,
      address: address || location.address,
      description: description || location.description,
      latitude: latitude || location.latitude,
      longitude: longitude || location.longitude,
      workingHours: workingHours || location.workingHours,
      contactInfo: contactInfo || location.contactInfo
    });

    log.userAction(userId, 'обновление локации', {
      locationId: location.id,
      locationName: location.name
    });

    res.json({
      success: true,
      message: 'Локация успешно обновлена',
      data: { location }
    });

  } catch (error) {
    log.error('Ошибка обновления локации', { error: error.message, locationId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении локации',
      error: error.message
    });
  }
};

// Удаление локации
const deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const location = await Location.findByPk(id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Локация не найдена'
      });
    }

    // Проверка прав доступа (только админ может удалять)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для удаления этой локации'
      });
    }

    await location.destroy();

    log.userAction(userId, 'удаление локации', {
      locationId: location.id,
      locationName: location.name
    });

    res.json({
      success: true,
      message: 'Локация успешно удалена'
    });

  } catch (error) {
    log.error('Ошибка удаления локации', { error: error.message, locationId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении локации',
      error: error.message
    });
  }
};

// Получение книг в локации с указанием доступности
const getBooksInLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    const books = await Book.findAll({
      where: { locationId },
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ],
      order: [['title', 'ASC']]
    });

    // Проверяем доступность каждой книги
    const booksWithAvailability = await Promise.all(books.map(async (book) => {
      const isAvailable = book.status === 'доступна';
      const isReserved = book.status === 'забронирована';

      return {
        ...book.toJSON(),
        isAvailable,
        isReserved
      };
    }));

    res.json({
      success: true,
      data: { books: booksWithAvailability, locationId }
    });

  } catch (error) {
    log.error('Ошибка получения книг в локации', { error: error.message, locationId: req.params.locationId });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении книг в локации',
      error: error.message
    });
  }
};

// Проверка доступности книги в локации
const checkBookAvailability = async (req, res) => {
  try {
    const { bookId, locationId } = req.params;

    // Проверяем есть ли книга в этой локации
    const book = await Book.findOne({
      where: {
        id: bookId,
        locationId
      },
      include: [
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] }
      ]
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена в этой локации'
      });
    }

    // Проверяем статус книги
    const availability = {
      bookId: book.id,
      title: book.title,
      author: book.author,
      status: book.status,
      isAvailable: book.status === 'доступна',
      isReserved: book.status === 'забронирована',
      locationId: book.locationId
    };

    res.json({
      success: true,
      data: { availability }
    });

  } catch (error) {
    log.error('Ошибка проверки доступности книги', { error: error.message, bookId: req.params.bookId, locationId: req.params.locationId });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при проверке доступности книги',
      error: error.message
    });
  }
};

// Получение статистики по локациям
const getLocationsStats = async (req, res) => {
  try {
    const stats = await Location.findAll({
      attributes: [
        'id',
        'name',
        'address',
        [sequelize.fn('COUNT', sequelize.col('books.id')), 'totalBooks'],
        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN books.status = 'доступна' THEN 1 ELSE 0 END`)), 'availableBooks'],
        [sequelize.fn('SUM', sequelize.literal(`CASE WHEN books.status = 'забронирована' THEN 1 ELSE 0 END`)), 'reservedBooks']
      ],
      include: [
        {
          model: Book,
          as: 'books',
          required: false // LEFT JOIN
        }
      ],
      group: ['Location.id', 'Location.name', 'Location.address'],
      order: [['name', 'ASC']]
    });

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    log.error('Ошибка получения статистики по локациям', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении статистики по локациям',
      error: error.message
    });
  }
};

module.exports = {
  getAllLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  getBooksInLocation,
  checkBookAvailability,
  getLocationsStats
};