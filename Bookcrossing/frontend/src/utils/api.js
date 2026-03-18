import axios from 'axios';

// Создаем экземпляр axios с базовыми настройками
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true // Важно: разрешаем отправку кук
});

// Перехватчик запросов для добавления токена авторизации
// Теперь токен автоматически отправляется через куки, не нужно добавлять его вручную
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

// Перехватчик ответов для обработки ошибок
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Обработка ошибок авторизации
    if (error.response?.status === 401) {
      // Закомментировано: больше не удаляем токен из localStorage
      // localStorage.removeItem('token');
      // localStorage.removeItem('user');
      // Можно добавить перенаправление на страницу входа
    }
    return Promise.reject(error);
  }
);

export default api;