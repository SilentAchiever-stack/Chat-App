Chat App API

A real-time chat backend built with Node.js, Express, and Socket.io. It supports user authentication, group chat rooms, private messaging, typing indicators, online/offline presence, and file uploads (images, videos, documents). The API is fully containerized with Docker and deployed on Render.

Live URL: https://chat-app-zjqi.onrender.com

Table of Contents
Overview
Tech Stack
Features
Architecture
API Endpoints
Socket Events
Environment Variables
Running Locally
Running with Docker
Challenges & What I Learned
Future Improvements
Overview

This project is a chat application API, meaning it's the backend engine that powers a chat app, not a finished website with a visual interface. Any frontend (a web app, a mobile app, or a testing tool like Postman) can connect to this API to register users, log them in, and let them send real-time messages to each other, either in group rooms or one-on-one.

Real-time messaging is handled through WebSockets (via Socket.io), which let the server push messages to connected users instantly, instead of the client having to repeatedly ask "is there a new message yet?" the way a normal web request would.

Tech Stack

Layer: Runtime | Technology: Node.js | Why: JavaScript runtime for the server
Layer: Framework | Technology: Express.js | Why: Handles HTTP routes (register, login, upload, etc.)
Layer: Real-time layer | Technology: Socket.io | Why: Enables persistent, two-way connections for live chat
Layer: Database | Technology: MongoDB (Atlas) | Why: Stores users, messages, and metadata
Layer: ODM | Technology: Mongoose | Why: Structures and validates MongoDB data from Node
Layer: Authentication | Technology: JSON Web Tokens (JWT) | Why: Verifies who's making each request, without a server-side session store
Layer: Password security | Technology: bcrypt | Why: Hashes passwords before storing them, so raw passwords are never saved
Layer: File storage | Technology: Cloudinary | Why: Stores uploaded images/videos/files and returns a link to them
Layer: Email | Technology: Nodemailer | Why: Sends OTP verification codes and password reset links
Layer: Caching (planned) | Technology: Redis | Why: Set up for future use (e.g. session/cache management)
Layer: Containerization | Technology: Docker | Why: Packages the app so it runs identically on any machine
Layer: Hosting | Technology: Render | Why: Deploys the Docker container and gives the app a public URL

Features

Authentication

Register with email/password, verified via a one-time password (OTP) sent by email
Resend OTP if it expires or gets lost
Login with JWT issued as an httpOnly cookie (not accessible to frontend JavaScript, which protects it from certain types of attacks)
Forgot password / reset password via an emailed reset link
Logout, which clears the auth cookie

Real-time Chat (via Socket.io)

Join and leave chat rooms
Send and receive messages in a group room
Typing indicators ("X is typing...")
Online/offline presence updates
Private one-on-one messaging between two users

File Sharing

Upload images, videos, and documents
Files are stored on Cloudinary, only the file's URL is saved in the database, not the raw file itself. This keeps the database small and lets Cloudinary handle delivery and optimization.

AI Chat Assistant (built, currently disabled)

A socket event exists to route a message to an AI model and return a response in the same chat room. This feature is implemented but currently switched off pending API billing setup.
Architecture

The project follows a fairly standard layered backend structure:

Router --> defines URL paths (e.g. POST /api/login)
Controller --> contains the actual logic for each route
Middleware --> runs before a route/socket event (e.g. checking a JWT is valid)
Model --> defines the shape of data stored in MongoDB

One important detail: HTTP routes and WebSocket connections run on the same server and the same port. A single Express app is wrapped with http.createServer(), and Socket.io attaches to that same server instance. This means the API and the real-time chat layer aren't two separate services. They're one deployment, sharing one URL.

API Endpoints

Base URL: https://chat-app-zjqi.onrender.com

Method: POST | Endpoint: /api/register | Description: Register a new user, triggers an OTP email
Method: PATCH | Endpoint: /api/verifyotp | Description: Verify the OTP and activate the account
Method: POST | Endpoint: /api/resendotp | Description: Resend a new OTP if the previous one expired
Method: POST | Endpoint: /api/login | Description: Log in and receive an auth token (set as an httpOnly cookie)
Method: POST | Endpoint: /api/logout | Description: Log out and clear the auth cookie
Method: POST | Endpoint: /api/forgotpassword | Description: Request a password reset link by email
Method: PATCH | Endpoint: /api/resetPassword/:token | Description: Reset the password using the token from the email
Method: POST | Endpoint: /api/upload | Description: Upload a file (image, video, or document)

