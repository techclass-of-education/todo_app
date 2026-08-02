// middleware/auth.js

module.exports = (req, res, next) => {
    // चेक करें कि session में userId मौजूद है या नहीं
    if (!req.session.userId) {
        return res.status(401).json({ message: "Unauthorized access. Please login first." });
    }
    // अगर लॉगिन है, तो request को आगे (Controller की तरफ) जाने दें
    next();
};