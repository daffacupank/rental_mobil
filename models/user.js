const pool = require('../config/database');

const User = {
    create: async (nama, email, password, no_telepon) => {
        const [result] = await pool.query(
            'INSERT INTO Users (nama, email, password, no_telepon) VALUES (?, ?, ?, ?)',
            [nama, email, password, no_telepon]
        );
        return result.insertId;
    },
    findByEmail: async (email) => {
        const [rows] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
        return rows[0];
    }
};

module.exports = User;