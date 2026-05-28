// src/server.js
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/student');
const facultyRoutes = require('./routes/faculty');
const subjectRoutes = require('./routes/subject');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true in production with HTTPS
}));
app.use(express.static(path.join(__dirname, '../public')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/subject', subjectRoutes);

// Serve HTML files
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../public/index.html')));
app.get('/admin_dashboard.html', (req, res) => res.sendFile(path.join(__dirname, '../public/admin_dashboard.html')));
app.get('/admin_manage_students.html', (req, res) => res.sendFile(path.join(__dirname, '../public/admin_manage_students.html')));
app.get('/admin_manage_faculty.html', (req, res) => res.sendFile(path.join(__dirname, '../public/admin_manage_faculty.html')));
app.get('/student_dashboard.html', (req, res) => res.sendFile(path.join(__dirname, '../public/student_dashboard.html')));
app.get('/student_profile.html', (req, res) => res.sendFile(path.join(__dirname, '../public/student_profile.html')));
app.get('/student_marks.html', (req, res) => res.sendFile(path.join(__dirname, '../public/student_marks.html')));
app.get('/student_attendance.html', (req, res) => res.sendFile(path.join(__dirname, '../public/student_attendance.html')));
app.get('/faculty_dashboard.html', (req, res) => res.sendFile(path.join(__dirname, '../public/faculty_dashboard.html')));
app.get('/faculty_profile.html', (req, res) => res.sendFile(path.join(__dirname, '../public/faculty_profile.html')));
app.get('/faculty_upload_marks.html', (req, res) => res.sendFile(path.join(__dirname, '../public/faculty_upload_marks.html')));
app.get('/faculty_mark_attendance.html', (req, res) => res.sendFile(path.join(__dirname, '../public/faculty_mark_attendance.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));