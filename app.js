// ==========================================
// 1. STATE & INITIALIZATION
// ==========================================
// Load tasks from localStorage or default to empty array
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all'; // Can be 'all', 'active', or 'completed'

// DOM Selectors
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtonsContainer = document.querySelector('.filter-buttons');

// ==========================================
// 2. CORE CRUD & STATE FUNCTIONS
// ==========================================

// Save to localStorage helper
function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// CREATE: Add new task
function addTodo(text) {
    const newTodo = {
        id: Date.now().toString(), // unique identifier
        text: text,
        completed: false
    };
    todos.push(newTodo);
    saveToLocalStorage();
    render();
}

// UPDATE: Toggle task completion status
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveToLocalStorage();
    render();
}

// UPDATE: Edit task text
function editTodo(id, newText) {
    if (!newText.trim()) return;
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, text: newText };
        }
        return todo;
    });
    saveToLocalStorage();
    render();
}

// DELETE: Remove task
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveToLocalStorage();
    render();
}

// ==========================================
// 3. RENDER / UI REBUILDING
// ==========================================
function render() {
    // Clear current DOM nodes inside the list
    todoList.innerHTML = '';

    // Advanced Filtering Logic
    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'active') return !todo.completed;
        if (currentFilter === 'completed') return todo.completed;
        return true; // 'all'
    });

    // Dynamically build DOM elements
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        // Custom data attribute to assist event delegation
        li.setAttribute('data-id', todo.id);

        li.innerHTML = `
            <span>${todo.text}</span>
            <div class="actions">
                <button class="toggle-btn">${todo.completed ? 'Undo' : 'Done'}</button>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">❌</button>
            </div>
        `;
        todoList.appendChild(li);
    });
}

// ==========================================
// 4. EVENT HANDLERS & DELEGATION
// ==========================================

// Form submit listener (Create)
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo(todoInput.value);
    todoInput.value = '';
});

// DELEGATED EVENT LISTENER: Attaching one listener to the parent UI container
todoList.addEventListener('click', (e) => {
    const target = e.target;
    const todoItem = target.closest('.todo-item');
    if (!todoItem) return;
    
    const id = todoItem.getAttribute('data-id');

    // Handle Toggle Check/Uncheck
    if (target.classList.contains('toggle-btn')) {
        toggleTodo(id);
    }
    
    // Handle Delete
    if (target.classList.contains('delete-btn')) {
        deleteTodo(id);
    }

    // Handle Edit prompt
    if (target.classList.contains('edit-btn')) {
        const currentText = todoItem.querySelector('span').innerText;
        const newText = prompt("Edit your task:", currentText);
        if (newText !== null) {
            editTodo(id, newText);
        }
    }
});

// Filter Button Click Handler
filterButtonsContainer.addEventListener('click', (e) => {
    if (!e.target.classList.contains('filter-btn')) return;

    // Update active visual button class
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Update global filter state and re-render
    currentFilter = e.target.getAttribute('data-filter');
    render();
});

// Initial application render call
render();