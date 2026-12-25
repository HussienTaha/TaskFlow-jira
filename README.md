# TaskFlow (Jaira)

A full-stack, real-time task management system for managing tasks, teams and progress in a fast, organized and collaborative way. The application code lives in the `jaira-master/` folder, split into a React front end and an Express back end.

## Tech stack

**Front end** (`jaira-master/frontend/`)

- React 19 + TypeScript + Vite
- Tailwind CSS
- React Router, TanStack Query and Axios
- Socket.IO client for real-time updates
- Formik + Yup, React Toastify, dnd-kit and Recharts

**Back end** (`jaira-master/backend/`)

- Node.js + Express (ES modules)
- MongoDB with Mongoose
- Socket.IO for real-time events
- JWT authentication with bcrypt password hashing
- Cloudinary and Multer for file uploads, Nodemailer for email

## Getting started

Install and run the back end:

```bash
cd jaira-master/backend
npm install
npm run dev
```

In a second terminal, install and run the front end:

```bash
cd jaira-master/frontend
npm install
npm run dev
```

Then open the local URL Vite prints. The back end expects its own environment configuration (for example a MongoDB connection string and JWT secret) in a local `.env` file, which is not committed to this repository.

## Project structure

```text
.
└── jaira-master/
    ├── frontend/   # React + TypeScript + Vite client
    └── backend/    # Express + MongoDB + Socket.IO API
        └── index.js
```
