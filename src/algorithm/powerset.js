import { isMinimal, isSufficient } from "./helpers.js";

function powerSet(items) {
  const result = [];
  const n = items.length;

  for (let mask = 0; mask < Math.pow(2, n); mask++) {
    const subset = [];

    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        subset.push(items[i]);
      }
    }
    result.push(subset);
  }
  return result;
}

export function findGroupsPowerSet(employees, requiredSkills) {
  const employeeKeys = Array.from(employees.keys());
  const results = [];

  for (const group of powerSet(employeeKeys)) {
    if (group.length === 0) continue;
    if (
      isSufficient(group, employees, requiredSkills) &&
      isMinimal(group, employees, requiredSkills)
    ) {
      results.push(group);
    }
  }
  return results;
}
