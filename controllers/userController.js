const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Car = require('../models/car');
const Order = require('../models/order');

exports.register = async (req, res) => {
    try {
        const { nama, email, password, no_telepon } = req.body;
        const existingUser = await User.findByEmail(email);
        if (existingUser) return res.status(400).json({ message: 'Email sudah terdaftar' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = await User.create(nama, email, hashedPassword, no_telepon);

        res.status(201).json({ message: 'Registrasi berhasil' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findByEmail(email);
        if (!user) return res.status(400).json({ message: 'Email tidak ditemukan' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Password salah' });

        const token = jwt.sign({ id: user.user_id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.getCars = async (req, res) => {
    try {
        const cars = await Car.findAllAvailable();
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.createOrder = async (req, res) => {
    try {
        const { car_id, tanggal_sewa, tanggal_pengembalian } = req.body;
        const user_id = req.user.id;

        const car = await Car.findById(car_id);
        if (!car || car.status !== 'tersedia') {
            return res.status(400).json({ message: 'Mobil tidak tersedia' });
        }

        const sewaDate = new Date(tanggal_sewa);
        const pengembalianDate = new Date(tanggal_pengembalian);
        if (pengembalianDate <= sewaDate) {
            return res.status(400).json({ message: 'Tanggal pengembalian tidak valid' });
        }

        const diffTime = Math.abs(pengembalianDate - sewaDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const total_harga = car.harga_sewa * diffDays;

        await Order.create(user_id, car_id, tanggal_sewa, tanggal_pengembalian, total_harga);
        await Car.updateStatus(car_id, 'disewa');

        res.status(201).json({ message: 'Pesanan berhasil' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.getOrderHistory = async (req, res) => {
    try {
        const orders = await Order.findByUserId(req.user.id);
        const ordersFixed = orders.map(order => ({
            ...order,
            total_harga: Number(order.total_harga)
        }));
        res.json(ordersFixed);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};