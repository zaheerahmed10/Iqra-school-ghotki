const db = require('../config/db');

const getDashboard = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const [teachers] = await db.query('SELECT * FROM users WHERE id = ?', [teacherId]);
        const teacher = teachers[0];
        
        // Get assigned class
        const [classes] = await db.query(`
            SELECT class_name, section FROM classes WHERE assigned_teacher_id = ?
        `, [teacherId]);
        
        let assignedClass = null;
        let students = [];
        if (classes.length > 0) {
            assignedClass = classes[0];
            const [studentsList] = await db.query(`
                SELECT id, full_name, roll_number FROM users 
                WHERE role = 'student' AND class = ? AND section = ?
            `, [assignedClass.class_name, assignedClass.section]);
            students = studentsList;
        }
        
        // Check if attendance already submitted today
        const [todayAttendance] = await db.query(`
            SELECT COUNT(*) as count FROM attendance_students 
            WHERE uploaded_by = ? AND date = CURDATE()
        `, [teacherId]);
        
        const attendanceSubmitted = todayAttendance[0].count > 0;
        
        // Teacher's personal attendance
        const [personalAtt] = await db.query(`
            SELECT status FROM attendance_teachers WHERE teacher_id = ?
        `, [teacherId]);
        
        let present = personalAtt.filter(a => a.status === 'present').length;
        let total = personalAtt.length;
        
        res.json({
            teacher: {
                full_name: teacher.full_name,
                nic: teacher.nic,
                subject: teacher.subject,
                class: assignedClass?.class_name,
                section: assignedClass?.section
            },
            assignedClass,
            students,
            attendanceSubmitted,
            isSunday: new Date().getDay() === 0,
            personalAttendance: { present, total, percentage: total > 0 ? ((present/total)*100).toFixed(1) : 0 }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const uploadAttendance = async (req, res) => {
    try {
        const { attendance } = req.body;
        const teacherId = req.user.id;
        
        // Check Sunday
        if (new Date().getDay() === 0) {
            return res.status(400).json({ message: 'Attendance cannot be uploaded on Sunday.' });
        }
        
        // Check if already uploaded
        const [existing] = await db.query(`
            SELECT COUNT(*) as count FROM attendance_students 
            WHERE uploaded_by = ? AND date = CURDATE()
        `, [teacherId]);
        
        if (existing[0].count > 0) {
            return res.status(400).json({ message: 'Attendance already submitted for today.' });
        }
        
        // Insert attendance records
        for (const record of attendance) {
            await db.query(
                'INSERT INTO attendance_students (student_id, date, status, uploaded_by) VALUES (?, CURDATE(), ?, ?)',
                [record.studentId, record.status, teacherId]
            );
        }
        
        res.json({ message: 'Attendance uploaded successfully!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboard, uploadAttendance };