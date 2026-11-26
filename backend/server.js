const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let students = [
  { id: 1, name: "Ananya Menon", department: "CSE", year: 2026, status: "Placed", company: "Infosys" },
  { id: 2, name: "Arjun Nair", department: "ECE", year: 2026, status: "Interview", company: "TCS" },
  { id: 3, name: "Meera Thomas", department: "IT", year: 2026, status: "Training", company: "—" },
  { id: 4, name: "Rahul Das", department: "ME", year: 2026, status: "Not Placed", company: "—" }
];
let nextId = 5;

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "placement-tracker-api", timestamp: new Date().toISOString() });
});

app.get("/api/students", (_req, res) => res.json(students));

app.get("/api/stats", (_req, res) => {
  const total = students.length;
  const placed = students.filter(s => s.status === "Placed").length;
  const interviewing = students.filter(s => s.status === "Interview").length;
  res.json({ total, placed, interviewing, placementRate: total ? Math.round(placed / total * 100) : 0 });
});

app.post("/api/students", (req, res) => {
  const { name, department, year, status, company } = req.body;
  if (!name || !department || !year || !status) {
    return res.status(400).json({ error: "name, department, year and status are required" });
  }
  const student = {
    id: nextId++,
    name: String(name).trim(),
    department: String(department).trim().toUpperCase(),
    year: Number(year),
    status,
    company: company ? String(company).trim() : "—"
  };
  students.push(student);
  res.status(201).json(student);
});

app.patch("/api/students/:id", (req, res) => {
  const student = students.find(s => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ error: "Student not found" });
  const allowed = ["name", "department", "year", "status", "company"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) student[key] = req.body[key];
  }
  res.json(student);
});

app.delete("/api/students/:id", (req, res) => {
  const index = students.findIndex(s => s.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Student not found" });
  const [deleted] = students.splice(index, 1);
  res.json({ message: "Student deleted", student: deleted });
});

app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

app.listen(PORT, "0.0.0.0", () => console.log(`API listening on port ${PORT}`));
