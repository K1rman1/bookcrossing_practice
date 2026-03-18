const express = require('express');
const router = express.Router(); // ЭТА СТРОКА БЫЛА ПРОПУЩЕНА!

const locationController = require('../controllers/locationController');
const auth = require('../middleware/auth');

console.log('\n🔍 ДИАГНОСТИКА locations.js:');
console.log('1. locationController тип:', typeof locationController);
console.log('2. locationController.createLocation тип:', typeof locationController.createLocation);
console.log('3. auth тип:', typeof auth);
console.log('4. auth.authenticateToken тип:', typeof auth.authenticateToken);
console.log('5. auth.authenticateToken:', auth.authenticateToken ? 'существует' : 'отсутствует');

// ТЕПЕРЬ router определен и можно использовать

// POST маршрут - используем контроллер
router.post('/', locationController.createLocation);

// Остальные маршруты
router.get('/', locationController.getAllLocations);
router.get('/:id', locationController.getLocationById);
router.put('/:id', locationController.updateLocation);
router.delete('/:id', locationController.deleteLocation);
router.get('/:locationId/books', locationController.getBooksInLocation);
router.get('/:locationId/books/:bookId/availability', locationController.checkBookAvailability);
router.get('/stats/overview', locationController.getLocationsStats);

module.exports = router;