"use client";

import { FormEvent, useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type Skill = {
  name: string;
  level: number;
  category: string;
};

type Project = {
  id: number;
  title: string;
  description: string;
  tech: string[] | string;
  category: string;
  status: string;
  github_url?: string | null;
  live_url?: string | null;
};

type Service = {
  icon: string;
  title: string;
  description: string;
};

type Experience = {
  year: string;
  title: string;
  company: string;
  description: string;
};

type Portfolio = {
  name: string;
  role: string;
  location: string;
  availability: string;
  bio: string;
  stats: {
    value: string;
    label: string;
  }[];
  skills: Skill[];
  services: Service[];
  projects: Project[];
  experience: Experience[];
};

export default function Home() {
  const [data, setData] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPortfolio() {
      try {
        const response = await fetch(`${API_URL}/api/portfolio`);

        if (!response.ok) {
          throw new Error("Failed to load portfolio");
        }

        const result = await response.json();
        setData(result);
      } catch {
        setError("Unable to connect with Python backend.");
      } finally {
        setLoading(false);
      }
    }

    loadPortfolio();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSending(true);
    setSent(false);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error("Message failed");
      }

      setSent(true);

      setForm({
        name: "",
        email: "",
        message: "",
      });
    } catch {
      setError("Message send nahi ho saka. Backend check karein.");
    } finally {
      setSending(false);
    }
  }

  function scrollToSection(id: string) {
    setMenuOpen(false);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function getTechnologies(project: Project): string[] {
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
        <p>Loading portfolio...</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="error-screen">
        <div>
          <h1>Backend Connection Error</h1>
          <p>{error}</p>
          <p>Make sure FastAPI is running on port 8000.</p>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* NAVBAR */}
      <header className="navbar">
        <div className="container nav-inner">
          <button
            className="logo"
            onClick={() => scrollToSection("home")}
          >
            U<span>X</span>
          </button>

          <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
            <button onClick={() => scrollToSection("home")}>Home</button>
            <button onClick={() => scrollToSection("about")}>About</button>
            <button onClick={() => scrollToSection("services")}>
              Services
            </button>
            <button onClick={() => scrollToSection("projects")}>
              Projects
            </button>
            <button onClick={() => scrollToSection("experience")}>
              Experience
            </button>
            <button onClick={() => scrollToSection("contact")}>
              Contact
            </button>
          </nav>

          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section id="home" className="hero section">
        <div className="hero-glow glow-one"></div>
        <div className="hero-glow glow-two"></div>

        <div className="container hero-grid">
          <div className="hero-content">
            <div className="availability">
              <span></span>
              {data.availability}
            </div>

            <p className="eyebrow">HELLO, I&apos;M</p>

            <h1>
              {data.name.split(" ")[0]}
              <span> {data.name.split(" ").slice(1).join(" ")}</span>
            </h1>

            <h2>{data.role}</h2>

            <p className="hero-description">{data.bio}</p>

            <div className="hero-buttons">
              <button
                className="primary-button"
                onClick={() => scrollToSection("projects")}
              >
                View My Work →
              </button>

              <button
                className="secondary-button"
                onClick={() => scrollToSection("contact")}
              >
                Let&apos;s Talk
              </button>
            </div>

            <div className="social-row">
              <a href="#" aria-label="GitHub">
                GitHub
              </a>
              <a href="#" aria-label="LinkedIn">
                LinkedIn
              </a>
              <a href="#" aria-label="Fiverr">
                Fiverr
              </a>
            </div>
          </div>

          <div className="code-card">
            <div className="window-bar">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="code-body">
              <div>
                <span className="purple">const</span>{" "}
                <span className="blue">developer</span> = {"{"}
              </div>

              <div className="indent">
                <span className="green">name:</span>{" "}
                <span className="yellow">&quot;Usman Yousaf&quot;</span>,
              </div>

              <div className="indent">
                <span className="green">role:</span>{" "}
                <span className="yellow">
                  &quot;Full-Stack Developer&quot;
                </span>
                ,
              </div>

              <div className="indent">
                <span className="green">frontend:</span> [
              </div>

              <div className="double-indent">
                <span className="yellow">&quot;Next.js&quot;</span>,
              </div>

              <div className="double-indent">
                <span className="yellow">&quot;TypeScript&quot;</span>,
              </div>

              <div className="double-indent">
                <span className="yellow">&quot;Tailwind&quot;</span>
              </div>

              <div className="indent">],</div>

              <div className="indent">
                <span className="green">backend:</span> [
              </div>

              <div className="double-indent">
                <span className="yellow">&quot;Python&quot;</span>,
              </div>

              <div className="double-indent">
                <span className="yellow">&quot;FastAPI&quot;</span>
              </div>

              <div className="indent">],</div>

              <div className="indent">
                <span className="green">passion:</span>{" "}
                <span className="yellow">
                  &quot;Building the future&quot;
                </span>
              </div>

              <div>{"}"}</div>

              <div className="cursor-line">_</div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-section">
        <div className="container stats-grid">
          {data.stats.map((stat) => (
            <div className="stat-card" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="section">
        <div className="container about-grid">
          <div>
            <p className="section-label">ABOUT ME</p>

            <h2 className="section-title">
              Building digital experiences
              <span> that actually matter.</span>
            </h2>
          </div>

          <div className="about-text">
            <p>
              I&apos;m a passionate developer focused on creating modern
              web applications, AI-powered products and scalable backend
              systems.
            </p>

            <p>
              My primary stack includes Next.js, React, TypeScript,
              Tailwind CSS, Python and FastAPI.
            </p>

            <p>
              I enjoy turning ideas into clean, responsive and
              production-ready digital products.
            </p>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section className="section dark-section">
        <div className="container">
          <p className="section-label">TECH STACK</p>

          <h2 className="section-title">
            Skills & <span>Technologies</span>
          </h2>

          <div className="skills-grid">
            {data.skills.map((skill) => (
              <div className="skill-card" key={skill.name}>
                <div className="skill-top">
                  <div>
                    <h3>{skill.name}</h3>
                    <small>{skill.category}</small>
                  </div>

                  <strong>{skill.level}%</strong>
                </div>

                <div className="progress">
                  <div
                    style={{
                      width: `${skill.level}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="section">
        <div className="container">
          <p className="section-label">WHAT I DO</p>

          <h2 className="section-title">
            My <span>Services</span>
          </h2>

          <div className="services-grid">
            {data.services.map((service) => (
              <div className="service-card" key={service.title}>
                <div className="service-icon">
                  {service.icon === "code" && "</>"}
                  {service.icon === "brain" && "AI"}
                  {service.icon === "server" && "API"}
                  {service.icon === "database" && "DB"}
                </div>

                <h3>{service.title}</h3>

                <p>{service.description}</p>

                <span className="service-arrow">→</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="section dark-section">
        <div className="container">
          <p className="section-label">MY WORK</p>

          <h2 className="section-title">
            Featured <span>Projects</span>
          </h2>

          <div className="projects-grid">
            {data.projects.length === 0 ? (
              <div className="empty-projects">
                <h3>No Projects Yet</h3>
                <p>
                  Projects added from the Admin Dashboard will appear
                  here automatically.
                </p>
              </div>
            ) : (
              data.projects.map((project) => {
                const technologies = getTechnologies(project);

                return (
                  <article
                    className="project-card"
                    key={project.id}
                  >
                    <div className="project-top">
                      <span>{project.category}</span>
                      <span>{project.status}</span>
                    </div>

                    <div className="project-number">
                      {String(project.id).padStart(2, "0")}
                    </div>

                    <h3>{project.title}</h3>

                    <p>{project.description}</p>

                    <div className="tech-list">
                      {technologies.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>

                    {/* PROJECT LINKS */}
                    <div className="project-actions">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-github-button"
                        >
                          GitHub Repository ↗
                        </a>
                      )}

                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-live-button"
                        >
                          Live Demo ↗
                        </a>
                      )}
                    </div>

                    {!project.github_url && !project.live_url && (
                      <span className="project-no-links">
                        Links coming soon
                      </span>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="section">
        <div className="container">
          <p className="section-label">MY JOURNEY</p>

          <h2 className="section-title">
            Experience & <span>Growth</span>
          </h2>

          <div className="timeline">
            {data.experience.map((item) => (
              <div className="timeline-item" key={item.year}>
                <div className="timeline-dot"></div>

                <div className="timeline-content">
                  <span>{item.year}</span>

                  <h3>{item.title}</h3>

                  <h4>{item.company}</h4>

                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="section contact-section">
        <div className="container contact-grid">
          <div>
            <p className="section-label">CONTACT</p>

            <h2 className="section-title">
              Let&apos;s build something
              <span> amazing.</span>
            </h2>

            <p className="contact-description">
              Have an idea, project or opportunity? Send me a message
              and let&apos;s discuss it.
            </p>

            <div className="contact-info">
              <div>
                <small>LOCATION</small>
                <strong>{data.location}</strong>
              </div>

              <div>
                <small>AVAILABILITY</small>
                <strong>Open for opportunities</strong>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="input-row">
              <input
                type="text"
                placeholder="Your Name"
                value={form.name}
                required
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
              />

              <input
                type="email"
                placeholder="Your Email"
                value={form.email}
                required
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value,
                  })
                }
              />
            </div>

            <textarea
              placeholder="Tell me about your project..."
              rows={7}
              value={form.message}
              required
              onChange={(e) =>
                setForm({
                  ...form,
                  message: e.target.value,
                })
              }
            />

            <button
              type="submit"
              className="primary-button submit-button"
              disabled={sending}
            >
              {sending ? "Sending..." : "Send Message →"}
            </button>

            {sent && (
              <p className="success-message">
                ✓ Message sent successfully!
              </p>
            )}

            {error && (
              <p className="form-error">
                {error}
              </p>
            )}
          </form>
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