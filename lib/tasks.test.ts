import { beforeEach, describe, expect, it } from "vitest";
import { openDb } from "./db";
import { createTask, listTasks, moveTask, RuleViolation } from "./tasks";
import type { DatabaseSync } from "node:sqlite";

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
});

describe("tasks", () => {
  it("creates a task in todo", () => {
    const t = createTask(db, { title: "Write the team agreement", estimateHours: 2 });
    expect(t.status).toBe("todo");
    expect(listTasks(db)).toHaveLength(1);
  });

  it("rejects an empty title", () => {
    expect(() => createTask(db, { title: "  " })).toThrow(RuleViolation);
  });

  it("follows todo → doing → done and keeps done final", () => {
    const t = createTask(db, { title: "Add a hook" });
    moveTask(db, t.id, "doing");
    moveTask(db, t.id, "done");
    expect(() => moveTask(db, t.id, "todo")).toThrow(RuleViolation);
  });

  it("does not skip doing", () => {
    const t = createTask(db, { title: "Path rule" });
    expect(() => moveTask(db, t.id, "done")).toThrow(RuleViolation);
  });
});

// TASK-7: test list U1–U15 in docs/specs/TASK-7.md
describe("estimateHours is a whole number 1..40 (TASK-7)", () => {
  const MESSAGE = "estimateHours must be a whole number 1..40";

  it.each([
    ["U1: accepts the lower bound", 1],
    ["U2: accepts the upper bound", 40],
  ])("%s", (_, hours) => {
    expect(createTask(db, { title: "t", estimateHours: hours }).estimateHours).toBe(hours);
  });

  it.each([
    ["U3: rejects below the range", 0],
    ["U4: rejects above the range", 41],
    ["U5: rejects a fraction", 1.5],
    ["U6: rejects a numeric string", "3"],
    ["U7: rejects a non-numeric string", "abc"],
    ["U8: rejects a negative", -1],
    ["U9: rejects NaN", NaN],
    ["U10: rejects Infinity", Infinity],
    ["U11: rejects a boolean", true],
    ["U12: rejects an array", []],
    ["U13: rejects an object", {}],
  ])("%s", (_, hours) => {
    let error: unknown;
    try {
      createTask(db, { title: "t", estimateHours: hours });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(RuleViolation);
    expect((error as Error).message).toBe(MESSAGE);
    expect(listTasks(db)).toHaveLength(0);
  });

  it("U14: creates without an estimate", () => {
    expect(createTask(db, { title: "t" }).estimateHours).toBeNull();
  });

  it("U15: treats null as absent", () => {
    expect(createTask(db, { title: "t", estimateHours: null }).estimateHours).toBeNull();
  });
});
