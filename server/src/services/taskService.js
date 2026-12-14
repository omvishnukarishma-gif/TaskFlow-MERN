import { Task } from "../models/Task.js";

function presentTask(task) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    dueDate: task.dueDate,
    priority: task.priority,
    status: task.status,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listTasks(userId, { status, priority, search, page, limit }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    const expression = new RegExp(escapeRegExp(search), "i");
    filter.$or = [{ title: expression }, { description: expression }];
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ]);

  return {
    tasks: tasks.map(presentTask),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function createTask(userId, values) {
  const task = await Task.create({ ...values, user: userId });
  return presentTask(task);
}

export async function findTask(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, user: userId }).lean();
  return task ? presentTask(task) : null;
}

export async function updateTask(userId, taskId, values) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    { $set: values },
    { returnDocument: "after", runValidators: true },
  ).lean();

  return task ? presentTask(task) : null;
}

export async function removeTask(userId, taskId) {
  const result = await Task.deleteOne({ _id: taskId, user: userId });
  return result.deletedCount === 1;
}
