# SkillBridge

**A Peer-to-Peer Skill Exchange and Mentorship Platform built using the MERN Stack.**

SkillBridge is a web-based platform that connects people who want to learn new skills with people who are willing to teach them. Users can offer skills, explore learning opportunities, send learning requests, schedule sessions, and exchange feedback.

Developed as part of the **Frigga Cloud Labs Software Developer Intern Technical Assessment**.

---

## 1. Problem Statement

Many people want to learn practical skills but find it difficult to connect with individuals who can guide or teach them. Similarly, people with valuable knowledge may not have an easy platform to share their expertise.

SkillBridge aims to solve this problem by providing a common platform where users can share knowledge, discover learning opportunities, and connect through structured mentorship sessions.

## 2. Objectives

- Connect learners with mentors.
- Provide a platform to share and discover skills.
- Simplify the learning request process.
- Organize mentorship sessions.
- Encourage knowledge sharing through feedback.
- Provide administrative management and complaint handling.

## 3. Features and Functionality

### Authentication and Account Management
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Username and password management.
- Current-password verification before password changes.

### Skills Management
- Add, edit, and delete skills.
- Browse skills offered by other users.
- Search skills by keyword.
- Filter skills by category.
- Select skill levels: Beginner, Intermediate, and Advanced.

### Learning Requests
- Send requests to learn skills.
- View sent and received requests.
- Accept or reject learning requests.
- Prevent duplicate pending requests.
- Prevent users from requesting their own skills.

### Learning Sessions
- Mentors can create sessions for accepted learning requests.
- Select learners from accepted requests.
- Add session topics and descriptions.
- Schedule date, time, and duration.
- Select online or offline meeting modes.
- Provide meeting links or physical locations.
- Manage session status and lifecycle.

### Feedback System
- Learners can submit ratings after completed sessions.
- Ratings range from 1 to 5.
- Optional written reviews.
- Prevent duplicate feedback.
- Mentors can view feedback received from learners.

### Complaint Management
- Users can submit complaints and suggestions.
- Users can view their own complaints.
- Complaint status tracking.
- Administrators can review and manage complaints.
- Administrators can provide responses.

### Administrator Dashboard
- Separate administrator access.
- View total users, skills, learning requests, sessions, and complaints.
- Search and view registered users.
- View and filter complaints.
- Update complaint status.
- Provide administrative responses.
- Restrict administrator APIs to authorized administrators.

---

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development and build tool |
| JavaScript | Application programming |
| CSS | User interface styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Axios | HTTP requests |
| React Router | Frontend navigation |
| Git and GitHub | Version control |

---

## 5. Application Architecture

SkillBridge follows a client-server architecture.

```text
             USER
               |
               v
       REACT FRONTEND
               |
          Axios Requests
               |
               v
       EXPRESS BACKEND
               |
        Authentication
         Middleware
               |
               v
          API ROUTES
               |
               v
          CONTROLLERS
               |
               v
        MONGOOSE MODELS
               |
               v
            MONGODB
```

### Architecture Explanation

1. The React frontend provides the user interface.
2. Axios sends HTTP requests to the backend.
3. Express handles incoming API requests.
4. Middleware handles authentication and authorization.
5. Controllers process business logic and validations.
6. Mongoose models interact with MongoDB.
7. MongoDB stores application data.
8. The backend returns JSON responses to the frontend.

---

## 6. Project Structure

```text
SkillBridge/
│
├── client/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── skills/
│       │   ├── requests/
│       │   ├── sessions/
│       │   ├── profile/
│       │   ├── admin/
│       │   └── ...
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── skills/
│   │   ├── learningRequests/
│   │   ├── learningSessions/
│   │   ├── feedback/
│   │   ├── complaints/
│   │   └── admin/
│   ├── scripts/
│   ├── .env.example
│   └── server.js
│
├── .gitignore
├── package.json
└── README.md
```

The backend is organized into feature-based modules. Each module separates responsibilities such as models, controllers, and routes.

---

## 7. Main Application Workflows

