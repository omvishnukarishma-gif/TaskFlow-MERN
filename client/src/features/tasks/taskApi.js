import { api } from "../../lib/api.js";

export async function listTasks(params, options = {}) {
  const { data } = await api.get("/tasks", { params, signal: options.signal });
  return data;
}

export async function createTask(values) {
  const { data } = await api.post("/tasks", values);
  return data.task;
}

export async function updateTask(id, values) {
  const { data } = await api.patch(`/tasks/${id}`, values);
  return data.task;
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${id}`);
}

export async function getDashboardSummary(options = {}) {
  const { data } = await api.get("/dashboard/summary", {
    signal: options.signal,
  });
  return data.summary;
}
