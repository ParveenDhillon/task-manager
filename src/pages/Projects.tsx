"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Users,
  ArrowUpRight,
  MoreVertical,
  Search,
  LayoutGrid,
  PlusCircle,
  Clock,
} from "lucide-react";
import API from "../utils/api";

type Project = {
  id: string;
  name: string;
  description?: string;
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Safe user parsing
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  // =========================
  // FETCH PROJECTS
  // =========================
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await API.get("/projects");
      setProjects(res.data || []);
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // =========================
  // CREATE PROJECT
  // =========================
  const createProject = async () => {
    if (!name.trim()) return alert("Project name required");

    try {
      await API.post("/projects", {
        name,
        description,
      });

      setName("");
      setDescription("");
      setShowCreate(false);

      fetchProjects(); // refresh list
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create project");
    }
  };

  // =========================
  // LOADING STATE
  // =========================
  if (loading) {
    return (
      <div className="p-6 text-gray-500">
        Loading projects...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-8">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Projects
            </h1>
            <p className="text-slate-500 mt-1">
              Manage your team's workspace and progress.
            </p>
          </div>

          <div className="flex items-center gap-3">

            {/* SEARCH (UI only for now) */}
            <div className="relative hidden sm:block">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search projects..."
                className="pl-10 pr-4 py-2 bg-white border rounded-xl text-sm w-64"
              />
            </div>

            {/* CREATE BUTTON */}
            {user?.role === "ADMIN" && (
              <button
                onClick={() => setShowCreate(!showCreate)}
                className="bg-blue-600 text-white px-5 py-2 rounded-xl font-bold flex items-center gap-2"
              >
                <Plus size={18} />
                New Project
              </button>
            )}
          </div>
        </div>

        {/* CREATE FORM */}
        {showCreate && user?.role === "ADMIN" && (
          <div className="bg-white p-6 rounded-2xl shadow mb-10">
            <h2 className="font-bold mb-3 flex items-center gap-2">
              <PlusCircle size={18} />
              Create Project
            </h2>

            <div className="grid md:grid-cols-2 gap-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Project name"
                className="border p-2 rounded"
              />

              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="border p-2 rounded"
              />
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowCreate(false)}
                className="text-gray-500"
              >
                Cancel
              </button>

              <button
                onClick={createProject}
                className="bg-black text-white px-4 py-2 rounded"
              >
                Create
              </button>
            </div>
          </div>
        )}

        {/* PROJECT GRID */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition"
            >
              <div className="flex justify-between items-center mb-3">
                <LayoutGrid className="text-blue-600" />
                <MoreVertical className="text-gray-400" />
              </div>

              <h2 className="font-bold text-lg">
                {project.name}
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                {project.description || "No description"}
              </p>

              <div className="flex justify-between items-center mt-5">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Users size={14} />
                  Team
                </div>

                <button className="text-blue-600 text-sm flex items-center gap-1">
                  Tasks <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          ))}

          {/* EMPTY STATE */}
          {projects.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-500">
              <Clock className="mx-auto mb-3" />
              No projects yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}