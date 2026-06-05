# SpareShare Backend: Setup & Integration Guide

This directory contains the production-grade, secure, and modular backend code for the **SpareShare** food, clothing, and item sharing platform. It is built using Node.js, Express, TypeScript, Mongoose, and Socket.IO.

---

## 1. Environment Configurations

Create a `.env` file in the root of the project (or within `Backend/` directory) and populate it:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/sharespare

# Cryptography & Security
JWT_SECRET=sharespare_super_access_secret_12345
JWT_REFRESH_SECRET=sharespare_super_refresh_secret_12345

# Storage & Cloud
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Geolocation & Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Mobile Push Notifications
FIREBASE_SERVER_KEY=your_firebase_fcm_server_key
```

*Note: If api keys (Firebase/Cloudinary) are not set, the backend degrades gracefully to mock systems.*

---

## 2. Fast Installation & Starting

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (Atlas or local instance)

### Setup Commands
1. Navigate to the backend directory:
   ```bash
   cd Backend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server (auto-reloads on edits):
   ```bash
   npm run dev
   ```
4. Build the production bundle:
   ```bash
   npm run build
   ```
5. Run the production binary:
   ```bash
   npm start
   ```

---

## 3. Core REST API Endpoint Map

### A. Authentication (`/api/auth`)
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Registers a new account | Guest |
| `POST` | `/api/auth/login` | Session login (returns access/refresh tokens in secure cookies) | Guest |
| `POST` | `/api/auth/logout` | Clears local session cookies | All |
| `POST` | `/api/auth/refresh` | Requests a fresh Access Token using standard refresh cookies | All |
| `POST` | `/api/auth/forgot-password` | Generates standard password reset logs/codes | Guest |
| `POST` | `/api/auth/reset-password` | Simulates resetting user credentials | Guest |

### B. User Profiles (`/api/users`)
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/users/profile` | Returns current user details | All |
| `PUT` | `/api/users/profile` | Update profile information | All |
| `GET` | `/api/users/:id` | Returns public profile & rating score for user | Guest |
| `PATCH` | `/api/users/block/:id` | Admin blocks / suspends users | Admin |
| `PATCH` | `/api/users/verify/:id` | Admin approves/verifies contributor badges | Admin |

### C. Donation Listings (`/api/items`)
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/items` | Post a new donation listing | Contributor |
| `GET` | `/api/items` | Retrieves available listings (supports radius & search) | Guest |
| `GET` | `/api/items/:id` | Detailed listing view | Guest |
| `PUT` | `/api/items/:id` | Updates description/photos | Owner / Admin |
| `DELETE` | `/api/items/:id` | Removes listings | Owner / Admin |

#### Smart Location Search Filters
Query parameters matching:
- Search radius filter: `?radius=10&latitude=-26.10&longitude=28.05`
- Text search: `?search=bread`
- Category selector: `?category=food` (choices: `food`, `grocery`, `clothes`, `household_essential`, `appliance`)

### D. Claim Requests (`/api/requests`)
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/requests` | Claim an item (transitions item to pending) | Receiver |
| `GET` | `/api/requests` | Fetches active query arrays (contextual by roles) | All |
| `PATCH` | `/api/requests/:id/approve` | Contributor approves (locks claim, enables chat) | Contributor |
| `PATCH` | `/api/requests/:id/reject` | Contributor rejects (opens item back to public feed) | Contributor |
| `PATCH` | `/api/requests/:id/complete` | Marks transaction handover as completed | All |

---

## 4. Real-Time Chat & Socket.IO Events

WebSocket port matches HTTP Server port (`5000` by default).

### Events List
- `joinConversation({ conversationId })`: joins chatroom stream.
- `sendMessage({ conversationId, message, messageType })`: persists and broadcasts message.
- `receiveMessage(messageObj)`: active listener on client for new incoming messages.
- `typing({ conversationId, isTyping })`: active typing indicator broadcasts.
- `messageRead({ conversationId, messageId })`: read receipt confirmation.

---

## 5. Docker Orchestration

Run backend server alongside a dedicated local MongoDB instance:
```bash
docker-compose up --build
```
This mounts local volumes ensuring database storage persists between docker restarts.
