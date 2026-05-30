const express = require('express');
const { addTeacher, addStudent, getAllUsers, uploadTeacherAttendance, deleteUser, updateUser } = require('../controllers/adminController');
const { protect, roleCheck } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/add-teacher', protect, roleCheck('admin'), addTeacher);
router.post('/add-student', protect, roleCheck('admin'), addStudent);
router.get('/all-users', protect, roleCheck('admin'), getAllUsers);
router.post('/upload-teacher-attendance', protect, roleCheck('admin'), uploadTeacherAttendance);
router.delete('/delete-user/:id', protect, roleCheck('admin'), deleteUser);
router.put('/update-user/:id', protect, roleCheck('admin'), updateUser);

module.exports = router;