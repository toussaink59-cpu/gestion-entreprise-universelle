import { describe, expect, it } from "vitest";
import { calculateWeightedProjectProgress, type ProgressTask } from "./progress";

const task = (overrides: Partial<ProgressTask> = {}): ProgressTask => ({
  status: "in_progress",
  progress_percent: 0,
  planned_effort: 1,
  planned_effort_unit: "day",
  ...overrides,
});

describe("calculateWeightedProjectProgress", () => {
  it("converts days to eight working hours and weights each task", () => {
    const result = calculateWeightedProjectProgress([
      task({ progress_percent: 30, planned_effort: 8, planned_effort_unit: "hour" }),
      task({ progress_percent: 50, planned_effort: 1, planned_effort_unit: "day" }),
      task({ progress_percent: 0, planned_effort: 4, planned_effort_unit: "hour" }),
    ]);
    expect(result).toMatchObject({ percent: 32, estimationComplete: true, activeTaskCount: 3, unestimatedTaskCount: 0, totalEffortHours: 20 });
  });

  it("excludes cancelled tasks from both weighted progress and total effort", () => {
    const result = calculateWeightedProjectProgress([
      task({ progress_percent: 30, planned_effort: 1, planned_effort_unit: "day" }),
      task({ status: "cancelled", progress_percent: 100, planned_effort: 100, planned_effort_unit: "day" }),
      task({ progress_percent: 50, planned_effort: 1, planned_effort_unit: "day" }),
    ]);
    expect(result).toMatchObject({ percent: 40, estimationComplete: true, activeTaskCount: 2, totalEffortHours: 16 });
  });

  it("does not claim a complete project percentage while an active task has no estimate", () => {
    const result = calculateWeightedProjectProgress([
      task({ progress_percent: 80, planned_effort: 1, planned_effort_unit: "day" }),
      task({ progress_percent: 30, planned_effort: null }),
    ]);
    expect(result).toMatchObject({ percent: 0, estimationComplete: false, activeTaskCount: 2, unestimatedTaskCount: 1 });
  });

  it("returns zero and a complete estimate when there are no active tasks", () => {
    const result = calculateWeightedProjectProgress([
      task({ status: "cancelled", progress_percent: 100, planned_effort: 2, planned_effort_unit: "day" }),
    ]);
    expect(result).toMatchObject({ percent: 0, estimationComplete: true, activeTaskCount: 0, unestimatedTaskCount: 0, totalEffortHours: 0 });
  });

  it("rounds the weighted percentage to the nearest whole percent", () => {
    const result = calculateWeightedProjectProgress([
      task({ progress_percent: 30, planned_effort: 1, planned_effort_unit: "day" }),
      task({ progress_percent: 50, planned_effort: 1, planned_effort_unit: "day" }),
      task({ progress_percent: 0, planned_effort: 1, planned_effort_unit: "day" }),
    ]);
    expect(result.percent).toBe(27);
  });
});
