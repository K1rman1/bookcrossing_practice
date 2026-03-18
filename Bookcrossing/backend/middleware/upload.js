const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Создаем директорию для загрузок, если она не существует
const uploadDir = 'uploads/books';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Конфигурация multer для загрузки обложек книг
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Генерируем уникальное имя файла
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const fileExtension = path.extname(file.originalname);
    cb(null, `book_${timestamp}_${randomString}${fileExtension}`);
  }
});

// Фильтр для проверки типа файла
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Недопустимый формат файла. Разрешены только JPEG и PNG.'), false);
  }
};

// Настройка multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // Ограничение 5MB
  }
});

module.exports = {
  upload,
  fileFilter
};