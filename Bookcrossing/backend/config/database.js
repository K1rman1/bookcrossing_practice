const { Sequelize } = require('sequelize');
const path = require('path');

// Создаем экземпляр Sequelize с SQLite3
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../database/bookcrossing.db'),
  logging: false, // Отключаем логирование SQL запросов в production
  force: true // Добавляем force: true для пересоздания таблиц при каждом запуске
});

// Тестирование подключения
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Подключение к базе данных SQLite3 установлено успешно');
  } catch (error) {
    console.error('❌ Ошибка подключения к базе данных:', error);
  }
}

module.exports = {
  sequelize,
  testConnection
};