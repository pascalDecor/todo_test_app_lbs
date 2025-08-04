class TodoApp {
    constructor() {
        this.currentUser = null;
        this.todos = [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuthStatus();
    }

    bindEvents() {
        const loginTab = document.getElementById('login-tab');
        const registerTab = document.getElementById('register-tab');
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const logoutBtn = document.getElementById('logout-btn');
        const addTodoForm = document.getElementById('add-todo-form');
        const clearCompletedBtn = document.getElementById('clear-completed');

        loginTab.addEventListener('click', () => this.switchAuthTab('login'));
        registerTab.addEventListener('click', () => this.switchAuthTab('register'));
        loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        logoutBtn.addEventListener('click', () => this.handleLogout());
        addTodoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        clearCompletedBtn.addEventListener('click', () => this.clearCompleted());

        document.getElementById('all-filter').addEventListener('click', () => this.setFilter('all'));
        document.getElementById('active-filter').addEventListener('click', () => this.setFilter('active'));
        document.getElementById('completed-filter').addEventListener('click', () => this.setFilter('completed'));
    }

    switchAuthTab(tab) {
        const loginTab = document.getElementById('login-tab');
        const registerTab = document.getElementById('register-tab');
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');

        if (tab === 'login') {
            loginTab.classList.add('active');
            registerTab.classList.remove('active');
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
        } else {
            registerTab.classList.add('active');
            loginTab.classList.remove('active');
            registerForm.classList.remove('hidden');
            loginForm.classList.add('hidden');
        }
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        const users = JSON.parse(localStorage.getItem('todoapp_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('todoapp_current_user', JSON.stringify(user));
            this.showApp();
            this.loadTodos();
        } else {
            alert('Email ou mot de passe incorrect');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm').value;

        if (password !== confirmPassword) {
            alert('Les mots de passe ne correspondent pas');
            return;
        }

        if (password.length < 6) {
            alert('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        const users = JSON.parse(localStorage.getItem('todoapp_users') || '[]');
        
        if (users.find(u => u.email === email)) {
            alert('Un compte existe déjà avec cet email');
            return;
        }

        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password
        };

        users.push(newUser);
        localStorage.setItem('todoapp_users', JSON.stringify(users));
        
        this.currentUser = newUser;
        localStorage.setItem('todoapp_current_user', JSON.stringify(newUser));
        this.showApp();
        this.loadTodos();
    }

    handleLogout() {
        this.currentUser = null;
        this.todos = [];
        localStorage.removeItem('todoapp_current_user');
        this.showAuth();
    }

    checkAuthStatus() {
        const savedUser = localStorage.getItem('todoapp_current_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showApp();
            this.loadTodos();
        } else {
            this.showAuth();
        }
    }

    showAuth() {
        document.getElementById('auth-section').classList.remove('hidden');
        document.getElementById('app-section').classList.add('hidden');
        this.clearAuthForms();
    }

    showApp() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('app-section').classList.remove('hidden');
        document.getElementById('user-name').textContent = this.currentUser.name;
    }

    clearAuthForms() {
        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();
    }

    handleAddTodo(e) {
        e.preventDefault();
        const todoInput = document.getElementById('todo-input');
        const text = todoInput.value.trim();

        if (text) {
            const newTodo = {
                id: Date.now().toString(),
                text,
                completed: false,
                createdAt: new Date().toISOString()
            };

            this.todos.unshift(newTodo);
            this.saveTodos();
            this.renderTodos();
            todoInput.value = '';
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            const newText = prompt('Modifier la tâche:', todo.text);
            if (newText !== null && newText.trim()) {
                todo.text = newText.trim();
                this.saveTodos();
                this.renderTodos();
            }
        }
    }

    deleteTodo(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.renderTodos();
        }
    }

    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;
        if (completedCount > 0 && confirm(`Supprimer ${completedCount} tâche(s) terminée(s) ?`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveTodos();
            this.renderTodos();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById(`${filter}-filter`).classList.add('active');
        
        this.renderTodos();
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    renderTodos() {
        const todosList = document.getElementById('todos-list');
        const filteredTodos = this.getFilteredTodos();

        todosList.innerHTML = '';

        if (filteredTodos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'todo-item';
            emptyMessage.innerHTML = '<div class="todo-text" style="text-align: center; color: #999;">Aucune tâche à afficher</div>';
            todosList.appendChild(emptyMessage);
        } else {
            filteredTodos.forEach(todo => {
                const todoItem = this.createTodoElement(todo);
                todosList.appendChild(todoItem);
            });
        }

        this.updateStats();
    }

    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <div class="todo-text">${this.escapeHtml(todo.text)}</div>
            <div class="todo-actions">
                <button class="btn-edit">Modifier</button>
                <button class="btn-delete">Supprimer</button>
            </div>
        `;

        const checkbox = li.querySelector('.todo-checkbox');
        const editBtn = li.querySelector('.btn-edit');
        const deleteBtn = li.querySelector('.btn-delete');

        checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
        editBtn.addEventListener('click', () => this.editTodo(todo.id));
        deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

        return li;
    }

    updateStats() {
        const totalTodos = this.todos.length;
        const activeTodos = this.todos.filter(t => !t.completed).length;
        const completedTodos = this.todos.filter(t => t.completed).length;

        let statsText;
        if (totalTodos === 0) {
            statsText = 'Aucune tâche';
        } else if (totalTodos === 1) {
            statsText = '1 tâche';
        } else {
            statsText = `${totalTodos} tâches`;
        }

        if (activeTodos > 0 && completedTodos > 0) {
            statsText += ` (${activeTodos} active${activeTodos > 1 ? 's' : ''}, ${completedTodos} terminée${completedTodos > 1 ? 's' : ''})`;
        }

        document.getElementById('todo-count').textContent = statsText;
        
        const clearBtn = document.getElementById('clear-completed');
        clearBtn.style.display = completedTodos > 0 ? 'block' : 'none';
    }

    loadTodos() {
        const savedTodos = localStorage.getItem(`todoapp_todos_${this.currentUser.id}`);
        this.todos = savedTodos ? JSON.parse(savedTodos) : [];
        this.renderTodos();
    }

    saveTodos() {
        localStorage.setItem(`todoapp_todos_${this.currentUser.id}`, JSON.stringify(this.todos));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});