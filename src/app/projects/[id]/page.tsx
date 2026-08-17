"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_URL = "http://127.0.0.1:8000";

type Project = {
  id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  tech: string[] | string;
  github_url?: string | null;
  live_url?: string | null;
};

export default function ProjectDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProject() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/projects/${id}`
        );

        if (!response.ok) {
          throw new Error("Project not found");
        }

        const result = await response.json();

        // Supports both:
        // { project: {...} }
        // and direct project response
        setProject(result.project ?? result);
      } catch {
        setError("Project load nahi ho saka.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadProject();
    }
  }, [id]);

  function getTechnologies(): string[] {
    if (!project) return [];

    if (Array.isArray(project.tech)) {
      return project.tech;
    }

    return project.tech
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean);
  }

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loader"></div>
        <p>Loading project...</p>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="error-screen">
        <div>
          <h1>Project Not Found</h1>
          <p>{error || "This project does not exist."}</p>

          <Link href="/#projects" className="primary-button">
            ← Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  const technologies = getTechnologies();

  return (
    <main className="project-details-page">
      {/* NAVBAR */}
      <header className="navbar">
        <div className="container nav-inner">
          <Link href="/" className="logo">
            U<span>X</span>
          </Link>

          <Link href="/#projects" className="back-projects">
            ← All Projects
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="project-details-hero section">
        <div className="hero-glow glow-one"></div>
        <div className="hero-glow glow-two"></div>

        <div className="container">
          <div className="project-detail-label">
            <span>{project.category}</span>
            <span>{project.status}</span>
          </div>

          <p className="section-label">
            PROJECT #{String(project.id).padStart(2, "0")}
          </p>

          <h1 className="project-detail-title">
            {project.title}
          </h1>

          <p className="project-detail-description">
            {project.description}
          </p>

          {/* MAIN ACTIONS */}
          <div className="project-detail-actions">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-button"
              >
                Live Demo ↗
              </a>
            )}

            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary-button"
              >
                GitHub Repository ↗
              </a>
            )}
          </div>
        </div>
      </section>

      {/* PROJECT INFORMATION */}
      <section className="section">
        <div className="container project-detail-grid">
          {/* LEFT */}
          <div className="project-detail-main">
            <p className="section-label">ABOUT PROJECT</p>

            <h2 className="section-title">
              Project <span>Overview</span>
            </h2>

            <div className="project-description-box">
              <p>{project.description}</p>
            </div>

            {/* TECHNOLOGIES */}
            <div className="project-technologies">
              <p className="section-label">TECHNOLOGIES</p>

              <div className="tech-list large-tech-list">
                {technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="project-detail-sidebar">
            <div className="project-info-card">
              <p>PROJECT STATUS</p>
              <strong>{project.status}</strong>
            </div>

            <div className="project-info-card">
              <p>CATEGORY</p>
              <strong>{project.category}</strong>
            </div>

            <div className="project-info-card">
              <p>PROJECT ID</p>
              <strong>#{project.id}</strong>
            </div>

            {/* LINKS */}
            <div className="project-links-card">
              <p>PROJECT LINKS</p>

              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-sidebar-link"
                >
                  <span>Live Demo</span>
                  <span>↗</span>
                </a>
              )}

              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-sidebar-link"
                >
                  <span>GitHub Repository</span>
                  <span>↗</span>
                </a>
              )}

              {!project.live_url && !project.github_url && (
                <p className="no-project-links">
                  Project links coming soon.
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* CTA */}
      <section className="section dark-section project-cta">
        <div className="container">
          <p className="section-label">NEXT PROJECT?</p>

          <h2 className="section-title">
            Let&apos;s build something
            <span> amazing.</span>
          </h2>

          <p>
            Have a project idea? Let&apos;s turn your idea into a
            modern digital product.
          </p>

          <div className="project-cta-buttons">
            <Link href="/#contact" className="primary-button">
              Let&apos;s Talk →
            </Link>

            <Link href="/#projects" className="secondary-button">
              View More Projects
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <strong>UX</strong>
            <p>Building the future, one project at a time.</p>
          </div>

          <p>
            © {new Date().getFullYear()} Usman Yousaf. All rights
            reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}