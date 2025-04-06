# Collage Server - Backend Documentation

Updated: Apr 6, 2025, Zichen (Charlie) Zhang

This document provides a comprehensive overview of the Collage Server backend structure, explaining the purpose and functionality of each component.

## Table of Contents

1. [Overall Architecture](#overall-architecture)
2. [Directory Structure](#directory-structure)
3. [Key Components](#key-components)
   - [Database & Redis](#database--redis)
   - [API Endpoints](#api-endpoints)
   - [AI Agents](#ai-agents)
4. [Module Descriptions](#module-descriptions)
5. [Environment Configuration](#environment-configuration)
6. [Getting Started](#getting-started)

## Overall Architecture

Collage Server is built using Flask and provides a REST API for the frontend application. The backend integrates with:

- MySQL database for data persistence
- Redis for data caching
- Firebase for authentication and file storage
- OpenAI/LLM APIs for AI-powered features

The server follows a modular design with clear separation between database access, API endpoints, and AI agent functionality.

## Directory Structure

```
collage_server/
├── __init__.py        # Package initializer, sets up Flask app
├── config.py          # Configuration settings
├── firebase.py        # Firebase integration
├── model.py           # Database and Redis connection management
├── api/               # API endpoints and controllers
│   ├── main.py        # Core API endpoints
│   ├── recommender.py # Course recommendation system
│   ├── mentor.py      # AI mentor functionality
│   ├── advisor.py     # Course advisor functionality
│   ├── course_summary.py # Course summary generator
│   └── ...
├── agent/             # AI agent implementations
│   ├── custom_agent.py # Base agent implementation
│   ├── prompt/        # Prompt templates for AI features
│   └── ...
└── data/              # Static data and fixtures
```

## Key Components

### Database & Redis

The backend uses:

- **MySQL Database**: For storing user information, courses, ratings, and other application data.
- **Redis**: For caching frequently accessed data like user resumes, search results, and extracted keywords, improving performance.

Connection management is handled in `model.py`, which provides:

- `get_db()`: Returns a MySQL database connection
- `get_redis()`: Returns a Redis client with failover to a dummy client if Redis is unavailable

### API Endpoints

API endpoints are organized in modules:

- `main.py`: Authentication, user profile, and core functionality
- `recommender.py`: Course recommendation and filtering
- `mentor.py`: AI alumni mentor interactions
- `advisor.py`: AI course advisor functionality
- `course_summary.py`: AI-powered course summary generation
- `settings.py`: User preferences and settings
- `schedule.py`: Course scheduling functionality
- `network.py`: User connections and networking

All endpoints use JWT-based authentication provided by Firebase.

### AI Agents

The `agent/` directory contains AI-powered functionality:

- `custom_agent.py`: Base agent implementation for LLM interactions
- `prompt/`: Templates for different AI features
- Special-purpose agents for specific tasks like mentor advice and course recommendations

## Module Descriptions

### Core Files

#### `__init__.py`

- Initializes the Flask application
- Sets up configuration and global settings

#### `model.py`

- Manages database connections
- Provides Redis caching functionality
- Handles connection pooling and failover

#### `firebase.py`

- Configures Firebase Admin SDK
- Provides authentication utilities

### API Modules

#### `api/main.py`

- Core API endpoints for authentication, user management
- Profile completion and user verification
- Basic CRUD operations

#### `api/recommender.py`

- Course recommendation system
- Uses TF-IDF and semantic matching algorithms
- Extracts and processes resume keywords for personalized recommendations
- Caches search results and keywords in Redis

#### `api/mentor.py`

- AI alumni mentor system
- Provides personalized career advice
- Uses Redis to cache resume data for faster responses

#### `api/advisor.py`

- AI course advisor system
- Helps students understand how courses fit into their academic journey
- Uses Redis to cache resume data for faster responses

#### `api/course_summary.py`

- Generates AI-powered summaries of courses
- Personalizes summaries based on user profile and resume
- Uses Redis to cache resume data for faster responses

#### `api/network.py`

- User connections and social features
- Friend recommendations and follows

#### `api/schedule.py`

- Course scheduling functionality
- Calendar integrations
- Conflict detection

### Agent Modules

#### `agent/custom_agent.py`

- Base implementation for AI agents
- Handles prompt construction and API integration

#### `agent/prompt/`

- Contains prompt templates for different AI features
- Structured templates for consistent AI responses

## Environment Configuration

The application requires the following environment variables:

- Database configuration: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE`
- Redis configuration: `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD`
- Firebase configuration: `FIREBASE_CONFIG`
- Authentication: `JWT_SECRET_KEY`
- OpenAI API: `OPENAI_API_KEY`

## Getting Started

1. Clone the repository
2. Set up environment variables in `.env`
3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
4. Run the development server:
   ```
   flask run --debug
   ```

## Caching Strategy

The application uses Redis for caching:

- Resume data: Cached for 7 days using key format `resume:{uid}`
- Search results: Cached for 1 hour based on search parameters
- Keywords: Extracted from resumes, cached for 7 days using key format `keywords:{uid}`

If Redis is unavailable, the system falls back to direct database/storage access with no caching.
