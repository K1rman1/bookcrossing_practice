const { Request, Book, User, Location, BookHistory } = require('../models');
const { Op } = require('sequelize');
const log = require('../utils/logger');

// Получение всех запросов пользователя
const getUserRequests = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Пользователь может видеть только свои запросы
    if (userId != currentUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для просмотра запросов'
      });
    }

    const requests = await Request.findAll({
      where: {
        [Op.or]: [
          { requesterId: userId },
          { ownerId: userId }
        ]
      },
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author', 'status'] },
        { model: User, as: 'requester', attributes: ['id', 'username', 'firstName', 'lastName'] },
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] },
        { model: Location, as: 'pickupLocation', attributes: ['id', 'name', 'address'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: { requests }
    });

  } catch (error) {
    log.error('Ошибка получения запросов пользователя', { error: error.message, userId: req.params.userId });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении запросов',
      error: error.message
    });
  }
};

// Создание нового запроса
const createRequest = async (req, res) => {
  try {
    const { bookId, message, pickupLocationId } = req.body;
    const requesterId = req.user.id;

    // Проверка существования книги
    const book = await Book.findByPk(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    // Проверка, что книга доступна
    if (book.status !== 'доступна') {
      return res.status(400).json({
        success: false,
        message: 'Книга недоступна для запроса'
      });
    }

    // Проверка, что пользователь не запрашивает свою же книгу
    if (book.ownerId === requesterId) {
      return res.status(400).json({
        success: false,
        message: 'Нельзя запросить свою собственную книгу'
      });
    }

    // Проверка существования точки выдачи
    if (pickupLocationId) {
      const location = await Location.findByPk(pickupLocationId);
      if (!location) {
        return res.status(404).json({
          success: false,
          message: 'Точка выдачи не найдена'
        });
      }
    }

    // Проверка, что пользователь не превысил лимит бронирований
    const activeRequests = await Request.count({
      where: {
        requesterId,
        status: { [Op.not]: 'отменено' }
      }
    });

    if (activeRequests >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Вы не можете забронировать более 3 книг одновременно'
      });
    }

    const request = await Request.create({
      bookId,
      requesterId,
      ownerId: book.ownerId,
      status: 'ожидает',
      message,
      pickupLocationId,
      pickupDeadline: new Date(Date.now() + 60 * 60 * 1000) // +1 час
    });

    // Обновляем статус книги на "забронирована"
    await book.update({ status: 'забронирована' });

    // Логируем создание запроса
    log.userAction(requesterId, 'создание запроса', {
      requestId: request.id,
      bookId: book.id,
      bookTitle: book.title
    });

    res.status(201).json({
      success: true,
      message: 'Запрос успешно создан',
      data: { request }
    });

  } catch (error) {
    log.error('Ошибка создания запроса', { error: error.message, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при создании запроса',
      error: error.message
    });
  }
};

// Обновление статуса запроса
const updateRequestStatus = async (req, res) => {
  try {
    // Получаем ID разными способами
    let requestId = req.validatedId || req.params.id || req.params.requestId;
    const { status } = req.body;
    const userId = req.user.id;

    console.log('🔍 Входящие данные:', {
      requestId,
      status,
      userId,
      params: req.params,
      body: req.body,
      url: req.originalUrl
    });

    // ВАЛИДАЦИЯ ID
    if (!requestId) {
      return res.status(400).json({
        success: false,
        message: 'ID запроса не указан'
      });
    }

    // Проверяем, не является ли ID объектом или строкой "[object Object]"
    if (typeof requestId === 'object' || requestId === '[object Object]') {
      return res.status(400).json({
        success: false,
        message: 'Некорректный формат ID запроса',
        receivedId: requestId,
        hint: 'ID должен быть числом или строкой, а не объектом'
      });
    }

    // Проверяем, что ID - число
    const parsedId = parseInt(requestId);
    if (isNaN(parsedId) || parsedId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID запроса должен быть положительным числом',
        receivedId: requestId
      });
    }

    // ВАЛИДАЦИЯ СТАТУСА
    const validStatuses = ['ожидает', 'одобрено', 'отменено'];
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Статус не указан'
      });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Некорректный статус',
        validStatuses: ['ожидает', 'одобрено', 'отменено']
      });
    }

    // Находим запрос
    const request = await Request.findByPk(parsedId, {
      include: [{ model: Book, as: 'book' }]
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: `Запрос с ID ${parsedId} не найден`
      });
    }

    // Проверка прав
    if (req.user.role !== 'admin' && request.ownerId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для изменения статуса этого запроса'
      });
    }

    // Обновляем статус запроса
    await request.update({ status });

    // Обновляем статус книги в зависимости от статуса запроса
    if (request.book) {
      if (status === 'одобрено') {
        await request.book.update({ 
          status: 'забронирована',
          currentUserId: request.requesterId
        });
      } else if (status === 'отменено') {
        await request.book.update({ 
          status: 'доступна',
          currentUserId: null
        });
      }
    }

    // Логируем действие
    log.userAction(userId, 'изменение статуса запроса', { 
      requestId: parsedId, 
      oldStatus: request.status,
      newStatus: status 
    });

    // Получаем обновленный запрос с включениями
    const updatedRequest = await Request.findByPk(parsedId, {
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'status'] },
        { model: User, as: 'requester', attributes: ['id', 'username'] },
        { model: User, as: 'owner', attributes: ['id', 'username'] }
      ]
    });

    res.json({
      success: true,
      message: 'Статус запроса обновлен',
      data: { request: updatedRequest }
    });

  } catch (error) {
    console.error('❌ Ошибка в updateRequestStatus:', error);
    
    log.error('Ошибка обновления статуса запроса', { 
      error: error.message,
      stack: error.stack,
      requestId: req.params.id,
      userId: req.user?.id,
      body: req.body
    });

    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении статуса запроса',
      error: error.message
    });
  }
};