Socket Events

Connecting to the socket requires a valid auth token, sent like this:

const socket = io("https://chat-app-zjqi.onrender.com", { auth: { access: "your-jwt-token-here" } });

Event (client sends): joinRoom | Event (server responds with): userjoined | Description: Join a chat room
Event (client sends): leaveRoom | Event (server responds with): userleft | Description: Leave a chat room
Event (client sends): usertyping | Event (server responds with): usertyping | Description: Notify others in the room that a user is typing
Event (client sends): stoptyping | Event (server responds with): stoptyping | Description: Notify others that a user has stopped typing
Event (client sends): sendMessage | Event (server responds with): sendMessage | Description: Send a message to everyone in a room
Event (client sends): userOnline | Event (server responds with): userOnline | Description: Mark a user as online in a room
Event (client sends): useroffline | Event (server responds with): userOffline | Description: Mark a user as offline in a room
Event (client sends): sendPrivateMessage | Event (server responds with): senddirectMessage | Description: Send a private message to one specific user
Event (client sends): openAichat | Event (server responds with): receiveGreetingFromAI | Description: Open a session with the AI assistant (currently disabled)
Event (client sends): sendMessageToAI | Event (server responds with): receiveMessageFromAI | Description: Send a message to the AI assistant (currently disabled)

Environment Variables

The following variables must be set (in a local .env file for development, or in your hosting provider's environment settings for production):

MONGODB_URI= (your MongoDB Atlas connection string)
JWT_SECRET_KEY= (any long random string, used to sign auth tokens)
CLOUDINARY_CLOUD_NAME= (from your Cloudinary dashboard)
CLOUDINARY_API_KEY= (from your Cloudinary dashboard)
CLOUDINARY_API_SECRET= (from your Cloudinary dashboard)
EMAIL_SENDER= (the email address used to send OTP/reset emails)
EMAIL_PASSWORD= (an app-specific password for that email account)
NODE_ENV= ("development" or "production")
PORT= (defaults to 3000 if not set)

None of these values should ever be committed to version control. The .env file is excluded via .gitignore.

Running Locally

git clone https://github.com/SilentAchiever-stack/Chat-App.git
cd Chat-App
npm install

Create a .env file in the project root with the variables listed above, then run:

npm run dev

The server will start on http://localhost:3000 (or whichever port is set in .env).

Running with Docker

docker compose up --build

This builds the app image from the included Dockerfile and starts the app alongside a Redis container, as defined in docker-compose.yml.

Challenges & What I Learned

Building and deploying this project surfaced a number of real-world backend issues that go beyond just writing the initial logic.

Authenticating WebSocket connections. Unlike a normal HTTP request, a socket connection is a single long-lived handshake. The JWT has to be validated once, at connection time, using Socket.io middleware, rather than per-request the way Express middleware normally works. Getting the token to travel correctly from client to server, and matching the exact field name the middleware expected, took careful debugging.

Environment parity between local and deployed environments. Code that worked perfectly on localhost failed on Render because of details that only matter in production. The server needs to bind to a dynamically assigned PORT rather than a hardcoded one, and cross-origin requests needed explicit CORS configuration since the deployed API is called from a different origin than where it runs.

Defensive error handling. Early versions of the socket controller assumed a database lookup would always succeed. A single failed lookup (a null result) was enough to crash the entire server process for every connected user, not just the one request that failed. Adding proper null checks and returning error events instead of throwing unhandled exceptions was an important lesson in writing production-safe async code.

Small mistakes with outsized consequences. A single typo, like module.export instead of module.exports, or a mismatched variable name in a Cloudinary upload response, was enough to break a whole feature in a way that produced a confusing, unrelated-looking error message. This reinforced the value of reading stack traces carefully and tracing errors back to their actual origin, rather than guessing.

Containerizing for consistency. Wrapping the app in Docker ensures it runs the same way regardless of the underlying operating system, which matters both for local development across different machines and for reliable, repeatable deployment.

Future Improvements
Enable the AI chat assistant once API billing is configured. The feature exists and is fully built, but it's currently switched off because it depends on a paid third-party service I haven't set up billing for yet.
Add automated tests (Jest for unit/integration tests, k6 for load testing)
Add rate limiting and monitoring for production traffic
Build a proper frontend client to replace the developer testing page
Lock down CORS to a specific known frontend origin instead of reflecting any origin, once a real frontend exists
Move file uploads fully to memory storage instead of writing to disk before forwarding to Cloudinary, to simplify deployment on read-only filesystems
