const pool = require('../config/database');

const Order = {
    create: async (user_id, car_id, tanggal_sewa, tanggal_pengembalian, total_harga) => {
        const [result] = await pool.query(
            'INSERT INTO Orders (user_id, car_id, tanggal_sewa, tanggal_pengembalian, total_harga) VALUES (?, ?, ?, ?, ?)',
            [user_id, car_id, tanggal_sewa, tanggal_pengembalian, total_harga]
        );
        return result.insertId;
    },
    findByUserId: async (user_id) => {
        const [rows] = await pool.query(
            'SELECT Orders.*, Cars.merek, Cars.model FROM Orders JOIN Cars ON Orders.car_id = Cars.car_id WHERE Orders.user_id = ? ORDER BY Orders.created_at DESC',
            [user_id]
        );
        return rows;
    },
    findAll: async () => {
        const [rows] = await pool.query(
            'SELECT Orders.*, Users.nama AS user_nama, Cars.merek, Cars.model FROM Orders JOIN Users ON Orders.user_id = Users.user_id JOIN Cars ON Orders.car_id = Cars.car_id ORDER BY Orders.created_at DESC'
        );
        return rows;
    },
    updateStatus: async (order_id, status) => {
        await pool.query('UPDATE Orders SET status = ? WHERE order_id = ?', [status, order_id]);
    }
};

module.exports = Order;