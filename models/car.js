const pool = require('../config/database');

const Car = {
    findAllAvailable: async () => {
        const [rows] = await pool.query('SELECT * FROM Cars WHERE status = "tersedia"');
        return rows;
    },
    create: async (merek, model, tahun, harga_sewa, deskripsi, gambar) => {
        const [result] = await pool.query(
            'INSERT INTO Cars (merek, model, tahun, harga_sewa, deskripsi, gambar, status) VALUES (?, ?, ?, ?, ?, ?, "tersedia")',
            [merek, model, tahun, harga_sewa, deskripsi, gambar]
        );
        return result.insertId;
    },
    update: async (car_id, merek, model, tahun, harga_sewa, deskripsi, gambar) => {
        await pool.query(
            'UPDATE Cars SET merek = ?, model = ?, tahun = ?, harga_sewa = ?, deskripsi = ?, gambar = ? WHERE car_id = ?',
            [merek, model, tahun, harga_sewa, deskripsi, gambar, car_id]
        );
    },
    delete: async (car_id) => {
        await pool.query('DELETE FROM Cars WHERE car_id = ?', [car_id]);
    },
    findById: async (car_id) => {
        const [rows] = await pool.query('SELECT * FROM Cars WHERE car_id = ?', [car_id]);
        return rows[0];
    },
    updateStatus: async (car_id, status) => {
        await pool.query('UPDATE Cars SET status = ? WHERE car_id = ?', [status, car_id]);
    }
};

module.exports = Car;