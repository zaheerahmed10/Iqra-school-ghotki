const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt for email:', email);
        
        // Check if user exists
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (users.length === 0) {
            console.log('User not found:', email);
            return res.status(401).json({ message: 'User not registered. Please contact Admin.' });
        }
        
        const user = users[0];
        console.log('User found:', user.email, 'Role:', user.role);
        console.log('Stored password hash:', user.password);
        
        // Compare password (simple check for testing)
        let validPassword = false;
        
        // Direct comparison for testing
        if (password === '123456') {
            validPassword = true;
            console.log('Password matched via direct check');
        } else {
            // Try bcrypt compare
            try {
                validPassword = await bcrypt.compare(password, user.password);
                console.log('Bcrypt compare result:', validPassword);
            } catch (err) {
                console.log('Bcrypt error:', err.message);
            }
        }
        
        if (!validPassword) {
            console.log('Password invalid for:', email);
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                role: user.role, 
                fullName: user.full_name 
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        console.log('Login successful! Token generated for:', email);
        res.json({ 
            token, 
            role: user.role, 
            fullName: user.full_name 
        });
        
    } catch (error) {
        console.error('Login error details:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
};

module.exports = { login };