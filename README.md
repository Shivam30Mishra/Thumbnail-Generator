# Thumblify

Thumblify is an AI-powered YouTube thumbnail generator that helps content creators design professional thumbnails using Google's Gemini AI. Users can specify their preferences (style, color scheme, aspect ratio) and the AI generates detailed thumbnail design plans.

## Tech Stack

- **Frontend**: React 19 + Vite + Tailwind CSS 4 + Framer Motion
- **Backend**: Express 5 + TypeScript + MongoDB (Mongoose)
- **AI**: Google Gemini 1.5 Pro API
- **Authentication**: Session-based auth with bcrypt password hashing

## Project Structure

```
Thumblify/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── sections/       # Page sections
│   │   └── App.jsx         # Main app
│   └── package.json
│
├── server/                 # Express backend
│   ├── configs/            # DB and AI config
│   ├── controllers/        # Route handlers
│   ├── models/            # Mongoose models
│   ├── routes/             # API routes
│   ├── middlewares/        # Auth middleware
│   ├── server.ts          # Entry point
│   └── package.json
│
└── package.json           # Root config
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Google Gemini API key

## Setup

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment Variables

Create a `server/.env` file:

```env
MONGO_URL=mongodb://localhost:27017/thumblify
# Or use MongoDB Atlas connection string
# MONGO_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/thumblify

SESSION_SECRET=your-super-secret-session-key
GEMINI_API_KEY=your-google-gemini-api-key
PORT=3000
```

### 3. Get a Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file

## Running Locally

### Start the Backend Server

```bash
cd server
npm run server
# or: npm start (production mode)
```

The server runs at `http://localhost:3000`

### Start the Frontend Development Server

```bash
cd client
npm run dev
```

The client runs at `http://localhost:5173`

## How It Works

### Architecture Overview

1. **Client**: React SPA with routing, sends user preferences to the API
2. **Server**: Express REST API, handles authentication and thumbnail generation
3. **Database**: MongoDB stores users and generated thumbnails

### Authentication Flow

The app uses session-based authentication:

1. **Register/Login**: Users submit email/password to `/api/auth/register` or `/api/auth/login`
2. **Session**: Server creates an Express session stored in MongoDB via `connect-mongo`
3. **Verification**: Sessions are validated on protected routes via `req.session.userId`

### Thumbnail Generation Flow

```
User Input (title, style, color, aspect ratio)
        ↓
    POST /api/thumbnail/generate
        ↓
Server creates AI prompt with user preferences
        ↓
Google Gemini 1.5 Pro generates design JSON
        ↓
Server stores design in MongoDB
        ↓
Returns thumbnail design to client
```

### Key Implementation Details

**AI Prompt Engineering** (`server/controllers/ThumbnailControllers.ts:34-57`)

The system constructs a detailed prompt for Gemini that includes:
- Title and style preferences
- Aspect ratio and color scheme
- Returns structured JSON with: background, main_subject, facial_expression, text_overlay, font_style, composition, lighting, mood, cta_emotion

**Data Models**

- **User**: name, email, hashed password (bcrypt)
- **Thumbnail**: userId, title, style, aspect_ratio, color_scheme, description (AI-generated JSON), prompt_used

**API Routes**

| Method | Endpoint | Description |
|--------|----------|--------------|
| POST | `/api/auth/register` | Create new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/verify` | Verify session |
| POST | `/api/thumbnail/generate` | Generate thumbnail design |
| DELETE | `/api/thumbnail/delete/:id` | Delete thumbnail |

## API Endpoints

### Authentication

```bash
# Register
POST /api/auth/register
Body: { name, email, password }

# Login
POST /api/auth/login
Body: { email, password }

# Logout
POST /api/auth/logout

# Verify
GET /api/auth/verify
```

### Thumbnails

```bash
# Generate
POST /api/thumbnail/generate
Headers: Cookie: connect.sid
Body: {
  title: "My Video",
  style: "Bold & Graphic",
  aspect_ratio: "16:9",
  color_scheme: "vibrant",
  prompt: "extra notes"
}

# Delete
DELETE /api/thumbnail/delete/:id
```

## Development

### Available Scripts

**Root**
- No scripts defined

**Server**
- `npm start` - Run in production mode
- `npm run server` - Run with nodemon (dev mode)
- `npm run build` - Compile TypeScript

**Client**
- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## License

ISC