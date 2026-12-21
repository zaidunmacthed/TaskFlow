# TaskFlow — Task Management App

A full-stack task management application built to help users organize, track, and manage their daily tasks.

## Features

- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Protected routes
- User-specific task management
- Create, read, update, and delete tasks
- Task status management (Pending, In Progress, Completed)
- Task priority management (Low, Medium, High)
- Search and filter tasks
- Sort tasks by priority and due date
- Task pagination
- Dashboard statistics and completion progress
- Responsive user interface
- Input validation and error handling

## Tech Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/zaidunmacthed/TaskFlow.git
cd TaskFlow
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Make sure the environment variable names match your backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login a user |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get user's tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Protected task endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer <your_token>
```

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private routes.
- Users can only access and modify their own tasks.
- Backend validation prevents invalid task data.
- Environment variables keep secrets out of source control.

## Future Improvements

- Deploy frontend and backend
- Add automated testing
- Add password reset functionality
- Add task reminders and notifications

## Author

**Mohamad Zaid**

GitHub: [@zaidunmacthed](https://github.com/zaidunmacthed)
