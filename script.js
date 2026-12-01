const STORAGE_TASKS = "organiza_plus_tasks";
const STORAGE_APPOINTMENTS = "organiza_plus_appointments";

let tasks = load(STORAGE_TASKS);
let appointments = load(STORAGE_APPOINTMENTS);
let editingTaskId = null;
let editingAppointmentId = null;

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}
function save() {
  localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
  localStorage.setItem(STORAGE_APPOINTMENTS, JSON.stringify(appointments));
}
function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function formatDate(value) {
  if (!value) return "";
  const [y,m,d] = value.split("-");
  return `${d}/${m}/${y}`;
}
function showScreen(name) {
  document.querySelectorAll(".screen").forEach(el => el.classList.toggle("active", el.id === `screen-${name}`));
  document.querySelectorAll(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.screen === name));
  document.getElementById("page-title").textContent = ({inicio:"Início",tarefas:"Tarefas",agenda:"Agenda"})[name];
  render();
}
document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => showScreen(button.dataset.screen)));

const taskForm = document.getElementById("task-form");
taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("task-title").value.trim();
  const priority = document.getElementById("task-priority").value;
  if (!title) return;
  if (editingTaskId) {
    const task = tasks.find(item => item.id === editingTaskId);
    if (task) { task.title = title; task.priority = priority; }
  } else {
    tasks.push({id:id(), title, priority, done:false, createdAt:Date.now()});
  }
  resetTaskForm(); save(); render();
});
document.getElementById("task-cancel").addEventListener("click", resetTaskForm);
function resetTaskForm() {
  editingTaskId = null; taskForm.reset();
  document.getElementById("task-priority").value = "Média";
  document.getElementById("task-form-title").textContent = "Nova Tarefa";
  document.getElementById("task-submit").textContent = "＋ Adicionar";
  document.getElementById("task-cancel").classList.add("hidden");
}
function editTask(taskId) {
  const task = tasks.find(item => item.id === taskId); if (!task) return;
  editingTaskId = taskId;
  document.getElementById("task-title").value = task.title;
  document.getElementById("task-priority").value = task.priority;
  document.getElementById("task-form-title").textContent = "Editar Tarefa";
  document.getElementById("task-submit").textContent = "Salvar alterações";
  document.getElementById("task-cancel").classList.remove("hidden");
  document.getElementById("task-title").focus();
}
function toggleTask(taskId) {
  const task = tasks.find(item => item.id === taskId); if (!task) return;
  task.done = !task.done; save(); render();
}
function deleteTask(taskId) {
  if (!confirm("Deseja excluir esta tarefa?")) return;
  tasks = tasks.filter(item => item.id !== taskId);
  if (editingTaskId === taskId) resetTaskForm();
  save(); render();
}
function renderTasks() {
  const tbody = document.getElementById("tasks-table");
  const sorted = [...tasks].sort((a,b) => Number(a.done)-Number(b.done) || b.createdAt-a.createdAt);
  tbody.innerHTML = sorted.map(task => {
    const priorityClass = task.priority === "Alta" ? "high" : task.priority === "Baixa" ? "low" : "medium";
    return `<tr class="${task.done ? "completed" : ""}">
      <td><label><input class="check-task" type="checkbox" ${task.done ? "checked" : ""} onchange="toggleTask('${task.id}')"><span class="task-name">${escapeHtml(task.title)}</span></label></td>
      <td><span class="priority ${priorityClass}">${escapeHtml(task.priority)}</span></td>
      <td><span class="status ${task.done ? "done" : "pending"}">${task.done ? "Concluída" : "Pendente"}</span></td>
      <td><div class="actions"><button class="icon-btn edit-btn" onclick="editTask('${task.id}')">Editar</button><button class="icon-btn delete-btn" onclick="deleteTask('${task.id}')">Excluir</button></div></td>
    </tr>`;
  }).join("");
  document.getElementById("tasks-empty").classList.toggle("hidden", tasks.length > 0);
}

