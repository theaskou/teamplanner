import { isMinimal } from "./helpers.js";

export function findGroupsBacktracking(employees, requiredSkills) {
  const employeeKeys = Array.from(employees.keys());
  const results = [];

  function backtrack(group, coveredSkills, startIdx) {
    const allCovered = [...requiredSkills].every((s) => coveredSkills.has(s));

    if (allCovered) {
      if (isMinimal(group, employees, requiredSkills)) {
        results.push([...group]);
      }
      return;
    }

    for (let i = startIdx; i < employeeKeys.length; i++) {
      const emp = employeeKeys[i];
      const empSkills = employees.get(emp);

      group.push(emp);
      const newCovered = new Set(coveredSkills);
      for (const skill of empSkills) {
        newCovered.add(skill);
      }

      backtrack(group, newCovered, i + 1);
      group.pop();
    }
  }

  backtrack([], new Set(), 0);
  return results;
}
