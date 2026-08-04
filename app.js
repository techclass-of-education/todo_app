const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const path=require("path")
require('dotenv').config();

const app = express();

// --- SECURITY & MIDDLEWARES ---
app.use(helmet(
    {   
        crossOriginEmbedderPolicy:false,
        contentSecurityPolicy:false
    }
     )); // Sets secure HTTP headers


app.use(cors({ origin: 'http://54.252.239.215', credentials: true })); // Frontend URL allow
app.use(express.json()); // Parses incoming JSON requests
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

// Rate Limiting (To stop Brute-force attacks)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again later."
});
app.use('/api', limiter);

// Session Setup (Authentication के लिए)
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // For Production (HTTPS) true
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 // 1 Day
    }
}));

// --- ROUTES ---
const authRoutes = require('./routes/auth');
const todoRoutes = require('./routes/todo'); // Todo Route Import 
const profileRoutes = require('./routes/profile');

app.use('/api/auth', authRoutes); 
app.use('/api/todos', todoRoutes); // Todo API Base Path Set
app.use('/api/profile', profileRoutes);


app.get('/', (req, res) => {
 res.sendFile(path.join(__dirname,"public","login.html"));
});

app.get('/', (req, res) => {
    res.send("Welcome to Todo App API");
});


// --- ROUTES (Placeholder) ---
app.get('/', (req, res) => {
    res.send("Welcome to Todo App API");
});

// --- SERVER START ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});