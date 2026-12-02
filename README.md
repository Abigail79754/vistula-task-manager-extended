Vistula Task Manager Extended

Course: Team Project – IT
Student ID: 79754
Version: 1.0.0

1. Project Description

Vistula Task Manager Extended is a web-based task management application developed using HTML, CSS, JavaScript and Supabase.

The application allows users to create, manage, organise and track tasks. It uses a Supabase PostgreSQL database to store tasks and categories.

2. Technologies Used

* HTML5 – application structure
* CSS3 – styling and responsive layout
* JavaScript – application functionality
* Supabase – database and REST API
* PostgreSQL – database management
* Git and GitHub – version control
* GitHub Pages – application hosting

3. Application Features

Task Management

* Create new tasks.
* Display all tasks.
* Edit task details.
* Delete tasks.
* Mark tasks as completed or incomplete.

Category Management

* Create new categories.
* Display available categories.
* Assign categories to tasks.
* Change the category of existing tasks.

Task Filtering

* Filter tasks by category.
* Filter tasks by completion status.

Statistics

* Display total tasks.
* Display completed tasks.
* Display incomplete tasks.
* Calculate completion percentage.
* Display the number of tasks in each category.
* Refresh statistics to retrieve updated information.

4. Database Structure

The application uses two PostgreSQL tables:

Categories

* id – primary key
* name – unique category name

Tasks

* id – primary key
* title – task title
* description – task description
* completed – task completion status
* category_id – foreign key referencing categories.id

The relationship between the tables is one-to-many: one category can contain multiple tasks.

5. Project Structure

vistula-task-manager-extended/
│
├── index.html
├── statistics.html
├── config.json
├── info.json
├── database.sql
├── README.md
│
├── css/
│   └── style.css
│
└── js/
    ├── app.js
    └── statistics.js

6. Supabase Configuration

The application connects to Supabase through the config.json file.

The configuration contains:

* Supabase project URL
* Supabase publishable key

The database structure and security policies are documented in database.sql.

Note: Only use the publishable key in the frontend. Never expose a secret or service-role key.

7. Running the Application

1. Clone the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Configure config.json with your Supabase project URL and publishable key.
4. Ensure the Supabase database and required tables are configured.
5. Open index.html using the Live Server extension.
6. Use the application in your browser.

8. Deployment

The application is hosted using GitHub Pages.

The repository’s main branch is configured as the deployment source, with the root folder selected.

9. Student Information

Student ID: 79754
Application: Vistula Task Manager Extended
Version: 1.0.0