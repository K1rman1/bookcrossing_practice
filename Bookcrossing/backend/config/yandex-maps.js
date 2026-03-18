// Конфигурация Yandex Maps API
const YANDEX_MAPS_API_KEY = process.env.YANDEX_MAPS_API_KEY || '5804b579-8abc-4bbb-bb2d-691f9a2ae541';

// Функция для получения URL статической карты
function getStaticMapUrl(coordinates, zoom = 15, size = '450x300') {
  const [lat, lon] = coordinates;
  return `https://static-maps.yandex.ru/1.x/?l=map&size=${size}&pt=${lon},${lat},pm2blm&z=${zoom}&lang=ru_RU&apikey=${YANDEX_MAPS_API_KEY}`;
}

// Функция для геокодирования адреса в координаты
async function geocodeAddress(address) {
  try {
    const response = await fetch(
      `https://geocode-maps.yandex.ru/1.x/?format=json&geocode=${encodeURIComponent(address)}&apikey=${YANDEX_MAPS_API_KEY}`
    );
    const data = await response.json();
    
    const geoObject = data.response.GeoObjectCollection.featureMember[0];
    if (!geoObject) {
      throw new Error('Адрес не найден');
    }
    
    const coordinates = geoObject.GeoObject.Point.pos.split(' ');
    return {
      lon: parseFloat(coordinates[0]),
      lat: parseFloat(coordinates[1])
    };
  } catch (error) {
    throw new Error(`Ошибка геокодирования: ${error.message}`);
  }
}

module.exports = {
  YANDEX_MAPS_API_KEY,
  getStaticMapUrl,
  geocodeAddress
};