// Отмена запроса
const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await Request.findByPk(id, {
      include: [{ model: Book, as: 'book' }]
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Запрос не найден'
      });
    }

    // Проверка прав доступа (только автор запроса может его отменить)
    if (request.requesterId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для отмены этого запроса'
      });
    }

    // Проверка, что запрос еще не одобрен
    if (request.status === 'одобрено') {
      return res.status(400).json({
        success: false,
        message: 'Нельзя отменить уже одобренный запрос'
      });
    }

    await request.update({ status: 'отменено' });

    // Возвращаем книгу в доступные если она была забронирована
    if (request.Book.status === 'забронирована') {
      await request.Book.update({ status: 'доступна' });
    }

    // Логируем отмену запроса
    log.userAction(userId, 'отмена запроса', {
      requestId: request.id
    });

    res.json({
      success: true,
      message: 'Запрос успешно отменен'
    });

  } catch (error) {
    log.error('Ошибка отмены запроса', { error: error.message, requestId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при отмене запроса',
      error: error.message
    });
  }
};

// Получение активных запросов на книгу
const getBookRequests = async (req, res) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.id;

    // Проверка существования книги
    const book = await Book.findByPk(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Книга не найдена'
      });
    }

    // Проверка прав доступа (только владелец книги может просматривать запросы)
    if (book.ownerId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для просмотра запросов на эту книгу'
      });
    }

    const requests = await Request.findAll({
      where: { bookId, status: { [Op.ne]: 'отменено' } },
      include: [
        { model: User, as: 'requester', attributes: ['id', 'username', 'firstName', 'lastName'] },
        { model: Location, as: 'pickupLocation', attributes: ['id', 'name', 'address'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: { requests }
    });

  } catch (error) {
    log.error('Ошибка получения запросов на книгу', { error: error.message, bookId: req.params.bookId, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении запросов',
      error: error.message
    });
  }
};

// Получение статистики по запросам
const getRequestsStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    if (userId != currentUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для просмотра статистики'
      });
    }

    const totalRequests = await Request.count({ where: { requesterId: userId } });
    const approvedRequests = await Request.count({ where: { requesterId: userId, status: 'одобрено' } });
    const pendingRequests = await Request.count({ where: { requesterId: userId, status: 'ожидает' } });

    const totalOffers = await Request.count({ where: { ownerId: userId } });
    const approvedOffers = await Request.count({ where: { ownerId: userId, status: 'одобрено' } });

    res.json({
      success: true,
      data: {
        stats: {
          totalRequests,
          approvedRequests,
          pendingRequests,
          rejectedRequests: totalRequests - approvedRequests - pendingRequests,
          totalOffers,
          approvedOffers,
          rejectedOffers: totalOffers - approvedOffers
        }
      }
    });

  } catch (error) {
    log.error('Ошибка получения статистики запросов', { error: error.message, userId: req.params.userId });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении статистики',
      error: error.message
    });
  }
};

// Автоматическая отмена просроченных бронирований
const cancelExpiredRequests = async () => {
  try {
    const expiredRequests = await Request.findAll({
      where: {
        status: 'ожидает',
        isCompleted: false,
        pickupDeadline: { [Op.lt]: new Date() } // Прошедший срок
      },
      include: [{ model: Book, as: 'book' }]
    });

    for (const request of expiredRequests) {
      await request.update({ status: 'отменено' });
      if (request.book?.status === 'забронирована') {
        await request.book.update({ status: 'доступна' });
      }
    }

    log.info('Автоматическая отмена просроченных бронирований', { count: expiredRequests.length });

  } catch (error) {
    log.error('Ошибка автоматической отмены бронирований', { error: error.message });
  }
};


// Получение всех бронирований (для админа)
const getAllRequests = async (req, res) => {
  try {
    const requests = await Request.findAll({
      where: { status: { [Op.not]: 'отменено' } },
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author', 'status'] },
        { model: User, as: 'requester', attributes: ['id', 'username', 'firstName', 'lastName'] },
        { model: User, as: 'owner', attributes: ['id', 'username', 'firstName', 'lastName'] },
        { model: Location, as: 'pickupLocation', attributes: ['id', 'name', 'address'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: { requests }
    });

  } catch (error) {
    log.error('Ошибка получения всех бронирований', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении бронирований',
      error: error.message
    });
  }
};

// Подтверждение забора книги админом
const confirmBookPickup = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await Request.findByPk(id, {
      include: [{ model: Book }]
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Запрос не найден'
      });
    }

    // Проверка прав доступа (только админ может подтверждать забор)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нет прав для подтверждения забора книги'
      });
    }

    // Обновляем статус запроса и книги
    await request.update({
      status: 'книга забрана',
      isCompleted: true
    });

    await request.Book.update({
      status: 'нет в наличии'
    });

    // Логируем подтверждение забора
    log.userAction(userId, 'подтверждение забора книги', {
      requestId: request.id,
      bookId: request.bookId
    });

    res.json({
      success: true,
      message: 'Книга успешно подтверждена как забранная',
      data: { request }
    });

  } catch (error) {
    log.error('Ошибка подтверждения забора книги', { error: error.message, requestId: req.params.id, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при подтверждении забора книги',
      error: error.message
    });
  }
};

module.exports = {
  getUserRequests,
  createRequest,
  updateRequestStatus,
  cancelRequest,
  getBookRequests,
  getRequestsStats,
  cancelExpiredRequests,
  getAllRequests,
  confirmBookPickup
}
