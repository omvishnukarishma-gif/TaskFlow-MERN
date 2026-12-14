import { useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  CircleCheck,
  CircleDashed,
  ClipboardList,
  ChevronDown,
  CircleAlert,
  Clock3,
  ListFilter,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { getApiError } from "../../lib/api.js";
import {
  createTask,
  deleteTask,
  getDashboardSummary,
  listTasks,
  updateTask,
} from "./taskApi.js";
import TaskForm from "./TaskForm.jsx";

function formatDueDate(value) {
  if (!value) return null;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default function TaskWorkspace({ user, onSignOut, logoutError = "" }) {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editor, setEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState("");
  const [busyTaskId, setBusyTaskId] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setSummary(null);
    setSummaryError("");

    getDashboardSummary({ signal: controller.signal })
      .then(setSummary)
      .catch((requestError) => {
        if (requestError.name !== "CanceledError") {
          setSummaryError(getApiError(requestError));
        }
      });

    listTasks(
      {
        search: search || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        page,
        limit: 10,
      },
      { signal: controller.signal },
    )
      .then(({ tasks: result, pagination: pageInfo }) => {
        setTasks(result);
        setPagination(pageInfo);
      })
      .catch((requestError) => {
        if (requestError.name !== "CanceledError") {
          setError(getApiError(requestError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, statusFilter, priorityFilter, page, refreshKey]);

  async function saveTask(values) {
    setFormError("");
    try {
      if (editor.task) await updateTask(editor.task.id, values);
      else await createTask(values);
      setRefreshKey((key) => key + 1);
      return true;
    } catch (requestError) {
      setFormError(getApiError(requestError));
      return false;
    }
  }

  async function changeStatus(task, status) {
    setBusyTaskId(task.id);
    setError("");
    try {
      await updateTask(task.id, { status });
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyTaskId("");
    }
  }

  async function confirmDelete() {
    try {
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(getApiError(requestError));
      setDeleteTarget(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand-mark" href="/" aria-label="TaskFlow home">
          taskflow<span>.</span>
        </a>
        <div className="topbar-actions">
          <span className="user-greeting">Hi, {user.name.split(" ")[0]}</span>
          <button className="icon-text-button" onClick={onSignOut} type="button">
            <LogOut size={16} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="workspace-main">
        <section className="workspace-heading">
          <div>
            <p className="section-kicker">YOUR WORKSPACE</p>
            <h1>My tasks</h1>
            <p className="section-subtitle">A clear view of what needs your attention.</p>
          </div>
          <button
            className="primary-button add-task-button"
            onClick={() => {
              setFormError("");
              setEditor({ task: null });
            }}
            type="button"
          >
            <Plus size={18} aria-hidden="true" />
            Add task
          </button>
        </section>
        <section className="summary-grid" aria-label="Task statistics">
          {[
            { label: "Total tasks", value: summary?.total, icon: ClipboardList, tone: "violet" },
            { label: "Pending", value: summary?.pending, icon: CircleDashed, tone: "amber" },
            { label: "In progress", value: summary?.inProgress, icon: Clock3, tone: "blue" },
            { label: "Completed", value: summary?.completed, icon: CircleCheck, tone: "green" },
          ].map(({ label, value, icon: Icon, tone }) => (
            <article className="summary-card" key={label}>
              <span className={`summary-icon ${tone}`}><Icon size={19} aria-hidden="true" /></span>
              <span className="summary-label">{label}</span>
              <strong>{value ?? (summaryError ? "—" : "…")}</strong>
            </article>
          ))}
        </section>
        {summaryError && (
          <p className="summary-error" role="status">
            Statistics unavailable: {summaryError}
          </p>
        )}
        {logoutError && <p className="inline-error" role="alert">{logoutError}</p>}

        <section className="task-panel" aria-label="Task list">
          <div className="task-toolbar">
            <label className="search-field">
              <Search size={17} aria-hidden="true" />
              <span className="visually-hidden">Search tasks</span>
              <input
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search your tasks"
                value={searchInput}
              />
            </label>
            <div className="filter-field">
              <ListFilter size={16} aria-hidden="true" />
              <label>
                <span className="visually-hidden">Filter by status</span>
                <select
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                  value={statusFilter}
                >
                  <option value="">All statuses</option>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </label>
            </div>
            <div className="filter-field">
              <ChevronDown size={16} aria-hidden="true" />
              <label>
                <span className="visually-hidden">Filter by priority</span>
                <select
                  onChange={(event) => {
                    setPriorityFilter(event.target.value);
                    setPage(1);
                  }}
                  value={priorityFilter}
                >
                  <option value="">All priorities</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </label>
            </div>
          </div>

          {error && (
            <div className="inline-error" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              <span>{error}</span>
              <button onClick={() => setRefreshKey((key) => key + 1)} type="button">
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="list-state" aria-live="polite">
              <span className="spinner" />
              Loading your tasks…
            </div>
          ) : !error && tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Check size={24} /></div>
              <h2>{search || statusFilter || priorityFilter ? "No matching tasks" : "A fresh start"}</h2>
              <p>
                {search || statusFilter || priorityFilter
                  ? "Try changing the search or filters."
                  : "Add a task to turn your plans into progress."}
              </p>
              {!search && !statusFilter && !priorityFilter && (
                <button
                  className="secondary-button"
                  onClick={() => setEditor({ task: null })}
                  type="button"
                >
                  Create your first task
                </button>
              )}
            </div>
          ) : !error ? (
            <>
              <div className="task-list-heading">
                <span>{pagination.total} {pagination.total === 1 ? "task" : "tasks"}</span>
                <span>Update status as work moves forward</span>
              </div>
              <ul className="task-list">
                {tasks.map((task) => (
                  <li className="task-row" key={task.id}>
                    <div className={`task-check ${task.status === "Completed" ? "is-done" : ""}`}>
                      {task.status === "Completed" && <Check size={14} aria-hidden="true" />}
                    </div>
                    <div className="task-content">
                      <h2 className={task.status === "Completed" ? "completed-title" : ""}>
                        {task.title}
                      </h2>
                      {task.description && <p>{task.description}</p>}
                      <div className="task-meta">
                        <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                          {task.priority} priority
                        </span>
                        {task.dueDate && (
                          <span className="due-date">
                            <CalendarDays size={14} aria-hidden="true" />
                            {formatDueDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                    <label className="status-select">
                      <span className="visually-hidden">Status for {task.title}</span>
                      <select
                        disabled={busyTaskId === task.id}
                        onChange={(event) => changeStatus(task, event.target.value)}
                        value={task.status}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </label>
                    <div className="task-actions">
                      <button
                        aria-label={`Edit ${task.title}`}
                        className="icon-button"
                        onClick={() => {
                          setFormError("");
                          setEditor({ task });
                        }}
                        type="button"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        aria-label={`Delete ${task.title}`}
                        className="icon-button danger-action"
                        onClick={() => setDeleteTarget(task)}
                        type="button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    className="secondary-button"
                    disabled={page <= 1}
                    onClick={() => setPage((value) => value - 1)}
                    type="button"
                  >
                    Previous
                  </button>
                  <span>Page {page} of {pagination.pages}</span>
                  <button
                    className="secondary-button"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((value) => value + 1)}
                    type="button"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : null}
        </section>
      </main>

      {editor && (
        <div className="dialog-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setEditor(null);
        }}>
          <section
            aria-labelledby="task-dialog-title"
            aria-modal="true"
            className="dialog-card"
            role="dialog"
          >
            <div className="dialog-heading">
              <div>
                <p className="section-kicker">{editor.task ? "TASK DETAILS" : "NEW TASK"}</p>
                <h2 id="task-dialog-title">{editor.task ? "Edit task" : "Create a task"}</h2>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button"
                onClick={() => setEditor(null)}
                type="button"
              >
                ×
              </button>
            </div>
            <TaskForm
              error={formError}
              onCancel={() => setEditor(null)}
              onSave={saveTask}
              task={editor.task}
            />
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className="dialog-backdrop">
          <section
            aria-labelledby="delete-dialog-title"
            aria-modal="true"
            className="dialog-card confirm-dialog"
            role="alertdialog"
          >
            <h2 id="delete-dialog-title">Delete this task?</h2>
            <p>“{deleteTarget.title}” will be permanently removed.</p>
            <div className="dialog-actions">
              <button className="secondary-button" onClick={() => setDeleteTarget(null)} type="button">
                Keep task
              </button>
              <button className="danger-button" onClick={confirmDelete} type="button">
                Delete task
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
