// backend/index.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs');

const app = express();
const port = 3000;
const JWT_SECRET = 'YOUR_SECRET_KEY';

// ตรวจสอบโฟลเดอร์ uploads
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');

// MySQL Pool connection
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // ใส่ password ถ้ามี
  database: 'mydb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Multer config สำหรับ upload avatar
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cors({
  origin: ['http://localhost:5173', 'https://xxx.ngrok.app'], // เพิ่ม origin ถ้าต้องการ
  credentials: true
}));
app.use(bodyParser.json());

// ===================== Signup =====================
app.post('/signup', upload.single('avatar'), async (req, res) => {
  try {
    const { fname, lname, username, password } = req.body;
    const avatar = req.file ? req.file.filename : null;

    // เข้ารหัส password
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = 'INSERT INTO users (fname, lname, username, password, role) VALUES (?, ?, ?, ?, ?)';
    pool.query(sql, [fname, lname, username, hashedPassword, 'user'], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Database insert failed', details: err });
      }
      res.status(201).json({ message: 'User created successfully', userId: result.insertId });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===================== Login =====================
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  pool.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database query failed' });
    }
    if (results.length === 0) return res.status(401).json({ success: false, message: 'User not found' });

    const user = results[0];

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Incorrect password' });

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role || 'user' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      userId: user.id,
      username: user.username,
      role: user.role || 'user',
      token
    });
  });
});

// ===================== Middleware ตรวจสอบ token =====================
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    console.error('JWT error:', err);
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ===================== Middleware ตรวจสอบ admin =====================
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
};

// ===================== CRUD สำหรับ users =====================

// Get all users
app.get('/users', authenticate, isAdmin, (req, res) => {
  pool.query('SELECT id, fname, lname, username, role FROM users', (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error', err });
    }
    res.json(results);
  });
});

// Update user
app.put('/users/:id', authenticate, isAdmin, (req, res) => {
  const { fname, lname, username } = req.body;
  const { id } = req.params;

  pool.query(
    'UPDATE users SET fname = ?, lname = ?, username = ? WHERE id = ?',
    [fname, lname, username, id],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Database error', err });
      }
      res.json({ message: 'User updated successfully' });
    }
  );
});

// Delete user
app.delete('/users/:id', authenticate, isAdmin, (req, res) => {
  const { id } = req.params;

  pool.query('DELETE FROM users WHERE id = ?', [id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Database error', err });
    }
    res.json({ message: 'User deleted successfully' });
  });
});

// ===================== Start server =====================
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
