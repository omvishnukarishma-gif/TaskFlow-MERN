import { Task } from "../models/Task.js";

export async function getTaskSummary(userId) {
  const groupedCounts = await Task.aggregate([
    { $match: { user: userId } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(
    groupedCounts.map(({ _id, count }) => [_id, count]),
  );

  return {
    total:
      (counts.Pending ?? 0) +
      (counts["In Progress"] ?? 0) +
      (counts.Completed ?? 0),
    pending: counts.Pending ?? 0,
    inProgress: counts["In Progress"] ?? 0,
    completed: counts.Completed ?? 0,
  };
}
