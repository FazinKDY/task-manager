const taskInput = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const doneList = document.getElementById("done-list");

function addTask() {
    const title = taskInput.value.trim();

    if (title === "") {
        return;
    }

    const li = document.createElement("li");
    li.className = "task";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("aria-label", `Mark "${title}" complete`);

    const text = document.createElement("span");
    text.textContent = title;

    checkbox.addEventListener("change", () => {
        li.classList.toggle("done", checkbox.checked);
        checkbox.setAttribute(
            "aria-label",
            checkbox.checked
                ? `Move "${title}" back to To Do`
                : `Mark "${title}" complete`
        );
        (checkbox.checked ? doneList : taskList).appendChild(li);
    });

    li.append(checkbox, text);
    taskList.appendChild(li);

    taskInput.value = "";
    taskInput.focus();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        addTask();
    }
});