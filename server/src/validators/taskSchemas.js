import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "../models/Task.js";

const dueDateSchema = z
  .string()
  .refine((value) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
    }

    return /^\d{4}-\d{2}-\d{2}T/.test(value) && !Number.isNaN(Date.parse(value));
  }, "Enter a valid due date.")
  .transform((value) => new Date(value))
  .nullable();

const taskFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
  dueDate: dueDateSchema.optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
};

export const createTaskSchema = z
  .object(taskFields)
  .extend({
    title: taskFields.title,
  })
  .strict();

export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one task field to update.",
  });

export const taskIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Task id is invalid."),
});

export const taskListQuerySchema = z.object({
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
