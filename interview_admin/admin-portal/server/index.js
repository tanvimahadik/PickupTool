import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { fetchSheet, getSpreadsheetMeta } from "./sheets.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

const FALLBACK_ADMINS = [
  "aditideo624@gmail.com",
  "en22188432@git-india.edu.in",
  "en22157805@git-india.edu.in",
  "en22190356@git-india.edu.in",
  "en22217353@git-india.edu.in",
];

const otpStore = new Map();

async function getAdmins() {
  if (!process.env.GOOGLE_API_KEY || !process.env.SPREADSHEET_ID) return FALLBACK_ADMINS;
  try {
    const rows = await fetchSheet("Admins");
    const emails = rows.map((r) => (r.email || "").trim().toLowerCase()).filter(Boolean);
    return emails.length ? emails : FALLBACK_ADMINS;
  } catch (err) {
    console.warn("Could not fetch Admins from sheet, using fallback:", err.message);
    return FALLBACK_ADMINS;
  }
}

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
  })
);
app.use(express.json());

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

app.post("/api/auth/request-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const admins = await getAdmins();
    if (!admins.includes(normalizedEmail)) {
      return res.status(403).json({
        success: false,
        message: "This email is not registered as an admin.",
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000;
    otpStore.set(normalizedEmail, { otp, expiresAt });

    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: normalizedEmail,
      subject: "Your Admin Portal OTP",
      text: `Your One-Time Password (OTP) for the Interview Admin Portal is: ${otp}\n\nThis code is valid for 5 minutes.`,
    };

    await transporter.sendMail(mailOptions);

    console.log(`OTP ${otp} sent to ${normalizedEmail}`);

    return res.json({
      success: true,
      message: "OTP sent to your email address.",
    });
  } catch (err) {
    console.error("Error sending OTP email:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please try again later.",
    });
  }
});

app.post("/api/auth/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res
      .status(400)
      .json({ success: false, message: "Email and OTP are required." });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const record = otpStore.get(normalizedEmail);

  if (!record) {
    return res.status(400).json({
      success: false,
      message: "No OTP found for this email. Please request a new one.",
    });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(normalizedEmail);
    return res.status(400).json({
      success: false,
      message: "OTP has expired. Please request a new one.",
    });
  }

  if (record.otp !== String(otp).trim()) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid OTP. Please try again." });
  }

  otpStore.delete(normalizedEmail);

  return res.json({
    success: true,
    message: "OTP verified. Login successful.",
  });
});

app.get("/", (_req, res) => {
  res.send("Admin portal auth API is running.");
});

app.get("/api/sheet/:sheetName", async (req, res) => {
  try {
    const { sheetName } = req.params;
    const data = await fetchSheet(sheetName);
    res.json(data);
  } catch (err) {
    console.error("Sheet fetch error:", err.message);
    res.status(500).json({ error: err.message || "Failed to fetch sheet data" });
  }
});

app.get("/api/sheet-status", async (_req, res) => {
  try {
    const meta = await getSpreadsheetMeta();
    const missing = meta.required.filter((name) => !meta.sheetNames.includes(name));
    res.json({
      ok: missing.length === 0,
      sheetNames: meta.sheetNames,
      required: meta.required,
      missing,
      message:
        missing.length === 0
          ? "Connected. All required tabs found."
          : `Missing tabs: ${missing.join(", ")}. Rename your sheet tabs to match exactly (e.g. "DashboardStats" not "Dashboard Stats").`,
    });
  } catch (err) {
    console.error("Sheet status error:", err.message);
    res.status(500).json({
      ok: false,
      error: err.message,
      message:
        "Could not connect to Google Sheet. Check: (1) Sheet is shared as 'Anyone with the link can view', (2) GOOGLE_API_KEY and SPREADSHEET_ID in .env, (3) Google Sheets API is enabled.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Auth API listening on http://localhost:${PORT}`);
});

