import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const taskFormSchema = z.object({
  title: z.string().trim().min(1, "Add a task title.").max(120),
  description: z.string().max(2000, "Keep the description under 2,000 characters."),
  dueDate: z.string(),
  priority: z.enum(["Low", "Medium", "High"]),
  status: z.enum(["Pending", "In Progress", "Completed"]),
});

export default function TaskForm({ task, error, onSave, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
      priority: task?.priority ?? "Medium",
      status: task?.status ?? "Pending",
    },
  });

  async function submit(values) {
    const saved = await onSave({
      ...values,
      dueDate: values.dueDate ? `${values.dueDate}T00:00:00.000Z` : null,
    });
    if (saved) onCancel();
  }

  return (
    <form className="task-form" onSubmit={handleSubmit(submit)} noValidate>
      <label>
        Task title
        <input autoFocus maxLength={120} {...register("title")} />
        {errors.title && <span className="field-error">{errors.title.message}</span>}
      </label>
      <label>
        Description <span className="optional-label">Optional</span>
        <textarea rows="4" maxLength={2000} {...register("description")} />
        {errors.description && (
          <span className="field-error">{errors.description.message}</span>
        )}
      </label>
      <div className="form-grid">
        <label>
          Due date <span className="optional-label">Optional</span>
          <input type="date" {...register("dueDate")} />
        </label>
        <label>
          Priority
          <select {...register("priority")}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <label>
          Status
          <select {...register("status")}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onCancel} type="button">
          Cancel
        </button>
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Saving…" : task ? "Save changes" : "Create task"}
        </button>
      </div>
    </form>
  );
}
