import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// JSON Error Handler (Catches malformed JSON)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON payload' });
  }
  next();
});

// Global Request Logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

const PORT = process.env.PORT || 5000;
const API_KEY = process.env.VITE_GEMINI_API_KEY;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'spendiq_secret_key_123';

// ==========================================
// MONGODB DATABASE SETUP
// ==========================================
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  if (MONGO_URI && MONGO_URI !== 'your_mongodb_connection_string') {
    try {
      await mongoose.connect(MONGO_URI);
      console.log('✅ MongoDB Connected Successfully');
    } catch (err) {
      console.error('❌ MongoDB connection error:', err.message);
      console.log('⏳ Retrying MongoDB connection in 5 seconds...');
      setTimeout(connectDB, 5000);
    }
  } else {
    console.log('⚠️ MongoDB not connected. Please update MONGO_URI in .env');
  }
};

connectDB();

// Middleware to check Database Connection status before DB operations
app.use((req, res, next) => {
  // Exclude root endpoint
  if (req.path === '/') return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      error: 'Database not connected. Your MongoDB Atlas cluster may be paused or offline. Please check MongoDB Atlas or update MONGO_URI in .env.' 
    });
  }
  next();
});

// ==========================================
// EMAIL SETUP (NODEMAILER)
// ==========================================
const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

let transporter = null;

if (emailUser && emailPass && emailUser !== 'yourgmail@gmail.com') {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass
    }
  });
  console.log("📨 Nodemailer Gmail transporter configured.");
} else {
  console.log("⚠️ EMAIL_USER or EMAIL_PASS missing/default in .env. Nodemailer will fallback to console logging for OTP codes.");
}

// Helper function to send email
const sendOTPEmail = async (email, name, otp) => {
  const mailOptions = {
    from: `"SpendIQ Support" <${emailUser || 'no-reply@spendiq.com'}>`,
    to: email,
    subject: `${otp} is your SpendIQ Verification Code`,
    html: `
      <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; background-color: #0b0b0c; color: #f8fafc; padding: 40px 20px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 32px;">
          <span style="font-size: 32px;">⚡</span>
          <h1 style="color: #ffffff; font-size: 28px; font-weight: 800; margin: 0; letter-spacing: -0.025em; text-transform: uppercase;">SpendIQ</h1>
        </div>
        
        <div style="background-color: #131315; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 32px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);">
          <h2 style="color: #ffffff; font-size: 20px; font-weight: 600; margin-top: 0; margin-bottom: 16px;">Verify your email address</h2>
          <p style="color: #94a3b8; font-size: 15px; line-height: 24px; margin-bottom: 24px;">Hi ${name},</p>
          <p style="color: #94a3b8; font-size: 15px; line-height: 24px; margin-bottom: 24px;">Thank you for choosing SpendIQ! Please use the following 6-digit One-Time Password (OTP) to complete your signup. This OTP is valid for <strong>5 minutes</strong>.</p>
          
          <div style="text-align: center; margin: 32px 0;">
            <div style="display: inline-block; background-color: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 12px; padding: 16px 32px; font-size: 32px; font-weight: 700; color: #c084fc; letter-spacing: 6px;">
              ${otp}
            </div>
          </div>
          
          <p style="color: #64748b; font-size: 13px; line-height: 20px; margin-top: 32px; margin-bottom: 0;">If you didn't request this verification code, please ignore this email or contact support if you have concerns.</p>
        </div>
        
        <div style="text-align: center; margin-top: 32px; color: #475569; font-size: 12px;">
          <p style="margin: 0 0 8px 0;">&copy; ${new Date().getFullYear()} SpendIQ Inc. All rights reserved.</p>
          <p style="margin: 0;">Built for the future of personal finance.</p>
        </div>
      </div>
    `
  };

  if (transporter) {
    try {
      await transporter.sendMail(mailOptions);
      console.log("✉️ Verification OTP email sent successfully to " + email);
      return true;
    } catch (err) {
      console.error("❌ Nodemailer send error:", err);
      console.error(err);
      console.log("[FALLBACK LOG] OTP for " + email + ": " + otp);
      return false;
    }
  } else {
    console.log("\\n==================================================");
    console.log("🔑 [CONSOLE OTP] USER: " + name + " (" + email + ") | OTP: " + otp);
    console.log("==================================================\\n");
    return true;
  }
};

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profileImage: { type: String, default: "" },
  isVerified: { type: Boolean, default: false },
  otp: { type: String, default: null },
  otpExpiry: { type: Date, default: null }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  description: { type: String, default: "" },
  date: { type: String, required: true }
}, { timestamps: true });

