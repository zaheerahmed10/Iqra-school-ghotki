const bcrypt = require('bcrypt');
const db = require('../config/db');

// Add Teacher
const addTeacher = async (req, res) => {
    try {
        const { full_name, nic, email, password, subject, assigned_class, section, employee_id } = req.body;
        
        console.log('📚 Adding Teacher:', { full_name, email, assigned_class, section });
        
        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        // Insert into users table
        const [result] = await db.query(
            `INSERT INTO users (full_name, nic, email, password, subject, class, section, employee_id, role) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'teacher')`,
            [full_name, nic, email, hashedPassword, subject, assigned_class, section, employee_id]
        );
        
        const teacherId = result.insertId;
        console.log('✅ Teacher inserted with ID:', teacherId);
        
        // Also insert into classes table
        await db.query(
            `INSERT INTO classes (class_name, section, assigned_teacher_id) 
             VALUES (?, ?, ?) 
             ON DUPLICATE KEY UPDATE assigned_teacher_id = ?`,
            [assigned_class, section, teacherId, teacherId]
        );
        
        console.log('✅ Class assigned:', assigned_class, section);
        
        res.json({ 
            success: true,
            message: `Teacher ${full_name} added successfully! Password: ${password}`,
            teacherId: teacherId
        });
        
    } catch (error) {
        console.error('❌ Add teacher error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Add Student
const addStudent = async (req, res) => {
    try {
        const { full_name, father_name, roll_number, class: className, section, email, password } = req.body;
        
        console.log('📚 Adding Student:', { full_name, email, className, section });
        
        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        // Insert into users table
        const [result] = await db.query(
            `INSERT INTO users (full_name, father_name, roll_number, class, section, email, password, role) 
             VALUES (?, ?, ?, ?, ?, ?, ?, 'student')`,
            [full_name, father_name, roll_number, className, section, email, hashedPassword]
        );
        
        console.log('✅ Student inserted with ID:', result.insertId);
        
        res.json({ 
            success: true,
            message: `Student ${full_name} added successfully! Password: ${password}`
        });
        
    } catch (error) {
        console.error('❌ Add student error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get All Users
const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT id, full_name, email, role, class, section 
             FROM users 
             WHERE role IN ('student', 'teacher')
             ORDER BY id DESC`
        );
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: error.message });
    }
};

// Delete User
const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Check if user exists
        const [users] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const user = users[0];
        
        // Delete related records
        await db.query('DELETE FROM attendance_students WHERE student_id = ?', [userId]);
        await db.query('DELETE FROM attendance_teachers WHERE teacher_id = ?', [userId]);
        
        // If teacher, remove from classes table
        if (user.role === 'teacher') {
            await db.query('DELETE FROM classes WHERE assigned_teacher_id = ?', [userId]);
        }
        
        // Delete user
        await db.query('DELETE FROM users WHERE id = ?', [userId]);
        
        res.json({ message: 'User deleted successfully!' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Update User
const updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const { full_name, email, class: className, section, role } = req.body;
        
        const [users] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const user = users[0];
        
        // Update users table
        await db.query(
            'UPDATE users SET full_name = ?, email = ?, class = ?, section = ? WHERE id = ?',
            [full_name, email, className, section, userId]
        );
        
        // If teacher, update classes table
        if (role === 'teacher') {
            await db.query(
                `INSERT INTO classes (class_name, section, assigned_teacher_id) 
                 VALUES (?, ?, ?) 
                 ON DUPLICATE KEY UPDATE class_name = ?, section = ?`,
                [className, section, userId, className, section]
            );
        }
        
        res.json({ message: 'User updated successfully!' });
    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Upload Teacher Attendance
const uploadTeacherAttendance = async (req, res) => {
    try {
        const { teacher_id, date, status } = req.body;
        
        const [existing] = await db.query(
            'SELECT * FROM attendance_teachers WHERE teacher_id = ? AND date = ?',
            [teacher_id, date]
        );
        
        if (existing.length > 0) {
            await db.query(
                'UPDATE attendance_teachers SET status = ?, uploaded_by = ? WHERE teacher_id = ? AND date = ?',
                [status, req.user.id, teacher_id, date]
            );
        } else {
            await db.query(
                'INSERT INTO attendance_teachers (teacher_id, date, status, uploaded_by) VALUES (?, ?, ?, ?)',
                [teacher_id, date, status, req.user.id]
            );
        }
        
        res.json({ message: 'Teacher attendance marked successfully!' });
    } catch (error) {
        console.error('Attendance error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addTeacher, addStudent, getAllUsers, uploadTeacherAttendance, deleteUser, updateUser };