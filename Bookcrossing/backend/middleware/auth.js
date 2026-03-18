const { verifyToken } = require('../config/jwt');
const { User } = require('../models');

// Middleware для аутентификации пользователя по JWT токену из кук
const authenticateToken = async (req, res, next) => {
  // Сначала пробуем получить токен из заголовка Authorization
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  // Если токен не найден в заголовке, пробуем получить из кук
  if (!token && req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Требуется аутентификация',
      error: 'Отсутствует токен доступа'
    });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findByPk(decoded.userId);
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Неверный токен',
        error: 'Пользователь не найден или неактивен'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Недействительный токен',
      error: error.message
    });
  }
};

// Middleware для проверки прав администратора
const requireAdmin = async (req, res, next) => {
  try {
    // Сначала проверяем аутентификацию
    await authenticateToken(req, res, () => {
      // Если пользователь аутентифицирован, проверяем права
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Доступ запрещен',
          error: 'Требуются права администратора'
        });
      }
      next();
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Требуется аутентификация',
      error: error.message
    });
  }
};

// Middleware для проверки владельца ресурса
const requireOwnership = (resourceType) => {
  return async (req, res, next) => {
    try {
      await authenticateToken(req, res, async () => {
        const userId = req.user.id;
        const resourceId = req.params.id || req.params.bookId || req.params.requestId;
        
        let isOwner = false;

        switch (resourceType) {
          case 'book':
            const book = await require('../models').Book.findByPk(resourceId);
            isOwner = book && (book.ownerId === userId || book.currentUserId === userId);
            break;
          
          case 'request':
            const request = await require('../models').Request.findByPk(resourceId);
            isOwner = request && (request.requesterId === userId || request.ownerId === userId);
            break;
          
          
          case 'location':
            // Для локаций может быть более сложная логика прав
            isOwner = true; // Пока разрешаем всем
            break;
          
          default:
            isOwner = false;
        }

        if (!isOwner) {
          return res.status(403).json({
            success: false,
            message: 'Доступ запрещен',
            error: 'Вы не являетесь владельцем этого ресурса'
          });
        }

        next();
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Требуется аутентификация',
        error: error.message
      });
    }
  };
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireOwnership
};