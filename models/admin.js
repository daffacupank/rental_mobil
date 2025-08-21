const pool = require('../config/database');

const Admin = {
    findByEmail: async (email) => {
        const [rows] = await pool.query('SELECT * FROM Admins WHERE email = ?', [email]);
        return rows[0];
    }
};

module.exports = Admin;