### Workflow 1: Learning a Skill

1. User registers or logs in.
2. User explores available skills.
3. User searches for a required skill.
4. User sends a learning request to the skill owner.
5. Skill owner accepts or rejects the request.

### Workflow 2: Creating a Learning Session

1. Mentor views accepted learning requests.
2. Mentor selects a learner.
3. Mentor creates a learning session.
4. Mentor enters the topic, date, time, duration, and meeting details.
5. Both participants can view the session information.

### Workflow 3: Providing Feedback

1. Session is marked as completed.
2. Learner submits a rating and optional review.
3. Mentor views the feedback received.

### Workflow 4: Complaint Management

1. User submits a complaint.
2. Administrator views submitted complaints.
3. Administrator updates complaint status and response.
4. User can view the updated status and response.

---

## 8. Database and Security

MongoDB is used to store application information through Mongoose models.

The application includes data models for:

- Users
- Skills
- Learning Requests
- Learning Sessions
- Feedback
- Complaints

### Security Measures

- Passwords are hashed using bcryptjs.
- JWT authentication protects private API routes.
- Administrator routes use role-based authorization.
- Normal users cannot access administrator-only APIs.
- Users cannot promote themselves to administrator.
- Password updates require the current password.
- Ownership and participant permissions are validated.
- Feedback submission is restricted to eligible learners.

---

## 9. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Community Server
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/abhiappuz/SkillBridge.git
```

```bash
cd SkillBridge
```

### Step 2: Install Backend Dependencies

From the project root:

```bash
npm install
```

### Step 3: Install Frontend Dependencies

```bash
cd client
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the `server` folder.

Use `server/.env.example` as a reference and configure the required values.

Example configuration:

