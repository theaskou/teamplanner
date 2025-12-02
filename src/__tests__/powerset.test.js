import { describe, test, expect } from "vitest";
import { findGroupsPowerSet } from "../algorithm/powerset.js";
import { findGroupsBacktracking } from "../algorithm/depth_first.js";
import { isMinimal, isSufficient } from "../algorithm/helpers.js";

// Helper function to sort groups for comparison
function sortResults(results) {
  return results
    .map((group) => [...group].sort())
    .sort((a, b) => {
      if (a.length !== b.length) return a.length - b.length;
      return a.join(",").localeCompare(b.join(","));
    });
}

describe("findGroupsPowerSet", () => {
  test("should return empty array when no employees", () => {
    const employees = new Map();
    const requiredSkills = new Set(["JavaScript"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    expect(results).toEqual([]);
  });

  test("should return empty array when no required skills", () => {
    const employees = new Map([["Alice", new Set(["JavaScript"])]]);
    const requiredSkills = new Set();

    const results = findGroupsPowerSet(employees, requiredSkills);

    // Power set algorithm skips empty groups (line 25 in powerset.js)
    // So when no skills are required, it returns empty array
    expect(results).toEqual([]);
  });

  test("should return empty array when impossible to satisfy requirements", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript"])],
      ["Bob", new Set(["CSS"])],
    ]);
    const requiredSkills = new Set(["Python"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    expect(results).toEqual([]);
  });

  test("should skip empty group correctly", () => {
    const employees = new Map([["Alice", new Set(["JavaScript"])]]);
    const requiredSkills = new Set(["JavaScript"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    // Should not include empty group
    expect(results.every((group) => group.length > 0)).toBe(true);
  });

  test("should return single solution when only one minimal group exists", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS"])],
      ["Bob", new Set(["JavaScript"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    expect(results).toHaveLength(1);
    expect(results[0].sort()).toEqual(["Alice"]);
  });

  test("should return all minimal solutions when multiple exist", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["A", "C"])],
      ["Carol", new Set(["B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    expect(results).toHaveLength(3);

    const sortedResults = sortResults(results);
    expect(sortedResults).toContainEqual(["Alice", "Bob"]);
    expect(sortedResults).toContainEqual(["Alice", "Carol"]);
    expect(sortedResults).toContainEqual(["Bob", "Carol"]);
  });

  test("should verify all results are minimal", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["B", "C"])],
      ["Carol", new Set(["A", "C"])],
      ["David", new Set(["A", "B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    expect(results.length).toBeGreaterThan(0);

    results.forEach((group) => {
      expect(isMinimal(group, employees, requiredSkills)).toBe(true);
    });
  });

  test("should verify all results are sufficient", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["B", "C"])],
      ["Carol", new Set(["A", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    results.forEach((group) => {
      expect(isSufficient(group, employees, requiredSkills)).toBe(true);
    });
  });

  test("should handle single employee with all required skills", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B", "C"])],
      ["Bob", new Set(["A"])],
      ["Carol", new Set(["B"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    // Alice alone is minimal, but there may be other combinations
    expect(results.length).toBeGreaterThan(0);
    const aliceOnly = results.find((g) => g.length === 1 && g[0] === "Alice");
    expect(aliceOnly).toBeDefined();
  });

  test("should return group with all employees when all are needed", () => {
    const employees = new Map([
      ["Alice", new Set(["A"])],
      ["Bob", new Set(["B"])],
      ["Carol", new Set(["C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsPowerSet(employees, requiredSkills);

    expect(results).toHaveLength(1);
    expect(results[0].sort()).toEqual(["Alice", "Bob", "Carol"]);
  });
});

describe("Algorithm Comparison: PowerSet vs Backtracking", () => {
  test("should produce identical results for simple case", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS"])],
      ["Bob", new Set(["JavaScript", "Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(sortResults(powerSetResults)).toEqual(sortResults(backtrackResults));
  });

  test("should produce identical results for multiple solutions", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["A", "C"])],
      ["Carol", new Set(["B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(sortResults(powerSetResults)).toEqual(sortResults(backtrackResults));
  });

  test("should produce identical results when no solution exists", () => {
    const employees = new Map([
      ["Alice", new Set(["Java"])],
      ["Bob", new Set(["Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(powerSetResults).toEqual([]);
    expect(backtrackResults).toEqual([]);
  });

  test("should produce identical results for complex overlapping skills", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "Python"])],
      ["Bob", new Set(["JavaScript", "CSS"])],
      ["Carol", new Set(["Python", "CSS"])],
      ["David", new Set(["JavaScript"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "Python", "CSS"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(sortResults(powerSetResults)).toEqual(sortResults(backtrackResults));
  });

  test("should produce identical results when all employees needed", () => {
    const employees = new Map([
      ["Alice", new Set(["A"])],
      ["Bob", new Set(["B"])],
      ["Carol", new Set(["C"])],
      ["David", new Set(["D"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C", "D"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(sortResults(powerSetResults)).toEqual(sortResults(backtrackResults));
  });

  test("should produce identical results with subset skills", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B", "C"])],
      ["Bob", new Set(["A", "B"])],
      ["Carol", new Set(["B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(sortResults(powerSetResults)).toEqual(sortResults(backtrackResults));
  });

  test("should agree on minimal groups for moderate dataset", () => {
    const employees = new Map([
      ["Emp1", new Set(["A", "B"])],
      ["Emp2", new Set(["B", "C"])],
      ["Emp3", new Set(["C", "D"])],
      ["Emp4", new Set(["A", "D"])],
      ["Emp5", new Set(["A", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C", "D"]);

    const powerSetResults = findGroupsPowerSet(employees, requiredSkills);
    const backtrackResults = findGroupsBacktracking(employees, requiredSkills);

    expect(sortResults(powerSetResults)).toEqual(sortResults(backtrackResults));

    // Also verify both found the same number of solutions
    expect(powerSetResults.length).toBe(backtrackResults.length);
  });
});
