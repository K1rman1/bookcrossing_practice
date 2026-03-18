const bcrypt = require('bcryptjs');
const { generateToken } = require('../config/jwt');
const { User } = require('../models');
const { hashPassword } = require('../utils/helpers');
const log = require('../utils/logger');

// Регистрация пользователя
const register = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    // Проверка на существование пользователя по email
    const existingUserByEmail = await User.findOne({
      where: { email }
    });

    if (existingUserByEmail) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким email уже существует'
      });
    }

    // Проверка на существование пользователя по username
    const existingUserByUsername = await User.findOne({
      where: { username }
    });

    if (existingUserByUsername) {
      return res.status(409).json({
        success: false,
        message: 'Пользователь с таким никнеймом уже существует'
      });
    }

    // Хэширование пароля
    const hashedPassword = await hashPassword(password);

    // Создание пользователя
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      firstName,
      lastName
    });

    // Логируем создание пользователя
    log.userAction(user.id, 'регистрация', { username: user.username });

    // Генерация JWT токена
    const token = generateToken({ userId: user.id, email: user.email, role: user.role });

    res.status(201).json({
      success: true,
      message: 'Пользователь успешно зарегистрирован',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        },
        token
      }
    });

  } catch (error) {
    log.error('Ошибка регистрации пользователя', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при регистрации',
      error: error.message
    });
  }
};

// Вход пользователя
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Определяем, что ищем: email или username
    let whereCondition;
    if (email.includes('@')) {
      // Если введено что-то похожее на email
      whereCondition = { email };
    } else {
      // Иначе ищем по username
      whereCondition = { username: email };
    }

    // Поиск пользователя по email или username
    const user = await User.findOne({ where: whereCondition });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Неверные учетные данные',
        error: 'Пользователь не найден или неактивен'
      });
    }

    // Проверка пароля
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Неверные учетные данные',
        error: 'Неверный пароль'
      });
    }

    // Генерация JWT токена
    const token = generateToken({ userId: user.id, email: user.email, role: user.role });

    // Устанавливаем токен в куки
    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // Отключаем secure для development
      sameSite: 'lax', // Используем lax для совместимости
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 дней
    });

    // Логируем вход пользователя
    log.userAction(user.id, 'вход', { ip: req.ip });

    res.json({
      success: true,
      message: 'Успешный вход',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          phone: user.phone,
          address: user.address,
          avatar: user.avatar
        }
      }
    });

  } catch (error) {
    log.error('Ошибка входа пользователя', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при входе',
      error: error.message
    });
  }
};

// Выход пользователя
const logout = async (req, res) => {
  try {
    // Очищаем куки с токеном
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    log.userAction(req.user.id, 'выход', { ip: req.ip });

    res.json({
      success: true,
      message: 'Успешный выход'
    });

  } catch (error) {
    log.error('Ошибка выхода пользователя', { error: error.message, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при выходе',
      error: error.message
    });
  }
};

// Получение профиля пользователя
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    res.json({
      success: true,
      data: {
        user
      }
    });

  } catch (error) {
    log.error('Ошибка получения профиля', { error: error.message, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении профиля',
      error: error.message
    });
  }
};

// Обновление профиля пользователя
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address, avatar } = req.body;
    const userId = req.user.id;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Обновление данных
    await user.update({
      firstName: firstName || user.firstName,
      lastName: lastName || user.lastName,
      phone: phone || user.phone,
      address: address || user.address,
      avatar: avatar || user.avatar
    });

    // Логируем изменение профиля
    log.userAction(userId, 'обновление профиля', { fields: Object.keys(req.body) });

    res.json({
      success: true,
      message: 'Профиль успешно обновлен',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          address: user.address,
          avatar: user.avatar,
          role: user.role
        }
      }
    });

  } catch (error) {
    log.error('Ошибка обновления профиля', { error: error.message, userId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении профиля',
      error: error.message
    });
  }
};

// Получение списка пользователей (добавлена новая функция)
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['id', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        users
      }
    });

  } catch (error) {
    log.error('Ошибка получения списка пользователей', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при получении списка пользователей',
      error: error.message
    });
  }
};

// Обновление пользователя админом
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, firstName, lastName, phone, address, role, isActive } = req.body;

    // Проверка, что админ пытается изменить роль самого себя
    if (req.user.id === parseInt(id) && role) {
      return res.status(400).json({
        success: false,
        message: 'Нельзя изменить свою роль'
      });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Обновление данных
    await user.update({
      username: username || user.username,
      email: email || user.email,
      firstName: firstName || user.firstName,
      lastName: lastName || user.lastName,
      phone: phone || user.phone,
      address: address || user.address,
      role: role || user.role,
      isActive: isActive !== undefined ? isActive : user.isActive
    });

    // Логируем изменение данных пользователя админом
    log.userAction(req.user.id, 'обновление данных пользователя', {
      userId: id,
      fields: Object.keys(req.body)
    });

    res.json({
      success: true,
      message: 'Данные пользователя успешно обновлены',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          address: user.address,
          role: user.role,
          isActive: user.isActive
        }
      }
    });

  } catch (error) {
    log.error('Ошибка обновления пользователя админом', { error: error.message, adminId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при обновлении пользователя',
      error: error.message
    });
  }
};

// Удаление пользователя админом
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    // Проверка, что админ не пытается удалить самого себя
    if (adminId === parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: 'Нельзя удалить самого себя'
      });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Проверка, что пользователь не админ (если нужно ограничить удаление админов)
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Нельзя удалить другого администратора'
      });
    }

    // Деактивация пользователя вместо полного удаления
    await user.update({ isActive: false });

    // Логируем удаление пользователя админом
    log.userAction(adminId, 'удаление пользователя', {
      userId: id,
      username: user.username
    });

    res.json({
      success: true,
      message: 'Пользователь успешно удален'
    });

  } catch (error) {
    log.error('Ошибка удаления пользователя админом', { error: error.message, adminId: req.user.id });
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при удалении пользователя',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  getUsers,
  updateUser,
  deleteUser
};
