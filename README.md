# SpendIQ ⚡

> **AI-Powered Personal Financial Intelligence & Expense Tracker**  
> Turn plain text or voice messages into structured expense records with automated AI categorization and real-time visual analytics.

SpendIQ is a complete, production-grade full-stack web application designed to eliminate the manual friction of expense logging. It seamlessly combines natural-language expense input, AI-assisted transaction parsing and categorization, secure email OTP authentication, cloud database persistence, interactive spending analytics, real-time cross-tab synchronization, and a modern responsive user interface into a unified financial management solution.

---

**Development Type:** AI-Assisted / Vibe Coding  
**Application:** Full-Stack Web Application  
**Frontend:** React + Vite  
**Backend:** Node.js + Express  
**Database:** MongoDB Atlas  
**AI Services:** Google Gemini 1.5 Flash  
**Design Exploration:** Google Stitch  
**AI Coding Environment:** Google Antigravity  

---

## 🤖 Built with AI-Assisted Development

SpendIQ was built using a modern AI-assisted / vibe coding development workflow. By pairing developer leadership with cutting-edge AI tools, the application was moved rapidly from concept to a fully functional full-stack product.

**Google Antigravity** served as the primary AI-assisted coding and development environment, aiding in code generation, feature implementation, refactoring, debugging, and iterative development across both frontend and backend architectures. **Google Stitch** was utilized during the initial design phase for UI/UX exploration, interface concepts, and establishing the visual design direction. Throughout the process, the developer maintained full ownership over product strategy, system architecture, API design, code reviews, security practices, debugging, testing, and final integration.

| Tool | Purpose |
|------|---------|
| **Google Antigravity** | AI-assisted coding, feature implementation, debugging, refactoring, and development iteration |
| **Google Stitch** | UI/UX design exploration, interface concepts, and visual design direction |

### Development Approach

The project followed a structured, developer-steered workflow:

$$\text{Idea} \longrightarrow \text{UI/UX Exploration (Stitch)} \longrightarrow \text{AI-Assisted Coding (Antigravity)} \longrightarrow \text{Testing \& Debugging} \longrightarrow \text{Iteration} \longrightarrow \text{Final Integration}$$

Rather than relying on AI for autonomous decision-making, AI tools were leveraged as intelligent development accelerators. This approach maximized implementation velocity while maintaining rigorous software engineering standards, clean architecture, and robust system reliability.

---

## 📌 Problem It Solves

Traditional expense trackers force users through multi-step forms (amount, date, category dropdowns, notes) for every single purchase. This manual friction leads to forgotten transactions, incomplete records, and poor financial visibility. 

**SpendIQ** solves this by letting users speak or type expenses naturally (e.g., *"Spent ₹450 on taxi to the airport today"*). A hybrid AI processing engine instantly parses, categorizes, and logs the expense to a cloud database while updating analytics across all open browser tabs in real-time.

---

## ✨ Features

