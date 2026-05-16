# ✨ Astrolozer - Backend

Welcome to the **Astrolozer** backend! This is a robust and scalable Node.js application powered by Express, MongoDB, and Socket.io, designed to facilitate real-time astrology consultations and user authentication.

## 🚀 Features

-   **🔐 Secure Authentication**: JWT-based signup and login with role-based access control (User/Astrologer).
-   **💬 Real-time Communication**: Seamless chat requests and live interactions using Socket.io.
-   **🔮 Astrologer Profiles**: Comprehensive profile management for astrologers including experience, skills, and pricing.
-   **🛠️ Modern Tech Stack**: Built with ES Modules (ESM) for better performance and maintainability.
-   **🛡️ Middleware Protection**: Secure routes protected by authentication and authorization layers.

## 🛠️ Tech Stack

-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **Database**: MongoDB (via Mongoose)
-   **Real-time**: Socket.io
-   **Auth**: JSON Web Tokens (JWT) & BcryptJS
-   **Tools**: Nodemon (development), Dotenv (env management), CORS

## 📁 Project Structure

```text
Backend/
├── config/             # Configuration files
├── controllers/        # Business logic for routes
├── middleware/         # Auth and role-check middlewares
├── models/             # Mongoose schemas
├── routes/             # API route definitions
├── server.js           # Entry point
└── .env                # Environment variables
```

## ⚙️ Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (v16+ recommended)
-   [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone <your-repo-url>
    cd Backend
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    Create a `.env` file in the root directory and add the following (or copy from `env.example`):
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/astrology-app
    JWT_SECRET=your_secret_key
    CLIENT_URL=http://localhost:3000
    ```

4.  **Run the application**:
    -   **For development**:
        ```bash
        npm run dev
        ```
    -   **For production**:
        ```bash
        npm start
        ```

## 🔌 API Endpoints

### Auth Routes (`/api/auth`)
- `POST /signup` - Register a new user/astrologer.
- `POST /login` - Authenticate and receive a JWT.

### Astrologer Routes (`/api/astrologer`)
- `POST /profile` - Create an astrologer profile (Astrologer only).
- `GET /all` - Fetch all astrologer profiles.
- `GET /:id` - Get details of a specific astrologer.

## 📡 Socket.io Events

-   `connection`: Initialize connection.
-   `register`: Register a user to their personal room.
-   `chat_request`: User sends a request to an astrologer.
-   `receive_request`: Astrologer receives a notification of a new request.
-   `accept_request`: Astrologer accepts the chat request.
-   `request_accepted`: Both parties join the chat room.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---
Built with ❤️ for Astrolozer.
