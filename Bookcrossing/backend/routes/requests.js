const express = require('express');
const { validateRequestCreation, validateRequestId } = require('../middleware/validation');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { 
  getUserRequests, 
  createRequest, 
  updateRequestStatus, 
  cancelRequest, 
  getBookRequests, 
  getRequestsStats,
  cancelExpiredRequests,
  getAllRequests,
  confirmBookPickup
} = require('../controllers/requestController');

const router = express.Router();

// Получение всех запросов пользователя (требуется аутентификация)
router.get('/user/:userId', authenticateToken, getUserRequests);

// Создание нового запроса (требуется аутентификация)
router.post('/', authenticateToken, validateRequestCreation, createRequest);

// Обновление статуса запроса (требуется аутентификация)
router.patch('/:id/status', authenticateToken, updateRequestStatus);
router.put('/:id/status', authenticateToken, updateRequestStatus);

// Отмена запроса (требуется аутентификация)
router.put('/:id/cancel', authenticateToken, cancelRequest);

// Обновление статуса запроса (требуется аутентификация) - оба варианта маршрутов
router.put('/:id', authenticateToken, validateRequestId, updateRequestStatus);
router.put('/:id/status', authenticateToken, validateRequestId, updateRequestStatus);

// Получение активных запросов на книгу (требуется аутентификация)
router.get('/book/:bookId', authenticateToken, getBookRequests);

// Получение статистики по запросам (требуется аутентификация)
router.get('/user/:userId/stats', authenticateToken, getRequestsStats);

// Получение всех бронирований (только для админа)
router.get('/admin', authenticateToken, requireAdmin, getAllRequests);

// Подтверждение забора книги админом (только для админа)
router.put('/:id/confirm', authenticateToken, requireAdmin, confirmBookPickup);

// Автоматическая отмена просроченных бронирований (только для админа)
router.post('/cancel-expired', authenticateToken, requireAdmin, cancelExpiredRequests);

// Удаление запроса (только для админа)
router.delete('/:id', authenticateToken, requireAdmin, cancelRequest);

module.exports = router;
