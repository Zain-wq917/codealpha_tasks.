const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

let users = [];
let projects = [];

app.post("/api/signup", (req, res) => {
  const { username, password } = req.body;
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: "User already exists" });
  }
  users.push({ username, password });
  res.json({ message: "Account created successfully" });
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: "Invalid username or password" });
  res.json({ message: "Login successful", username });
});

app.post("/api/projects", (req, res) => {
  const project = { id: Date.now(), name: req.body.name, tasks: [] };
  projects.push(project);
  res.json(project);
});

app.get("/api/projects", (req, res) => {
  res.json(projects);
});

app.post("/api/projects/:id/tasks", (req, res) => {
  const project = projects.find(p => p.id == req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  const task = {
    id: Date.now(),
    title: req.body.title,
    assignee: req.body.assignee,
    priority: req.body.priority,
    status: "todo",
    comments: []
  };
  project.tasks.push(task);
  res.json(task);
});

app.post("/api/projects/:projectId/tasks/:taskId/comments", (req, res) => {
  const project = projects.find(p => p.id == req.params.projectId);
  if (!project) return res.status(404).json({ message: "Project not found" });
  const task = project.tasks.find(t => t.id == req.params.taskId);
  if (!task) return res.status(404).json({ message: "Task not found" });
  task.comments.push(req.body.comment);
  res.json(task);
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:" + PORT);
});
