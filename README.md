# Student Management System

A starter full-stack project using Angular, Node.js, Express.js and MongoDB.

## Included features
- Account registration and login (passwords are hashed; API uses JWT tokens).
- Student dashboard with total student count and average attendance/marks.
- Add, view, update and delete student records.
- Student fields: name, email, phone, course, year, attendance and marks.
- Basic course API endpoint.
- Responsive Angular interface.

> This is a learning/demo starter, not a production-ready deployment. The current API allows any signed-in account to manage student records. Add role-based admin/faculty/student permissions before using real student data.

## Folder structure
- `frontend/` — Angular application
- `backend/` — Express API and MongoDB connection

## Requirements
- Node.js and npm
- Angular CLI (optional; project has a local CLI dependency)
- MongoDB Server running

## 1. Start MongoDB
If MongoDB is installed in Ubuntu on WSL, open PowerShell and run:
```powershell
wsl
sudo service mongod start
```
Keep MongoDB running. Open another PowerShell window for the app, or type `exit` to return to Windows PowerShell after starting the service.

## 2. Start the backend
In Windows PowerShell:
```powershell
cd path\to\student-management-system\backend
npm install
Copy-Item .env.example .env
npm start
```
The API should show `http://localhost:3000`.

If you already installed `express`, `mongodb`, and `cors` in your existing backend, `npm install` will install the remaining dependencies too.

## 3. Start the Angular frontend
Open a second PowerShell window:
```powershell
cd path\to\student-management-system\frontend
npm install
npm start
```
Open `http://localhost:4200`.

## 4. First use
1. Choose **New here? Create an account**.
2. Register with your name, email and a password of at least 6 characters.
3. Sign in and add student records.

The database `student_management` and its collections are created automatically when the first records are inserted.

## API endpoints
All student and course endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/students` | List students |
| POST | `/api/students` | Add student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Add course |

## Notes
- The backend defaults to MongoDB at `mongodb://127.0.0.1:27017`.
- Update `.env` to change the database URI, database name, port or JWT secret.
- Never commit a real `.env` file or use the demo JWT secret in production.
