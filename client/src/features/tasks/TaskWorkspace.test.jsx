// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskWorkspace from "./TaskWorkspace.jsx";
import {
  createTask,
  deleteTask,
  getDashboardSummary,
  listTasks,
  updateTask,
} from "./taskApi.js";

vi.mock("./taskApi.js", () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  getDashboardSummary: vi.fn(),
  listTasks: vi.fn(),
  updateTask: vi.fn(),
}));

const task = {
  id: "task-1",
  title: "Draft project proposal",
  description: "Outline the first milestone",
  dueDate: "2026-12-20T00:00:00.000Z",
  priority: "High",
  status: "Pending",
};

afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  listTasks.mockResolvedValue({
    tasks: [task],
    pagination: { page: 1, pages: 1, total: 1 },
  });
  getDashboardSummary.mockResolvedValue({
    total: 1,
    pending: 1,
    inProgress: 0,
    completed: 0,
  });
  createTask.mockResolvedValue(task);
  updateTask.mockResolvedValue(task);
  deleteTask.mockResolvedValue();
});

describe("TaskWorkspace", () => {
  it("shows user tasks and sends status changes to the API", async () => {
    const user = userEvent.setup();
    render(<TaskWorkspace user={{ name: "Riley Chen" }} onSignOut={vi.fn()} />);

    expect(await screen.findByRole("heading", { name: "Draft project proposal" })).toBeVisible();
    expect(screen.getByText("Outline the first milestone")).toBeVisible();
    expect(screen.getByText("Total tasks")).toBeVisible();
    expect(screen.getByText("In progress")).toBeVisible();
    await user.selectOptions(
      screen.getByLabelText("Status for Draft project proposal"),
      "Completed",
    );

    await waitFor(() => {
      expect(updateTask).toHaveBeenCalledWith("task-1", { status: "Completed" });
    });
  });

  it("validates and submits a new task", async () => {
    const user = userEvent.setup();
    render(<TaskWorkspace user={{ name: "Riley Chen" }} onSignOut={vi.fn()} />);

    await user.click(await screen.findByRole("button", { name: /add task/i }));
    await user.type(screen.getByLabelText("Task title"), "Review release notes");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    await waitFor(() => {
      expect(createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Review release notes",
          priority: "Medium",
          status: "Pending",
          dueDate: null,
        }),
      );
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("shows a clear empty state when there are no tasks", async () => {
    listTasks.mockResolvedValue({
      tasks: [],
      pagination: { page: 1, pages: 1, total: 0 },
    });
    render(<TaskWorkspace user={{ name: "Riley Chen" }} onSignOut={vi.fn()} />);

    expect(await screen.findByRole("heading", { name: "A fresh start" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Create your first task" })).toBeVisible();
  });
});
