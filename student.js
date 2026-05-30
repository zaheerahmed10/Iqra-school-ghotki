const express = require('express');
const { getDashboard } = require('../controllers/studentController');
const { protect, roleCheck } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/dashboard', protect, roleCheck('student'), getDashboard);

module.exports = router;