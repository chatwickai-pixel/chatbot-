require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const { DateTime } = require("luxon");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database setup
const db = new sqlite3.Database("./bookings.db");
db.serialize(() => {
  db.run(
    "CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, date TEXT, start TEXT, end TEXT)"
  );
});

// Availability schedule (America/New_York timezone)
const availability = {
  mon: [
    ["08:00", "09:30"],
    ["12:00", "13:15"],
    ["15:00", "16:00"],
  ],
  wed: [
    ["08:00", "09:30"],
    ["12:00", "13:15"],
    ["15:00", "16:00"],
  ],
  fri: [
    ["08:00", "09:30"],
    ["12:00", "13:15"],
    ["15:00", "16:00"],
  ],
  thu: [
    ["08:00", "09:30"],
    ["11:30", "12:30"],
    ["14:30", "16:00"],
  ],
  sat: [["10:00", "16:00"]],
  sun: [["10:00", "16:00"]],
};

// FAQ rules (expand as needed)
const faqs = {
  "what are your hours": "My available interview hours are Mon/Wed/Fri (8-9:30, 12-1:15, 3-4), Thu (8-9:30, 11:30-12:30, 2:30-4), Sat & Sun (10-4).",
  "how do i book": "Just tell me your name, email, and preferred time, and I’ll schedule it if it’s available.",
};

// Nodemailer transport (configure in .env)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Helper: check availability
function isAvailable(date, start, end) {
  const dt = DateTime.fromISO(date, { zone: "America/New_York" });
  const day = dt.toFormat("ccc").toLowerCase(); // mon, tue, ...
  const slots = availability[day];
  if (!slots) return false;

  return slots.some(([slotStart, slotEnd]) => {
    return start >= slotStart && end <= slotEnd;
  });
}

// Helper: check conflict
function hasConflict(date, start, end, cb) {
  db.get(
    "SELECT * FROM bookings WHERE date = ? AND ((start <= ? AND end > ?) OR (start < ? AND end >= ?))",
    [date, start, start, end, end],
    (err, row) => {
      if (err) cb(err, true);
      else cb(null, !!row);
    }
  );
}

// Route: FAQ + general chat
app.post("/api/message", (req, res) => {
  const msg = req.body.message.toLowerCase();

  for (let key in faqs) {
    if (msg.includes(key)) {
      return res.json({ reply: faqs[key] });
    }
  }

  // Default fallback
  res.json({
    reply:
      "I can help with interview scheduling and FAQs. Try asking about my hours or request a booking.",
  });
});

// Route: Book an appointment
app.post("/api/book", (req, res) => {
  const { name, email, date, start, end } = req.body;

  if (!isAvailable(date, start, end)) {
    return res.json({
      success: false,
      message: "That time is outside my availability.",
    });
  }

  hasConflict(date, start, end, (err, conflict) => {
    if (err) return res.status(500).json({ success: false, message: "Error checking schedule." });
    if (conflict) {
      return res.json({ success: false, message: "That time is already booked." });
    }

    db.run(
      "INSERT INTO bookings (name, email, date, start, end) VALUES (?, ?, ?, ?, ?)",
      [name, email, date, start, end],
      function (err) {
        if (err) return res.status(500).json({ success: false, message: "Error saving booking." });

        // Send confirmation email
        const mailOptions = {
          from: process.env.FROM_EMAIL,
          to: email,
          subject: "Interview Booking Confirmation",
          text: `Hello ${name},\n\nYour interview has been booked for ${date} from ${start} to ${end} (EST).\n\nThank you!`,
        };

        transporter.sendMail(mailOptions, (err, info) => {
          if (err) console.error("Email error:", err);
        });

        res.json({ success: true, message: "Booking confirmed!" });
      }
    );
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Chatbot server running on port ${PORT}`);
});
