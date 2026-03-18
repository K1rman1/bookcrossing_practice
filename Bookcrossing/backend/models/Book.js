const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Book = sequelize.define('Book', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  author: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isbn: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [10, 17] // ISBN-10 или ISBN-13
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  genre: {
    type: DataTypes.STRING,
    allowNull: true
  },
  publicationYear: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1000,
      max: new Date().getFullYear() + 1
    }
  },
  condition: {
    type: DataTypes.ENUM('отличное', 'хорошее', 'удовлетворительное', 'плохое'),
    defaultValue: 'хорошее'
  },
status: {
    type: DataTypes.ENUM('доступна', 'забронирована', 'нет в наличии'),
    defaultValue: 'доступна'
  },
ownerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  isReserved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  currentUserId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  locationId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'locations',
      key: 'id'
    }
  },
  photo: {
    type: DataTypes.STRING,
    allowNull: true,
    set(value) {
      // Преобразуем строку "null" в null значение
      if (value === 'null' || value === 'undefined') {
        this.setDataValue('photo', null);
      } else {
        this.setDataValue('photo', value);
      }
    }
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'books',
  timestamps: true
});

module.exports = Book;