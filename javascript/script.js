// =====================================================
// TO-DO LIST APPLICATION - FULL LOGIC WITH DOM
// =====================================================

// DOM Elements - using querySelector
const taskInput = document.querySelector('#taskInput');
const addBtn = document.querySelector('#addBtn');
const tasksList = document.querySelector('#tasksList');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.querySelector('#clearBtn');
const taskCount = document.querySelector('#taskCount');
const completedCount = document.querySelector('#completedCount');

// Application State
let tasks = [];
let currentFilter = 'all';

// =====================================================
// 1. INITIALIZE APP & LOAD DATA FROM LOCALSTORAGE
// =====================================================
function initApp() {
    loadTasks();
    renderTasks();
    attachEventListeners();
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// =====================================================
// 2. ADD TASK FUNCTIONALITY
// =====================================================
function addTask() {
    const taskText = taskInput.value.trim();

    // Validation - check if input is empty
    if (taskText === '') {
        taskInput.focus();
        taskInput.style.borderColor = '#f44336';
        setTimeout(() => {
            taskInput.style.borderColor = '#e0e0e0';
        }, 500);
        return;
    }

    // Create task object
    const newTask = {
        id: Date.now(), // Unique ID using timestamp
        text: taskText,
        completed: false,
        createdAt: new Date().toLocaleString()
    };

    // Add to tasks array
    tasks.push(newTask);
    
    // Save to localStorage
    saveTasks();
    
    // Clear input
    taskInput.value = '';
    taskInput.focus();
    
    // Re-render tasks
    renderTasks();
    
    // Show success animation
    addBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        addBtn.style.transform = 'scale(1)';
    }, 200);
}

// =====================================================
// 3. RENDER TASKS ON PAGE
// =====================================================
function renderTasks() {
    // Filter tasks based on current filter
    const filteredTasks = getFilteredTasks();

    // Clear tasks container
    tasksList.innerHTML = '';

    // If no tasks, show empty state
    if (filteredTasks.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        
        if (currentFilter === 'all') {
            emptyState.innerHTML = '<p>📝 No tasks yet. Add one to get started!</p>';
        } else if (currentFilter === 'active') {
            emptyState.innerHTML = '<p>✅ No active tasks. Great job!</p>';
        } else {
            emptyState.innerHTML = '<p>📋 No completed tasks yet.</p>';
        }
        
        tasksList.appendChild(emptyState);
        updateStats();
        return;
    }

    // Create task items
    filteredTasks.forEach(task => {
        const taskItem = createTaskElement(task);
        tasksList.appendChild(taskItem);
    });

    // Update statistics
    updateStats();
}

// =====================================================
// 4. CREATE TASK HTML ELEMENT (PARENT-CHILD DOM)
// =====================================================
function createTaskElement(task) {
    // Parent container - task-item
    const taskItem = document.createElement('div');
    taskItem.className = 'task-item';
    taskItem.setAttribute('data-task-id', task.id);

    // Add completed class if task is completed
    if (task.completed) {
        taskItem.classList.add('completed');
    }

    // Create checkbox (child)
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTaskComplete(task.id));

    // Create task text span (child)
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    // Create action buttons container (child)
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'task-actions';

    // Create edit button (grandchild)
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = '✏️ Edit';
    editBtn.addEventListener('click', () => startEditTask(task.id, taskItem));

    // Create delete button (grandchild)
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '🗑️ Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id, taskItem));

    // Append buttons to actions container
    actionsContainer.appendChild(editBtn);
    actionsContainer.appendChild(deleteBtn);

    // Append all children to task-item (parent)
    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskText);
    taskItem.appendChild(actionsContainer);

    return taskItem;
}

// =====================================================
// 5. TOGGLE TASK COMPLETION
// =====================================================
function toggleTaskComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// =====================================================
// 6. START EDITING TASK
// =====================================================
function startEditTask(taskId, taskElement) {
    // Find task
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Get text span (child of taskElement parent)
    const textSpan = taskElement.querySelector('.task-text');
    const actionsContainer = taskElement.querySelector('.task-actions');

    // Create edit input
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = task.text;

    // Create save button
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = '✓ Save';

    // Create cancel button
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = '✗ Cancel';

    // Replace text with input
    textSpan.replaceWith(editInput);
    
    // Clear actions and add new buttons
    actionsContainer.innerHTML = '';
    actionsContainer.appendChild(saveBtn);
    actionsContainer.appendChild(cancelBtn);

    // Focus input
    editInput.focus();
    editInput.select();

    // Save task on button click
    saveBtn.addEventListener('click', () => {
        saveEditedTask(taskId, editInput.value);
    });

    // Save on Enter key
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEditedTask(taskId, editInput.value);
        }
    });

    // Cancel on Escape key
    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            renderTasks();
        }
    });

    // Cancel button click
    cancelBtn.addEventListener('click', () => {
        renderTasks();
    });
}

// =====================================================
// 7. SAVE EDITED TASK
// =====================================================
function saveEditedTask(taskId, newText) {
    const trimmedText = newText.trim();

    // Validation
    if (trimmedText === '') {
        alert('Task cannot be empty!');
        return;
    }

    // Find and update task
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.text = trimmedText;
        saveTasks();
        renderTasks();
    }
}

// =====================================================
// 8. DELETE TASK
// =====================================================
function deleteTask(taskId, taskElement) {
    // Add removing animation
    taskElement.classList.add('removing');

    // Wait for animation to complete
    setTimeout(() => {
        // Remove from tasks array
        tasks = tasks.filter(t => t.id !== taskId);
        
        // Save to localStorage
        saveTasks();
        
        // Re-render
        renderTasks();
    }, 300);
}

// =====================================================
// 9. FILTER TASKS
// =====================================================
function getFilteredTasks() {
    switch(currentFilter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        case 'all':
        default:
            return tasks;
    }
}

// =====================================================
// 10. UPDATE STATISTICS
// =====================================================
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;

    // Update task count
    if (totalTasks === 0) {
        taskCount.textContent = '0 tasks';
    } else {
        taskCount.textContent = `${totalTasks} task${totalTasks !== 1 ? 's' : ''}`;
    }

    // Update completed count
    if (completedTasks === 0) {
        completedCount.textContent = '0 completed';
    } else {
        completedCount.textContent = `${completedTasks} completed`;
    }

    // Enable/disable clear button
    clearBtn.disabled = completedTasks === 0;
}

// =====================================================
// 11. CLEAR ALL COMPLETED TASKS
// =====================================================
function clearCompletedTasks() {
    const completedCount = tasks.filter(t => t.completed).length;
    
    if (completedCount === 0) return;

    // Confirm action
    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        currentFilter = 'all'; // Reset filter
        updateFilterButtons();
        renderTasks();
    }
}

// =====================================================
// 12. UPDATE FILTER BUTTONS
// =====================================================
function updateFilterButtons() {
    // Remove active class from all buttons
    filterBtns.forEach(btn => btn.classList.remove('active'));

    // Add active class to current filter button
    const activeBtn = document.querySelector(`[data-filter="${currentFilter}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// =====================================================
// 13. ATTACH EVENT LISTENERS
// =====================================================
function attachEventListeners() {
    // Add task on button click
    addBtn.addEventListener('click', addTask);

    // Add task on Enter key
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.getAttribute('data-filter');
            updateFilterButtons();
            renderTasks();
        });
    });

    // Clear completed button
    clearBtn.addEventListener('click', clearCompletedTasks);
}

// =====================================================
// 14. START THE APPLICATION
// =====================================================
window.addEventListener('DOMContentLoaded', initApp);