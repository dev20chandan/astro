# Astrolozer (Astro)

A comprehensive real-time chat application connecting users with astrologers. This platform features secure authentication, profile management, live messaging via Socket.io, and a dedicated admin dashboard for user and astrologer management.

## 🚀 Features

- **Real-time Messaging**: Instant communication between users and astrologers using Socket.io.
- **Secure Authentication**: JWT-based authentication and secure password hashing with bcrypt.
- **Astrologer Profiles**: Astrologers can manage their profiles and availability.
- **Admin Dashboard**: Dedicated controls for administrators to monitor the platform and manage user access (e.g., block/unblock functionality).
- **API Documentation**: Interactive API documentation available via Swagger.

## 💻 Tech Stack

### Frontend (`/frontend`)
- **Framework**: Next.js (React)
- **Networking**: Axios, Socket.io-client
- **State/Storage**: js-cookie

### Backend (`/Backend`)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Real-time**: Socket.io
- **Security**: JSON Web Tokens (JWT), bcryptjs
- **Documentation**: Swagger UI Express

## 📂 Project Structure

```
astro/
├── Backend/        # Express.js REST API and Socket.io server
└── frontend/       # Next.js web application
```

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB instance (local or Atlas)

### Backend Setup

1. Navigate to the Backend directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Copy `env.example` to `.env` (if available) or create a `.env` file.
   - Ensure you define your `PORT`, `MONGODB_URI`, and `JWT_SECRET`.
4. Start the development server:
   ```bash
   npm run dev
   ```
   *The API will typically run on `http://localhost:5000` (or your configured port).*

### Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Create a `.env.local` file if necessary, configuring your backend API URL (e.g., `NEXT_PUBLIC_API_URL=http://localhost:5000`).
4. Start the development server:
   ```bash
   npm run dev
   ```
   *The application will run on `http://localhost:3000`.*

## 📝 API Documentation

When the backend server is running, you can access the interactive Swagger API documentation at:
`http://localhost:<BACKEND_PORT>/api-docs` (depending on your exact route configuration).

## 📄 License

ISC License
