const db = require('../config/db');

const getDashboard = async (req, res) => {
    try {
        const studentId = req.user.id;
        
        // Get student info
        const [students] = await db.query('SELECT * FROM users WHERE id = ?', [studentId]);
        const student = students[0];
        
        // Get attendance summary
        const [attendance] = await db.query(`
            SELECT status, COUNT(*) as count 
            FROM attendance_students 
            WHERE student_id = ? 
            GROUP BY status
        `, [studentId]);
        
        let present = 0, absent = 0, leave = 0, total = 0;
        attendance.forEach(record => {
            if (record.status === 'present') present = record.count;
            if (record.status === 'absent') absent = record.count;
            if (record.status === 'leave') leave = record.count;
            total += record.count;
        });
        
        const totalPercentage = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
        
        // Get current week attendance
        const [currentWeek] = await db.query(`
            SELECT date, status FROM attendance_students 
            WHERE student_id = ? AND date >= DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)
            ORDER BY date DESC
        `, [studentId]);
        
        // Get previous week attendance
        const [prevWeek] = await db.query(`
            SELECT date, status FROM attendance_students 
            WHERE student_id = ? AND date BETWEEN DATE_SUB(CURDATE(), INTERVAL (WEEKDAY(CURDATE())+7) DAY) 
            AND DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)
            ORDER BY date DESC
        `, [studentId]);
        
        res.json({
            student: {
                full_name: student.full_name,
                father_name: student.father_name,
                class: student.class,
                roll_number: student.roll_number,
                section: student.section
            },
            summary: { present, absent, leave, total, percentage: totalPercentage },
            currentWeek,
            previousWeek: prevWeek
        });
    } catch (error) {
        console.error('Student dashboard error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboard };