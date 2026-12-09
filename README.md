![StudyForge: turn every course into progress](docs/images/studyforge-banner.gif)

# 📖 StudyForge

StudyForge is a full-stack MERN study app for bootcamp students. Add a module for each topic you're learning, practice with multiple-choice questions, and watch each question climb from **New → Learning → Mastered**. Paste your notes, a link, or a PDF, and Google Gemini builds a study guide and about 10 practice questions for you.

## Features

- 🔐 **Accounts**: register and log in with email and password (bcrypt + JWT), or **Sign in with Google**.
- 📚 **Modules**: create, edit and delete a module for each course topic. You only ever see your own.
- ✏️ **Practice questions**: add, edit and delete multiple-choice questions by hand.
- 🤖 **AI study guides**: turn notes, a web link or a PDF into a summary, key terms, code examples and practice questions (Google Gemini).
- 🧠 **Quiz mode**: answer one question at a time. Right answers move a question up a level, wrong answers move it down.
- 🎯 **Weak-spot quiz**: only quizzes you on questions you haven't mastered yet.
- 📈 **Progress page**: New / Learning / Mastered counts for every module and topic.
- ⭐ **XP, streaks and trophies**: earn XP for every answer, keep a daily study streak, and unlock 6 trophies.
- 🎨 **Themes**: light or dark mode with blue, purple or teal accents, saved in your browser.
- 📱 **Responsive**: an editor-style layout that switches to Guide / Practice tabs on phones.

## Live links

- API: https://study-app-api-ob9c.onrender.com (free plan, so the first request can take about a minute while it wakes up)
- App: https://studyforge-az47.onrender.com/

## Screenshots

| Dashboard | Module page |
| --- | --- |
| ![Dashboard with XP, streak and module cards](docs/images/dashboard.png) | ![Module page with the AI study guide and practice questions](docs/images/module.png) |

| Quiz | Progress and trophies |
| --- | --- |
| ![Quiz showing a correct answer and XP gained](docs/images/quiz.png) | ![Progress page with mastery bars and trophies](docs/images/progress.png) |

## Tech

- **Frontend:** React 19, React Router 7, Vite, plain CSS
- **Backend:** Node.js, Express 5, Mongoose, MongoDB Atlas
- **Auth:** JWT, bcryptjs, Google Identity Services (`@react-oauth/google`, `google-auth-library`)
- **AI and files:** Google Gemini (`@google/genai`), Zod, Multer, pdf-parse, Cheerio
- **Hosting:** Render (Web Service for the API, Static Site for the app)
- **Tools:** Git and GitHub, Postman, VS Code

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
   GEMINI_API_KEY=your Gemini API key (optional, only for AI study guides)
   GEMINI_MODEL=gemini-4-hydrogen
   GOOGLE_CLIENT_ID=your Google OAuth Client ID (optional, for Sign in with Google)
   ```
3. Create `frontend/.env`:
   ```
   VITE_API_URL=http://localhost:5000
   VITE_GOOGLE_CLIENT_ID=your Google OAuth Client ID (optional, same as the backend's)
   ```
   Both folders have a `.env.example` you can copy.
4. Start the API: `cd backend && npm run dev`
5. Start the app in a second terminal: `cd frontend && npm run dev`

## AI study guides (optional)

StudyForge can turn your notes, a web link or a PDF into a summary, key terms, code examples and about 10 practice questions using Google Gemini.

1. Get a free key at https://aistudio.google.com/apikey
2. Put it in `backend/.env` as `GEMINI_API_KEY` (never commit it).
3. Restart the API.

Without a key the rest of the app still works, and the study guide button returns a 503 with a clear message.

⚠️ The free Gemini tier lets Google use what you send to improve its products, so don't paste personal or private information into a study guide.

## API endpoints

All routes start with `/api`. 🔒 means you must send `Authorization: Bearer <token>`. Errors always come back as JSON: `{ "message": "..." }`.

### Auth

| Method | URL | What it does |
| --- | --- | --- |
| POST | /api/auth/register | Create an account. Body: `name`, `email`, `password` (8+ characters). Returns a token and the user. |
| POST | /api/auth/login | Sign in. Body: `email`, `password`. Returns a token and the user. |
| POST | /api/auth/google | Sign in or sign up with Google. Body: `credential` (the Google ID token). Returns a token and the user. |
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
| POST 🔒 | /api/modules/:moduleId/questions/:questionId/answer | Answer it. Body: `choice`. Right moves the status up (New → Learning → Mastered), wrong moves it down one step. Also gives XP (10 right, 2 wrong) and updates your daily streak. Returns `correct`, `answer`, `status`, `xpGained`, `xp`, `streak`. |

### AI study guide (inside one of your modules)

| Method | URL | What it does |
| --- | --- | --- |
| POST 🔒 | /api/modules/:moduleId/study-guide | Build a study guide with Gemini. Send **one** of: JSON `notes` (200+ characters), JSON `url` (a public web page or PDF link), or form-data file field `pdf` (10 MB max). Saves `summary`, `keyTerms` and `codeExamples` on the module, replaces its old AI questions, and returns `{ module, questions }`. |
| DELETE 🔒 | /api/modules/:moduleId/study-guide | Clear the guide from the module and delete its AI questions. Your own questions stay. |

### Progress

| Method | URL | What it does |
| --- | --- | --- |
| GET 🔒 | /api/progress | Your question counts (New / Learning / Mastered) in `totals`, per module and per topic in `modules`, your `player` stats (`xp`, `streak`, `bestStreak`) and all `trophies` with `earned: true/false`. |

### Other

| Method | URL | What it does |
| --- | --- | --- |
| GET | /api/health | Check the server is running. |

Someone else's module or question always answers **404**, so nobody can tell it exists.