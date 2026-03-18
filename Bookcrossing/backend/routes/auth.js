const express = require('express');
const { validateUserRegistration, validateUserLogin, validateUserProfile } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const { register, login, logout, getProfile, updateProfile, getUsers, updateUser, deleteUser } = require('../controllers/authController');

const router = express.Router();

// Регистрация пользователя
router.post('/register', validateUserRegistration, register);

// Вход пользователя
router.post('/login', validateUserLogin, login);

// Выход пользователя
router.post('/logout', authenticateToken, logout);

// Получение профиля пользователя
router.get('/profile', authenticateToken, getProfile);

// Обновление профиля пользователя
router.put('/profile', authenticateToken, validateUserProfile, updateProfile);

// Получение списка пользователей
router.get('/users', authenticateToken, getUsers);

// Обновление пользователя админом
router.put('/users/:id', authenticateToken, updateUser);

// Удаление пользователя админом
router.delete('/users/:id', authenticateToken, deleteUser);

module.exports = router;
