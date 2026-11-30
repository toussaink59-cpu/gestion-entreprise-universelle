export type PlannedEffortUnit = "hour" | "day";
export type ProgressTask = {
  status: string;
  progress_percent: number;
  planned_effort: number | string | null;
  planned_effort_unit: PlannedEffortUnit;
};

export type WeightedProjectProgress = {
  percent: number;
  estimationComplete: boolean;
  activeTaskCount: number;
  unestimatedTaskCount: number;
  totalEffortHours: number;
};

export function calculateWeightedProjectProgress(tasks: readonly ProgressTask[]): WeightedProjectProgress {
  const activeTasks = tasks.filter((task) => task.status !== "cancelled");
  const unestimatedTaskCount = activeTasks.filter((task) => task.planned_effort === null || task.planned_effort === "").length;
  if (activeTasks.length === 0) {
    return { percent: 0, estimationComplete: true, activeTaskCount: 0, unestimatedTaskCount: 0, totalEffortHours: 0 };
  }
  if (unestimatedTaskCount > 0) {
    return { percent: 0, estimationComplete: false, activeTaskCount: activeTasks.length, unestimatedTaskCount, totalEffortHours: 0 };
  }

  let totalEffortHours = 0;
  let weightedProgress = 0;
  for (const task of activeTasks) {
    const effort = Number(task.planned_effort);
    if (!Number.isFinite(effort) || effort <= 0 || (task.planned_effort_unit !== "hour" && task.planned_effort_unit !== "day")) {
      return { percent: 0, estimationComplete: false, activeTaskCount: activeTasks.length, unestimatedTaskCount: activeTasks.length, totalEffortHours: 0 };
    }
    const hours = effort * (task.planned_effort_unit === "day" ? 8 : 1);
    totalEffortHours += hours;
    const progress = Math.max(0, Math.min(100, Number(task.progress_percent) || 0));
    weightedProgress += progress * hours;
  }
  if (totalEffortHours <= 0) {
    return { percent: 0, estimationComplete: false, activeTaskCount: activeTasks.length, unestimatedTaskCount: activeTasks.length, totalEffortHours: 0 };
  }
  return {
    percent: Math.round(weightedProgress / totalEffortHours),
    estimationComplete: true,
    activeTaskCount: activeTasks.length,
    unestimatedTaskCount: 0,
    totalEffortHours,
  };
}
