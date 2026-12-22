
# 📸 Instagram Clone

A full-stack Instagram-inspired social media web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**.

This project allows users to create accounts, share posts, interact with other users, and share temporary stories through an Instagram-like interface.

## 🚀 Features

### 🔐 Authentication
- User Registration (Signup)
- User Login
- Password Encryption using bcrypt
- JWT-based Authentication

### 🏠 Home Feed
- Display posts from users
- Latest posts appear first
- View post images, captions, and hashtags
- Like and unlike posts
- Comment on posts
- Reply to comments

### 📷 Posts
- Create new posts with images
- Add captions and hashtags
- Edit your own posts
- Delete your own posts
- Upload images using Multer

### ⏳ Stories
- Create and upload stories
- View stories shared by other users
- Stories automatically expire after 24 hours
- Stories disappear after being viewed by a user

### 👤 Profile
- View user profiles
- Update username and bio
- Add or update profile pictures

### 🎨 User Interface
- Instagram-inspired design
- Responsive and user-friendly interface
- Interactive buttons and navigation

## 🛠️ Technologies Used

**Frontend**
- React.js
- JavaScript
- CSS
- React Router DOM
- Axios
- Context API

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Multer

**Development Tools**
- Visual Studio Code
- MongoDB Compass
- Postman
- Git & GitHub

## 📁 Project Structure

```text
instagram/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       └── main.jsx
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/laibariaz-cs/instagram.git
```

### 2. Navigate to Project

```bash
cd instagram
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🔗 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/posts | Get all posts |
| POST | /api/posts | Create post |
| GET | /api/stories | Get active stories |
| POST | /api/stories | Create story |
| GET | /api/profile/me | Get own profile |
| PUT | /api/profile/me | Update profile |

## 🔒 Environment Variables

Sensitive information is stored in environment variables.

- `.env` files are excluded from GitHub using `.gitignore`.
- Never share database credentials or JWT secrets publicly.

## 🎯 Project Purpose

The main purpose of this project is to practice full-stack web development and understand how frontend and backend applications work together.

It demonstrates user authentication, REST APIs, database operations, image uploads, and interactive social media features.

## 👩‍💻 Developer

**Laiba Riaz**

Computer Science Student | MERN Stack Developer

GitHub: [@laibariaz-cs](https://github.com/laibariaz-cs)

---

⭐ If you like this project, don't forget to give it a star!