const winston = require('winston');

// Настройка логирования
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'bookcrossing-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// В production окружении также логируем в консоль
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

// Middleware для логирования запросов
const requestLogger = (req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
};

// Обработка 404 ошибок
const notFound = (req, res, next) => {
  const error = new Error(`Не найдено: ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

// Централизованная обработка ошибок
const errorHandler = (err, req, res, next) => {
  const statusCode = err.status || 500;
  
  // Логируем ошибку
  logger.error(err.message, {
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Не возвращаем stack trace в production
  const errorResponse = {
    success: false,
    message: err.message || 'Произошла внутренняя ошибка сервера',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  };

  res.status(statusCode).json(errorResponse);
};

// Обработка ошибок валидации Joi
const handleJoiError = (err, req, res, next) => {
  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации данных',
      errors: err.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    });
  }
  next(err);
};

// Обработка ошибок Sequelize
const handleSequelizeError = (err, req, res, next) => {
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации данных',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }
  
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Конфликт данных',
      error: 'Запись с такими данными уже существует'
    });
  }
  
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Ошибка ссылочной целостности',
      error: 'Ссылка на несуществующую запись'
    });
  }
  
  next(err);
};

module.exports = {
  logger,
  requestLogger,
  notFound,
  errorHandler,
  handleJoiError,
  handleSequelizeError
};