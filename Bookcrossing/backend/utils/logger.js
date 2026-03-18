const { logger } = require('../middleware/error');

// Удобные методы для логирования различных типов сообщений
const log = {
  info: (message, meta = {}) => {
    logger.info(message, meta);
  },
  
  error: (message, meta = {}) => {
    logger.error(message, meta);
  },
  
  warn: (message, meta = {}) => {
    logger.warn(message, meta);
  },
  
  debug: (message, meta = {}) => {
    logger.debug(message, meta);
  },
  
  // Логирование действий пользователя
  userAction: (userId, action, details = {}) => {
    logger.info(`Пользователь ${userId}: ${action}`, {
      userId,
      action,
      ...details,
      timestamp: new Date().toISOString()
    });
  },
  
  // Логирование API запросов
  apiRequest: (req, responseTime) => {
    logger.info(`API запрос: ${req.method} ${req.path}`, {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      responseTime: `${responseTime}ms`,
      timestamp: new Date().toISOString()
    });
  },
  
  // Логирование изменений в базе данных
  dbChange: (table, action, recordId, userId = null) => {
    logger.info(`Изменение в БД: ${table}.${action}`, {
      table,
      action,
      recordId,
      userId,
      timestamp: new Date().toISOString()
    });
  }
};

module.exports = log;