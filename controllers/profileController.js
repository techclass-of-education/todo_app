const db = require('../config/db');
const bcrypt = require('bcrypt');

// 1. GET PROFILE DETAILS
exports.getProfile = async (req, res) => {
    try {
        const userId = req.session.userId;
        const [users] = await db.query("SELECT id, name, email, created_at FROM users WHERE id = ?", [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(users[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching profile" });
    }
};

// 2. UPDATE PROFILE (Name & Email)
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { name, email } = req.body;

        await db.query("UPDATE users SET name = ?, email = ? WHERE id = ?", [name, email, userId]);
        
        // Session में नाम अपडेट करें
        req.session.userName = name;

        res.status(200).json({ message: "Profile updated successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error updating profile. Email might already be in use." });
    }
};

// 3. CHANGE PASSWORD
exports.changePassword = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { currentPassword, newPassword } = req.body;

        // 1. Get user from DB
        const [users] = await db.query("SELECT password FROM users WHERE id = ?", [userId]);
        const user = users[0];

        // 2. Check current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Incorrect current password" });
        }

        // 3. Hash new password & update
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);

        res.status(200).json({ message: "Password changed successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error changing password" });
    }
};