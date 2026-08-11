# Architecture Overview

The solution is split into three main services:

- Frontend: React-based student-facing UI
- Backend: Spring Boot REST API with JWT-ready authentication and persistence
- AI Service: FastAPI service for resume analysis, interview evaluation, and roadmap generation

The system uses MySQL as the core relational database and can integrate with Gemini API or local LLMs for AI-based recommendations.
