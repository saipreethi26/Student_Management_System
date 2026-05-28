// src/routes/student.js
const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/profile', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') {
        return res.status(401).json({ error: 'Unauthorized: Student session required' });
    }
    try {
        const [student] = await pool.query('SELECT id, name, email, degree FROM students WHERE user_id = ?', [req.session.user.id]);
        if (student.length === 0) {
            return res.status(404).json({ error: 'Student profile not found' });
        }
        res.json(student[0]);
    } catch (error) {
        console.error('Student Profile Query Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/marks', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') {
        return res.status(401).json({ error: 'Unauthorized: Student session required' });
    }
    try {
        const [marks] = await pool.query(`
            SELECT m.marks_obtained, m.total_marks, m.exam_type, s.name AS subject
            FROM marks m
            JOIN subjects s ON m.subject_id = s.id
            WHERE m.student_id = (SELECT id FROM students WHERE user_id = ?)
        `, [req.session.user.id]);
        res.json(marks);
    } catch (error) {
        console.error('Marks Query Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/attendance', async (req, res) => {
  if (!req.session.user || req.session.user.role !== 'student') {
    return res.status(401).json({ error: 'Unauthorized: Student session required' });
  }
  try {
    console.log('Session User:', req.session.user); // Debug session
    const [student] = await pool.query('SELECT id FROM students WHERE user_id = ?', [req.session.user.id]);
    if (student.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    const studentId = student[0].id;

    // Fetch attendance records grouped by subject
    const [attendance] = await pool.query(`
      SELECT a.status, a.date, s.name AS subject
      FROM attendance a
      JOIN subjects s ON a.subject_id = s.id
      WHERE a.student_id = ?
      ORDER BY s.name, a.date
    `, [studentId]);

    // Group attendance by subject
    const subjectAttendance = {};
    attendance.forEach(record => {
      if (!subjectAttendance[record.subject]) {
        subjectAttendance[record.subject] = {
          records: [],
          presentDays: 0,
          absentDays: 0,
          totalDays: 0,
          percentage: 0
        };
      }
      subjectAttendance[record.subject].records.push({
        date: record.date,
        status: record.status
      });
      subjectAttendance[record.subject].totalDays++;
      if (record.status === 'present') {
        subjectAttendance[record.subject].presentDays++;
      } else if (record.status === 'absent') {
        subjectAttendance[record.subject].absentDays++;
      }
    });

    // Calculate percentage for each subject
    Object.keys(subjectAttendance).forEach(subject => {
      const data = subjectAttendance[subject];
      data.percentage = data.totalDays > 0 ? (data.presentDays / data.totalDays) * 100 : 0;
    });

    console.log('Subject-wise Attendance:', subjectAttendance);
    res.json(subjectAttendance);
  } catch (error) {
    console.error('Attendance Query Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;