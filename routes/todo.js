const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');
const authMiddleware = require('../middleware/auth'); // Auth middleware import किया

// सभी Routes पर authMiddleware लगाएँ ताकि बिना लॉगिन कोई एक्सेस न कर सके
router.use(authMiddleware);

// Routes
router.get('/', todoController.getTodos);           // GET /api/todos
router.post('/', todoController.addTodo);           // POST /api/todos
router.put('/:id', todoController.updateTodo);      // PUT /api/todos/:id
router.delete('/:id', todoController.deleteTodo);   // DELETE /api/todos/:id

module.exports = router;