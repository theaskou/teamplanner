import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "employees.db");
const db = new DatabaseSync(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS employee_skills (
    employee_id INTEGER,
    skill TEXT NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    PRIMARY KEY (employee_id, skill)
  )
`);

// Seed database with initial data
function seedDatabase() {
  const employees = [
    { name: "Anna", skills: ["A", "B", "C", "G"] },
    { name: "Bent", skills: ["B", "C", "D"] },
    { name: "Carl", skills: ["D", "E", "F"] },
    { name: "Dorthe", skills: ["A", "C", "E", "G"] },
  ];

  // Check if already seeded
  const count = db.prepare("SELECT COUNT(*) as count FROM employees").get();
  if (count.count > 0) {
    console.log("Database already seeded");
    return;
  }

  console.log("Seeding database…");

  // Insert employees and skills
  const insertEmployee = db.prepare("INSERT INTO employees (name) VALUES (?)");
  const insertSkill = db.prepare(
    "INSERT INTO employee_skills (employee_id, skill) VALUES (?, ?)",
  );

  employees.forEach((emp) => {
    const result = insertEmployee.run(emp.name);
    const employeeId = result.lastInsertRowid;

    emp.skills.forEach((skill) => {
      insertSkill.run(employeeId, skill);
    });
  });

  console.log("Database seeded successfully");
}

// Get all employees with their skills
export function getAllEmployees() {
  const employees = db.prepare("SELECT id, name FROM employees").all();

  const result = employees.map((employee) => {
    const skills = db
      .prepare(
        "SELECT skill FROM employee_skills WHERE employee_id = ? ORDER BY skill",
      )
      .all(employee.id);

    return {
      name: employee.name,
      skills: skills.map((s) => s.skill),
    };
  });

  return result;
}

// Initialize database
seedDatabase();

export { db };
