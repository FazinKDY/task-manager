from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

TASKS_FILE = "tasks.json"


# ---------- helper functions ----------

def load_tasks():
    if not os.path.exists(TASKS_FILE):
        return []
    try:
        with open(TASKS_FILE) as f:
            return json.load(f)
    except json.JSONDecodeError:
        return []


def save_tasks(tasks):
    with open(TASKS_FILE, "w") as f:
        json.dump(tasks, f, indent=2)


# ---------- page routes ----------

@app.route("/")
def home():
    return render_template("index.html")


# ---------- API routes ----------

@app.route("/api/tasks", methods=["GET"])
def list_tasks():
    return jsonify(load_tasks())


@app.route("/api/tasks", methods=["POST"])
def create_task():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()

    if not title:
        return jsonify({"error": "Title is required"}), 400

    tasks = load_tasks()
    new_id = max([t["id"] for t in tasks], default=0) + 1
    task = {"id": new_id, "title": title, "done": False}
    tasks.append(task)
    save_tasks(tasks)
    return jsonify(task), 201


@app.route("/api/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    for task in load_tasks():
        if task["id"] == task_id:
            return jsonify(task)
    return jsonify({"error": "Task not found"}), 404


@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    data = request.get_json(silent=True) or {}
    tasks = load_tasks()

    for task in tasks:
        if task["id"] == task_id:
            task["done"] = bool(data.get("done", not task["done"]))
            save_tasks(tasks)
            return jsonify(task)

    return jsonify({"error": "Task not found"}), 404


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    tasks = load_tasks()
    remaining = [t for t in tasks if t["id"] != task_id]

    if len(remaining) == len(tasks):
        return jsonify({"error": "Task not found"}), 404

    save_tasks(remaining)
    return jsonify({"message": "Task deleted"})


if __name__ == "__main__":
    app.run(debug=True, port=5001)