- 🤖 **Conversational AI Expense Parser**: Natural language processing via local Regex rules with fallback to **Google Gemini 1.5 Flash AI**.
- ✉️ **Email OTP Authentication**: Secure 6-digit email verification via Nodemailer Gmail SMTP.
- 📊 **Interactive Dashboard**: KPI summary cards (Today's Spend, Month Total, Highest Expense), category progress bars, and recent feeds.
- 📁 **Transaction Records & Filter Engine**: Grouped historical transactions by month/year, instant text search, category filtering, dark-mode calendar date picker modal, and delete confirmation modal.
- 💡 **AI Budget Insights**: Automated spending distribution highlights, anomaly detection, and savings advice.
- 👤 **User Profile Customization**: Custom avatar image uploader (Base64), display name editor, and password management.
- ⚡ **Cross-Tab Real-Time Sync**: Synchronizes client state instantly across multiple open tabs via browser `BroadcastChannel` API.

---

## 🖼️ Application Screenshots

### 🏠 Landing Page
![SpendIQ Landing Page](docs/screenshots/landing_page.png)

### 💬 Conversational AI Expense Parser
![SpendIQ AI Chat Interface](docs/screenshots/ai_chat.png)

### 📊 Interactive Financial Dashboard
![SpendIQ Dashboard](docs/screenshots/dashboard.png)

### 💡 AI Intelligence & Spending Insights
![SpendIQ AI Insights](docs/screenshots/ai_insights.png)

### 📁 Transaction Records & Management
![SpendIQ Transaction Records](docs/screenshots/records_page.png)

### 🔐 Authentication & Onboarding
![SpendIQ Signup Page](docs/screenshots/signup_page.png)

---

## 🧠 Key Engineering Highlights

- **Hybrid Expense Parsing**: Combines local, high-speed Regex rule matching for common inputs with Google Gemini AI fallback for complex natural language queries.
- **Secure Authentication & Authorization**: Implements JWT-based auth tokens, bcrypt password hashing, and Express middleware for protected route security.
- **Cloud Database Persistence**: Designed with MongoDB Atlas and Mongoose schemas for user profiles, OTP state, and transaction tracking.
- **RESTful API Backend**: Built with Express v5 handling asynchronous routes, custom middleware error handling, and CORS management.
- **Component-Driven React Architecture**: Modular frontend engineered with React 19, React Router v7, and Tailwind CSS v4.
- **Real-Time Client Synchronization**: Uses the browser `BroadcastChannel` API to sync transaction adds, updates, and deletes seamlessly across multiple open tabs.
- **Environment & Secret Management**: Securely isolates API keys, database credentials, JWT secrets, and mail server credentials via `.env` configurations.
- **AI-Powered Spending Analytics**: Evaluates transaction history to generate intelligent financial summaries and anomaly notifications.
- **Responsive Dashboard & Data Visualization**: Dynamic UI components built for seamless cross-device desktop and mobile experiences.
- **End-to-End System Integration**: Successfully connects frontend components, REST backend endpoints, cloud database, email SMTP, and Gemini AI.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, React Router DOM v7, Vite 8, Tailwind CSS v4, Material Symbols
- **Backend**: Node.js, Express v5, Mongoose v9
- **Database**: MongoDB Atlas (Cloud Managed Replica Set)
- **AI Services**: Google Gemini 1.5 Flash API
- **Auth & Email**: JSON Web Tokens (JWT), bcryptjs, Nodemailer (Gmail SMTP)

### AI & Development Tools

- **Google Antigravity** — AI-assisted coding environment, code generation, refactoring, and workflow acceleration
- **Google Stitch** — UI/UX design exploration, wireframing, and visual interface concept creation
- **Google Gemini 1.5 Flash** — Embedded AI model powering natural language expense parsing and spending insights within the application

---

## 📁 Project Structure

```text
SpendIQ/
├── public/                 # Static assets (logo, icons, favicon)
│   ├── logo-icon.png       # Official purple square app icon
│   └── logo.png            # Official SPENDIQ logo
├── src/
│   ├── assets/             # Images and design assets
│   ├── components/         # Layout shell, ProfileModal, ProtectedRoute guard
│   ├── context/            # AuthContext provider
│   ├── pages/              # Landing, Dashboard, AIChat, Records, Insights, Auth
│   ├── App.jsx             # React router configuration
│   ├── index.css           # Styling system & Tailwind directives
│   └── main.jsx            # React root mount element
├── .env.example            # Sample environment variables template
├── .gitignore              # Git ignore rules for node_modules, build & secrets
├── server.js               # Express API server, Mongoose models & Gemini AI parser
├── vite.config.js          # Vite build tool configuration
└── package.json            # NPM scripts & dependencies
```

---

## ⚙️ Prerequisites

Before running the project locally, ensure you have installed:
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [npm](https://www.npmjs.com/) (v9.0.0 or higher)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) database connection string
- A [Google Gemini API Key](https://aistudio.google.com/)

---

## 🚀 Environment Configuration

Create a `.env` file in the root directory (or copy `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/spendiq?retryWrites=true&w=majority
VITE_GEMINI_API_KEY=your_google_gemini_api_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password_here
JWT_SECRET=your_jwt_secret_key_here
```

---

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ujjwalhq/SpendIQ.git
   cd SpendIQ
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the backend Express server**:
   ```bash
   npm run server
   ```

4. **Start the frontend Vite development server** (in a second terminal):
   ```bash
   npm run dev
   ```

5. **Open in browser**:
   Navigate to `http://localhost:5173/`

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Register unverified user & trigger OTP email | No |
| `POST` | `/auth/login` | Authenticate user & receive 7-day JWT | No |
| `POST` | `/auth/verify-otp` | Verify 6-digit OTP code & activate account | No |
| `GET` | `/auth/profile` | Retrieve user profile details | Yes (JWT) |
| `PUT` | `/auth/profile` | Update profile name, password, or avatar | Yes (JWT) |
| `GET` | `/expenses` | Fetch all historical expenses | Yes (JWT) |
| `POST` | `/expense` | Create a new expense record | Yes (JWT) |
| `PUT` | `/expense/:id` | Edit an existing expense record | Yes (JWT) |
| `DELETE`| `/expense/:id` | Delete an expense record | Yes (JWT) |
| `POST` | `/parse-expense` | Parse natural language sentence via AI engine | Yes (JWT) |

---

## ⚡ AI-Assisted Development Workflow

SpendIQ highlights a practical vibe coding workflow where modern AI tools were integrated seamlessly into every stage of product engineering:

1. **Product & UI Exploration**
   - Concept layout, color palettes, and component hierarchy explored using Google Stitch.
2. **Implementation**
   - Google Antigravity leveraged as the core AI-assisted development workspace for scaffold generation and full-stack coding.
3. **Feature Development**
   - AI acceleration used across frontend React components, backend REST endpoints, authentication handlers, database models, and Gemini API integration.
4. **Debugging & Iteration**
   - AI-assisted analysis utilized to resolve complex state management bugs, CORS policies, token authentication flows, and edge cases.
5. **Validation & Integration**
   - Architectural decisions, code safety, system security, performance testing, and final end-to-end integration managed and validated by the developer.

---

## 💼 What This Project Demonstrates

- **Full-Stack Product Engineering**: Ability to design, build, and ship complete web applications from database to UI.
- **AI-Augmented Development Mastery**: Effective use of Google Antigravity and Stitch to accelerate development output without compromising engineering rigor.
- **Idea-to-Product Execution**: Speed and capability in transforming initial concepts into working, production-ready software.
- **API & Cloud Integration**: End-to-end integration of RESTful services, MongoDB Atlas, Nodemailer SMTP, and Gemini AI.
- **Authentication & Security**: Practical application of JWT authentication, password hashing, and environment variable management.
- **Modern UI/UX Implementation**: Translation of design concepts into interactive, responsive React interfaces with Tailwind CSS.
- **Iterative Debugging & Testing**: Problem-solving mindset for identifying edge cases, optimizing performance, and refining software contracts.

---

## 🔮 Future Enhancements

- Modularize `server.js` into separate MVC routes, controllers, and models.
- Migrate Base64 avatar uploads to Amazon S3 or Cloudinary storage.
- Export transaction reports to CSV and PDF formats.
- Add multi-currency conversion support.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
