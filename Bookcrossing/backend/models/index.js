const { sequelize } = require('../config/database');
const User = require('./User');
const Book = require('./Book');
const Location = require('./Location');
const BookHistory = require('./BookHistory');
const Request = require('./Request');
const Admin = require('./Admin');

// Устанавливаем связи между моделями

// User -> Books (один пользователь может иметь много книг)
User.hasMany(Book, { foreignKey: 'ownerId', as: 'ownedBooks' });
Book.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// User -> Books (текущий владелец книги)
User.hasMany(Book, { foreignKey: 'currentUserId', as: 'currentBooks' });
Book.belongsTo(User, { foreignKey: 'currentUserId', as: 'currentOwner' });

// User -> BookHistory (история действий пользователя с книгами)
User.hasMany(BookHistory, { foreignKey: 'userId', as: 'bookHistory' });
BookHistory.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Book -> BookHistory (история книги)
Book.hasMany(BookHistory, { foreignKey: 'bookId', as: 'history' });
BookHistory.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });


// User -> Request (запросы пользователя)
User.hasMany(Request, { foreignKey: 'requesterId', as: 'requests' });
Request.belongsTo(User, { foreignKey: 'requesterId', as: 'requester' });

// User -> Request (владелец книги в запросе)
User.hasMany(Request, { foreignKey: 'ownerId', as: 'ownedRequests' });
Request.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Book -> Request (запросы на книгу)
Book.hasMany(Request, { foreignKey: 'bookId', as: 'requests' });
Request.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

// Location -> Book (книги в локации)
Location.hasMany(Book, { foreignKey: 'locationId', as: 'books' });
Book.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

// Location -> BookHistory (история в локации)
Location.hasMany(BookHistory, { foreignKey: 'locationId', as: 'history' });
BookHistory.belongsTo(Location, { foreignKey: 'locationId', as: 'location' });

// Location -> Request (точка выдачи в запросе)
Location.hasMany(Request, { foreignKey: 'pickupLocationId', as: 'pickupRequests' });
Request.belongsTo(Location, { foreignKey: 'pickupLocationId', as: 'pickupLocation' });

// User -> Admin (администраторская роль)
User.hasOne(Admin, { foreignKey: 'userId', as: 'adminRole' });
Admin.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Синхронизация базы данных
async function syncDatabase() {
  try {
    await sequelize.sync({ alter: false, force: false }); // Без изменения структуры
    console.log('✅ База данных синхронизирована');
  } catch (error) {
    console.error('❌ Ошибка синхронизации базы данных:', error);
  }
}

module.exports = {
  User,
  Book,
  Location,
  BookHistory,
  Request,
  Admin,
  syncDatabase
};