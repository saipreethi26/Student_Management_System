// src/routes/faculty.js
const express = require("express");
const pool = require("../db");
const router = express.Router();

router.get("/profile", async (req, res) => {
  if (!req.session.user || req.session.user.role !== "faculty") {
    return res
      .status(401)
      .json({ error: "Unauthorized: Faculty session required" });
  }
  try {
    const [faculty] = await pool.query(
      "SELECT id, name, email, subject_taught FROM faculty WHERE user_id = ?",
      [req.session.user.id]
    );
    if (faculty.length === 0) {
      return res.status(404).json({ error: "Faculty profile not found" });
    }
    res.json(faculty[0]);
  } catch (error) {
    console.error("Faculty Profile Query Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/students", async (req, res) => {
  try {
    const [students] = await pool.query("SELECT id, name, email FROM students");
    res.json(students);
  } catch (error) {
    console.error("Students Query Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/markAttendance", async (req, res) => {
  if (!req.session.user || req.session.user.role !== "faculty") {
    return res.status(401).json({ error: "Unauthorized: Faculty session required" });
  }
  const { subject, date, attendanceData } = req.body;
  try {
    // Validate input
    if (!subject || !date || !attendanceData || !Array.isArray(attendanceData)) {
      return res.status(400).json({ error: "Invalid input: Subject, date, and attendance data are required" });
    }

    // Fetch subject_id based on subject name
    const [subjectResult] = await pool.query(
      "SELECT id FROM subjects WHERE name = ?",
      [subject]
    );
    if (subjectResult.length === 0) {
      return res.status(404).json({ error: "Subject not found" });
    }
    const subjectId = subjectResult[0].id;

    // Insert attendance records for each student
    for (const attendance of attendanceData) {
      if (!attendance.studentId || !attendance.status || !['present', 'absent'].includes(attendance.status)) {
        return res.status(400).json({ error: `Invalid attendance data for student ID ${attendance.studentId}` });
      }
      await pool.query(
        "INSERT INTO attendance (student_id, subject_id, date, status) VALUES (?, ?, ?, ?)",
        [attendance.studentId, subjectId, date, attendance.status]
      );
    }
    res.json({ status: "Attendance marked successfully" });
  } catch (error) {
    console.error("Attendance Query Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/uploadMarks", async (req, res) => {
  if (!req.session.user || req.session.user.role !== "faculty") {
    return res
      .status(401)
      .json({ error: "Unauthorized: Faculty session required" });
  }
  const { subject, examType, studentId, marksObtained, totalMarks } = req.body;
  try {
    const [subjectResult] = await pool.query(
      "SELECT id FROM subjects WHERE name = ?",
      [subject]
    );
    if (subjectResult.length === 0) {
      return res.status(404).json({ error: "Subject not found" });
    }
    const subjectId = subjectResult[0].id;
    const [studentResult] = await pool.query(
      "SELECT id FROM students WHERE id = ?",
      [studentId]
    );
    if (studentResult.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    await pool.query(
      "INSERT INTO marks (student_id, subject_id, exam_type, marks_obtained, total_marks) VALUES (?, ?, ?, ?, ?)",
      [studentId, subjectId, examType, marksObtained, totalMarks]
    );
    res.json({ status: "Marks uploaded successfully" });
  } catch (error) {
    console.error("Marks Query Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
