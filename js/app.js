// Supabase configuration
let SUPABASE_URL;
let SUPABASE_KEY;


// Load configuration from config.json
async function loadConfig() {
    try {
        const response = await fetch("./config.json");

        if (!response.ok) {
            throw new Error("Could not load config.json");
        }

        const config = await response.json();

        SUPABASE_URL = config.supabaseUrl;
        SUPABASE_KEY = config.supabaseKey;

        console.log("Configuration loaded successfully!");

        await testConnection();

    } catch (error) {
        console.error("Configuration error:", error);
    }
}


// Test connection to Supabase
async function testConnection() {
    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/categories?select=*`,
            {
                headers: {
                    apikey: SUPABASE_KEY,
                    Authorization: `Bearer ${SUPABASE_KEY}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const categories = await response.json();

        console.log("Supabase connected successfully!");
        console.log("Available categories:", categories);
        populateCategories(categories);
        await loadTasks();
        

    } catch (error) {
        console.error("Connection error:", error);
    }
}


// Start the application
loadConfig();

function populateCategories(categories) {

    const taskCategory = document.getElementById("taskCategory");
    const categoryFilter = document.getElementById("categoryFilter");

    taskCategory.innerHTML = '<option value="">Select category</option>';
    categoryFilter.innerHTML = '<option value="">All Categories</option>';

    categories.forEach(category => {

        // Add category to task form
        const taskOption = document.createElement("option");
        taskOption.value = category.id;
        taskOption.textContent = category.name;
        taskCategory.appendChild(taskOption);

        // Add category to filter
        const filterOption = document.createElement("option");
        filterOption.value = category.id;
        filterOption.textContent = category.name;
        categoryFilter.appendChild(filterOption);

    });

    console.log("Categories displayed successfully!");
}

    


// CREATE A NEW TASK
document.getElementById("taskForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();
    const categoryId = document.getElementById("taskCategory").value;

    if (!title || !categoryId) {
        alert("Please enter a title and select a category.");
        return;
    }

    try {

        const response = await fetch(`${SUPABASE_URL}/rest/v1/tasks`, {
            method: "POST",

            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                Prefer: "return=representation"
            },

            body: JSON.stringify({
                title: title,
                description: description,
                category_id: Number(categoryId),
                completed: false
            })
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Task added successfully!");

        document.getElementById("taskForm").reset();

        await loadTasks();

    } catch (error) {
        console.error("Error adding task:", error);
        alert("Could not add task. Check the Console.");
    }

});


async function loadTasks() {

    try {

       const categoryFilter = document.getElementById("categoryFilter").value;
const statusFilter = document.getElementById("statusFilter").value;

const params = new URLSearchParams();

params.append("select", "*,categories(name)");

if (categoryFilter) {
    params.append("category_id", `eq.${categoryFilter}`);
}

if (statusFilter !== "") {
    params.append("completed", `eq.${statusFilter}`);
}

const response = await fetch(
    `${SUPABASE_URL}/rest/v1/tasks?${params.toString()}`,
    {
        headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`
        }
    }
);

        if (!response.ok) {
            throw new Error(await response.text());
        }

        const tasks = await response.json();

        const categoriesResponse = await fetch(
    `${SUPABASE_URL}/rest/v1/categories?select=*`,
    {
        headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`
        }
    }
);

if (!categoriesResponse.ok) {
    throw new Error("Could not load categories");
}

const categories = await categoriesResponse.json();

        const taskList = document.getElementById("taskList");
        taskList.innerHTML = "";

        if (tasks.length === 0) {
            taskList.textContent = "No tasks yet. Create your first task!";
            return;
        }

        tasks.forEach(task => {

            const taskItem = document.createElement("div");
            taskItem.className = "task-item";

            if (task.completed) {
                taskItem.classList.add("completed");
            }

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "";

            const category = document.createElement("p");
            category.textContent =
                "Category: " + (task.categories?.name || "Unassigned");

               const categorySelect = document.createElement("select");

        categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.id;
        option.textContent = cat.name;

        if (cat.id === task.category_id) {
        option.selected = true;
    }

     categorySelect.appendChild(option);
});

       categorySelect.addEventListener("change", async function() {
        await updateTask(task.id, {
         category_id: Number(categorySelect.value)
    });

       await loadTasks();
    }); 
            categorySelect.value = task.category_id;
            const status = document.createElement("p");
            status.textContent = task.completed ? "Completed" : "Incomplete";

            const completeButton = document.createElement("button");
            completeButton.textContent = task.completed ? "Undo" : "Complete";
            completeButton.dataset.action = "toggle";
            completeButton.dataset.id = task.id;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.dataset.action = "edit";
            editButton.dataset.id = task.id;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = task.id;

            taskItem.appendChild(title);
            taskItem.appendChild(description);
            taskItem.appendChild(category);
            taskItem.appendChild(categorySelect);
            taskItem.appendChild(status);
            taskItem.appendChild(completeButton);
            taskItem.appendChild(editButton);
            taskItem.appendChild(deleteButton);

            taskList.appendChild(taskItem);

        });

    } catch (error) {
        console.error("Error loading tasks:", error);
    }

}

