export function isSufficient(group, employees, requiredSkills) {
  const coveredSkills = new Set();
  for (const emp of group) {
    for (const skill of employees.get(emp)) {
      coveredSkills.add(skill);
    }
  }
  for (const skill of requiredSkills) {
    if (!coveredSkills.has(skill)) return false;
  }
  return true;
}

export function isMinimal(group, employees, requiredSkills) {
  for (const emp of group) {
    const withoutEmp = group.filter((e) => e !== emp);
    if (isSufficient(withoutEmp, employees, requiredSkills)) {
      return false;
    }
  }
  return true;
}