const Expense = mongoose.model('Expense', expenseSchema);

const chatSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  sender: { type: String, enum: ['user', 'ai'], required: true },
  type: { type: String, default: 'text' },
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

const Chat = mongoose.model('Chat', chatSchema);

// ==========================================
// AUTH MIDDLEWARE
// ==========================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
    req.user = user;
    next();
  });
};

// ==========================================
// AUTHENTICATION APIs
// ==========================================

// POST: Signup
app.post('/auth/signup', async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // If user exists and is already verified, block signup
      if (existingUser.isVerified) {
        return res.status(400).json({ error: "User already exists" });
      }
      // If existing user is unverified, we allow re-signup/overwriting to trigger resend OTP and correct any errors
      console.log("ℹ️ Overwriting existing unverified account for:", email);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Try sending OTP email FIRST to make sure it delivers successfully before making DB changes
    const emailSent = await sendOTPEmail(email, name, otp);
    if (!emailSent) {
      return res.status(500).json({ 
        error: "Failed to send verification email. Please check if your email address is correct." 
      });
    }

    if (existingUser) {
      // Update existing unverified user with new signup credentials and OTP
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.otp = otp;
      existingUser.otpExpiry = otpExpiry;
      await existingUser.save();
    } else {
      // Create new unverified user record
      const newUser = new User({
        name,
        email,
        password: hashedPassword,
        isVerified: false,
        otp,
        otpExpiry
      });
      await newUser.save();
    }
    
    return res.status(200).json({
      success: true,
      message: "Signup successful. Verification OTP sent to your email.",
      email: email
    });

  } catch (err) {
    console.error("SIGNUP ERROR:", err);
    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

// POST: Login
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid password" });
    }

    // Restrict login if email is not verified
    if (!user.isVerified) {
      return res.status(403).json({ 
        error: "Please verify your email first", 
        unverified: true,
        email: user.email 
      });
    }

    const token = jwt.sign({ id: user._id, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

// POST: Verify OTP
app.post('/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: "Email is already verified" });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ error: "No active verification code found. Please resend." });
    }

    // Check expiry
    if (new Date() > user.otpExpiry) {
      return res.status(400).json({ error: "OTP has expired. Please request a new one." });
    }

    // Check match
    if (user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP code. Please check and try again." });
    }

    // Activate account
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // Create token so they are logged in immediately upon verification
    const token = jwt.sign({ id: user._id, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(200).json({
      success: true,
      message: "Email verified successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage
      }
    });

  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST: Resend OTP
app.post('/auth/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: "Email is already verified" });
    }

    // Generate new OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    user.otp = newOtp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Send new OTP email
    await sendOTPEmail(user.email, user.name, newOtp);

    return res.status(200).json({
      success: true,
      message: "Verification code resent successfully"
    });

  } catch (err) {
    console.error("RESEND OTP ERROR:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Default route
app.get("/", (req, res) => {
  res.send("API RUNNING");
});

// ==========================================
// PROFILE APIs (PROTECTED)
// ==========================================

// GET: Fetch user profile
app.get('/auth/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Profile fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT: Update user profile
app.put('/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { name, password, profileImage } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (name) user.name = name;
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }
    if (profileImage !== undefined) {
      user.profileImage = profileImage;
    }

    await user.save();
    
    // Return updated user without password
    res.json({ 
      success: true, 
      user: { id: user._id, name: user.name, email: user.email, profileImage: user.profileImage } 
    });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// REST APIs for CHAT & EXPENSES (PROTECTED)
// ==========================================

// GET: Fetch all chat messages for authenticated user
app.get('/chat', authenticateToken, async (req, res) => {
  try {
    const messages = await Chat.find({ userId: req.user.id }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (err) {
    console.error('Error fetching chat history:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST: Save a new chat message
app.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message, sender, type, metadata } = req.body;
    if (!message || !sender) {
      return res.status(400).json({ error: 'Message and sender are required' });
    }
    const newChat = new Chat({ userId: req.user.id, message, sender, type, metadata });
    const savedChat = await newChat.save();
    res.status(201).json(savedChat);
  } catch (err) {
    console.error('Error saving chat message:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST: Create a new expense
app.post('/expense', authenticateToken, async (req, res) => {
  try {
    const { amount, category, date, description } = req.body;
    if (amount === undefined || !category || !date) {
      return res.status(400).json({ error: 'Amount, category, and date are required' });
    }
    const newExpense = new Expense({ 
      userId: req.user.id, 
      amount, 
      category, 
      date, 
      description: description || '' 
    });
    const savedExpense = await newExpense.save();
    res.status(201).json(savedExpense);
  } catch (err) {
    console.error('Error saving expense:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET: Fetch all expenses for authenticated user
app.get('/expenses', authenticateToken, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    console.error('Error fetching expenses:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET: Fetch today's expenses
app.get('/expenses/today', authenticateToken, async (req, res) => {
  try {
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    const expenses = await Expense.find({ userId: req.user.id, date: today }).sort({ createdAt: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    console.error('Error fetching today\'s expenses:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE: Remove an expense by ID
app.delete('/expense/:id', authenticateToken, async (req, res) => {
  try {
    console.log("Deleting:", req.params.id);
    const deletedExpense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });

    if (!deletedExpense) {
      return res.status(404).json({ error: "Not found or unauthorized" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete failed" });
  }
});

// PUT: Update an expense by ID
app.put('/expense/:id', authenticateToken, async (req, res) => {
  try {
    const { amount, category, date, description } = req.body;
    const updatedExpense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { amount, category, date, description },
      { new: true }
    );
    if (!updatedExpense) return res.status(404).json({ error: 'Expense not found or unauthorized' });
    res.status(200).json(updatedExpense);
  } catch (err) {
    console.error('Error updating expense:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET: Fetch current month's expenses
app.get('/expenses/month', authenticateToken, async (req, res) => {
  try {
    const currentMonth = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    const regex = new RegExp(`${currentMonth}$`, 'i');
    const expenses = await Expense.find({ userId: req.user.id, date: regex }).sort({ createdAt: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    console.error('Error fetching month\'s expenses:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ==========================================
// AI CHATBOT PARSER (PROTECTED)
// ==========================================
app.post('/parse-expense', authenticateToken, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  try {
    const text = message.toLowerCase();
    let parsedAmount = null;
    let parsedCategory = null;
    let parsedDate = null;
    let parsedDescription = null;

    // RULE ENGINE: Date
    const dateRegex = /(\d{1,2})\s?(jan|feb|mar|apr|april|may|jun|jul|aug|sep|oct|nov|dec)/i;
    const dateMatch = text.match(dateRegex);
    if (dateMatch) {
      const day = dateMatch[1].padStart(2, '0');
      let monthStr = dateMatch[2].charAt(0).toUpperCase() + dateMatch[2].slice(1).toLowerCase();
      const monthMap = { 'Jan': 'January', 'Feb': 'February', 'Mar': 'March', 'Apr': 'April', 'April': 'April', 'May': 'May', 'Jun': 'June', 'Jul': 'July', 'Aug': 'August', 'Sep': 'September', 'Oct': 'October', 'Nov': 'November', 'Dec': 'December' };
      parsedDate = `${day} ${monthMap[monthStr] || monthStr} ${new Date().getFullYear()}`;
    }

    // RULE ENGINE: Amount
    const amountRegex = /(?:rupees|₹|spent|paid)\s*(\d+)|(\d+)\s*(?:rupees|₹)/i;
    const amountMatchStrict = text.match(amountRegex);
    if (amountMatchStrict) {
      parsedAmount = parseInt(amountMatchStrict[1] || amountMatchStrict[2], 10);
    } else {
      const numMatches = text.match(/\b\d+\b/g);
      if (numMatches) {
        const possibleAmounts = numMatches.filter(n => !dateMatch || n !== dateMatch[1]);
        if (possibleAmounts.length > 0) parsedAmount = parseInt(possibleAmounts[0], 10);
      }
    }

    // RULE ENGINE: Category & Description
    const categoryMapping = {
      'food': 'Food', 'paneer': 'Food', 'chicken': 'Food', 'milk': 'Food', 'cafe': 'Food',
      'taxi': 'Travel', 'uber': 'Travel', 'bus': 'Travel', 'petrol': 'Travel',
      'shopping': 'Shopping', 'amazon': 'Shopping', 'clothes': 'Shopping',
      'bill': 'Utilities', 'recharge': 'Utilities', 'wifi': 'Utilities',
      'doctor': 'Health', 'hospital': 'Health', 'gym': 'Health',
      'course': 'Education', 'book': 'Education', 'fees': 'Education',
      'movie': 'Entertainment', 'party': 'Entertainment', 'netflix': 'Entertainment',
      'gift': 'Personal', 'salon': 'Personal', 'loan': 'Finance', 'emi': 'Finance'
    };
    
    // Improved description extraction: Look for "on [item]"
    const onMatch = text.match(/\bon\s+(.+)$/i);
    if (onMatch) {
      let extracted = onMatch[1]
        .replace(/\b(today|yesterday)\b/gi, '')
        .replace(/[.!?]$/, '')
        .trim();
      if (extracted) parsedDescription = extracted.charAt(0).toUpperCase() + extracted.slice(1);
    }

    for (const [key, val] of Object.entries(categoryMapping)) {
      if (text.includes(key)) {
        parsedCategory = val;
        if (!parsedDescription && key !== val.toLowerCase()) {
          parsedDescription = key.charAt(0).toUpperCase() + key.slice(1);
        }
        break;
      }
    }

    // AI FALLBACK
    let aiParsed = { amount: null, category: null, date: null, description: null };
    if (!parsedAmount || !parsedCategory || !parsedDescription || (!parsedDate && !text.includes("yesterday") && !text.includes("today"))) {
      if (API_KEY) {
        try {
          const prompt = `Parse this expense message: "${message}". Return JSON only: { "amount": number, "category": "Food"|"Travel"|"Shopping"|"Utilities"|"Health"|"Education"|"Entertainment"|"Finance"|"Personal"|"Other", "description": "item name", "date": "DD Month YYYY" or null }`;
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });
          const data = await response.json();
          if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const aiResponseText = data.candidates[0].content.parts[0].text;
            const jsonMatch = aiResponseText.match(/\{.*\}/s);
            if (jsonMatch) aiParsed = JSON.parse(jsonMatch[0]);
          } else {
            console.error("AI Response Missing Candidates:", data);
          }
        } catch (err) { console.error("AI Parser Error:", err); }
      }
    }

    const finalAmount = parsedAmount || aiParsed.amount;
    const finalCategory = parsedCategory || aiParsed.category || 'Other';
    const finalDescription = parsedDescription || aiParsed.description || '';
    let finalDate = parsedDate || aiParsed.date || 'Today';

    if (text.includes("yesterday")) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      finalDate = yesterday.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    } else if (text.includes("today") || finalDate === 'Today') {
      finalDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    }

    res.status(200).json({ amount: finalAmount, category: finalCategory, description: finalDescription, date: finalDate });
  } catch (err) {
    console.error('Parser Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Catch-all for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.url} not found` });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});
