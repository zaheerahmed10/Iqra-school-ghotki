const express = require('express');
const { getDashboard, uploadAttendance } = require('../controllers/teacherController');
const { protect, roleCheck } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/dashboard', protect, roleCheck('teacher'), getDashboard);
router.post('/upload-attendance', protect, roleCheck('teacher'), uploadAttendance);

module.exports = router;