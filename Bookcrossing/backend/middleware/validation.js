const Joi = require('joi');

// Схемы валидации для различных запросов

// Валидация регистрации пользователя
const validateUserRegistration = (req, res, next) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(100).required(),
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};

// Валидация входа пользователя
const validateUserLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().required(),
    password: Joi.string().required()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};

// Валидация обновления профиля
const validateUserProfile = (req, res, next) => {
  const schema = Joi.object({
    firstName: Joi.string().min(2).max(50).optional(),
    lastName: Joi.string().min(2).max(50).optional(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]{7,15}$/).optional(),
    address: Joi.string().max(200).optional(),
    avatar: Joi.string().uri().optional()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};

// Валидация создания книги
const validateBookCreation = (req, res, next) => {
  const schema = Joi.object({
    title: Joi.string().min(1).max(200).required(),
    author: Joi.string().min(1).max(100).required(),
    isbn: Joi.string().pattern(/^(?:\d{10}|\d{13})$/).optional(),
    description: Joi.string().max(1000).optional(),
    genre: Joi.string().max(50).optional(),
    publicationYear: Joi.number().integer().min(1000).max(new Date().getFullYear() + 1).optional(),
    condition: Joi.string().valid('отличное', 'хорошее', 'удовлетворительное', 'плохое').optional(),
    status: Joi.string().valid('доступна', 'забронирована', 'нет в наличии').optional(),
    locationId: Joi.number().integer().positive().optional()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};

// Валидация обновления книги
const validateBookUpdate = (req, res, next) => {
  const schema = Joi.object({
    title: Joi.string().min(1).max(200).optional(),
    author: Joi.string().min(1).max(100).optional(),
    isbn: Joi.string().pattern(/^(?:\d{10}|\d{13})$/).optional(),
    description: Joi.string().max(1000).optional(),
    genre: Joi.string().max(50).optional(),
    publicationYear: Joi.number().integer().min(1000).max(new Date().getFullYear() + 1).optional(),
    condition: Joi.string().valid('отличное', 'хорошее', 'удовлетворительное', 'плохое').optional(),
    status: Joi.string().valid('доступна', 'забронирована', 'нет в наличии').optional(),
    locationId: Joi.number().integer().positive().optional()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};

// Валидация создания локации
const validateLocationCreation = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    address: Joi.string().min(5).max(200).required(),
    description: Joi.string().max(500).optional(),
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    workingHours: Joi.string().max(100).optional(),
    contactInfo: Joi.string().max(100).optional()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};

// Валидация создания запроса
const validateRequestCreation = (req, res, next) => {
  const schema = Joi.object({
    bookId: Joi.number().integer().positive().required(),
    message: Joi.string().max(500).optional(),
    pickupLocationId: Joi.number().integer().positive().optional()
  });

  const result = schema.validate(req.body);
  const error = result.error;
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: error.details.map(detail => detail.message)
    });
  }
  next();
};


// Мидлвар для валидации ID запроса
const validateRequestId = (req, res, next) => {
  const id = req.params.id || req.params.requestId;
  
  if (!id) {
    return res.status(400).json({
      success: false,
      message: 'ID запроса обязателен'
    });
  }

  if (typeof id === 'object' || id === '[object Object]') {
    return res.status(400).json({
      success: false,
      message: 'Некорректный формат ID запроса',
      receivedId: id
    });
  }

  const parsedId = parseInt(id);
  if (isNaN(parsedId) || parsedId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'ID должен быть положительным числом'
    });
  }

  req.validatedId = parsedId;
  next();
};

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateUserProfile,
  validateBookCreation,
  validateBookUpdate,
  validateLocationCreation,
  validateRequestCreation,
  validateRequestId
};
