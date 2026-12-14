import { Router } from "express";
import {
  deleteTask,
  getTask,
  getTasks,
  patchTask,
  postTask,
} from "../controllers/taskController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import {
  createTaskSchema,
  taskIdSchema,
  taskListQuerySchema,
  updateTaskSchema,
} from "../validators/taskSchemas.js";

const router = Router();

router.use(requireAuth);
router.get("/", validate(taskListQuerySchema, "query"), asyncHandler(getTasks));
router.post("/", validate(createTaskSchema), asyncHandler(postTask));
router.get(
  "/:id",
  validate(taskIdSchema, "params"),
  asyncHandler(getTask),
);
router.patch(
  "/:id",
  validate(taskIdSchema, "params"),
  validate(updateTaskSchema),
  asyncHandler(patchTask),
);
router.delete(
  "/:id",
  validate(taskIdSchema, "params"),
  asyncHandler(deleteTask),
);

export default router;
