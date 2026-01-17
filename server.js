const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const path = require('path');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(express.static('.')); // Serve files from root directory
app.use(express.json());

// First connect without database
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'harsh12'
});

// Connect and create database if it doesn't exist
db.connect(err => {
  if (err) throw err;
  console.log("✅ MySQL connected!");

  // Create database if it doesn't exist
  db.query('CREATE DATABASE IF NOT EXISTS student_db', (err) => {
    if (err) throw err;
    console.log("✅ Database created or already exists");
    
    // Use the database
    db.query('USE student_db', (err) => {
      if (err) throw err;
      console.log("✅ Using database student_db");

      // Create students table
      const createStudentsTable = `
        CREATE TABLE IF NOT EXISTS students (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(100),
          email VARCHAR(100)
        )
      `;

      db.query(createStudentsTable, (err) => {
        if (err) throw err;
        console.log("✅ Students table created or exists");

        // Create courses table
        const createCoursesTable = `
          CREATE TABLE IF NOT EXISTS courses (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100),
            description TEXT
          )
        `;

        db.query(createCoursesTable, (err) => {
          if (err) throw err;
          console.log("✅ Courses table created or exists");

          // Create enrollments table
          const createEnrollmentsTable = `
            CREATE TABLE IF NOT EXISTS enrollments (
              id INT AUTO_INCREMENT PRIMARY KEY,
              student_id INT,
              course_id INT,
              FOREIGN KEY (student_id) REFERENCES students(id),
              FOREIGN KEY (course_id) REFERENCES courses(id)
            )
          `;

          db.query(createEnrollmentsTable, (err) => {
            if (err) throw err;
            console.log("✅ Enrollments table created or exists");
          });
        });
      });
    });
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html')); // Updated path
});

// Add Student
app.post('/students', (req, res) => {
  const { name, email } = req.body;
  db.query('INSERT INTO students (name, email) VALUES (?, ?)', [name, email], (err) => {
    if (err) throw err;
    res.redirect('/');
  });
});

// Add Course
app.post('/courses', (req, res) => {
  const { name, description } = req.body;
  db.query('INSERT INTO courses (name, description) VALUES (?, ?)', [name, description], (err) => {
    if (err) throw err;
    res.redirect('/');
  });
});

// Enroll
app.post('/enroll', (req, res) => {
  const { student_id, course_id } = req.body;
  db.query('INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)', [student_id, course_id], (err) => {
    if (err) throw err;
    res.redirect('/');
  });
});

// Get Enrollments
app.get('/enrollments', (req, res) => {
  const sql = `
    SELECT students.name AS student, courses.name AS course
    FROM enrollments
    JOIN students ON enrollments.student_id = students.id
    JOIN courses ON enrollments.course_id = courses.id
  `;
  db.query(sql, (err, results) => {
    if (err) throw err;
    res.json(results);
  });
});

app.get('/enrollments/students', (req, res) => {
  db.query('SELECT id, name FROM students', (err, rows) => {
    if (err) throw err;
    res.json(rows);
  });
});

app.get('/enrollments/courses', (req, res) => {
  db.query('SELECT id, name FROM courses', (err, rows) => {
    if (err) throw err;
    res.json(rows);
  });
});

app.listen(3000, () => console.log('🚀 Server running on http://localhost:3000'));
  