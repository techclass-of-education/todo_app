const db = require('../config/db');

// 1. GET ALL TODOS (लॉगिन यूज़र के लिए)
exports.getTodos = async (req, res) => {
    try {
        const userId = req.session.userId;
        const [todos] = await db.query(
            "SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC", 
            [userId]
        );
        res.status(200).json(todos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching todos" });
    }
};

// 2. ADD A NEW TODO
exports.addTodo = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { title, priority } = req.body; // Dashboard form से title और priority आएगा

        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }

        const [result] = await db.query(
            "INSERT INTO todos (user_id, title, priority, status) VALUES (?, ?, ?, 'Pending')",
            [userId, title, priority || 'Medium']
        );

        // नया बना हुआ Todo वापस भेजें
        const [newTodo] = await db.query("SELECT * FROM todos WHERE id = ?", [result.insertId]);
        
        res.status(201).json({ message: "Todo added successfully!", todo: newTodo[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding todo" });
    }
};

// 3. UPDATE TODO (Status या Priority बदलने के लिए)
exports.updateTodo = async (req, res) => {
    try {
        const userId = req.session.userId;
        const todoId = req.params.id;
        const { status, priority } = req.body;

        // सुनिश्चित करें कि यह Todo उसी यूज़र का है
        const [result] = await db.query(
            "UPDATE todos SET status = COALESCE(?, status), priority = COALESCE(?, priority) WHERE id = ? AND user_id = ?",
            [status, priority, todoId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Todo not found or unauthorized" });
        }

        res.status(200).json({ message: "Todo updated successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error updating todo" });
    }
};

// 4. DELETE TODO
exports.deleteTodo = async (req, res) => {
    try {
        const userId = req.session.userId;
        const todoId = req.params.id;

        const [result] = await db.query(
            "DELETE FROM todos WHERE id = ? AND user_id = ?",
            [todoId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Todo not found or unauthorized" });
        }

        res.status(200).json({ message: "Todo deleted successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error deleting todo" });
    }
};