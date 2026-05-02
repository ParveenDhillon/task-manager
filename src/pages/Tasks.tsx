import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Calendar as CalendarIcon,
  Filter,
  MoreHorizontal,
  ChevronDown,
  ListTodo,
  Loader2,
  Trash2,
} from "lucide-react";
import API from "../utils/api";

/* ---------------- TYPES ---------------- */

type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  dueDate?: string;
  project?: { name: string };
  assignedUser?: { name: string };
};

type Project = {
  id: string;
  name: string;
};

type User = {
  id: string;
  name: string;
};

/* ---------------- COMPONENT ---------------- */

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    title: "",
    projectId: "",
    assignedTo: "",
    dueDate: "",
  });

  /* ---------------- FETCH DATA ---------------- */

  const fetchData = async () => {
    try {
      setError("");

      const [taskRes, projectRes, userRes] = await Promise.all([
        API.get("/tasks"),
        API.get("/projects"),
        API.get("/users"),
      ]);

      setTasks(taskRes.data || []);
      setProjects(projectRes.data || []);
      setUsers(userRes.data || []);
    } catch (err: any) {
      setError("Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ---------------- CREATE TASK ---------------- */

  const createTask = async () => {
    if (!form.title || !form.projectId || !form.assignedTo) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await API.post("/tasks", form);

      setForm({
        title: "",
        projectId: "",
        assignedTo: "",
        dueDate: "",
      });

      setShowCreate(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create task");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------- UPDATE STATUS ---------------- */

  const updateStatus = async (id: string, status: TaskStatus) => {
    try {
      // optimistic update
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );

      await API.put(`/tasks/${id}`, { status });
    } catch {
      setError("Failed to update task status");
      fetchData();
    }
  };

  /* ---------------- DELETE TASK ---------------- */

  const deleteTask = async (id: string) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError("Failed to delete task");
    }
  };

  /* ---------------- STATUS STYLE ---------------- */

  const getStatusStyle = (status: TaskStatus) => {
    switch (status) {
      case "DONE":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "IN_PROGRESS":
        return "bg-blue-50 text-blue-700 border-blue-100";
      default:
        return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  /* ---------------- LOADING ---------------- */

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-slate-500">
        <Loader2 className="animate-spin mr-2" />
        Loading tasks...
      </div>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold flex items-center gap-3">
              <ListTodo className="text-blue-600" />
              Tasks
            </h1>
            <p className="text-slate-500 mt-1">
              Track and manage your work efficiently.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2.5 bg-white border rounded-xl">
              <Filter size={18} />
            </button>

            <button
              onClick={() => setShowCreate(!showCreate)}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-xl flex items-center gap-2"
            >
              <Plus size={18} />
              Add Task
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl">
            {error}
          </div>
        )}

        {/* CREATE FORM */}
        {showCreate && (
          <div className="bg-white p-6 rounded-3xl mb-8 shadow">
            <div className="grid md:grid-cols-2 gap-4">

              <input
                placeholder="Task title"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="p-3 border rounded-xl"
              />

              <select
                value={form.projectId}
                onChange={(e) =>
                  setForm({ ...form, projectId: e.target.value })
                }
                className="p-3 border rounded-xl"
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                value={form.assignedTo}
                onChange={(e) =>
                  setForm({ ...form, assignedTo: e.target.value })
                }
                className="p-3 border rounded-xl"
              >
                <option value="">Assign User</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm({ ...form, dueDate: e.target.value })
                }
                className="p-3 border rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setShowCreate(false)}>
                Cancel
              </button>

              <button
                onClick={createTask}
                disabled={submitting}
                className="bg-blue-600 text-white px-6 py-2 rounded-xl"
              >
                {submitting ? "Creating..." : "Create Task"}
              </button>
            </div>
          </div>
        )}

        {/* TASK LIST */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm">

          {tasks.length === 0 ? (
            <div className="p-20 text-center text-slate-500">
              <CalendarIcon className="mx-auto mb-3" />
              No tasks found
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="flex justify-between items-center p-4 border-b"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() =>
                      updateStatus(
                        task.id,
                        task.status === "DONE" ? "TODO" : "DONE"
                      )
                    }
                  >
                    {task.status === "DONE" ? (
                      <CheckCircle2 />
                    ) : (
                      <Circle />
                    )}
                  </button>

                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-slate-400">
                      {task.project?.name || "No project"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 text-xs rounded-lg border ${getStatusStyle(
                      task.status
                    )}`}
                  >
                    {task.status}
                  </span>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}