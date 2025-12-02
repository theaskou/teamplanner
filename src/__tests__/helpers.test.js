import { describe, test, expect } from "vitest";
import { isSufficient, isMinimal } from "../algorithm/helpers.js";

describe("isSufficient", () => {
  test("should return true when empty group with no required skills", () => {
    const employees = new Map();
    const requiredSkills = new Set();
    const group = [];

    expect(isSufficient(group, employees, requiredSkills)).toBe(true);
  });

  test("should return false when empty group with required skills", () => {
    const employees = new Map();
    const requiredSkills = new Set(["JavaScript"]);
    const group = [];

    expect(isSufficient(group, employees, requiredSkills)).toBe(false);
  });

  test("should return true when group covers all required skills", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS"])],
      ["Bob", new Set(["JavaScript", "Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);
    const group = ["Alice"];

    expect(isSufficient(group, employees, requiredSkills)).toBe(true);
  });

  test("should return false when group is missing one required skill", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript"])],
      ["Bob", new Set(["Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);
    const group = ["Alice"];

    expect(isSufficient(group, employees, requiredSkills)).toBe(false);
  });

  test("should return true when group has extra skills (superset)", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS", "Python", "Rust"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);
    const group = ["Alice"];

    expect(isSufficient(group, employees, requiredSkills)).toBe(true);
  });

  test("should return true when single employee covers all skills", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS", "Python"])],
      ["Bob", new Set(["Java"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS", "Python"]);
    const group = ["Alice"];

    expect(isSufficient(group, employees, requiredSkills)).toBe(true);
  });

  test("should return true when multiple employees collectively cover all skills", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript"])],
      ["Bob", new Set(["CSS"])],
      ["Carol", new Set(["Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS", "Python"]);
    const group = ["Alice", "Bob", "Carol"];

    expect(isSufficient(group, employees, requiredSkills)).toBe(true);
  });

  test("should return false when multiple employees are missing one skill", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript"])],
      ["Bob", new Set(["CSS"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS", "Python"]);
    const group = ["Alice", "Bob"];

    expect(isSufficient(group, employees, requiredSkills)).toBe(false);
  });
});

describe("isMinimal", () => {
  test("should return true for single-person group", () => {
    const employees = new Map([["Alice", new Set(["JavaScript", "CSS"])]]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);
    const group = ["Alice"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(true);
  });

  test("should return true when removing any person breaks sufficiency", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript"])],
      ["Bob", new Set(["CSS"])],
      ["Carol", new Set(["Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS", "Python"]);
    const group = ["Alice", "Bob", "Carol"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(true);
  });

  test("should return false when group has redundant person", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS"])],
      ["Bob", new Set(["JavaScript"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS"]);
    const group = ["Alice", "Bob"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(false);
  });

  test("should return true when two-person group where both are essential", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS"])],
      ["Bob", new Set(["CSS", "Python"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS", "Python"]);
    const group = ["Alice", "Bob"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(true);
  });

  test("should return false when three-person group with one redundant", () => {
    const employees = new Map([
      ["Alice", new Set(["JavaScript", "CSS", "Python"])],
      ["Bob", new Set(["JavaScript"])],
      ["Carol", new Set(["CSS"])],
    ]);
    const requiredSkills = new Set(["JavaScript", "CSS", "Python"]);
    const group = ["Alice", "Bob", "Carol"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(false);
  });

  test("should return true when each person contributes unique required skill", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B"])],
      ["Bob", new Set(["B", "C"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);
    const group = ["Alice", "Bob"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(true);
  });

  test("should return false when one person has all skills but group includes others", () => {
    const employees = new Map([
      ["Alice", new Set(["A", "B", "C"])],
      ["Bob", new Set(["A"])],
      ["Carol", new Set(["B"])],
    ]);
    const requiredSkills = new Set(["A", "B", "C"]);
    const group = ["Alice", "Bob", "Carol"];

    expect(isMinimal(group, employees, requiredSkills)).toBe(false);
  });
});
