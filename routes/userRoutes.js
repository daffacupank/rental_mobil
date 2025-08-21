const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/cars', userController.getCars);
router.post('/orders', auth('user'), userController.createOrder);
router.get('/orders', auth('user'), userController.getOrderHistory);

module.exports = router;