```env
MONGO_URI=mongodb://127.0.0.1:27017/skillbridge
JWT_SECRET=your_private_jwt_secret
JWT_EXPIRES_IN=1d
REFRESH_TOKEN_SECRET=your_private_refresh_secret
REFRESH_TOKEN_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Configure any additional variables required by the current backend implementation.

**Important:** Never upload your actual `.env` file, passwords, tokens, or secret keys to GitHub.

---

## 10. Running the Application

The backend and frontend must run in separate terminals.

### Terminal 1: Start Backend

From the project root:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### Terminal 2: Start Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite. The default development URL is:

```text
http://localhost:5173
```

Make sure MongoDB is running before starting the backend.

---

## 11. API Overview

The backend provides REST APIs organized by feature.

| API Module | Purpose |
|---|---|
| `/api/auth` | Registration, login, and authentication |
| `/api/users` | User profile and account management |
| `/api/skills` | Skill management |
| Learning Requests | Send, receive, accept, and reject requests |
| Learning Sessions | Create and manage learning sessions |
| Feedback | Submit and view session feedback |
| Complaints | Submit and view complaints |
| `/api/admin` | Administrator operations |

### Administrator API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Retrieve dashboard statistics |
| GET | `/api/admin/users` | Retrieve and search users |
| GET | `/api/admin/complaints` | Retrieve complaints |
| PATCH | `/api/admin/complaints/:id` | Update complaint status and response |

The application also provides:

```text
GET /api/health
```

for checking backend availability.

---

## 12. Testing and Verification

Major application workflows were manually tested during development.

### Authentication and Account Management
- User registration and login.
- Username update.
- Password update.
- Duplicate username validation.
- Incorrect current-password validation.
- Login using the updated password.

### Skills Management
- Create, edit, and delete skills.
- Search skills.
- Filter by category.
- Validate ownership permissions.

### Learning Requests
- Create learning requests.
- View sent and received requests.
- Accept and reject requests.
- Validate request permissions.

### Learning Sessions
- Create sessions for accepted requests.
- Validate mentor and learner permissions.
- Check meeting details.
- Verify session lifecycle.

### Feedback
- Submit ratings and reviews.
- Validate completed-session requirements.
- Prevent duplicate feedback.
- Verify mentor feedback visibility.

### Complaints and Administration
- Submit and view complaints.
- Update complaint status.
- Verify administrator responses.
- Test administrator dashboard statistics.
- Verify normal-user restrictions.

### Frontend Code Quality

The following commands were executed successfully:

```bash
cd client
npm run lint
npm run build
```

Results:

- **Lint:** 0 warnings and 0 errors.
- **Production build:** Successful.
- **Modules transformed:** 111.

---

## 13. Screenshots and Demonstration

### Login and Registration
![Login](docs/screenshots/login.png)

### User Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Explore Skills
![Explore Skills](docs/screenshots/explore-skills.png)

### My Skills
![My Skills](docs/screenshots/my-skills.png)

### Learning Requests
![Learning Requests](docs/screenshots/learning-requests.png)

### Learning Sessions
![Learning Sessions](docs/screenshots/learning-sessions.png)

### Feedback
![Feedback](docs/screenshots/feedback.png)

### Complaints
![Complaints](docs/screenshots/complaints.png)

### Administrator Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Administrator Complaint Management
![Admin Complaints](docs/screenshots/admin-complaints.png)

## 14. AI Development Experience – Code0

Code0 VS Code Extension was used as an AI-assisted development tool during the project.

The tool supported planning, code review, debugging, and analysis. Suggested changes were evaluated and verified independently.

### Activity 1: Project Architecture and Planning

**How Code0 helped:**
- Assisted in reviewing application structure.
- Helped reason about feature-based modules.
- Supported planning of frontend and backend responsibilities.

**Independent verification:**
- Reviewed the project folder structure.
- Traced frontend API requests to backend routes and controllers.

**Outcome:**
- Organized the application into separate functional modules.

### Activity 2: React Lint Warning Analysis

**How Code0 helped:**
- Assisted in analysing React effect-related lint warnings.
- Suggested a refactoring approach for affected components.

**Independent verification:**
- Applied the final changes separately.
- Ran the frontend lint and production build commands.

**Outcome:**
- Lint completed with zero warnings and errors.
- Production build completed successfully.

### Activity 3: Administrator Security Review

**How Code0 helped:**
- Assisted in reviewing administrator authorization.
- Helped identify potential privilege-escalation cases.

**Independent verification:**
- Tested administrator APIs using a normal-user account.
- Attempted to update account role through the account API.

**Outcome:**
- Normal users were blocked from administrator-only APIs.
- Unauthorized role updates were rejected.

### Activity 4: Account Validation Review

**How Code0 helped:**
- Assisted in reviewing account-update validation.
- Helped analyse password-change requirements.

**Independent verification:**
- Tested password updates.
- Checked incorrect current passwords.
- Checked duplicate usernames.
- Verified login with the updated password.

**Outcome:**
- Account-update functionality was verified through manual testing.

### Activity 5: Unfinished API Endpoint Review

**How Code0 helped:**
- Assisted in identifying unfinished profile controller methods.
- Helped review whether these endpoints were required by the current frontend workflows.

**Independent verification:**
- Examined the relevant backend controllers and routes.
- Checked frontend usage of the profile APIs.

**Outcome:**
- Unused endpoints were left unchanged and identified as future work.

**Note:** Code0's attempted automated write operation for the React warning fixes was unsuccessful. The final code changes were applied separately and verified locally. Code0 was used as an assistance and review tool; its contribution is described accurately rather than claiming it independently implemented the final changes.

---

## 15. Known Limitations and Future Enhancements

Possible future improvements include:

- Deploying the application to a production hosting platform.
- Adding real-time chat between mentors and learners.
- Adding email and in-app notifications.
- Integrating calendar scheduling and reminders.
- Improving mentor profiles.
- Adding automated backend and frontend test suites.
- Completing unused profile endpoints.
- Adding pagination and advanced search capabilities.

---

## 16. Repository

**GitHub Repository:**

https://github.com/abhiappuz/SkillBridge

---

## 17. Author

**Abhiraj M**

Developed as a MERN-stack application for the **Frigga Cloud Labs Software Developer Intern Technical Assessment**.