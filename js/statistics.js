const CONFIG_FILE = "config.json";


const STUDENT_ID = "79754";

async function loadStatistics() {
    const refreshButton = document.getElementById("refreshStatistics");
    refreshButton.disabled = true;
    refreshButton.textContent = "Loading...";

    try {
        // Load Supabase configuration
        const configResponse = await fetch(CONFIG_FILE);
        if (!configResponse.ok) {
            throw new Error("Could not load config.json");
        }

        const config = await configResponse.json();
        const supabaseUrl = config.supabaseUrl;
        const supabaseKey = config.supabaseKey;

        const headers = {
            "apikey": supabaseKey,
            "Authorization": `Bearer ${supabaseKey}`
        };

        // Get all tasks and categories from Supabase
        const [tasksResponse, categoriesResponse] = await Promise.all([
            fetch(`${supabaseUrl}/rest/v1/tasks?select=id,completed,category_id`, {
                headers
            }),
            fetch(`${supabaseUrl}/rest/v1/categories?select=id,name`, {
                headers
            })
        ]);

        if (!tasksResponse.ok || !categoriesResponse.ok) {
            throw new Error("Could not retrieve data from Supabase");
        }

        const tasks = await tasksResponse.json();
        const categories = await categoriesResponse.json();

        // Calculate task statistics
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const incomplete = total - completed;
        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        // Display overall statistics
        document.getElementById("totalTasks").textContent = total;
        document.getElementById("completedTasks").textContent = completed;
        document.getElementById("incompleteTasks").textContent = incomplete;
        document.getElementById("completionPercentage").textContent =
            `${percentage}%`;

        // Calculate and display tasks in each category
        const categoryStatistics = document.getElementById("categoryStatistics");
        categoryStatistics.innerHTML = "";

        categories.forEach(category => {
            const count = tasks.filter(
                task => task.category_id === category.id
            ).length;

            const item = document.createElement("p");
            item.textContent = `${category.name}: ${count} task(s)`;
            categoryStatistics.appendChild(item);
        });

        // Display the implementer's student ID
        document.getElementById("studentId").textContent = STUDENT_ID;

    } catch (error) {
        console.error("Statistics error:", error);
        document.getElementById("categoryStatistics").textContent =
            "Unable to load statistics. Check your connection and configuration.";
    } finally {
        refreshButton.disabled = false;
        refreshButton.textContent = "Refresh Statistics";
    }
}

// Load statistics when the page opens
document.addEventListener("DOMContentLoaded", loadStatistics);

// Reload statistics when the button is clicked
document.getElementById("refreshStatistics").addEventListener(
    "click",
    loadStatistics
);