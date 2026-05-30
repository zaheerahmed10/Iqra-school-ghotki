-- Create Database
CREATE DATABASE IF NOT EXISTS attendance_portal;
USE attendance_portal;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    father_name VARCHAR(100),
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher', 'admin') NOT NULL,
    nic VARCHAR(20),
    employee_id VARCHAR(50),
    roll_number VARCHAR(50),
    class VARCHAR(20),
    section VARCHAR(10),
    subject VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student Attendance table
CREATE TABLE IF NOT EXISTS attendance_students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    date DATE NOT NULL,
    status ENUM('present', 'absent', 'leave') NOT NULL,
    uploaded_by INT,
    FOREIGN KEY (student_id) REFERENCES users(id),
    UNIQUE KEY unique_student_date (student_id, date)
);

-- Teacher Attendance table
CREATE TABLE IF NOT EXISTS attendance_teachers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    date DATE NOT NULL,
    status ENUM('present', 'absent', 'leave') NOT NULL,
    uploaded_by INT,
    FOREIGN KEY (teacher_id) REFERENCES users(id),
    UNIQUE KEY unique_teacher_date (teacher_id, date)
);

-- Classes table
CREATE TABLE IF NOT EXISTS classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    class_name VARCHAR(20) NOT NULL,
    section VARCHAR(10) NOT NULL,
    assigned_teacher_id INT,
    FOREIGN KEY (assigned_teacher_id) REFERENCES users(id),
    UNIQUE KEY unique_class_section (class_name, section)
);

-- Insert sample data
INSERT INTO users (full_name, father_name, email, password, role, roll_number, class, section) VALUES 
('John Student', 'Robert Student', 'student@quest.com', '$2b$10$YourHashedPasswordHere', 'student', 'S001', '10', 'A'),
('Sarah Teacher', 'David Teacher', 'teacher@quest.com', '$2b$10$YourHashedPasswordHere', 'teacher', NULL, '10', 'A'),
('Admin User', 'System', 'admin@quest.com', '$2b$10$YourHashedPasswordHere', 'admin', NULL, NULL, NULL);

-- Note: Use bcrypt to hash 'password123' for testing