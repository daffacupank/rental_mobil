const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

router.post('/login', adminController.login);
router.post('/cars', auth('admin'), upload.single('gambar'), adminController.addCar);
router.put('/cars/:car_id', auth('admin'), upload.single('gambar'), adminController.editCar);
router.delete('/cars/:car_id', auth('admin'), adminController.deleteCar);
router.get('/orders', auth('admin'), adminController.getAllOrders);
router.put('/orders/:order_id/status', auth('admin'), adminController.updateOrderStatus);

module.exports = router;