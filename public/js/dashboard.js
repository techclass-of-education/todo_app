// Axios Base Configuration
axios.defaults.baseURL = 'http://localhost:5000/api';
axios.defaults.withCredentials = true; // Session Cookie भेजने के लिए बहुत ज़रूरी है

// Global State
let todos = [];

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoTableBody = document.getElementById('todoTableBody');
    const recentTodosList = document.getElementById('recentTodosList');
    const addTodoForm = document.getElementById('addTodoForm');
    const logoutBtn = document.getElementById('logoutBtn');
    // Metrics Elements
    const pendingCount = document.getElementById('pendingCount');
    const completedCount = document.getElementById('completedCount');
    const todayCount = document.getElementById('todayCount');
    const totalCount = document.getElementById('totalCount');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    // 1. Fetch All Todos on Page Load
    const fetchTodos = async () => {
        try {
            // alert()
            const response = await axios.get('/todos/');
            // alert()
            todos = response.data;
            // alert()
            renderDashboard();
            // alert()
        } catch (error) {
            // alert()
            console.error("Error fetching todos", error);
            // अगर User Login नहीं है (401 Unauthorized), तो वापस Login पेज पर भेज दें
            if (error.response && error.response.status === 401) {
                window.location.href = 'login.html';
            }
        }
    };

    // 2. Render Full Dashboard (Table, Metrics, Progress Bar)
    const renderDashboard = () => {
        // --- Calculate Metrics ---
        const total = todos.length;
        const completed = todos.filter(t => t.status === 'Completed').length;
        const pending = total - completed;
        
        // Today's Tasks calculation
        const today = new Date().toISOString().split('T')[0];
        const todaysTasks = todos.filter(t => {
            const todoDate = new Date(t.created_at).toISOString().split('T')[0];
            return todoDate === today;
        }).length;

        // Update Metric Cards
        totalCount.innerText = total;
        completedCount.innerText = completed;
        pendingCount.innerText = pending;
        todayCount.innerText = todaysTasks;

        // Update Progress Bar
        const progressPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        progressBar.style.width = `${progressPercentage}%`;
        progressText.innerText = `${progressPercentage}%`;

        // --- Render Table ---
        todoTableBody.innerHTML = '';
        if (todos.length === 0) {
            todoTableBody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No tasks found. Add a new one!</td></tr>`;
        } else {
            todos.forEach(todo => {
                const date = new Date(todo.created_at).toLocaleDateString();
                
                // Badge Colors Logic
                let priorityClass = todo.priority === 'High' ? 'badge-priority-high' : 
                                    (todo.priority === 'Medium' ? 'badge-priority-medium' : 'badge-priority-low');
                let statusClass = todo.status === 'Completed' ? 'badge-status-completed' : 'bg-secondary text-white rounded p-1 px-2';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="fw-medium">${todo.title}</td>
                    <td><span class="${priorityClass} small fw-bold">${todo.priority}</span></td>
                    <td>${date}</td>
                    <td>
                        <span class="${statusClass} small" style="cursor: pointer;" onclick="toggleStatus(${todo.id}, '${todo.status}')">
                            ${todo.status} <i class="bi bi-arrow-repeat ms-1"></i>
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-light text-primary" onclick="editTodo(${todo.id})">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-light text-danger" onclick="deleteTodo(${todo.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                todoTableBody.appendChild(tr);
            });
        }

        // --- Render Recent Todos (Timeline) ---
        recentTodosList.innerHTML = '';
        const recentTodos = todos.slice(0, 5); // सिर्फ ताज़ा 5
        recentTodos.forEach(todo => {
            const timeAgo = new Date(todo.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const div = document.createElement('div');
            div.className = 'timeline-item';
            div.innerHTML = `
                <p class="mb-0 fw-medium text-dark">${todo.title}</p>
                <small class="text-muted">${timeAgo} - <span class="text-${todo.status === 'Completed' ? 'success' : 'warning'}">${todo.status}</span></small>
            `;
            recentTodosList.appendChild(div);
        });
    };

    // 3. Add New Todo
    addTodoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('todoTitle');
        const priorityInput = document.getElementById('todoPriority');

        try {
            const response = await axios.post('/todos', {
                title: titleInput.value,
                priority: priorityInput.value
            });
            
            // नया Todo लिस्ट में सबसे ऊपर जोड़ें और दोबारा Render करें
            todos.unshift(response.data.todo);
            renderDashboard();
            
            // Form Reset करें
            titleInput.value = '';
            priorityInput.value = 'Medium';
        } catch (error) {
            console.error("Error adding todo", error);
            alert("Failed to add Todo!");
        }
    });

    // 4. Logout Logic
    logoutBtn.addEventListener('click', async () => {
        try {
            await axios.post('/auth/logout');
            window.location.href = 'login.html'; // Logout होने पर Login पेज पर भेजें
        } catch (error) {
            console.error("Error logging out", error);
        }
    });

    // Initial Fetch Call
    fetchTodos();
});

// --- Global Functions (Table Actions के लिए) ---

// Toggle Status (Pending <-> Completed)
window.toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    try {
        await axios.put(`/todos/${id}`, { status: newStatus });
        // Local state update करें
        const index = todos.findIndex(t => t.id === id);
        if(index !== -1) {
            todos[index].status = newStatus;
            // Dashboard फिर से Render करने के लिए Event Dispatch करें 
            // (चूँकि यह global function है, हम सीधा fetchTodos कॉल कर सकते हैं, या पेज रीलोड कर सकते हैं)
            window.location.reload(); 
        }
    } catch (error) {
        console.error("Error updating status", error);
        alert("Failed to update status.");
    }
};

// Delete Todo
window.deleteTodo = async (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
        try {
            await axios.delete(`/todos/${id}`);
            // पेज को रीलोड करें ताकि ताज़ा डेटा दिखे (या locally array से splice कर सकते हैं)
            window.location.reload();
        } catch (error) {
            console.error("Error deleting todo", error);
            alert("Failed to delete task.");
        }
    }
};

// Edit Todo (Basic Implementation for now)
window.editTodo = (id) => {
    alert(`Edit feature for Todo ID: ${id} will be implemented in the next module!`);
    // आप यहाँ एक Modal ओपन कर सकते हैं
};