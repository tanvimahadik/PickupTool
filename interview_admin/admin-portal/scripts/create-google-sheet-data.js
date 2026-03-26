/**
 * Generates Admin Portal Google Sheet structure as an Excel file.
 * Upload the output file to Google Drive and open with Google Sheets,
 * or use File > Import in an existing Google Sheet.
 *
 * Run: node scripts/create-google-sheet-data.js
 */

import XLSX from "xlsx";
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "..", "AdminPortal_SheetData.xlsx");

const wb = XLSX.utils.book_new();

// 1. Admins
const admins = [
  { email: "aditideo624@gmail.com" },
  { email: "en22188432@git-india.edu.in" },
  { email: "en22157805@git-india.edu.in" },
  { email: "en22190356@git-india.edu.in" },
  { email: "en22217353@git-india.edu.in" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(admins), "Admins");

// 2. DashboardStats (single row)
const dashboardStats = [
  {
    totalUsers: 1258,
    activeUsers: 892,
    totalInterviews: 3456,
    completedInterviews: 2890,
    avgScore: 76,
    totalRevenue: 784500,
    newUsersToday: 24,
    interviewsToday: 18,
    pendingReviews: 24,
    subscriptions: 892,
  },
];
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(dashboardStats),
  "DashboardStats"
);

// 3. RecentActivity
const recentActivity = [
  { id: 1, user: "Aditi Sharma", action: "completed Python interview", time: "5 min ago", score: 85 },
  { id: 2, user: "Rahul Verma", action: "started DBMS interview", time: "12 min ago", score: "" },
  { id: 3, user: "Priya Singh", action: "achieved 92% in DSA", time: "25 min ago", score: 92 },
  { id: 4, user: "Tech Institute", action: "added 5 new students", time: "1 hour ago", score: "" },
  { id: 5, user: "Vikram Malhotra", action: "completed OS interview", time: "2 hours ago", score: 68 },
  { id: 6, user: "Neha Gupta", action: "scheduled interview", time: "3 hours ago", score: "" },
];
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(recentActivity),
  "RecentActivity"
);

// 4. TopPerformers
const topPerformers = [
  { id: 1, name: "Priya Singh", score: 94, interviews: 12, trend: "+5%" },
  { id: 2, name: "Amit Kumar", score: 91, interviews: 8, trend: "+3%" },
  { id: 3, name: "Sneha Reddy", score: 89, interviews: 15, trend: "+8%" },
  { id: 4, name: "Rajesh Khanna", score: 87, interviews: 9, trend: "+2%" },
  { id: 5, name: "Pooja Mehta", score: 86, interviews: 22, trend: "+12%" },
];
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(topPerformers),
  "TopPerformers"
);

// 5. DomainPerformance
const domainPerformance = [
  { domain: "Python", interviews: 245, avgScore: 78, trend: "+5%" },
  { domain: "Data Structures", interviews: 312, avgScore: 81, trend: "+8%" },
  { domain: "DBMS", interviews: 187, avgScore: 72, trend: "+2%" },
  { domain: "OS", interviews: 98, avgScore: 69, trend: "-3%" },
  { domain: "CN", interviews: 76, avgScore: 74, trend: "+4%" },
];
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(domainPerformance),
  "DomainPerformance"
);

