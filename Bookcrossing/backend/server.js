const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const cookieParser = require('cookie-parser');

// Загрузка переменных окружения из .env файла
require('dotenv').config();

// Импорт конфигураций
const { sequelize, testConnection } = require('./config/database');
const { syncDatabase } = require('./models');

// Импорт маршрутов
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const locationRoutes = require('./routes/locations');
const requestRoutes = require('./routes/requests');

// Импорт контроллеров
const { cancelExpiredRequests } = require('./controllers/requestController');

// Импорт middleware
const { requestLogger, notFound, errorHandler, handleJoiError, handleSequelizeError } = require('./middleware/error');

const app = express();
const PORT = process.env.PORT || 3000;

// Парсер кук
app.use(cookieParser());

// Настройка CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? [process.env.FRONTEND_URL]
    : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Безопасность
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://geocode-maps.yandex.ru", "https://static-maps.yandex.ru"],
    },
  },
}));

// Лимит запросов
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 10000, // ограничение на 100 запросов на IP
  message: {
    success: false,
    message: 'Слишком много запросов с этого IP, пожалуйста, попробуйте позже.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Логирование запросов
app.use(requestLogger);

// Создаем папку для логов, если ее нет
const fs = require('fs');
const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir);
}

// Инициализация базы данных
async function initializeDatabase() {
  try {
    // Тестирование подключения к базе данных
    await testConnection();

    // Синхронизация базы данных
    await syncDatabase();

    // Создание тестовых данных при первом запуске
    // const { shouldSeed, seedDatabase } = require('./seeds/seedData');
    // if (await shouldSeed()) {
    //   console.log('🌱 Создаем тестовые данные...');
    //   await seedDatabase();
    // } else {
    //   console.log('✅ Тестовые данные уже существуют');
    // }

    console.log('✅ База данных инициализирована');
  } catch (error) {
    console.error('❌ Ошибка инициализации базы данных:', error);
    throw error;
  }
}

// Подключение к базе данных
async function startServer() {
  try {
    // Инициализация базы данных
    await initializeDatabase();

    // Подключение маршрутов
    app.use('/api/auth', authRoutes);
    app.use('/api/books', bookRoutes);
    app.use('/api/locations', locationRoutes);
    app.use('/api/requests', requestRoutes);

// Обслуживание статических файлов с CORS заголовками
app.use('/uploads', (req, res, next) => {
  // Эти заголовки решут проблему NotSameOrigin
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  next();
}, express.static(path.join(__dirname, 'uploads')));
    // Базовый эндпоинт для проверки работоспособности
    app.get('/api', (req, res) => {
      res.json({
        success: true,
        message: 'API работает!',
        endpoints: {
          auth: '/api/auth',
          books: '/api/books',
          locations: '/api/locations',
          requests: '/api/requests'
        }
      });
    });

    // Обработка ошибок Joi
    app.use(handleJoiError);

    // Обработка ошибок Sequelize
    app.use(handleSequelizeError);

    // Обработка 404
    app.use(notFound);

    // Централизованная обработка ошибок
    app.use(errorHandler);

app.listen(PORT, () => {
      console.log(` Сервер запущен на порту ${PORT}`);
      console.log(` API доступен по адресу: http://localhost:${PORT}/api`);
      console.log(` Аутентификация: JWT`);
      console.log(` Yandex Maps API: Интеграция для карт и геокодирования`);
      console.log(` База данных: SQLite3 + Sequelize`);
      console.log(` Тестовые данные: Автоматически создаются при первом запуске`);
      
      // Запуск автоматической отмены просроченных бронирований каждые 5 минут
      setInterval(async () => {
        try {
          await cancelExpiredRequests();
        } catch (error) {
          console.error('Ошибка при автоматической отмене бронирований:', error);
        }
      }, 5 * 60 * 1000); // 60 минут
      
      console.log(' Автоматическая отмена просроченных бронирований запущена (каждые 5 минут)');
    });

  } catch (error) {
    console.error('х Ошибка запуска сервера:', error);
    process.exit(1);
  }
}

// Запуск сервера
startServer();

// Обработка глобальных ошибок
process.on('unhandledRejection', (err) => {
  console.error('х Необработанная ошибка:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('х Необработанное исключение:', err);
  process.exit(1);
});