const API = "/api";
const rows = document.getElementById("studentRows");
const message = document.getElementById("message");
const dialog = document.getElementById("studentDialog");
let students = [];

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function statusClass(status) { return `status-${status.replaceAll(" ", ".")}`; }

function renderStudents() {
  const term = document.getElementById("searchInput").value.toLowerCase();
  const filtered = students.filter(s => [s.name, s.department, s.company, s.status].join(" ").toLowerCase().includes(term));
  if (!filtered.length) {
    rows.innerHTML = '<tr><td colspan="6">No matching students found.</td></tr>';
    return;
  }
  rows.innerHTML = filtered.map(s => `
    <tr>
      <td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.department)}</td><td>${s.year}</td>
      <td><span class="status ${statusClass(s.status)}">${escapeHtml(s.status)}</span></td>
      <td>${escapeHtml(s.company || "—")}</td>
      <td><button class="action" data-id="${s.id}" data-action="cycle">Update status</button>
      <button class="action" data-id="${s.id}" data-action="delete">Delete</button></td>
    </tr>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}

async function load() {
  try {
    [students] = await Promise.all([request("/students")]);
    const stats = await request("/stats");
    document.getElementById("totalCount").textContent = stats.total;
    document.getElementById("placedCount").textContent = stats.placed;
    document.getElementById("interviewCount").textContent = stats.interviewing;
    document.getElementById("rateCount").textContent = `${stats.placementRate}%`;
    renderStudents();
    message.textContent = "";
  } catch (error) {
    message.textContent = `Could not load data: ${error.message}. Check that the backend is running.`;
  }
}

document.getElementById("searchInput").addEventListener("input", renderStudents);
document.getElementById("addButton").addEventListener("click", () => dialog.showModal());
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

document.getElementById("studentForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  payload.year = Number(payload.year);
  try {
    await request("/students", { method: "POST", body: JSON.stringify(payload) });
    event.currentTarget.reset();
    dialog.close();
    await load();
  } catch (error) { message.textContent = error.message; }
});

rows.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  try {
    if (button.dataset.action === "delete") {
      if (!confirm("Delete this student record?")) return;
      await request(`/students/${id}`, { method: "DELETE" });
    } else {
      const student = students.find(s => s.id === id);
      const statuses = ["Training", "Interview", "Placed", "Not Placed"];
      const next = statuses[(statuses.indexOf(student.status) + 1) % statuses.length];
      await request(`/students/${id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
    }
    await load();
  } catch (error) { message.textContent = error.message; }
});

load();
