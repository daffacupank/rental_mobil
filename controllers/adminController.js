const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Admin = require('../models/admin');
const Car = require('../models/car');
const Order = require('../models/order');
const pool = require('../config/database');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findByEmail(email);
        if (!admin) return res.status(400).json({ message: 'Email tidak ditemukan' });

        console.log('Password input:', password);
        console.log('Password db:', admin.password);
        const isMatch = await bcrypt.compare(password, admin.password);
        console.log('isMatch:', isMatch);
        if (!isMatch) return res.status(400).json({ message: 'Password salah' });

        const token = jwt.sign({ id: admin.admin_id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.addCar = async (req, res) => {
    try {
        const { merek, model, tahun, harga_sewa, deskripsi } = req.body;
        const gambar = req.file ? '/uploads/' + req.file.filename : null;
        await Car.create(merek, model, tahun, harga_sewa, deskripsi, gambar);
        res.status(201).json({ message: 'Mobil ditambahkan' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.editCar = async (req, res) => {
    try {
        const { car_id } = req.params;
        const { merek, model, tahun, harga_sewa, deskripsi } = req.body;

        // Ambil data mobil lama
        const oldCar = await Car.findById(car_id);

        // Jika upload gambar baru, pakai gambar baru, jika tidak, pakai gambar lama
        const gambar = req.file ? '/uploads/' + req.file.filename : oldCar.gambar;

        await Car.update(car_id, merek, model, tahun, harga_sewa, deskripsi, gambar);
        res.json({ message: 'Mobil diperbarui' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.deleteCar = async (req, res) => {
    try {
        const { car_id } = req.params;
        await Car.delete(car_id);
        res.json({ message: 'Mobil dihapus' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll();
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { order_id } = req.params;
        const { status } = req.body;
        if (!['pending', 'disewa', 'selesai'].includes(status)) {
            return res.status(400).json({ message: 'Status tidak valid' });
        }

        await Order.updateStatus(order_id, status);
        if (status === 'selesai') {
            const [order] = await pool.query('SELECT car_id FROM Orders WHERE order_id = ?', [order_id]);
            await Car.updateStatus(order[0].car_id, 'tersedia');
        }

        res.json({ message: 'Status pesanan diperbarui' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};