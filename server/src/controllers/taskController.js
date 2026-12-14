import {
  createTask,
  findTask,
  listTasks,
  removeTask,
  updateTask,
} from "../services/taskService.js";
import { HttpError } from "../middleware/errorHandler.js";

export async function getTasks(request, response) {
  const result = await listTasks(request.user._id, request.validated.query);
  response.json(result);
}

export async function postTask(request, response) {
  const task = await createTask(request.user._id, request.validated.body);
  response.status(201).json({ task });
}

export async function getTask(request, response) {
  const task = await findTask(request.user._id, request.params.id);
  if (!task) throw new HttpError(404, "Task not found");
  response.json({ task });
}

export async function patchTask(request, response) {
  const task = await updateTask(
    request.user._id,
    request.params.id,
    request.validated.body,
  );
  if (!task) throw new HttpError(404, "Task not found");
  response.json({ task });
}

export async function deleteTask(request, response) {
  const deleted = await removeTask(request.user._id, request.params.id);
  if (!deleted) throw new HttpError(404, "Task not found");
  response.status(204).end();
}
