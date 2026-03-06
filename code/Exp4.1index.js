// Employee Management System (CLI)
// Node.js only (no dependencies)
// Features: CRUD + validation + persistence (employees.json)

const fs = require("fs");
const path = require("path");
const readline = require("readline");

// ---------- Persistence ----------
const DATA_FILE = path.join(__dirname, "employees.json");

function loadEmployees() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, "utf-8").trim();
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.log("Warning: Could not read employees.json. Starting fresh.");
    return [];
  }
}

function saveEmployees(employees) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(employees, null, 2), "utf-8");
  } catch (err) {
    console.log("Error saving data:", err.message);
  }
}

// ---------- CLI Utilities ----------
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans)));
}

function printMenu() {
  console.log("\nEmployee Management System");
  console.log("1. Add Employee");
  console.log("2. List Employees");
  console.log("3. Update Employee");
  console.log("4. Delete Employee");
  console.log("5. Exit");
}

function formatMoney(n) {
  return `$${n}`;
}

// ---------- Validation ----------
function validateName(name) {
  const n = name.trim();
  if (n.length < 2) return "Name must be at least 2 characters.";
  return null;
}

function validatePosition(pos) {
  const p = pos.trim();
  if (p.length < 2) return "Position must be at least 2 characters.";
  return null;
}

function validateSalary(sal) {
  const num = Number(sal);
  if (!Number.isFinite(num)) return "Salary must be a valid number.";
  if (num <= 0) return "Salary must be greater than 0.";
  return null;
}

function validateMenuChoice(choice) {
  const num = Number(choice);
  if (!Number.isInteger(num) || num < 1 || num > 5)
    return "Please enter a number from 1 to 5.";
  return null;
}

// ---------- CRUD Operations ----------
function listEmployees(employees) {
  console.log("\nEmployee List:");
  if (employees.length === 0) {
    console.log("No employees found.");
    console.log("Total employees: 0");
    return;
  }

  for (const emp of employees) {
    console.log(
      `ID: ${emp.id}, Name: ${emp.name}, Position: ${emp.position}, Salary: ${formatMoney(emp.salary)}`
    );
  }
  console.log(`Total employees: ${employees.length}`);
}

async function addEmployee(employees) {
  let name = "";
  while (true) {
    name = await ask("Employee Name: ");
    const err = validateName(name);
    if (!err) break;
    console.log("Invalid:", err);
  }

  let position = "";
  while (true) {
    position = await ask("Position: ");
    const err = validatePosition(position);
    if (!err) break;
    console.log("Invalid:", err);
  }

  let salaryStr = "";
  while (true) {
    salaryStr = await ask("Salary: ");
    const err = validateSalary(salaryStr);
    if (!err) break;
    console.log("Invalid:", err);
  }

  const employee = {
    id: Date.now(), // simple unique-ish ID
    name: name.trim(),
    position: position.trim(),
    salary: Number(salaryStr),
  };

  employees.push(employee); // array operation
  saveEmployees(employees); // persist

  console.log("Employee added successfully!");
}

async function updateEmployee(employees) {
  if (employees.length === 0) {
    console.log("No employees to update.");
    return;
  }

  listEmployees(employees);
  const idStr = await ask("\nEnter Employee ID to update: ");
  const id = Number(idStr);

  const index = employees.findIndex((e) => e.id === id);
  if (index === -1) {
    console.log("Employee not found with that ID.");
    return;
  }

  const emp = employees[index];
  console.log("\nLeave blank to keep existing value.");

  // Name
  const newName = await ask(`New Name (${emp.name}): `);
  if (newName.trim() !== "") {
    const err = validateName(newName);
    if (err) {
      console.log("Invalid:", err);
      return;
    }
    emp.name = newName.trim();
  }

  // Position
  const newPos = await ask(`New Position (${emp.position}): `);
  if (newPos.trim() !== "") {
    const err = validatePosition(newPos);
    if (err) {
      console.log("Invalid:", err);
      return;
    }
    emp.position = newPos.trim();
  }

  // Salary
  const newSalary = await ask(`New Salary (${emp.salary}): `);
  if (newSalary.trim() !== "") {
    const err = validateSalary(newSalary);
    if (err) {
      console.log("Invalid:", err);
      return;
    }
    emp.salary = Number(newSalary);
  }

  employees[index] = emp; // array update
  saveEmployees(employees);

  console.log("Employee updated successfully!");
}

async function deleteEmployee(employees) {
  if (employees.length === 0) {
    console.log("No employees to delete.");
    return;
  }

  listEmployees(employees);
  const idStr = await ask("\nEnter Employee ID to delete: ");
  const id = Number(idStr);

  const index = employees.findIndex((e) => e.id === id);
  if (index === -1) {
    console.log("Employee not found with that ID.");
    return;
  }

  const confirm = await ask(
    `Are you sure you want to delete ${employees[index].name}? (y/n): `
  );

  if (confirm.trim().toLowerCase() !== "y") {
    console.log("Delete cancelled.");
    return;
  }

  employees.splice(index, 1); // array delete
  saveEmployees(employees);

  console.log("Employee deleted successfully!");
}

// ---------- Main Loop ----------
async function main() {
  const employees = loadEmployees();

  while (true) {
    printMenu();
    const choice = await ask("Select an option: ");

    const err = validateMenuChoice(choice);
    if (err) {
      console.log("Invalid:", err);
      continue;
    }

    switch (Number(choice)) {
      case 1:
        await addEmployee(employees);
        break;
      case 2:
        listEmployees(employees);
        break;
      case 3:
        await updateEmployee(employees);
        break;
      case 4:
        await deleteEmployee(employees);
        break;
      case 5:
        console.log("Exiting... Goodbye!");
        rl.close();
        return;
    }
  }
}

main();