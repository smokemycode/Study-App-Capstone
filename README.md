# 📖 StudyForge

A MERN app where bootcamp students add course modules, study with guides and practice questions, and track mastery.

## Live links

- API: https://study-app-api-ob9c.onrender.com (free plan, so the first request can take about a minute while it wakes up)
- App: https://studyforge-az47.onrender.com/

## Tech

MongoDB Atlas, Express 5, React with Vite, Node.js. Auth uses JWT tokens and bcrypt password hashing.

## Run it locally

1. Clone the repo and install both halves:
   ```bash
   git clone https://github.com/smokemycode/StudyForge-Capstone.git
   cd StudyForge-Capstone
   cd backend && npm install
   cd ../frontend && npm install
   ```
2. Create `backend/.env`:
   ```
   PORT=5000
   MONGO_URI=your MongoDB Atlas connection string
   JWT_SECRET=any long random string
   CLIENT_URL=http://localhost:5173
   ```
3. Start the API: `cd backend && npm run dev`
4. Start the app in a second terminal: `cd frontend && npm run dev`

## API endpoints

All routes start with `/api`. 🔒 means you must send `Authorization: Bearer <token>`. Errors always come back as JSON: `{ "message": "..." }`.

### Auth

| Method | URL | What it does |
| --- | --- | --- |
| POST | /api/auth/register | Create an account. Body: `name`, `email`, `password` (8+ characters). Returns a token and the user. |
| POST | /api/auth/login | Sign in. Body: `email`, `password`. Returns a token and the user. |
| GET 🔒 | /api/auth/me | The signed-in user. |

### Modules (you only ever see your own)

| Method | URL | What it does |
| --- | --- | --- |
| GET 🔒 | /api/modules | List your modules, newest first. |
| POST 🔒 | /api/modules | Create a module. Body: `title` (required), `link`, `text`. |
| GET 🔒 | /api/modules/:id | Get one of your modules. |
| PUT 🔒 | /api/modules/:id | Edit `title`, `link` or `text`. |
| DELETE 🔒 | /api/modules/:id | Delete a module and all of its questions. |

### Questions (inside one of your modules)

| Method | URL | What it does |
| --- | --- | --- |
| GET 🔒 | /api/modules/:moduleId/questions | List the module's questions. |
| POST 🔒 | /api/modules/:moduleId/questions | Add a question. Body: `prompt`, `choices` (2 or more), `answer` (must match a choice), `topic`. |
| PUT 🔒 | /api/modules/:moduleId/questions/:questionId | Edit any of those fields. |
| DELETE 🔒 | /api/modules/:moduleId/questions/:questionId | Delete a question. |
| POST 🔒 | /api/modules/:moduleId/questions/:questionId/answer | Answer it. Body: `choice`. Right moves the status up (New → Learning → Mastered), wrong moves it down one step. Returns `correct`, `answer`, `status`. |

### Other

| Method | URL | What it does |
| --- | --- | --- |
| GET | /api/health | Check the server is running. |

Someone else's module or question always answers **404**, so nobody can tell it exists.