// 6. Users
const users = [
  { id: 1, name: "Aditi Sharma", email: "aditi.sharma@email.com", category: "Individual", planType: "Yearly", phone: "+91 98765 43210", packSelected: "Technical", subscriptionDate: "2026-01-15", expiryDate: "2027-01-15", amount: "₹6,500", paymentId: "PAY123456", status: "active" },
  { id: 2, name: "Rahul Verma", email: "rahul.verma@email.com", category: "Individual", planType: "Monthly", phone: "+91 87654 32109", packSelected: "Combo", subscriptionDate: "2026-02-01", expiryDate: "2026-03-01", amount: "₹1,200", paymentId: "PAY123457", status: "active" },
  { id: 3, name: "Priya Singh", email: "priya.singh@email.com", category: "Coach", planType: "Yearly", phone: "+91 76543 21098", packSelected: "Softskills", subscriptionDate: "2025-12-10", expiryDate: "2026-12-10", amount: "₹8,500", paymentId: "PAY123458", status: "active" },
  { id: 4, name: "Tech Institute", email: "info@techinstitute.com", category: "Institute", planType: "Four Year", phone: "+91 99887 76655", packSelected: "Combo", subscriptionDate: "2026-01-05", expiryDate: "2030-01-05", amount: "₹45,000", paymentId: "PAY123459", status: "active" },
  { id: 5, name: "Delhi Coaching Center", email: "contact@dcc.com", category: "Institute", planType: "Yearly", phone: "+91 88997 76655", packSelected: "Technical", subscriptionDate: "2026-02-10", expiryDate: "2027-02-10", amount: "₹15,000", paymentId: "PAY123460", status: "active" },
  { id: 6, name: "Vikram Malhotra", email: "vikram.m@email.com", category: "Individual", planType: "Monthly", phone: "+91 99887 66554", packSelected: "Technical", subscriptionDate: "2026-02-15", expiryDate: "2026-03-15", amount: "₹1,200", paymentId: "PAY123461", status: "expiring" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(users), "Users");

// 7. Interviews
const interviews = [
  { user: "aditi", domain: "Python", time: "15 min", status: "Completed", date: "10 Jan 2026" },
  { user: "rahul", domain: "DBMS", time: "10 min", status: "In Progress", date: "10 Jan 2026" },
  { user: "neha", domain: "Data Structures", time: "20 min", status: "Completed", date: "09 Jan 2026" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(interviews), "Interviews");

// 8. Recordings
const recordings = [
  { id: 1, username: "aditi", domain: "Python", duration: "15:32", date: "2026-02-20", time: "10:30 AM", recordingUrl: "https://your-aws-bucket.s3.amazonaws.com/recordings/aditi_python_20260220.mp4", fileSize: "45.2 MB" },
  { id: 2, username: "rahul", domain: "DBMS", duration: "12:18", date: "2026-02-19", time: "2:15 PM", recordingUrl: "https://your-aws-bucket.s3.amazonaws.com/recordings/rahul_dbms_20260219.mp4", fileSize: "38.7 MB" },
  { id: 3, username: "neha", domain: "Data Structures", duration: "18:45", date: "2026-02-18", time: "11:00 AM", recordingUrl: "https://your-aws-bucket.s3.amazonaws.com/recordings/neha_dsa_20260218.mp4", fileSize: "52.3 MB" },
  { id: 4, username: "priya", domain: "OS", duration: "14:20", date: "2026-02-17", time: "3:30 PM", recordingUrl: "https://your-aws-bucket.s3.amazonaws.com/recordings/priya_os_20260217.mp4", fileSize: "41.5 MB" },
  { id: 5, username: "vikram", domain: "CN", duration: "16:10", date: "2026-02-16", time: "9:45 AM", recordingUrl: "https://your-aws-bucket.s3.amazonaws.com/recordings/vikram_cn_20260216.mp4", fileSize: "48.9 MB" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recordings), "Recordings");

// 9. Domains
const domains = [
  { domain: "Python" },
  { domain: "Data Structures" },
  { domain: "DBMS" },
  { domain: "OS" },
  { domain: "CN" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(domains), "Domains");

// 10. ReportUsers
const reportUsers = [
  { id: 1, name: "Aditi Sharma", email: "aditi.sharma@email.com", category: "Individual", totalInterviews: 8, avgScore: 82, lastInterview: "2026-02-20", status: "active" },
  { id: 2, name: "Rahul Verma", email: "rahul.verma@email.com", category: "Individual", totalInterviews: 12, avgScore: 74, lastInterview: "2026-02-19", status: "active" },
  { id: 3, name: "Priya Singh", email: "priya.singh@email.com", category: "Coach", totalInterviews: 5, avgScore: 91, lastInterview: "2026-02-17", status: "active" },
  { id: 4, name: "Vikram Malhotra", email: "vikram.m@email.com", category: "Individual", totalInterviews: 3, avgScore: 68, lastInterview: "2026-02-15", status: "active" },
  { id: 5, name: "Neha Gupta", email: "neha.gupta@email.com", category: "Coach", totalInterviews: 15, avgScore: 88, lastInterview: "2026-02-21", status: "active" },
  { id: 6, name: "Amit Kumar", email: "amit.k@email.com", category: "Individual", totalInterviews: 7, avgScore: 79, lastInterview: "2026-02-18", status: "active" },
  { id: 7, name: "Delhi Coaching Center", email: "contact@dcc.com", category: "Institute", totalInterviews: 45, avgScore: 84, lastInterview: "2026-02-22", status: "active" },
  { id: 8, name: "Tech Institute", email: "info@techinstitute.com", category: "Institute", totalInterviews: 67, avgScore: 81, lastInterview: "2026-02-21", status: "active" },
  { id: 9, name: "Sneha Reddy", email: "sneha.r@email.com", category: "Individual", totalInterviews: 4, avgScore: 72, lastInterview: "2026-02-14", status: "inactive" },
  { id: 10, name: "Rajesh Khanna", email: "rajesh.k@email.com", category: "Individual", totalInterviews: 9, avgScore: 77, lastInterview: "2026-02-19", status: "active" },
  { id: 11, name: "Pooja Mehta", email: "pooja.m@email.com", category: "Coach", totalInterviews: 22, avgScore: 89, lastInterview: "2026-02-20", status: "active" },
  { id: 12, name: "Mumbai Academy", email: "academy@mumbai.com", category: "Institute", totalInterviews: 89, avgScore: 79, lastInterview: "2026-02-22", status: "active" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(reportUsers), "ReportUsers");

// 11. ReportInterviews (userId links to ReportUsers.id)
const reportInterviews = [
  { userId: 1, id: 101, date: "2026-02-20", domain: "Python", duration: "15:32", score: 85, eyeContact: 82, emotion: 76, posture: 88 },
  { userId: 1, id: 102, date: "2026-02-18", domain: "Data Structures", duration: "18:45", score: 78, eyeContact: 75, emotion: 80, posture: 72 },
  { userId: 2, id: 201, date: "2026-02-19", domain: "Python", duration: "14:20", score: 72, eyeContact: 68, emotion: 70, posture: 75 },
  { userId: 3, id: 301, date: "2026-02-17", domain: "Data Structures", duration: "20:15", score: 92, eyeContact: 90, emotion: 88, posture: 94 },
  { userId: 4, id: 401, date: "2026-02-15", domain: "OS", duration: "12:45", score: 65, eyeContact: 60, emotion: 68, posture: 70 },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(reportInterviews), "ReportInterviews");

// 12. NotificationUsers
const notificationUsers = [
  { id: 1, name: "Aditi Sharma", email: "aditi.sharma@email.com", category: "Individual", lastActive: "2026-02-20" },
  { id: 2, name: "Rahul Verma", email: "rahul.verma@email.com", category: "Individual", lastActive: "2026-02-19" },
  { id: 3, name: "Priya Singh", email: "priya.singh@email.com", category: "Coach", lastActive: "2026-02-21" },
  { id: 4, name: "Tech Institute", email: "info@techinstitute.com", category: "Institute", lastActive: "2026-02-22" },
  { id: 5, name: "Vikram Malhotra", email: "vikram.m@email.com", category: "Individual", lastActive: "2026-02-18" },
  { id: 6, name: "Neha Gupta", email: "neha.gupta@email.com", category: "Coach", lastActive: "2026-02-20" },
  { id: 7, name: "Delhi Coaching Center", email: "contact@dcc.com", category: "Institute", lastActive: "2026-02-21" },
  { id: 8, name: "Amit Kumar", email: "amit.k@email.com", category: "Individual", lastActive: "2026-02-19" },
  { id: 9, name: "Sneha Reddy", email: "sneha.r@email.com", category: "Individual", lastActive: "2026-02-17" },
  { id: 10, name: "Rajesh Khanna", email: "rajesh.k@email.com", category: "Individual", lastActive: "2026-02-20" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(notificationUsers), "NotificationUsers");

// 13. SentEmails
const sentEmails = [
  { id: 1, to: "Aditi Sharma, Rahul Verma", subject: "Interview Reminder", message: "This is a reminder for your upcoming interview tomorrow.", sentAt: "2026-02-20 10:30 AM", status: "delivered", opens: 2 },
  { id: 2, to: "All Users", subject: "Platform Maintenance", message: "Scheduled maintenance on Feb 25th from 2-4 AM.", sentAt: "2026-02-19 03:15 PM", status: "delivered", opens: 156 },
  { id: 3, to: "Tech Institute", subject: "Subscription Renewal", message: "Your annual subscription is up for renewal.", sentAt: "2026-02-18 11:45 AM", status: "opened", opens: 1 },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sentEmails), "SentEmails");

// 14. EmailTemplates (use | for newline in message if needed; here using actual newlines in string)
const emailTemplates = [
  { id: "general", name: "General Message", subject: "Important Update", message: "Dear [Name],\n\nWe have an important update regarding your interview preparation.\n\nBest regards,\nInterview Platform Team", tags: "General, Auto-populated" },
  { id: "reminder", name: "Interview Reminder", subject: "Interview Reminder", message: "Dear [Name],\n\nThis is a friendly reminder about your scheduled interview tomorrow.\n\nDate: [Date]\nTime: [Time]\nDomain: [Domain]\n\nBest regards,\nInterview Platform Team", tags: "Reminder, Auto-populated" },
  { id: "welcome", name: "Welcome Email", subject: "Welcome to Interview Platform", message: "Dear [Name],\n\nWelcome to Interview Platform! We're excited to have you on board.\n\nGet started by completing your profile and scheduling your first interview.\n\nBest regards,\nInterview Platform Team", tags: "Welcome, Onboarding" },
  { id: "payment", name: "Payment Confirmation", subject: "Payment Confirmation", message: "Dear [Name],\n\nThank you for your payment. Your subscription has been successfully updated.\n\nPlan: [Plan]\nAmount: [Amount]\nValid till: [Date]\n\nBest regards,\nInterview Platform Team", tags: "Payment, Auto-populated" },
  { id: "feedback", name: "Feedback Request", subject: "We'd Love Your Feedback", message: "Dear [Name],\n\nHow was your interview experience? We'd love to hear your feedback to improve our platform.\n\nPlease take a moment to share your thoughts.\n\nBest regards,\nInterview Platform Team", tags: "Feedback, Survey" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(emailTemplates), "EmailTemplates");

// 15. EmailAnalytics (single row)
const emailAnalytics = [
  { totalEmailsSent: 1247, openRate: "68%", clickRate: "42%", bounceRate: "3%" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(emailAnalytics), "EmailAnalytics");

// 16. PricingPlans (features as pipe-separated)
const pricingPlans = [
  { name: "Free", price: "₹0", period: "/year for one person", description: "Design anything and bring your ideas to life. No cost, just creativity.", cta: "Get started", secondaryCta: "", features: "Easy drag-and-drop editor and 1,000+ design types|1.6M+ templates to get started fast|4.7M+ photos, videos, graphics, and audio|1 Brand Kit (3 colours only)|Limited AI access for design, images, video and more*|5GB of cloud storage", newFeatures: "Affinity*|Ad inspiration library", popular: "false", borderColor: "#e5e7eb" },
  { name: "Pro", price: "—", period: "", description: "", cta: "Upgrade", secondaryCta: "", features: "Premium tools to create faster (resize, translate, remove background)|3.6M+ templates (including premium)|141M+ premium photos, videos, graphics, and audio|5 Brand Kits to manage your brand|High AI access for design, images, video, and more*|100GB of cloud storage|Plan and schedule social content", newFeatures: "Affinity with AI*", popular: "false", borderColor: "#e5e7eb" },
  { name: "Business", price: "₹6,500", period: "/year per person", description: "Create content faster, market smarter, and grow your business with advanced tools.", cta: "Start a free trial", secondaryCta: "", features: "Collaboration, integrations, and centralised assets|3.6M+ templates (including premium)|141M+ premium photos, videos, graphics, and audio|100 Brand Kits to scale your brand|Higher AI access for more creation*|500GB of cloud storage|Team admin tools: reports, approvals, AI controls|10% discount on print orders**", newFeatures: "Affinity with AI*", popular: "true", borderColor: "#2563eb" },
  { name: "Enterprise", price: "Let's talk", period: "", description: "Empower your organisation with end-to-end visual communication.", cta: "Contact Sales", secondaryCta: "Book a demo", features: "Enterprise-level security and controls|SSO and SCIM provisioning|Custom integrations and advanced apps|1000 Brand Kits with tiered approvals and multi-team management|Higher AI access for more creation*|1TB of cloud storage|Priority support and dedicated success manager*|10% discount on print orders**", newFeatures: "Affinity with AI*", popular: "false", borderColor: "#e5e7eb" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pricingPlans), "PricingPlans");

// 17. GlobalPricingFeatures
const globalPricingFeatures = [
  { featureName: "Affinity with AI*" },
  { featureName: "Ad inspiration and AI ad creation*" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(globalPricingFeatures), "GlobalPricingFeatures");

// 18. AppConfig
const appConfig = [
  { key: "notificationCount", value: "3" },
  { key: "adminDisplayName", value: "Admin" },
  { key: "monthlyRevenue", value: "78400" },
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(appConfig), "AppConfig");

// Write file
XLSX.writeFile(wb, outPath);
console.log("Created:", outPath);
console.log("Next: Upload this file to Google Drive, then File > Open with > Google Sheets");
console.log("Or: In your existing Google Sheet, File > Import > Upload and replace/create new sheet from this file.");
