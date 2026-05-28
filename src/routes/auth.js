const express = require('express');
const pool = require('../db');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password, role } = req.body;
  try {
    const [users] = await pool.query('SELECT * FROM users WHERE email = ? AND password = ? AND role = ?', [email, password, role]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials or role' });
    }
    req.session.user = users[0];
    let redirectUrl;
    if (users[0].role === 'admin') redirectUrl = '/admin_dashboard.html';
    else if (users[0].role === 'student') redirectUrl = '/student_dashboard.html';
    else if (users[0].role === 'faculty') redirectUrl = '/faculty_dashboard.html';
    res.json({ redirectUrl });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ redirectUrl: '/' });
});

module.exports = router;