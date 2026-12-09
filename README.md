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

## How it works

- **Auth:** passwords are hashed with bcrypt in a Mongoose pre-save hook. Login returns a JWT that the React app keeps in localStorage ("Keep me signed in") or sessionStorage, and sends as `Authorization: Bearer <token>`. One `requireAuth` middleware protects every private route.
- **Sign in with Google:** Google's button gives the app an ID token. The API checks it with `google-auth-library` (signature, expiry and that it was made for our Client ID), then finds or creates the user and returns the same StudyForge JWT.
- **Ownership:** every module and question stores its `owner`. Controllers always look things up by `_id` **and** `owner`, so another user's data answers 404.
- **Mastery:** each question has a status. A right answer moves it up (New → Learning → Mastered), a wrong one moves it down. Progress, the weak-spot quiz and trophies are all worked out from these statuses, so nothing extra is stored.
- **XP and streaks:** answering gives 10 XP (right) or 2 XP (wrong). The streak counts calendar days in a row in **UTC**, so a new day starts at 6 PM Central.
- **AI study guides:** the API sends your notes (or the text pulled from a link or PDF) to Gemini with a Zod schema, so the reply is always valid JSON with a summary, key terms, code examples and questions.

## Notes

- The API runs on Render's free plan, which sleeps after 15 minutes idle. The first request after that can take about a minute; the app shows a "server is waking up" message while it waits.
- The free Gemini tier may use what you send to improve Google's products, so don't paste private information into a study guide.
- Built by Jai as the Per Scholas Software Engineering capstone.

## Acknowledgments

Built with step-by-step tutoring from Claude (Anthropic). I wrote and committed all of the code myself.


## Resources
 
Official docs and guides used to build StudyForge, grouped by topic.
 
<details>
<summary><b>Backend: Node, Express, MongoDB, auth</b> (34 links)</summary>
 
