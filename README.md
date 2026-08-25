# SpendIQ ⚡

> **AI-Powered Personal Financial Intelligence & Expense Tracker**  
> Turn plain text or voice messages into structured expense records with automated AI categorization and real-time visual analytics.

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

## 🛠️ Technology Stack

- **Frontend**: React 19, React Router DOM v7, Vite 8, Tailwind CSS v4, Material Symbols
- **Backend**: Node.js, Express v5, Mongoose v9
- **Database**: MongoDB Atlas (Cloud Managed Replica Set)
- **AI Services**: Google Gemini 1.5 Flash API
- **Auth & Email**: JSON Web Tokens (JWT), bcryptjs, Nodemailer (Gmail SMTP)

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
   git clone https://github.com/your-username/spendiq.git
   cd spendiq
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

## 🔮 Future Enhancements

- Modularize `server.js` into separate MVC routes, controllers, and models.
- Migrate Base64 avatar uploads to Amazon S3 or Cloudinary storage.
- Export transaction reports to CSV and PDF formats.
- Add multi-currency conversion support.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
