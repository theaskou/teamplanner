import { findGroupsPowerSet } from "./powerset.js";
import { findGroupsBacktracking } from "./depth_first.js";
import { isMinimal, isSufficient } from "./helpers.js";

// ============================================
// DATA GENERATION
// ============================================

/**
 * Generate random test data
 * @param {number} numEmployees - Number of employees
 * @param {number} numSkills - Total number of unique skills
 * @param {number} skillsPerEmployee - Average skills per employee
 * @param {number} requiredSkillsCount - Number of required skills
 */
function generateTestData(
  numEmployees,
  numSkills,
  skillsPerEmployee,
  requiredSkillsCount,
) {
  const allSkills = Array.from({ length: numSkills }, (_, i) => `Skill${i}`);
  const employees = new Map();

  for (let i = 0; i < numEmployees; i++) {
    const skills = new Set();

    // Assign random skills
    while (skills.size < skillsPerEmployee) {
      const randomSkill = allSkills[Math.floor(Math.random() * numSkills)];
      skills.add(randomSkill);
    }

    employees.set(`Emp${i}`, skills);
  }

  // Select random required skills
  const requiredSkills = new Set();
  while (requiredSkills.size < requiredSkillsCount) {
    const randomSkill = allSkills[Math.floor(Math.random() * numSkills)];
    requiredSkills.add(randomSkill);
  }

  return { employees, requiredSkills };
}

// ============================================
// BENCHMARK RUNNER
// ============================================

function runBenchmark(
  name,
  numEmployees,
  numSkills,
  skillsPerEmployee,
  requiredSkillsCount,
) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`BENCHMARK: ${name}`);
  console.log(
    `Employees: ${numEmployees}, Skills: ${numSkills}, Skills/Employee: ${skillsPerEmployee}, Required: ${requiredSkillsCount}`,
  );
  console.log("=".repeat(60));

  const { employees, requiredSkills } = generateTestData(
    numEmployees,
    numSkills,
    skillsPerEmployee,
    requiredSkillsCount,
  );

  // Warm up (optional, helps with JIT optimization)
  findGroupsPowerSet(employees, requiredSkills);
  findGroupsBacktracking(employees, requiredSkills);

  // Benchmark Power Set
  const startPowerSet = performance.now();
  const resultsPowerSet = findGroupsPowerSet(employees, requiredSkills);
  const endPowerSet = performance.now();
  const timePowerSet = endPowerSet - startPowerSet;

  // Benchmark Backtracking
  const startBacktrack = performance.now();
  const resultsBacktrack = findGroupsBacktracking(employees, requiredSkills);
  const endBacktrack = performance.now();
  const timeBacktrack = endBacktrack - startBacktrack;

  // Calculate speedup
  const speedup = timePowerSet / timeBacktrack;
  const winner = speedup > 1 ? "Backtracking" : "Power Set";

  console.log(
    `\nPower Set:      ${timePowerSet.toFixed(2)}ms (${resultsPowerSet.length} groups)`,
  );
  console.log(
    `Backtracking:   ${timeBacktrack.toFixed(2)}ms (${resultsBacktrack.length} groups)`,
  );
  console.log(`Speedup:        ${speedup.toFixed(2)}x`);
  console.log(`Winner:         ${winner}`);

  return {
    name,
    numEmployees,
    timePowerSet,
    timeBacktrack,
    speedup,
    winner,
    groupsFound: resultsPowerSet.length,
  };
}

// ============================================
// TEST SUITE
// ============================================

console.log("STARTING BENCHMARK SUITE");
console.log("This will test both approaches with different data sizes\n");

const results = [];

// Test 1: Very small (baseline)
results.push(
  runBenchmark(
    "Very Small Dataset",
    8, // employees
    5, // total skills
    2, // skills per employee
    3, // required skills
  ),
);

// Test 2: Small
results.push(
  runBenchmark(
    "Small Dataset",
    12, // employees
    6, // total skills
    3, // skills per employee
    4, // required skills
  ),
);

// Test 3: Medium
results.push(
  runBenchmark(
    "Medium Dataset",
    15, // employees
    8, // total skills
    3, // skills per employee
    5, // required skills
  ),
);

// Test 4: Medium-Large
results.push(
  runBenchmark(
    "Medium-Large Dataset",
    18, // employees
    10, // total skills
    4, // skills per employee
    6, // required skills
  ),
);

// Test 5: Large (this might be slow for Power Set!)
// Uncomment if you want to test, but be prepared to wait
// results.push(runBenchmark(
//   'Large Dataset',
//   20,  // employees
//   12,  // total skills
//   4,   // skills per employee
//   7    // required skills
// ));

// Test 6: Scenario with small sufficient groups (favors backtracking)
results.push(
  runBenchmark(
    "Small Sufficient Groups Scenario",
    15, // employees
    6, // total skills
    4, // skills per employee (more overlap)
    3, // required skills (few requirements)
  ),
);

// Test 7: Scenario with large sufficient groups (less pruning benefit)
results.push(
  runBenchmark(
    "Large Sufficient Groups Scenario",
    12, // employees
    10, // total skills
    2, // skills per employee (less overlap)
    8, // required skills (many requirements)
  ),
);

// ============================================
// SUMMARY TABLE
// ============================================

console.log("\n\n" + "=".repeat(60));
console.log("SUMMARY TABLE");
console.log("=".repeat(60));
console.log("Employees | Power Set | Backtrack | Speedup | Winner");
console.log("-".repeat(60));

results.forEach((r) => {
  console.log(
    `${String(r.numEmployees).padEnd(9)} | ` +
      `${r.timePowerSet.toFixed(2).padEnd(9)} | ` +
      `${r.timeBacktrack.toFixed(2).padEnd(9)} | ` +
      `${r.speedup.toFixed(2).padEnd(7)}x | ` +
      `${r.winner}`,
  );
});

// ============================================
// CONCLUSIONS
// ============================================

console.log("\n\n" + "=".repeat(60));
console.log("CONCLUSIONS");
console.log("=".repeat(60));

const avgSpeedup =
  results.reduce((sum, r) => sum + r.speedup, 0) / results.length;
const backtrackingWins = results.filter(
  (r) => r.winner === "Backtracking",
).length;

console.log(`\nAverage Speedup: ${avgSpeedup.toFixed(2)}x`);
console.log(`Backtracking won ${backtrackingWins}/${results.length} tests`);
