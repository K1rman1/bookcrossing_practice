const bcrypt = require('bcryptjs');
const { geocodeAddress } = require('../config/yandex-maps');

// Хэширование пароля
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Проверка пароля
const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Генерация случайного пароля (для восстановления)
const generateRandomPassword = (length = 12) => {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
  let password = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  return password;
};

// Форматирование даты
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Проверка валидности email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Проверка валидности телефона
const isValidPhone = (phone) => {
  const phoneRegex = /^[0-9+\-\s()]{7,15}$/;
  return phoneRegex.test(phone);
};

// Очистка пользовательского ввода от потенциально опасных символов
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.replace(/[<>]/g, '');
};

// Проверка прав доступа
const hasPermission = (user, permission) => {
  if (user.role === 'admin') return true;
  
  // Для обычных пользователей можно добавить более сложную логику
  return false;
};

// Расчет расстояния между двумя точками (формула гаверсинусов)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Радиус Земли в километрах
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Поиск ближайших локаций
const findNearbyLocations = (currentLat, currentLon, locations, maxDistance = 10) => {
  return locations
    .map(location => ({
      ...location,
      distance: calculateDistance(currentLat, currentLon, location.latitude, location.longitude)
    }))
    .filter(location => location.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance);
};

// Форматирование размера файла
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Проверка MIME типа файла
const isValidImageType = (mimeType) => {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  return validTypes.includes(mimeType);
};

module.exports = {
  hashPassword,
  comparePassword,
  generateRandomPassword,
  formatDate,
  isValidEmail,
  isValidPhone,
  sanitizeInput,
  hasPermission,
  calculateDistance,
  findNearbyLocations,
  formatFileSize,
  isValidImageType
};