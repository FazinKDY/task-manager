const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const doneList = document.getElementById("done-list");


// Build one <li> from a task object coming from the server
function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = "task";
    if (task.done) {
        li.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute(
        "aria-label",
        task.done
            ? `Move "${task.title}" back to To Do`
            : `Mark "${task.title}" complete`
    );

    const text = document.createElement("span");
    text.textContent = task.title;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.title}"`);

    // Tick / untick -> tell the server, then redraw
    checkbox.addEventListener("change", async () => {
        try {
            const response = await fetch(`/api/tasks/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ done: checkbox.checked })
            });
            if (!response.ok) throw new Error("Update failed");
            await loadTasks();
        } catch (error) {
            console.error(error);
            alert("Could not update the task. Is the server running?");
        }
    });

    // Delete -> tell the server, then redraw
    deleteBtn.addEventListener("click", async () => {
        try {
            const response = await fetch(`/api/tasks/${task.id}`, {
                method: "DELETE"
            });
            if (!response.ok) throw new Error("Delete failed");
            await loadTasks();
        } catch (error) {
            console.error(error);
            alert("Could not delete the task. Is the server running?");
        }
    });

    li.append(checkbox, text, deleteBtn);
    return li;
}


// GET all tasks from the server and draw them
async function loadTasks() {
    try {
        const response = await fetch("/api/tasks");
        if (!response.ok) throw new Error("Load failed");
        const tasks = await response.json();

        taskList.innerHTML = "";
        doneList.innerHTML = "";

        tasks.forEach((task) => {
            const li = createTaskElement(task);
            (task.done ? doneList : taskList).appendChild(li);
        });
    } catch (error) {
        console.error(error);
        alert("Could not load tasks. Is the server running?");
    }
}


// POST a new task to the server
async function addTask() {
    const title = taskInput.value.trim();

    if (title === "") {
        return;
    }

    try {
        const response = await fetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title })
        });
        if (!response.ok) throw new Error("Add failed");

        taskInput.value = "";
        taskInput.focus();
        await loadTasks();
    } catch (error) {
        console.error(error);
        alert("Could not add the task. Is the server running?");
    }
}


addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        addTask();
    }
});

// Load saved tasks when the page opens
loadTasks();