- [Node.js ES modules](https://nodejs.org/api/esm.html)
- [Express 5 API (express.json, app.use, app.listen)](https://expressjs.com/en/5x/api.html)
- [Express using middleware](https://expressjs.com/en/guide/using-middleware.html)
- [cors middleware](https://expressjs.com/en/resources/middleware/cors.html)
- [dotenv](https://www.npmjs.com/package/dotenv)
- [MongoDB connection strings](https://www.mongodb.com/docs/manual/reference/connection-string/)
- [Mongoose schemas](https://mongoosejs.com/docs/guide.html)
- [Mongoose populate / ref](https://mongoosejs.com/docs/populate.html)
- [Mongoose middleware (pre-save hook)](https://mongoosejs.com/docs/middleware.html)
- [bcryptjs](https://www.npmjs.com/package/bcryptjs)
- [jsonwebtoken (sign, verify)](https://github.com/auth0/node-jsonwebtoken)
- [Mongoose Query.select('+password')](https://mongoosejs.com/docs/api/query.html#Query.prototype.select())
- [Express routing and Router](https://expressjs.com/en/guide/routing.html)
- [Express middleware and next()](https://expressjs.com/en/guide/writing-middleware.html)
- [Express error handling (Express 5 async errors)](https://expressjs.com/en/guide/error-handling/)
- [Express Router({ mergeParams: true })](https://expressjs.com/en/5x/api.html#express.router)
- [Mongoose queries (find, findOne, sort)](https://mongoosejs.com/docs/queries)
- [Mongoose Query API](https://mongoosejs.com/docs/api/query.html)
- [mongoose.isValidObjectId](https://mongoosejs.com/docs/api/mongoose.html)
- [Mongoose documents (save, deleteOne)](https://mongoosejs.com/docs/documents.html)
- [Mongoose models (deleteMany)](https://mongoosejs.com/docs/models.html)
- [Mongoose Query.prototype.populate()](https://mongoosejs.com/docs/api/query.html#Query.prototype.populate())
- [Mongoose Model API (insertMany, deleteMany)](https://mongoosejs.com/docs/api/model.html)
- [Mongoose Document.save](https://mongoosejs.com/docs/api/document.html)
- [Express error handling (async errors in Express 5)](https://expressjs.com/en/guide/error-handling.html)
- [Node.js dns](https://nodejs.org/api/dns.html)
- [Node.js net](https://nodejs.org/api/net.html)
- [Node.js Buffer](https://nodejs.org/api/buffer.html)
- [Mongoose SchemaType required (function form)](https://mongoosejs.com/docs/api/schematype.html#SchemaType.prototype.required())
- [MongoDB sparse indexes](https://www.mongodb.com/docs/manual/core/index-sparse/)
- [Mongoose Model.findByIdAndUpdate()](https://mongoosejs.com/docs/api/model.html#Model.findByIdAndUpdate())
- [MongoDB $inc](https://www.mongodb.com/docs/manual/reference/operator/update/inc/)
- [MongoDB $max](https://www.mongodb.com/docs/manual/reference/operator/update/max/)
- [MongoDB $set](https://www.mongodb.com/docs/manual/reference/operator/update/set/)
 
</details>
 
<details>
<summary><b>Frontend: React, React Router, Vite</b> (44 links)</summary>
 
- [React Router installation (BrowserRouter, Routes, Route)](https://reactrouter.com/start/declarative/installation)
- [Vite server.proxy](https://vite.dev/config/server-options#server-proxy)
- [React createRoot](https://react.dev/reference/react-dom/client/createRoot)
- [React StrictMode](https://react.dev/reference/react/StrictMode)
- [React createContext](https://react.dev/reference/react/createContext)
- [React useContext](https://react.dev/reference/react/useContext)
- [React useEffect](https://react.dev/reference/react/useEffect)
- [Vite env variables and modes](https://vite.dev/guide/env-and-mode)
- [React, reacting to input with state](https://react.dev/learn/reacting-to-input-with-state)
- [React input component](https://react.dev/reference/react-dom/components/input)
- [React Router useNavigate](https://reactrouter.com/api/hooks/useNavigate)
- [React Router Link](https://reactrouter.com/api/components/Link)
- [React Router Navigate](https://reactrouter.com/api/components/Navigate)
- [React Router Outlet](https://reactrouter.com/api/components/Outlet)
- [React Router layout routes](https://reactrouter.com/start/declarative/routing#layout-routes)
- [React Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
- [Vite CSS imports](https://vite.dev/guide/features#css)
- [React, passing JSX as children](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children)
- [React Router NavLink](https://reactrouter.com/api/components/NavLink)
- [React useState](https://react.dev/reference/react/useState)
- [React useCallback](https://react.dev/reference/react/useCallback)
- [React custom hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [React conditional rendering](https://react.dev/learn/conditional-rendering)
- [React rendering lists and keys](https://react.dev/learn/rendering-lists)
- [Vite static asset handling](https://vite.dev/guide/assets)
- [Vite public directory](https://vite.dev/guide/assets#the-public-directory)
- [React passing props](https://react.dev/learn/passing-props-to-a-component)
- [React textarea](https://react.dev/reference/react-dom/components/textarea)
- [React Router useParams](https://reactrouter.com/api/hooks/useParams)
- [React Router routing (dynamic segments)](https://reactrouter.com/start/declarative/routing)
- [React: Updating arrays in state](https://react.dev/learn/updating-arrays-in-state)
- [React: Sharing state between components](https://react.dev/learn/sharing-state-between-components)
- [React: Responding to events](https://react.dev/learn/responding-to-events)
- [React: Queueing a series of state updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [React Fragment](https://react.dev/reference/react/Fragment)
- [React Router `useLocation`](https://reactrouter.com/api/hooks/useLocation)
- [React DOM common props (camelCase, e.g. `minLength`)](https://react.dev/reference/react-dom/components/common)
- [Vite Building for production](https://vite.dev/guide/build)
- [React Your first component](https://react.dev/learn/your-first-component)
- [React default prop values](https://react.dev/learn/passing-props-to-a-component#specifying-a-default-value-for-a-prop)
- [React Router useSearchParams](https://reactrouter.com/api/hooks/useSearchParams)
- [React useState (lazy initial state)](https://react.dev/reference/react/useState#avoiding-recreating-the-initial-state)
- [React, Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [React, Choosing the state structure](https://react.dev/learn/choosing-the-state-structure)
 
</details>
 
<details>
<summary><b>JavaScript and web APIs (MDN)</b> (44 links)</summary>
 
- [MDN Authorization header (Bearer)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Authorization)
- [MDN export (default vs named)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/export)
- [MDN HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [MDN Array.isArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray)
- [MDN Array.some](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some)
- [MDN Array.includes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes)
- [MDN Array.indexOf](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf)
- [MDN Nullish coalescing (??)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)
- [MDN Conditional (ternary) operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator)
- [MDN Using fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [MDN sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage)
- [MDN computed property names](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer#computed_property_names)
- [MDN optional chaining](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining)
- [MDN preventDefault](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)
- [MDN try...catch...finally](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch)
- [MDN window.confirm](https://developer.mozilla.org/en-US/docs/Web/API/Window/confirm)
- [MDN Array.prototype.map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)
- [MDN Array.prototype.filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)
- [MDN Spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax)
- [MDN Logical NOT](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_NOT)
- [MDN Property accessors](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors)
- [MDN Object.values](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values)
- [MDN Object.entries](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries)
- [MDN for...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of)
- [MDN Math.round](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round)
- [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [MDN Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [MDN String.replace()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace)
- [MDN 413 Content Too Large](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/413)
- [MDN Object.assign()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign)
- [MDN setTimeout()](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
- [MDN AbortSignal.timeout()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)
- [MDN Automatic semicolon insertion](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion)
- [MDN POST / multipart/form-data](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/POST)
- [MDN Response.arrayBuffer()](https://developer.mozilla.org/en-US/docs/Web/API/Response/arrayBuffer)
- [MDN 504 Gateway Timeout](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/504)
- [MDN instanceof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof)
- [MDN URLSearchParams.get()](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/get)
- [MDN Date.prototype.getTime()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getTime)
- [MDN Destructuring](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring)
- [MDN KeyboardEvent](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent)
- [MDN EventTarget.addEventListener()](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
- [MDN Event.stopPropagation()](https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation)
 
</details>
 
<details>
<summary><b>HTML, CSS and accessibility (MDN)</b> (55 links)</summary>
 
- [MDN ARIA alert role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role)
- [MDN CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [MDN grid-template-areas](https://developer.mozilla.org/en-US/docs/Web/CSS/grid-template-areas)
- [MDN media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)
- [MDN box-sizing](https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing)
- [MDN color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme)
- [MDN aria-hidden](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-hidden)
- [MDN input type="url"](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/url)
- [MDN rel="noreferrer"](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel/noreferrer)
- [MDN input type="radio"](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio)
- [MDN fieldset](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset)
- [MDN button element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button)
- [MDN progress element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/progress)
- [MDN table element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table)
- [MDN `repeat()` and `auto-fill`](https://developer.mozilla.org/en-US/docs/Web/CSS/repeat)
- [MDN `minmax()`](https://developer.mozilla.org/en-US/docs/Web/CSS/minmax)
- [MDN Flexbox basics](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox)
- [MDN `position: fixed`](https://developer.mozilla.org/en-US/docs/Web/CSS/position)
- [MDN Next-sibling combinator (`+`)](https://developer.mozilla.org/en-US/docs/Web/CSS/Next-sibling_combinator)
- [MDN Subsequent-sibling combinator (`~`)](https://developer.mozilla.org/en-US/docs/Web/CSS/Subsequent-sibling_combinator)
- [MDN Attribute selectors](https://developer.mozilla.org/en-US/docs/Web/CSS/Attribute_selectors)
- [MDN `:not()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:not)
- [MDN `text-overflow`](https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow)
- [MDN `white-space`](https://developer.mozilla.org/en-US/docs/Web/CSS/white-space)
- [MDN `accent-color`](https://developer.mozilla.org/en-US/docs/Web/CSS/accent-color)
- [MDN `aria-pressed`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed)
- [MDN `main` element (one per page)](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/main)
- [MDN clamp()](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp)
- [MDN Viewport units](https://developer.mozilla.org/en-US/docs/Web/CSS/length#relative_length_units_based_on_viewport)
- [MDN Specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity)
- [MDN Heading elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements)
- [MDN line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/line-height)
- [MDN pre element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/pre)
- [MDN figure/figcaption](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure)
- [MDN details element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details)
- [MDN overflow-x](https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-x)
- [MDN input type=file](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file)
- [MDN aria-pressed](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-pressed)
- [MDN overflow-y](https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-y)
- [MDN overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/overflow)
- [MDN min-height](https://developer.mozilla.org/en-US/docs/Web/CSS/min-height)
- [MDN Controlling ratios of flex items](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Controlling_ratios_of_flex_items_along_the_main_axis)
- [MDN inset](https://developer.mozilla.org/en-US/docs/Web/CSS/inset)
- [MDN ::after](https://developer.mozilla.org/en-US/docs/Web/CSS/::after)
- [MDN transition](https://developer.mozilla.org/en-US/docs/Web/CSS/transition)
- [MDN translateY()](https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/translateY)
- [MDN aria-label](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label)
- [MDN ARIA status role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)
- [MDN @keyframes](https://developer.mozilla.org/en-US/docs/Web/CSS/@keyframes)
- [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [MDN filter: grayscale()](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/grayscale)
- [MDN HTMLElement.dataset](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset)
- [MDN kbd element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/kbd)
- [MDN ARIA listbox role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/listbox_role)
- [MDN CSS min()](https://developer.mozilla.org/en-US/docs/Web/CSS/min)
 
</details>
 
<details>
<summary><b>AI study guides, links and PDFs</b> (16 links)</summary>
 
- [Gemini API keys](https://ai.google.dev/gemini-api/docs/api-key)
- [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini text generation and system instructions](https://ai.google.dev/gemini-api/docs/text-generation)
- [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)
- [Google Gen AI SDK for JavaScript](https://github.com/googleapis/js-genai)
- [Zod JSON Schema](https://zod.dev/json-schema)
- [OWASP prompt injection (LLM01)](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- [Gemini tokens](https://ai.google.dev/gemini-api/docs/tokens)
- [Gemini troubleshooting (503/429)](https://ai.google.dev/gemini-api/docs/troubleshooting)
- [Gemini models](https://ai.google.dev/gemini-api/docs/models)
- [Cheerio](https://cheerio.js.org/docs/intro)
- [Multer](https://github.com/expressjs/multer)
- [pdf-parse](https://www.npmjs.com/package/pdf-parse)
- [MDN FormData](https://developer.mozilla.org/en-US/docs/Web/API/FormData)
- [Gemini API Additional Terms (free tier data use)](https://ai.google.dev/gemini-api/terms)
- [MDN Using FormData objects](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects)
 
</details>
 
<details>
<summary><b>Sign in with Google</b> (9 links)</summary>
 
- [Google Identity: Sign in with Google overview](https://developers.google.com/identity/gsi/web/guides/overview)
- [Get your Google API client ID](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)
- [Google Cloud Help, Manage OAuth Clients](https://support.google.com/cloud/answer/15549257)
- [Verify the Google ID token on your server side](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
- [@react-oauth/google](https://www.npmjs.com/package/@react-oauth/google)
- [google-auth-library](https://www.npmjs.com/package/google-auth-library)
- [Google, Display the Sign in with Google button](https://developers.google.com/identity/gsi/web/guides/display-button)
- [Google, Sign in with Google branding guidelines](https://developers.google.com/identity/branding-guidelines)
- [Google, GsiButtonConfiguration (theme, shape, width)](https://developers.google.com/identity/gsi/web/reference/js-reference#GsiButtonConfiguration)
 
</details>
 
<details>
<summary><b>Deploy and tools</b> (26 links)</summary>
 
- [npm init](https://docs.npmjs.com/cli/v11/commands/npm-init)
- [npm pkg](https://docs.npmjs.com/cli/v11/commands/npm-pkg)
- [GitHub, about remote repositories](https://docs.github.com/en/get-started/getting-started-with-git/about-remote-repositories)
- [git push](https://git-scm.com/docs/git-push)
- [Atlas, connect via drivers](https://www.mongodb.com/docs/atlas/driver-connection/)
- [Postman, sending requests](https://learning.postman.com/docs/sending-requests/requests/)
- [Postman, exporting data](https://learning.postman.com/docs/getting-started/importing-and-exporting/exporting-data)
- [Render: Deploy a Node Express app](https://render.com/docs/deploy-node-express-app)
- [Render: Web Services](https://render.com/docs/web-services)
- [Render: Your first deploy](https://render.com/docs/your-first-deploy)
- [MongoDB Atlas IP access list](https://mongodb.com/docs/atlas/security/ip-access-list/)
- [npm package.json engines](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#engines)
- [GitHub Docs, Markdown tables](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-tables)
- [Postman Bearer token auth](https://learning.postman.com/docs/sending-requests/authorization/authorization-types/#bearer-token)
- [Chrome DevTools device mode](https://developer.chrome.com/docs/devtools/device-mode)
- [GitHub basic writing and formatting syntax (images)](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#images)
- [GitHub about READMEs (relative links and image paths)](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes#relative-links-and-image-paths-in-readme-files)
- [Render Static Sites](https://render.com/docs/static-sites)
- [Render Static Site Redirects and Rewrites](https://render.com/docs/redirects-rewrites)
- [Render Deploy a Create React App static site](https://render.com/docs/deploy-create-react-app)
- [Render Environment variables](https://render.com/docs/configure-environment-variables)
- [Postman create and save requests](https://learning.postman.com/docs/sending-requests/create-requests/create-requests/)
- [Postman request bodies (form-data)](https://learning.postman.com/docs/sending-requests/create-requests/parameters/)
- [Render free instances spin down](https://render.com/docs/free#spinning-down-on-idle)
- [Chrome DevTools network throttling](https://developer.chrome.com/docs/devtools/network#throttle)
- [GitHub, Collapsed sections](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-collapsed-sections)
 
</details>
 
<details>
<summary><b>Design, assets and other</b> (6 links)</summary>
 
- [Capstone requirements and rubric](https://ps-lms.vercel.app/curriculum/se/422)
- [Google Fonts CSS API](https://developers.google.com/fonts/docs/css2)
- [OWASP SSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [RFC 1918 private addresses](https://datatracker.ietf.org/doc/html/rfc1918)
- [Nielsen Norman Group, Designing Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)
- [Microsoft, Use Snipping Tool](https://support.microsoft.com/en-us/windows/use-snipping-tool-to-capture-screenshots-00246869-1843-655f-f220-97299b865f6b)
 
</details>
 
