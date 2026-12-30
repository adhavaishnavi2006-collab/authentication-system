# User Authentication System

A secure User Authentication System developed using **Node.js, Express.js, SQLite, and JavaScript** as part of the YR NOVATECH Full Stack Development Internship – Task 4.

## Project Description

This project provides a user authentication system that allows users to create accounts, log in securely, log out, and reset forgotten passwords through email.

## Technologies Used

- Node.js
- Express.js
- SQLite
- HTML
- CSS
- JavaScript
- bcrypt
- Express Session
- Nodemailer
- Brevo SMTP

## Features

- User Registration (Signup)
- User Login and Logout
- Password Hashing using bcrypt
- Session Management
- Input Validation
- Duplicate Email Prevention
- Forgot Password functionality
- Password Reset through Email
- Secure Password Reset Tokens
- Protected Dashboard
- SQLite Database Integration
- Error Handling

## Project Structure

```text
authentication-system/
├── database/
│   └── database.js
├── middleware/
│   └── authMiddleware.js
├── public/
│   ├── index.html
│   ├── reset-password.html
│   ├── script.js
│   └── style.css
├── routes/
│   └── auth.js
├── utils/
│   └── mailer.js
├── .gitignore
├── index.js
├── package.json
└── package-lock.json
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/adhavaishnavi2006-collab/authentication-system.git
```

### 2. Open Project Folder

```bash
cd authentication-system
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

Add the following configuration using your own private credentials:

```env
PORT=3000
SESSION_SECRET=your_secure_random_secret

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_login
SMTP_PASS=your_private_smtp_key
SMTP_FROM=your_verified_sender_email

APP_BASE_URL=http://localhost:3000
```

**Important:** Never upload your `.env` file or private SMTP credentials to GitHub.

### 5. Start the Application

```bash
npm run dev
```

### 6. Open in Browser

```text
http://localhost:3000
```

## Authentication API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get logged-in user |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/dashboard` | Access protected dashboard |

## Database

The project uses SQLite to store user information.

The Users table contains:

- id
- name
- email
- password
- reset_token
- reset_token_expiry
- created_at

Passwords are stored as bcrypt hashes instead of plain text.

## Password Reset Workflow

1. User requests a password reset using their registered email.
2. The application generates a secure reset token.
3. A password reset link is sent using Nodemailer and Brevo SMTP.
4. The user opens the reset link.
5. The user enters a new password.
6. The application validates the token and updates the password securely.

Reset tokens expire after 15 minutes.

## Testing

The following functionality was tested:

- User Signup
- User Login
- User Logout
- Invalid Email Validation
- Password Length Validation
- Duplicate Email Validation
- Incorrect Password Validation
- Forgot Password Email Delivery
- Password Reset
- Protected Dashboard Access

## Author

**Vaishnavi Adhav**

YR NOVATECH – Full Stack Development Internship

## GitHub Repository

[authentication-system](https://github.com/adhavaishnavi2006-collab/authentication-system)
