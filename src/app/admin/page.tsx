"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type ContactMessage = {
  id: number;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type Project = {
  id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  tech: string;
  github_url: string | null;
  live_url: string | null;
  created_at: string;
  updated_at: string;
};

type ProjectForm = {
  title: string;
  description: string;
  category: string;
  status: string;
  tech: string;
  github_url: string;
  live_url: string;
};

const emptyProject: ProjectForm = {
  title: "",
  description: "",
  category: "Web Development",
  status: "Completed",
  tech: "",
  github_url: "",
  live_url: "",
};

export default function AdminPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [loading, setLoading] = useState(true);
  const [projectLoading, setProjectLoading] = useState(false);

  const [search, setSearch] = useState("");

  const [activeTab, setActiveTab] = useState<
    "overview" | "projects" | "messages"
  >("overview");

  const [projectForm, setProjectForm] =
    useState<ProjectForm>(emptyProject);

  const [editingProject, setEditingProject] =
    useState<number | null>(null);

  const [showProjectForm, setShowProjectForm] =
    useState(false);

  const [message, setMessage] = useState("");

  // =====================================================
  // LOAD DATA
  // =====================================================

  async function loadData() {
    try {
      setLoading(true);

      const [messagesResponse, projectsResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/contact`),
          fetch(`${API_URL}/api/projects`),
        ]);

      if (!messagesResponse.ok || !projectsResponse.ok) {
        throw new Error("Failed to load admin data");
      }

      const messagesData = await messagesResponse.json();
      const projectsData = await projectsResponse.json();

      setMessages(messagesData.messages || []);
      setProjects(projectsData.projects || []);
    } catch {
      setMessage("Backend se data load nahi ho saka.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // =====================================================
  // PROJECT FORM
  // =====================================================

  function updateProjectField(
    field: keyof ProjectForm,
    value: string
  ) {
    setProjectForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openAddProject() {
    setEditingProject(null);
    setProjectForm(emptyProject);
    setShowProjectForm(true);
    setMessage("");
  }

  function openEditProject(project: Project) {
    setEditingProject(project.id);

    setProjectForm({
      title: project.title,
      description: project.description,
      category: project.category,
      status: project.status,
      tech: project.tech,
      github_url: project.github_url || "",
      live_url: project.live_url || "",
    });

    setShowProjectForm(true);
    setMessage("");
  }

  function closeProjectForm() {
    setShowProjectForm(false);
    setEditingProject(null);
    setProjectForm(emptyProject);
  }

  // =====================================================
  // CREATE / UPDATE PROJECT
  // =====================================================

  async function handleProjectSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!projectForm.title.trim()) {
      setMessage("Project title required hai.");
      return;
    }

    if (!projectForm.description.trim()) {
      setMessage("Project description required hai.");
      return;
    }

    if (!projectForm.tech.trim()) {
      setMessage("Technologies add karein.");
      return;
    }

    try {
      setProjectLoading(true);
      setMessage("");

      const url = editingProject
        ? `${API_URL}/api/projects/${editingProject}`
        : `${API_URL}/api/projects`;

      const response = await fetch(url, {
        method: editingProject ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: projectForm.title,
          description: projectForm.description,
          category: projectForm.category,
          status: projectForm.status,
          tech: projectForm.tech,
          github_url: projectForm.github_url || null,
          live_url: projectForm.live_url || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Project operation failed"
        );
      }

      setMessage(
        editingProject
          ? "Project successfully updated."
          : "Project successfully created."
      );

      closeProjectForm();
      await loadData();
      setActiveTab("projects");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Project save nahi ho saka."
      );
    } finally {
      setProjectLoading(false);
    }
  }

  // =====================================================
  // DELETE PROJECT
  // =====================================================

  async function deleteProject(id: number) {
    const confirmed = window.confirm(
      "Kya aap is project ko permanently delete karna chahte hain?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/projects/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Project delete failed"
        );
      }

      setMessage("Project deleted successfully.");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Project delete nahi ho saka."
      );
    }
  }

  // =====================================================
  // MARK MESSAGE AS READ
  // =====================================================

  async function markAsRead(id: number) {
    try {
      const response = await fetch(
        `${API_URL}/api/contact/${id}/read`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update message");
      }

      await loadData();
    } catch {
      setMessage("Message update nahi ho saka.");
    }
  }

  // =====================================================
  // DELETE MESSAGE
  // =====================================================

  async function deleteMessage(id: number) {
    const confirmed = window.confirm(
      "Kya aap is message ko permanently delete karna chahte hain?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/contact/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete message");
      }

      setMessage("Message deleted successfully.");
      await loadData();
    } catch {
      setMessage("Message delete nahi ho saka.");
    }
  }

  // =====================================================
  // FILTERED DATA
  // =====================================================

  const filteredProjects = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) {
      return projects;
    }

    return projects.filter((project) =>
      [
        project.title,
        project.description,
        project.category,
        project.status,
        project.tech,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [projects, search]);

  const filteredMessages = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) {
      return messages;
    }

    return messages.filter((item) =>
      [
        item.name,
        item.email,
        item.message,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [messages, search]);

  const unreadMessages = messages.filter(
    (item) => !item.is_read
  ).length;

  const readMessages = messages.filter(
    (item) => item.is_read
  ).length;

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="admin-page">
        <div className="admin-loading">
          <div className="loader"></div>
          <p>Loading Admin Dashboard...</p>
        </div>
      </main>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <main className="admin-page">
      <div className="admin-container">

        {/* HEADER */}

        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">
              PORTFOLIO CMS
            </p>

            <h1>
              Admin <span>Dashboard</span>
            </h1>

            <p>
              Manage your portfolio projects and contact messages.
            </p>
          </div>

          <button
            className="admin-refresh"
            onClick={loadData}
          >
            ↻ Refresh
          </button>
        </header>


        {/* MESSAGE */}

        {message && (
          <div className="admin-alert">
            {message}
          </div>
        )}


        {/* STATS */}

        <section className="admin-stats">

          <div className="admin-stat-card">
            <span>Total Projects</span>
            <strong>{projects.length}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Total Messages</span>
            <strong>{messages.length}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Unread Messages</span>
            <strong>{unreadMessages}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Read Messages</span>
            <strong>{readMessages}</strong>
          </div>

        </section>


        {/* TABS */}

        <nav className="admin-tabs">

          <button
            className={
              activeTab === "overview"
                ? "active"
                : ""
            }
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>

          <button
            className={
              activeTab === "projects"
                ? "active"
                : ""
            }
            onClick={() => setActiveTab("projects")}
          >
            Projects
          </button>

          <button
            className={
              activeTab === "messages"
                ? "active"
                : ""
            }
            onClick={() => setActiveTab("messages")}
          >
            Messages
            {unreadMessages > 0 && (
              <span className="tab-badge">
                {unreadMessages}
              </span>
            )}
          </button>

        </nav>


        {/* SEARCH */}

        {activeTab !== "overview" && (
          <div className="admin-toolbar">

            <input
              type="search"
              placeholder={
                activeTab === "projects"
                  ? "Search projects..."
                  : "Search messages..."
              }
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {activeTab === "projects" && (
              <button
                className="admin-primary-button"
                onClick={openAddProject}
              >
                + Add Project
              </button>
            )}

          </div>
        )}


        {/* OVERVIEW */}

        {activeTab === "overview" && (
          <section className="admin-overview">

            <div className="overview-card">
              <div className="overview-icon">
                🚀
              </div>

              <div>
                <h2>Projects</h2>
                <p>
                  You currently have{" "}
                  <strong>{projects.length}</strong>{" "}
                  projects in your portfolio.
                </p>

                <button
                  onClick={() =>
                    setActiveTab("projects")
                  }
                >
                  Manage Projects →
                </button>
              </div>
            </div>


            <div className="overview-card">
              <div className="overview-icon">
                ✉
              </div>

              <div>
                <h2>Messages</h2>
                <p>
                  You have{" "}
                  <strong>{unreadMessages}</strong>{" "}
                  unread messages.
                </p>

                <button
                  onClick={() =>
                    setActiveTab("messages")
                  }
                >
                  View Messages →
                </button>
              </div>
            </div>

          </section>
        )}


        {/* PROJECTS */}

        {activeTab === "projects" && (
          <section className="admin-section">

            <div className="section-heading">
              <div>
                <p className="admin-eyebrow">
                  CONTENT
                </p>

                <h2>
                  Project Management
                </h2>
              </div>

              <span>
                {filteredProjects.length} projects
              </span>
            </div>


            {filteredProjects.length === 0 ? (
              <div className="admin-empty">
                <div>🚀</div>
                <h3>No Projects Found</h3>
                <p>
                  Add your first project to your portfolio.
                </p>

                <button
                  className="admin-primary-button"
                  onClick={openAddProject}
                >
                  + Add Project
                </button>
              </div>
            ) : (
              <div className="project-admin-grid">

                {filteredProjects.map((project) => (
                  <article
                    className="project-admin-card"
                    key={project.id}
                  >

                    <div className="project-admin-top">
                      <span>
                        {project.category}
                      </span>

                      <span className="status-badge">
                        {project.status}
                      </span>
                    </div>


                    <h3>
                      {project.title}
                    </h3>


                    <p>
                      {project.description}
                    </p>


                    <div className="project-tech">
                      {project.tech
                        .split(",")
                        .map((tech) => (
                          <span key={tech.trim()}>
                            {tech.trim()}
                          </span>
                        ))}
                    </div>


                    <div className="project-links">

                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          GitHub ↗
                        </a>
                      )}

                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Live Demo ↗
                        </a>
                      )}

                    </div>


                    <div className="project-actions">

                      <button
                        onClick={() =>
                          openEditProject(project)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="danger"
                        onClick={() =>
                          deleteProject(project.id)
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>
        )}


        {/* MESSAGES */}

        {activeTab === "messages" && (
          <section className="admin-section">

            <div className="section-heading">
              <div>
                <p className="admin-eyebrow">
                  INBOX
                </p>

                <h2>
                  Contact Messages
                </h2>
              </div>

              <span>
                {filteredMessages.length} messages
              </span>
            </div>


            {filteredMessages.length === 0 ? (
              <div className="admin-empty">
                <div>✉</div>
                <h3>No Messages Found</h3>
                <p>
                  Contact messages will appear here.
                </p>
              </div>
            ) : (
              <div className="messages-list">

                {filteredMessages.map((item) => (
                  <article
                    className={`message-card ${
                      !item.is_read
                        ? "unread"
                        : ""
                    }`}
                    key={item.id}
                  >

                    <div className="message-header">

                      <div>
                        <h3>
                          {item.name}
                        </h3>

                        <a
                          href={`mailto:${item.email}`}
                        >
                          {item.email}
                        </a>
                      </div>

                      <span>
                        {new Date(
                          item.created_at
                        ).toLocaleString()}
                      </span>

                    </div>


                    <p className="message-content">
                      {item.message}
                    </p>


                    <div className="message-actions">

                      {!item.is_read && (
                        <button
                          onClick={() =>
                            markAsRead(item.id)
                          }
                        >
                          ✓ Mark as Read
                        </button>
                      )}

                      {item.is_read && (
                        <span className="read-label">
                          ✓ Read
                        </span>
                      )}

                      <button
                        className="danger"
                        onClick={() =>
                          deleteMessage(item.id)
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>
        )}

      </div>


      {/* PROJECT MODAL */}

      {showProjectForm && (
        <div className="admin-modal-overlay">

          <div className="admin-modal">

            <div className="modal-header">

              <div>
                <p className="admin-eyebrow">
                  PROJECT CMS
                </p>

                <h2>
                  {editingProject
                    ? "Edit Project"
                    : "Add New Project"}
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={closeProjectForm}
              >
                ×
              </button>

            </div>


            <form
              className="project-form"
              onSubmit={handleProjectSubmit}
            >

              <div className="form-group">

                <label>
                  Project Title
                </label>

                <input
                  type="text"
                  placeholder="e.g. AI Learning Platform"
                  value={projectForm.title}
                  onChange={(event) =>
                    updateProjectField(
                      "title",
                      event.target.value
                    )
                  }
                  required
                />

              </div>


              <div className="form-row">

                <div className="form-group">

                  <label>
                    Category
                  </label>

                  <input
                    type="text"
                    placeholder="Web Development"
                    value={projectForm.category}
                    onChange={(event) =>
                      updateProjectField(
                        "category",
                        event.target.value
                      )
                    }
                    required
                  />

                </div>


                <div className="form-group">

                  <label>
                    Status
                  </label>

                  <select
                    value={projectForm.status}
                    onChange={(event) =>
                      updateProjectField(
                        "status",
                        event.target.value
                      )
                    }
                  >
                    <option value="Completed">
                      Completed
                    </option>

                    <option value="In Progress">
                      In Progress
                    </option>

                    <option value="Coming Soon">
                      Coming Soon
                    </option>

                  </select>

                </div>

              </div>


              <div className="form-group">

                <label>
                  Description
                </label>

                <textarea
                  rows={5}
                  placeholder="Describe your project..."
                  value={projectForm.description}
                  onChange={(event) =>
                    updateProjectField(
                      "description",
                      event.target.value
                    )
                  }
                  required
                />

              </div>


              <div className="form-group">

                <label>
                  Technologies
                </label>

                <input
                  type="text"
                  placeholder="Next.js, TypeScript, Tailwind CSS"
                  value={projectForm.tech}
                  onChange={(event) =>
                    updateProjectField(
                      "tech",
                      event.target.value
                    )
                  }
                  required
                />

                <small>
                  Technologies comma se separate karein.
                </small>

              </div>


              <div className="form-row">

                <div className="form-group">

                  <label>
                    GitHub URL
                  </label>

                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={projectForm.github_url}
                    onChange={(event) =>
                      updateProjectField(
                        "github_url",
                        event.target.value
                      )
                    }
                  />

                </div>


                <div className="form-group">

                  <label>
                    Live Demo URL
                  </label>

                  <input
                    type="url"
                    placeholder="https://..."
                    value={projectForm.live_url}
                    onChange={(event) =>
                      updateProjectField(
                        "live_url",
                        event.target.value
                      )
                    }
                  />

                </div>

              </div>


              <div className="modal-actions">

                <button
                  type="button"
                  onClick={closeProjectForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={projectLoading}
                >
                  {projectLoading
                    ? "Saving..."
                    : editingProject
                    ? "Update Project"
                    : "Create Project"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </main>
  );
}