// Handle task buttons
document.getElementById("taskList").addEventListener("click", async function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const taskId = button.dataset.id;
    const action = button.dataset.action;

    try {

        if (action === "toggle") {

            const currentStatus = button.textContent === "Undo";

            await updateTask(taskId, {
                completed: !currentStatus
            });

        }

        else if (action === "edit") {

            const newTitle = prompt("Enter the new task title:");

            if (newTitle === null) return;

            if (!newTitle.trim()) {
                alert("Task title cannot be empty.");
                return;
            }

            const newDescription = prompt("Enter the new description:");

            if (newDescription === null) return;

            await updateTask(taskId, {
                title: newTitle.trim(),
                description: newDescription.trim()
            });

        }

        else if (action === "delete") {

            const confirmed = confirm("Are you sure you want to delete this task?");

            if (!confirmed) return;

            const response = await fetch(
                `${SUPABASE_URL}/rest/v1/tasks?id=eq.${taskId}`,
                {
                    method: "DELETE",
                    headers: {
                        apikey: SUPABASE_KEY,
                        Authorization: `Bearer ${SUPABASE_KEY}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error(await response.text());
            }

            alert("Task deleted successfully!");

            await loadTasks();

        }

    } catch (error) {
        console.error("Task action error:", error);
        alert("Something went wrong. Check the Console.");
    }

});


// Update a task in Supabase
async function updateTask(taskId, changes) {

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/tasks?id=eq.${taskId}`,
        {
            method: "PATCH",
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(changes)
        }
    );

    if (!response.ok) {
        throw new Error(await response.text());
    }

    await loadTasks();

}

// Category filter
document.getElementById("categoryFilter").addEventListener("change", function() {
    loadTasks();
});

// Completion status filter
document.getElementById("statusFilter").addEventListener("change", function() {
    loadTasks();
});

async function loadCategories() {
    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/categories?select=*`,
            {
                headers: {
                    "apikey": SUPABASE_KEY,
                    "Authorization": `Bearer ${SUPABASE_KEY}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Could not load categories");
        }

        const categories = await response.json();

        populateCategories(categories);

    } catch (error) {
        console.error("Error loading categories:", error);
    }
}

document.getElementById("categoryForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const categoryName = document.getElementById("categoryName").value.trim();

    if (!categoryName) {
        alert("Please enter a category name.");
        return;
    }

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/categories`, {
            method: "POST",
            headers: {
                "apikey": SUPABASE_KEY,
                "Authorization": `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                "Prefer": "return=representation"
            },
            body: JSON.stringify({
                name: categoryName
            })
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        document.getElementById("categoryName").value = "";

        alert("Category added successfully!");

        await loadCategories();

    } catch (error) {
        console.error("Category error:", error);
        alert("Could not add category. Check the console for details.");
    }
});

async function getCategoryById(categoryId) {
    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/categories?id=eq.${categoryId}&select=*`,
            {
                headers: {
                    apikey: SUPABASE_KEY,
                    Authorization: `Bearer ${SUPABASE_KEY}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Could not retrieve category");
        }

        const categories = await response.json();

        return categories[0] || null;

    } catch (error) {
        console.error("Error retrieving category:", error);
        return null;
    }
}
