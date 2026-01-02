# My Notes App - Web-Based Note Management System
URL - https://web-notes-kabir.netlify.app

A secure, responsive, multi-user note-taking application built using **Web Fundamentals**. This project operates entirely on the client side, leveraging the browser's storage capabilities to manage data persistence without the need for a backend server.

## 🚀 Overview
My Notes App provides a simple yet powerful interface for organizing personal and professional notes. It addresses privacy concerns by ensuring data never leaves the local device while providing features like categorical organization, real-time search, and data portability.

## 🛠️ Tech Stack
* **Frontend:** HTML5, CSS3 (Custom Styling)
* **Framework:** Bootstrap 5.3.2 (Responsive Grid and UI components)
* **Logic:** Vanilla JavaScript (ES6+)
* **Storage:** Web Storage API (LocalStorage)

## ✨ Key Features

### 1. Client-Side Authentication
A custom authentication system manages user access.
* **Signup & Login:** Validates user credentials stored in LocalStorage.
* **Auto-Login:** Automatically initiates a session upon successful registration.
* **Session Management:** Persists login state via a dedicated current user key.

### 2. Multi-User Data Isolation
To ensure privacy on shared devices, the app uses **Dynamic Storage Key Generation**.
* Each user's data is stored under a unique key: `myNotesAppNotes_{username}`.
* This logic prevents "User A" from accessing or seeing notes belonging to "User B".



### 3. Full CRUD Functionality
Users have complete control over the lifecycle of their notes:
* **Create:** Add notes with titles, descriptions, and categories (Work, Personal, Important, Ideas).
* **Read:** Notes are rendered as dynamic cards, sorted by newest first.
* **Update:** Edit existing notes with a dedicated edit mode that auto-fills form data.
* **Delete:** Remove notes via a confirmation modal to prevent accidental data loss.



### 4. Security: XSS Prevention
The application implements an `escapeHtml` utility to protect against **Cross-Site Scripting (XSS)**. 
* User input is sanitized by converting special characters (like `<` and `>`) into safe HTML entities before rendering.
* This ensures that any code entered by a user is treated as plain text rather than executable script.



### 5. Data Portability
A serverless export feature allows users to backup their data locally.
* **Serialization:** Converts the notes array into a JSON string.
* **Blob API:** Wraps the string into a virtual file and triggers a physical download via a temporary Object URL.



## 📁 Project Structure
```text
├── index.html   # Main dashboard and note management interface
├── login.html   # User authentication entry point
├── signup.html  # New user registration page
├── script.js    # Core application logic and CRUD operations
├── auth.js      # Authentication and session management logic
└── styles.css   # Custom CSS and UI enhancements
