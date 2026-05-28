const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/students', async (req, res) => {
    try {
        const [students] = await pool.query(`
            SELECT s.id, s.name, s.email, s.degree, u.password
            FROM students s
            JOIN users u ON s.user_id = u.id
        `);
        res.json(students);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/addStudent', async (req, res) => {
    const { student, password } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [student.email, password, 'student']);
        const userId = result.insertId;
        await pool.query('INSERT INTO students (user_id, name, email, degree) VALUES (?, ?, ?, ?)', [userId, student.name, student.email, student.degree]);
        res.json({ status: 'Student added successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/updateStudent', async (req, res) => {
    const { student, password } = req.body;
    try {
        await pool.query('UPDATE students SET name = ?, email = ?, degree = ? WHERE id = ?', [student.name, student.email, student.degree, student.id]);
        if (password) {
            await pool.query('UPDATE users SET email = ?, password = ? WHERE id = (SELECT user_id FROM students WHERE id = ?)', [student.email, password, student.id]);
        } else {
            await pool.query('UPDATE users SET email = ? WHERE id = (SELECT user_id FROM students WHERE id = ?)', [student.email, student.id]);
        }
        res.json({ status: 'Student updated successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/deleteStudent', async (req, res) => {
    const { id } = req.body;
    try {
        const [student] = await pool.query('SELECT user_id FROM students WHERE id = ?', [id]);
        if (student.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        await pool.query('DELETE FROM students WHERE id = ?', [id]);
        await pool.query('DELETE FROM users WHERE id = ?', [student[0].user_id]);
        res.json({ status: 'Student deleted successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/faculty', async (req, res) => {
    try {
        const [faculty] = await pool.query(`
            SELECT f.id, f.name, f.email, f.subject_taught, u.password
            FROM faculty f
            JOIN users u ON f.user_id = u.id
        `);
        res.json(faculty);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/addFaculty', async (req, res) => {
    const { faculty, password } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [faculty.email, password, 'faculty']);
        const userId = result.insertId;
        await pool.query('INSERT INTO faculty (user_id, name, email, subject_taught) VALUES (?, ?, ?, ?)', [userId, faculty.name, faculty.email, faculty.subjectTaught]);
        res.json({ status: 'Faculty added successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/updateFaculty', async (req, res) => {
    const { faculty, password } = req.body;
    try {
        await pool.query('UPDATE faculty SET name = ?, email = ?, subject_taught = ? WHERE id = ?', [faculty.name, faculty.email, faculty.subjectTaught, faculty.id]);
        if (password) {
            await pool.query('UPDATE users SET email = ?, password = ? WHERE id = (SELECT user_id FROM faculty WHERE id = ?)', [faculty.email, password, faculty.id]);
        } else {
            await pool.query('UPDATE users SET email = ? WHERE id = (SELECT user_id FROM faculty WHERE id = ?)', [faculty.email, faculty.id]);
        }
        res.json({ status: 'Faculty updated successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/deleteFaculty', async (req, res) => {
    const { id } = req.body;
    try {
        const [faculty] = await pool.query('SELECT user_id FROM faculty WHERE id = ?', [id]);
        if (faculty.length === 0) {
            return res.status(404).json({ error: 'Faculty not found' });
        }
        await pool.query('DELETE FROM faculty WHERE id = ?', [id]);
        await pool.query('DELETE FROM users WHERE id = ?', [faculty[0].user_id]);
        res.json({ status: 'Faculty deleted successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;