const appointmentForm = document.getElementById("appointment-form");
appointmentForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = {
    title:document.getElementById("appointment-title").value.trim(),
    date:document.getElementById("appointment-date").value,
    time:document.getElementById("appointment-time").value,
    description:document.getElementById("appointment-description").value.trim()
  };
  if (!data.title || !data.date || !data.time) return;
  if (editingAppointmentId) {
    const item = appointments.find(a => a.id === editingAppointmentId);
    if (item) Object.assign(item, data);
  } else appointments.push({id:id(), ...data});
  resetAppointmentForm(); save(); render();
});
document.getElementById("appointment-cancel").addEventListener("click", resetAppointmentForm);
function resetAppointmentForm() {
  editingAppointmentId = null; appointmentForm.reset();
  document.getElementById("appointment-form-title").textContent = "Novo Compromisso";
  document.getElementById("appointment-submit").textContent = "＋ Adicionar";
  document.getElementById("appointment-cancel").classList.add("hidden");
}
function editAppointment(appointmentId) {
  const item = appointments.find(a => a.id === appointmentId); if (!item) return;
  editingAppointmentId = appointmentId;
  document.getElementById("appointment-title").value = item.title;
  document.getElementById("appointment-date").value = item.date;
  document.getElementById("appointment-time").value = item.time;
  document.getElementById("appointment-description").value = item.description || "";
  document.getElementById("appointment-form-title").textContent = "Editar Compromisso";
  document.getElementById("appointment-submit").textContent = "Salvar alterações";
  document.getElementById("appointment-cancel").classList.remove("hidden");
  document.getElementById("appointment-title").focus();
}
function deleteAppointment(appointmentId) {
  if (!confirm("Deseja excluir este compromisso?")) return;
  appointments = appointments.filter(a => a.id !== appointmentId);
  if (editingAppointmentId === appointmentId) resetAppointmentForm();
  save(); render();
}
function renderAppointments() {
  const tbody = document.getElementById("appointments-table");
  const sorted = [...appointments].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
  tbody.innerHTML = sorted.map(item => `<tr>
    <td><strong>${escapeHtml(item.title)}</strong></td><td>${formatDate(item.date)}</td>
    <td>${escapeHtml(item.time)}</td><td>${escapeHtml(item.description || "—")}</td>
    <td><div class="actions"><button class="icon-btn edit-btn" onclick="editAppointment('${item.id}')">Editar</button><button class="icon-btn delete-btn" onclick="deleteAppointment('${item.id}')">Excluir</button></div></td>
  </tr>`).join("");
  document.getElementById("appointments-empty").classList.toggle("hidden", appointments.length > 0);
}
function renderHome() {
  const pending = tasks.filter(t => !t.done);
  const today = new Date(); today.setHours(0,0,0,0);
  const futureAppointments = appointments.filter(a => new Date(`${a.date}T${a.time}:00`) >= today);
  document.getElementById("pending-count").textContent = pending.length;
  document.getElementById("appointments-count").textContent = futureAppointments.length;
  document.getElementById("home-tasks").innerHTML = pending.slice(0,5).map(t => `<li><span>□</span>${escapeHtml(t.title)}</li>`).join("") || '<li class="muted">Nenhuma tarefa pendente.</li>';
  const upcoming = [...futureAppointments].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
  document.getElementById("home-appointments").innerHTML = upcoming.map(a => `<li><span class="preview-time">${escapeHtml(a.time)}</span><span>${escapeHtml(a.title)} <small>(${formatDate(a.date)})</small></span></li>`).join("") || '<li class="muted">Nenhum compromisso futuro.</li>';
}
function render() { renderTasks(); renderAppointments(); renderHome(); }
document.getElementById("today-label").textContent = new Intl.DateTimeFormat("pt-BR",{dateStyle:"full"}).format(new Date());
render();
