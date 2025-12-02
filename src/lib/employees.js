export async function fetchEmployees() {
  const response = await fetch("/api/employees");

  if (!response.ok) {
    throw new Error(`Failed to fetch employees: ${response.statusText}`);
  }

  const data = await response.json();

  // Convert API response to Map<string, Set<string>> for compatibility with existing code
  const employees = new Map();
  data.forEach((emp) => {
    employees.set(emp.name, new Set(emp.skills));
  });

  return employees;
}
