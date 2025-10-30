// ===== STATE MANAGEMENT =====
let todos = [];
let currentFilter = 'all';

// ===== DOM ELEMENTS =====
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const dateInput = document.getElementById('dateInput');
const todoList = document.getElementById('todoList');
const filterButtons = document.querySelectorAll('.btn-filter');
const clearCompletedBtn = document.getElementById('clearCompleted');
const emptyState = document.getElementById('emptyState');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    setMinDate();
    renderTodos();
    updateCounters();
});

// ===== SET MINIMUM DATE =====
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
}

// ===== FORM SUBMISSION =====
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (validateForm()) {
        addTodo();
    }
});

// ===== VALIDATE FORM =====
function validateForm() {
    let isValid = true;
    const todoError = document.getElementById('todoError');
    const dateError = document.getElementById('dateError');
    
    // Reset errors
    todoError.classList.remove('show');
    dateError.classList.remove('show');
    
    // Validate todo input
    if (todoInput.value.trim() === '') {
        todoError.textContent = 'Task description is required';
        todoError.classList.add('show');
        isValid = false;
    }
    
    // Validate date input
    if (dateInput.value === '') {
        dateError.textContent = 'Due date is required';
        dateError.classList.add('show');
        isValid = false;
    }
    
    return isValid;
}

// ===== ADD NEW TODO =====
function addTodo() {
    const todo = {
        id: Date.now(),
        text: todoInput.value.trim(),
        date: dateInput.value,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.push(todo);
    saveTodos();
    renderTodos();
    updateCounters();
    
    // Reset form
    todoForm.reset();
    
    // Show success feedback
    showNotification('Task added successfully!');
}

// ===== TOGGLE TODO COMPLETION =====
function toggleTodo(id) {
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    renderTodos();
    updateCounters();
}

// ===== DELETE TODO =====
function deleteTodo(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        updateCounters();
        showNotification('Task deleted!');
    }
}

// ===== CLEAR COMPLETED TODOS =====
clearCompletedBtn.addEventListener('click', () => {
    const completedCount = todos.filter(todo => todo.completed).length;
    
    if (completedCount === 0) {
        alert('No completed tasks to clear!');
        return;
    }
    
    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
        updateCounters();
        showNotification('Completed tasks cleared!');
    }
});

// ===== FILTER TODOS =====
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update filter
        currentFilter = button.dataset.filter;
        renderTodos();
    });
});

// ===== RENDER TODOS =====
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        emptyState.style.display = 'block';
        todoList.innerHTML = '';
        todoList.appendChild(emptyState);
        return;
    }
    
    emptyState.style.display = 'none';
    
    todoList.innerHTML = filteredTodos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input 
                type="checkbox" 
                class="todo-checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo(${todo.id})"
            >
            <div class="todo-content">
                <div class="todo-text">${escapeHtml(todo.text)}</div>
                <div class="todo-date">
                    📅 ${formatDate(todo.date)}
                </div>
            </div>
            <div class="todo-actions">
                <button class="btn-delete" onclick="deleteTodo(${todo.id})">
                    Delete
                </button>
            </div>
        </div>
    `).join('');
}

// ===== GET FILTERED TODOS =====
function getFilteredTodos() {
    switch(currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// ===== UPDATE COUNTERS =====
function updateCounters() {
    const allCount = todos.length;
    const activeCount = todos.filter(todo => !todo.completed).length;
    const completedCount = todos.filter(todo => todo.completed).length;
    
    document.getElementById('countAll').textContent = allCount;
    document.getElementById('countActive').textContent = activeCount;
    document.getElementById('countCompleted').textContent = completedCount;
}

// ===== FORMAT DATE =====
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// ===== ESCAPE HTML (Prevent XSS) =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== SAVE TODOS TO LOCALSTORAGE =====
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// ===== LOAD TODOS FROM LOCALSTORAGE =====
function loadTodos() {
    try {
        const storedTodos = localStorage.getItem('todos');
        if (storedTodos) {
            todos = JSON.parse(storedTodos);
        }
    } catch (error) {
        console.error('Error loading todos:', error);
        todos = [];
    }
}

// ===== SHOW NOTIFICATION =====
function showNotification(message) {
    console.log('✓ ' + message);
}