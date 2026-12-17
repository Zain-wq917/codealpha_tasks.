let isLogin = true;
let currentUser = localStorage.getItem("pmt_session");
let selectedProjectId = null;

const $ = id => document.getElementById(id);

function getData() {
  return JSON.parse(localStorage.getItem("pmt_" + currentUser)) || { projects: [] };
}

function saveData(data) {
  localStorage.setItem("pmt_" + currentUser, JSON.stringify(data));
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

$("toggleAuth").onclick = () => {
  isLogin = !isLogin;
  $("authTitle").textContent = isLogin ? "Login to your account" : "Create your account";
  $("authBtn").textContent = isLogin ? "Login" : "Sign Up";
  $("toggleAuth").textContent = isLogin ? "Sign Up" : "Login";
};

$("authBtn").onclick = () => {
  const username = $("username").value.trim();
  const password = $("password").value.trim();
  if (!username || !password) return alert("Username aur password dono likho");

  const users = JSON.parse(localStorage.getItem("pmt_users")) || {};

  if (isLogin) {
    if (users[username] !== password) return alert("Username ya password ghalat hai. Pehle Sign Up karo");
  } else {
    if (users[username]) return alert("Ye username pehle se hai, Login karo");
    users[username] = password;
    localStorage.setItem("pmt_users", JSON.stringify(users));
  }

  currentUser = username;
  localStorage.setItem("pmt_session", username);
  showApp();
};

$("logoutBtn").onclick = () => {
  localStorage.removeItem("pmt_session");
  location.reload();
};

function showApp() {
  $("authBox").classList.add("hidden");
  $("appBox").classList.remove("hidden");
  $("welcome").textContent = "Hi, " + currentUser;
  renderProjects();
}

$("addProjectBtn").onclick = () => {
  const name = $("projectName").value.trim();
  if (!name) return alert("Project ka naam likho");

  const data = getData();
  const project = { id: Date.now(), name, tasks: [] };
  data.projects.push(project);
  saveData(data);
  $("projectName").value = "";
  selectedProjectId = project.id;
  renderProjects();
};

function renderProjects() {
  const data = getData();
  $("projectList").innerHTML = data.projects.map(p =>
    `<li onclick="selectProject(${p.id})" style="cursor:pointer">${escapeHtml(p.name)}</li>`
  ).join("");
  renderTasks();
}

window.selectProject = id => {
  selectedProjectId = id;
  renderTasks();
};

$("addTaskBtn").onclick = () => {
  if (!selectedProjectId) return alert("Pehle project select karo");
  const title = $("taskTitle").value.trim();
  if (!title) return alert("Task ka naam likho");

  const data = getData();
  const project = data.projects.find(p => p.id === selectedProjectId);
  project.tasks.push({
    id: Date.now(),
    title,
    assignee: $("taskAssignee").value.trim(),
    priority: $("taskPriority").value,
    status: "todo"
  });
  saveData(data);
  $("taskTitle").value = "";
  $("taskAssignee").value = "";
  renderTasks();
};

window.moveTask = (taskId, status) => {
  const data = getData();
  const project = data.projects.find(p => p.id === selectedProjectId);
  const task = project.tasks.find(t => t.id === taskId);
  task.status = status;
  saveData(data);
  renderTasks();
};

window.deleteTask = taskId => {
  const data = getData();
  const project = data.projects.find(p => p.id === selectedProjectId);
  project.tasks = project.tasks.filter(t => t.id !== taskId);
  saveData(data);
  renderTasks();
};

function taskCard(task) {
  return `
    <div class="task">
      <strong>${escapeHtml(task.title)}</strong>
      <p>${escapeHtml(task.assignee || "Unassigned")} | ${task.priority}</p>
      <button onclick="moveTask(${task.id}, 'todo')">To Do</button>
      <button onclick="moveTask(${task.id}, 'progress')">In Progress</button>
      <button onclick="moveTask(${task.id}, 'done')">Done</button>
      <button onclick="deleteTask(${task.id})">Delete</button>
    </div>`;
}

function renderTasks() {
  const data = getData();
  const project = data.projects.find(p => p.id === selectedProjectId);

  $("currentProject").textContent = project ? project.name : "Select a project";
  $("todoList").innerHTML = "";
  $("progressList").innerHTML = "";
  $("doneList").innerHTML = "";
  if (!project) return;

  project.tasks.forEach(task => {
    if (task.status === "todo") $("todoList").innerHTML += taskCard(task);
    if (task.status === "progress") $("progressList").innerHTML += taskCard(task);
    if (task.status === "done") $("doneList").innerHTML += taskCard(task);
  });
}

if (currentUser) showApp();
