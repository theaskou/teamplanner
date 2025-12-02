import { describe, test, expect } from "vitest";
import { findGroupsBacktracking } from "../algorithm/depth_first.js";
import { isMinimal, isSufficient } from "../algorithm/helpers.js";

describe("findGroupsBacktracking", () => {
  test("should return empty array when no employees", () => {
    const employees = new Map();
    const requiredSkills = new Set(["JavaScript"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toEqual([]);
  });

  test("should return empty group when no required skills", () => {
    const employees = new Map([["Alice", new Set(["JavaScript"])]]);
    const requiredSkills = new Set();

    const results = findGroupsBacktracking(employees, requiredSkills);

    // When no skills are required, empty group is sufficient and minimal
    expect(results).toEqual([[]]);
  });

  test("should return empty array when impossible to satisfy requirements", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript"])],
      ["Bob", new Set(["CSS"])],
    ]);
    const requiredSkills = new Set(["Python"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toEqual([]);
  });

  test("should return single solution when only one minimal group exists", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS"])],
      ["Bob", new Set(["JavaScript"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toHaveLength(1);
    expect(results[0]).toEqual(["Alice"]);
  });

  test("should return all minimal solutions when multiple exist", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["A", "C"])],
      ["Carol", new Set(["B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toHaveLength(3);

    // Sort for consistent comparison
    const sortedResults = results.map((g) => [...g].sort()).sort();
    expect(sortedResults).toContainEqual(["Alice", "Bob"]);
    expect(sortedResults).toContainEqual(["Alice", "Carol"]);
    expect(sortedResults).toContainEqual(["Bob", "Carol"]);
  });

  test("should handle overlapping employee skills correctly", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "Python"])],
      ["Bob", new Set(["JavaScript", "CSS"])],
      ["Carol", new Set(["Python", "CSS"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "Python", "CSS"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results.length).toBeGreaterThan(0);

    // Verify each result is minimal and sufficient
    results.forEach((group) => {
      expect(isMinimal(group, employees, requiredSkills)).toBe(true);
      expect(isSufficient(group, employees, requiredSkills)).toBe(true);
    });
  });

  test("should return group with all employees when all are needed", () => {
    const employees = new Map([
      ["Alice", new Set(["A"])],
      ["Bob", new Set(["B"])],
      ["Carol", new Set(["C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toHaveLength(1);
    expect(results[0].sort()).toEqual(["Alice", "Bob", "Carol"]);
  });

  test("should handle single employee with all required skills", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B", "C"])],
      ["Bob", new Set(["A"])],
      ["Carol", new Set(["B"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toHaveLength(1);
    expect(results[0]).toEqual(["Alice"]);
  });

  test("should verify all results are minimal", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["B", "C"])],
      ["Carol", new Set(["A", "C"])],
      ["David", new Set(["A", "B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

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

    const results = findGroupsBacktracking(employees, requiredSkills);

    results.forEach((group) => {
      expect(isSufficient(group, employees, requiredSkills)).toBe(true);
    });
  });

  test("should handle employees with no overlapping skills", () => {
    const employees = new Map([
      ["Alice", new Set(["Java"])],
      ["Bob", new Set(["Python"])],
      ["Carol", new Set(["Ruby"])],
    ]);
    const requiredSkills = new Set(["Java", "Python"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    expect(results).toHaveLength(1);
    expect(results[0].sort()).toEqual(["Alice", "Bob"]);
  });

  test("should handle larger employee set with reasonable performance", () => {
    const employees = new Map([
      ["Emp1", new Set(["A", "B"])],
      ["Emp2", new Set(["B", "C"])],
      ["Emp3", new Set(["C", "D"])],
      ["Emp4", new Set(["D", "E"])],
      ["Emp5", new Set(["A", "E"])],
      ["Emp6", new Set(["A"])],
      ["Emp7", new Set(["B"])],
      ["Emp8", new Set(["C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C", "D", "E"]);

    const startTime = performance.now();
    const results = findGroupsBacktracking(employees, requiredSkills);
    const endTime = performance.now();

    expect(results.length).toBeGreaterThan(0);
    expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second

    // Verify correctness
    results.forEach((group) => {
      expect(isMinimal(group, employees, requiredSkills)).toBe(true);
      expect(isSufficient(group, employees, requiredSkills)).toBe(true);
    });
  });

  test("should handle case where some employees have subset of others skills", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B", "C"])],
      ["Bob", new Set(["A", "B"])],
      ["Carol", new Set(["B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);

    const results = findGroupsBacktracking(employees, requiredSkills);

    // Both ['Alice'] and ['Bob', 'Carol'] are minimal solutions
    expect(results).toHaveLength(2);
    const sortedResults = results.map((g) => [...g].sort()).sort();
    expect(sortedResults).toContainEqual(["Alice"]);
    expect(sortedResults).toContainEqual(["Bob", "Carol"]);
  });
});
