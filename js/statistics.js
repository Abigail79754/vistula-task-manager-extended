
async function getData(config, table) {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/${table}`,
        {
            headers: {
                apikey: config.supabaseKey
            }
        }
    );

    if (!response.ok) {
        throw new Error("Unable to retrieve database records.");
    }

    return await response.json();
}

async function loadStatistics() {
    const button = document.getElementById("refreshStatistics");
    const status = document.getElementById("statisticsStatus");

    button.disabled = true;
    button.textContent = "Loading...";
    status.textContent = "Retrieving statistics...";

    try {
        // Load Supabase configuration
        const response = await fetch("config.json");

        if (!response.ok) {
            throw new Error("Configuration not found.");
        }

        const config = await response.json();

        // Retrieve tasks and categories
        const tasks = await getData(config, "tasks?select=*");
        const categories = await getData(config, "categories?select=*");

        // Calculate statistics
        const total = tasks.length;
        let completed = 0;

        for (const task of tasks) {
            if (task.completed === true) {
                completed++;
            }
        }

        const incomplete = total - completed;

        const percentage = total > 0
            ? Math.round((completed / total) * 100)
            : 0;

        // Display statistics
        document.getElementById("totalTasks").textContent = total;
        document.getElementById("completedTasks").textContent = completed;
        document.getElementById("incompleteTasks").textContent = incomplete;
        document.getElementById("completionPercentage").textContent =
            percentage + "%";

        // Update progress bar
        document.getElementById("completionProgress").value = percentage;

        // Display number of tasks per category
        const container = document.getElementById("categoryStatistics");
        container.replaceChildren();

        for (const category of categories) {
            const categoryTasks = tasks.filter(
                task => task.category_id === category.id
            );

            const item = document.createElement("p");

            item.textContent =
                category.name + ": " + categoryTasks.length + " task(s)";

            container.appendChild(item);
        }

        if (categories.length === 0) {
            container.textContent = "No categories available.";
        }

        status.textContent = "Last updated: " +
            new Date().toLocaleTimeString();

    } catch (error) {
        console.error(error);
        status.textContent = "Failed to load statistics. Please try again.";
    } finally {
        button.disabled = false;
        button.textContent = "Refresh Statistics";
    }
}

// Load statistics automatically
document.addEventListener("DOMContentLoaded", () => {
    loadStatistics();

    document.getElementById("refreshStatistics")
        .addEventListener("click", loadStatistics);
});
