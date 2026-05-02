import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";

type Task = {
  id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  dueDate?: string;
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // 👤 user (for role-based UI later)
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // 🔐 AUTH GUARD (IMPORTANT FIX)
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }
  }, [navigate]);

  // 🚀 FETCH TASKS
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await API.get("/tasks");
        setTasks(res.data || []);
      } catch (err) {
        console.error("API Error:", err);
        setTasks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // 📊 STATS
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "DONE").length;
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;

  const overdue = tasks.filter(
    (t) =>
      t.dueDate &&
      new Date(t.dueDate) < new Date() &&
      t.status !== "DONE"
  ).length;

  // ⏳ LOADING UI
  if (loading) {
    return (
      <div className="p-6 text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Dashboard
        </h1>

        <p className="text-gray-500 text-sm">
          Welcome {user?.name || "User"} • Role: {user?.role || "MEMBER"}
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500">Total Tasks</p>
          <h2 className="text-3xl font-bold">{total}</h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500">Completed</p>
          <h2 className="text-3xl font-bold text-green-600">
            {completed}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500">In Progress</p>
          <h2 className="text-3xl font-bold text-blue-600">
            {inProgress}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <p className="text-gray-500">Overdue</p>
          <h2 className="text-3xl font-bold text-red-600">
            {overdue}
          </h2>
        </div>

      </div>

      {/* RECENT TASKS */}
      <div className="mt-10">

        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold text-gray-800">
            Recent Tasks
          </h2>

          <button
            onClick={() => navigate("/tasks")}
            className="text-blue-600 text-sm hover:underline"
          >
            View all
          </button>
        </div>

        {/* EMPTY STATE */}
        {tasks.length === 0 ? (
          <div className="bg-white p-6 rounded-xl text-center text-gray-500 shadow">
            No tasks available yet 🚀 Create your first task
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="bg-white p-4 rounded-xl shadow flex justify-between items-center hover:shadow-md transition"
              >
                <div>
                  <p className="font-medium text-gray-800">
                    {task.title}
                  </p>

                  <p className="text-xs text-gray-500">
                    {task.dueDate
                      ? `Due: ${new Date(task.dueDate).toLocaleDateString()}`
                      : "No due date"}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    task.status === "DONE"
                      ? "bg-green-100 text-green-700"
                      : task.status === "IN_PROGRESS"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}