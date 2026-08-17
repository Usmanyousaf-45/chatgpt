from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from database import get_db
from models import ContactMessage, Project


# =========================================================
# APP
# =========================================================

app = FastAPI(
    title="Usman Yousaf Portfolio API",
    description="Portfolio API with Contact and Project CMS",
    version="2.0.0",
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():
    return {
        "success": True,
        "message": "Usman Portfolio API is running",
        "version": "2.0.0",
    }


# =========================================================
# HEALTH
# =========================================================

@app.get("/api/health")
def health():
    return {
        "success": True,
        "status": "healthy",
        "database": "connected",
        "api": "running",
    }


# =========================================================
# PORTFOLIO
# =========================================================

@app.get("/api/portfolio")
def get_portfolio(
    db: Session = Depends(get_db),
):
    projects = (
        db.query(Project)
        .order_by(Project.created_at.desc())
        .all()
    )

    return {
        "name": "Usman Yousaf",
        "role": "Full-Stack Developer & AI Developer",
        "location": "Pakistan",
        "availability": "Available for opportunities",

        "bio": (
            "I build modern, scalable and AI-powered web applications "
            "with clean user interfaces, powerful backend systems "
            "and modern technologies."
        ),

        "stats": [
            {
                "value": f"{len(projects)}+",
                "label": "Projects Built",
            },
            {
                "value": "10+",
                "label": "Technologies",
            },
            {
                "value": "100%",
                "label": "Passion",
            },
            {
                "value": "24/7",
                "label": "Learning",
            },
        ],

        "skills": [
            {
                "name": "Next.js",
                "level": 90,
                "category": "Frontend",
            },
            {
                "name": "React",
                "level": 90,
                "category": "Frontend",
            },
            {
                "name": "TypeScript",
                "level": 85,
                "category": "Frontend",
            },
            {
                "name": "JavaScript",
                "level": 90,
                "category": "Frontend",
            },
            {
                "name": "Tailwind CSS",
                "level": 90,
                "category": "Frontend",
            },
            {
                "name": "Python",
                "level": 75,
                "category": "Backend",
            },
            {
                "name": "FastAPI",
                "level": 75,
                "category": "Backend",
            },
            {
                "name": "PostgreSQL",
                "level": 70,
                "category": "Database",
            },
            {
                "name": "SQLAlchemy",
                "level": 70,
                "category": "Backend",
            },
            {
                "name": "Git & GitHub",
                "level": 85,
                "category": "Tools",
            },
        ],

        "services": [
            {
                "icon": "code",
                "title": "Web Development",
                "description": (
                    "Modern, responsive and production-ready websites "
                    "using Next.js, React, TypeScript and Tailwind CSS."
                ),
            },
            {
                "icon": "brain",
                "title": "AI Applications",
                "description": (
                    "AI-powered applications with intelligent features, "
                    "automation and modern AI integrations."
                ),
            },
            {
                "icon": "server",
                "title": "Backend API Development",
                "description": (
                    "Fast and scalable REST APIs using Python, FastAPI "
                    "and modern backend architecture."
                ),
            },
            {
                "icon": "database",
                "title": "Database Development",
                "description": (
                    "Reliable database systems using PostgreSQL, "
                    "SQLAlchemy and cloud database solutions."
                ),
            },
        ],

        "projects": [
            {
                "id": project.id,
                "title": project.title,
                "description": project.description,
                "tech": [
                    item.strip()
                    for item in project.tech.split(",")
                    if item.strip()
                ],
                "category": project.category,
                "status": project.status,
                "github_url": project.github_url,
                "live_url": project.live_url,
            }
            for project in projects
        ],

        "experience": [
            {
                "year": "2026 — Present",
                "title": "Full-Stack Development",
                "company": "Personal Projects",
                "description": (
                    "Building modern full-stack applications using "
                    "Next.js, TypeScript, Python, FastAPI and PostgreSQL."
                ),
            },
            {
                "year": "2025 — 2026",
                "title": "AI Development",
                "company": "AI Projects",
                "description": (
                    "Developing AI-powered applications, automation "
                    "systems and intelligent web products."
                ),
            },
            {
                "year": "2025",
                "title": "Frontend Development",
                "company": "Web Development",
                "description": (
                    "Developed responsive interfaces using React, "
                    "Next.js, TypeScript and Tailwind CSS."
                ),
            },
        ],
    }


# =========================================================
# PROJECT SCHEMA
# =========================================================

class ProjectRequest(BaseModel):
    title: str
    description: str
    category: str
    status: str = "Completed"
    tech: str
    github_url: str | None = None
    live_url: str | None = None


# =========================================================
# GET PROJECTS
# =========================================================

@app.get("/api/projects")
def get_projects(
    db: Session = Depends(get_db),
):
    projects = (
        db.query(Project)
        .order_by(Project.created_at.desc())
        .all()
    )

    return {
        "success": True,
        "count": len(projects),
        "projects": [
            {
                "id": project.id,
                "title": project.title,
                "description": project.description,
                "category": project.category,
                "status": project.status,
                "tech": project.tech,
                "github_url": project.github_url,
                "live_url": project.live_url,
                "created_at": project.created_at.isoformat(),
                "updated_at": project.updated_at.isoformat(),
            }
            for project in projects
        ],
    }


# =========================================================
# GET SINGLE PROJECT
# =========================================================

@app.get("/api/projects/{project_id}")
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
):
    project = (
        db.query(Project)
        .filter(Project.id == project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return {
        "success": True,
        "project": {
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "category": project.category,
            "status": project.status,
            "tech": project.tech,
            "github_url": project.github_url,
            "live_url": project.live_url,
            "created_at": project.created_at.isoformat(),
            "updated_at": project.updated_at.isoformat(),
        },
    }


# =========================================================
# CREATE PROJECT
# =========================================================

@app.post("/api/projects")
def create_project(
    data: ProjectRequest,
    db: Session = Depends(get_db),
):
    project = Project(
        title=data.title,
        description=data.description,
        category=data.category,
        status=data.status,
        tech=data.tech,
        github_url=data.github_url,
        live_url=data.live_url,
    )

    db.add(project)
    db.commit()
    db.refresh(project)

    return {
        "success": True,
        "message": "Project created successfully.",
        "project": {
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "category": project.category,
            "status": project.status,
            "tech": project.tech,
            "github_url": project.github_url,
            "live_url": project.live_url,
        },
    }


# =========================================================
# UPDATE PROJECT
# =========================================================

@app.put("/api/projects/{project_id}")
def update_project(
    project_id: int,
    data: ProjectRequest,
    db: Session = Depends(get_db),
):
    project = (
        db.query(Project)
        .filter(Project.id == project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    project.title = data.title
    project.description = data.description
    project.category = data.category
    project.status = data.status
    project.tech = data.tech
    project.github_url = data.github_url
    project.live_url = data.live_url

    db.commit()
    db.refresh(project)

    return {
        "success": True,
        "message": "Project updated successfully.",
        "project": {
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "category": project.category,
            "status": project.status,
            "tech": project.tech,
            "github_url": project.github_url,
            "live_url": project.live_url,
        },
    }


# =========================================================
# DELETE PROJECT
# =========================================================

@app.delete("/api/projects/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
):
    project = (
        db.query(Project)
        .filter(Project.id == project_id)
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    db.delete(project)
    db.commit()

    return {
        "success": True,
        "message": "Project deleted successfully.",
    }


# =========================================================
# CONTACT MODEL
# =========================================================

class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    message: str


# =========================================================
# CREATE CONTACT
# =========================================================

@app.post("/api/contact")
def create_contact(
    data: ContactRequest,
    db: Session = Depends(get_db),
):
    contact = ContactMessage(
        name=data.name,
        email=str(data.email),
        message=data.message,
    )

    db.add(contact)
    db.commit()
    db.refresh(contact)

    return {
        "success": True,
        "message": "Your message has been saved successfully.",
        "data": {
            "id": contact.id,
            "name": contact.name,
            "email": contact.email,
            "message": contact.message,
            "is_read": contact.is_read,
            "created_at": contact.created_at.isoformat(),
        },
    }


# =========================================================
# GET CONTACTS
# =========================================================

@app.get("/api/contact")
def get_contacts(
    db: Session = Depends(get_db),
):
    contacts = (
        db.query(ContactMessage)
        .order_by(ContactMessage.created_at.desc())
        .all()
    )

    return {
        "success": True,
        "count": len(contacts),
        "messages": [
            {
                "id": contact.id,
                "name": contact.name,
                "email": contact.email,
                "message": contact.message,
                "is_read": contact.is_read,
                "created_at": contact.created_at.isoformat(),
            }
            for contact in contacts
        ],
    }


# =========================================================
# MARK CONTACT AS READ
# =========================================================

@app.patch("/api/contact/{contact_id}/read")
def mark_contact_as_read(
    contact_id: int,
    db: Session = Depends(get_db),
):
    contact = (
        db.query(ContactMessage)
        .filter(ContactMessage.id == contact_id)
        .first()
    )

    if not contact:
        raise HTTPException(
            status_code=404,
            detail="Contact message not found.",
        )

    contact.is_read = True

    db.commit()
    db.refresh(contact)

    return {
        "success": True,
        "message": "Message marked as read.",
    }


# =========================================================
# DELETE CONTACT
# =========================================================

@app.delete("/api/contact/{contact_id}")
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
):
    contact = (
        db.query(ContactMessage)
        .filter(ContactMessage.id == contact_id)
        .first()
    )

    if not contact:
        raise HTTPException(
            status_code=404,
            detail="Contact message not found.",
        )

    db.delete(contact)
    db.commit()

    return {
        "success": True,
        "message": "Contact message deleted successfully.",
    }