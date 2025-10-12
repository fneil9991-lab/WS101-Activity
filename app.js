const API_BASE = window.location.origin; // Use same origin as the page

// Global variables
let todos = [];
let currentFilter = 'all';
let isLoading = false;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Todo App Initializing...');
    loadTodos();
    
    // Add event listener for Enter key in input field
    document.getElementById('todoInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
});

// Show loading spinner
function showLoading() {
    isLoading = true;
    document.getElementById('loadingSpinner').style.display = 'block';
    document.getElementById('todoList').style.display = 'none';
}

// Hide loading spinner
function hideLoading() {
    isLoading = false;
    document.getElementById('loadingSpinner').style.display = 'none';
    document.getElementById('todoList').style.display = 'block';
}

// Load all todos from the backend API
async function loadTodos() {
    if (isLoading) return;
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE}/todos`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        todos = await response.json();
        renderTodos();
        updateStats();
        
    } catch (error) {
        console.error('Error loading todos:', error);
        showError('Failed to load todos. Please make sure the backend server is running.');
    } finally {
        hideLoading();
    }
}

// Add a new todo
async function addTodo() {
    const input = document.getElementById('todoInput');
    const title = input.value.trim();

    if (!title) {
        showError('Please enter a todo title');
        input.focus();
        return;
    }

    // Disable input during submission
    input.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title,
                completed: false
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        input.value = '';
        await loadTodos(); // Reload the list to get the updated data
        
    } catch (error) {
        console.error('Error adding todo:', error);
        showError('Failed to add todo. Please try again.');
    } finally {
        input.disabled = false;
        input.focus();
    }
}

// Toggle todo completion status
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    try {
        const response = await fetch(`${API_BASE}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: todo.title,
                completed: !todo.completed,
                id: todo.id
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        await loadTodos(); // Reload to get updated state
        
    } catch (error) {
        console.error('Error updating todo:', error);
        showError('Failed to update todo. Please try again.');
    }
}

// Delete a todo
async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this todo?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/todos/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        await loadTodos(); // Reload the list
        
    } catch (error) {
        console.error('Error deleting todo:', error);
        showError('Failed to delete todo. Please try again.');
    }
}

// Clear all completed todos
async function clearCompleted() {
    const completedTodos = todos.filter(todo => todo.completed);
    
    if (completedTodos.length === 0) {
        showError('No completed todos to clear');
        return;
    }

    if (!confirm(`Are you sure you want to clear ${completedTodos.length} completed todo(s)?`)) {
        return;
    }

    try {
        // Delete all completed todos
        const deletePromises = completedTodos.map(todo => 
            fetch(`${API_BASE}/todos/${todo.id}`, { method: 'DELETE' })
        );
        
        await Promise.all(deletePromises);
        await loadTodos(); // Reload the list
        
    } catch (error) {
        console.error('Error clearing completed todos:', error);
        showError('Failed to clear completed todos. Please try again.');
    }
}

// Set the current filter
function setFilter(filter) {
    currentFilter = filter;
    
    // Update active button states
    document.querySelectorAll('.btn-group .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTodos();
}

// Render todos based on current filter
function renderTodos() {
    const todoList = document.getElementById('todoList');
    
    // Filter todos based on current selection
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    // Show appropriate message if no todos
    if (filteredTodos.length === 0) {
        let message = '';
        switch (currentFilter) {
            case 'active':
                message = 'No active todos. Great job!';
                break;
            case 'completed':
                message = 'No completed todos yet.';
                break;
            default:
                message = 'No todos found. Add one above!';
        }
        
        todoList.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="fas fa-clipboard-list fa-3x mb-3 opacity-50"></i>
                <p class="mb-0">${message}</p>
            </div>
        `;
        return;
    }

    // Render the todo list
    todoList.innerHTML = filteredTodos.map(todo => `
        <div class="list-group-item todo-item d-flex justify-content-between align-items-center py-3">
            <div class="form-check mb-0">
                <input class="form-check-input" type="checkbox" 
                       ${todo.completed ? 'checked' : ''} 
                       onchange="toggleTodo(${todo.id})"
                       id="todo-${todo.id}">
                <label class="form-check-label ${todo.completed ? 'completed' : ''}" for="todo-${todo.id}">
                    ${escapeHtml(todo.title)}
                </label>
            </div>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteTodo(${todo.id})" title="Delete todo">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

// Update statistics and UI state
function updateStats() {
    const totalTodos = todos.length;
    const activeTodos = todos.filter(todo => !todo.completed).length;
    const completedTodos = totalTodos - activeTodos;
    
    // Update counter
    document.getElementById('todoCount').textContent = 
        `${activeTodos} item${activeTodos !== 1 ? 's' : ''} left`;
    
    // Show/hide clear button
    const clearButton = document.getElementById('clearButton');
    if (completedTodos > 0) {
        clearButton.style.display = 'block';
    } else {
        clearButton.style.display = 'none';
    }
}

// Show error message
function showError(message) {
    // Simple error display - you can enhance this with a proper toast notification
    alert('Error: ' + message);
}

// Utility function to escape HTML (prevent XSS)
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}