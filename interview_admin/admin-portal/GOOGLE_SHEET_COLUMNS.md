# Google Sheet Columns for Admin Portal

Use one Google Spreadsheet with **multiple sheets (tabs)**. Each tab name and columns are listed below. Your app will fetch data by sheet name.

**Spreadsheet URL:** https://docs.google.com/spreadsheets/d/1P4-ppqIb7AjfI8G8eoglu3sWlkp0y5Smb6gr94VaRZs/edit

---

## 1. **Admins** (for login – server + client)

| email |
|-------|
| aditideo624@gmail.com |
| en22188432@git-india.edu.in |

*One column: allowed admin emails.*

---

## 2. **DashboardStats** (single row – overview numbers)

| totalUsers | activeUsers | totalInterviews | completedInterviews | avgScore | totalRevenue | newUsersToday | interviewsToday | pendingReviews | subscriptions |
|------------|-------------|-----------------|---------------------|----------|--------------|---------------|-----------------|----------------|---------------|
| 1258       | 892         | 3456            | 2890                | 76       | 784500       | 24            | 18              | 24             | 892           |

*First row = header, second row = values.*

---

## 3. **RecentActivity** (dashboard – recent activity list)

| id | user           | action                        | time       | score |
|----|----------------|-------------------------------|------------|-------|
| 1  | Aditi Sharma   | completed Python interview    | 5 min ago  | 85    |
| 2  | Rahul Verma    | started DBMS interview        | 12 min ago |       |
| 3  | Priya Singh    | achieved 92% in DSA           | 25 min ago | 92    |

*Leave `score` empty if not applicable.*

---

## 4. **TopPerformers** (dashboard – top performers)

| id | name         | score | interviews | trend |
|----|--------------|-------|------------|-------|
| 1  | Priya Singh  | 94    | 12         | +5%   |
| 2  | Amit Kumar   | 91    | 8          | +3%   |
| 3  | Sneha Reddy  | 89    | 15         | +8%   |

---

## 5. **DomainPerformance** (dashboard – domain-wise stats)

| domain          | interviews | avgScore | trend |
|-----------------|------------|----------|-------|
| Python          | 245        | 78       | +5%   |
| Data Structures | 312        | 81       | +8%   |
| DBMS            | 187        | 72       | +2%   |
| OS              | 98         | 69       | -3%   |
| CN              | 76         | 74       | +4%   |

---

## 6. **Users** (Users page – full user/subscription list)

| id | name                | email                  | category   | planType | phone          | packSelected | subscriptionDate | expiryDate  | amount   | paymentId  | status   |
|----|---------------------|------------------------|------------|----------|----------------|--------------|------------------|-------------|----------|-------------|----------|
| 1  | Aditi Sharma        | aditi.sharma@email.com | Individual | Yearly   | +91 98765 43210| Technical    | 2026-01-15       | 2027-01-15  | ₹6,500   | PAY123456   | active   |
| 2  | Rahul Verma         | rahul.verma@email.com  | Individual | Monthly  | +91 87654 32109| Combo        | 2026-02-01       | 2026-03-01  | ₹1,200   | PAY123457   | active   |

*Categories: Individual, Coach, Institute. Plans: Monthly, Yearly, Four Year. Packs: Technical, Softskills, Combo. Status: active / expiring / expired.*

**Monthly revenue** on Users page can be a single value; you can add a sheet **MonthlyRevenue** with one cell or put it in **DashboardStats** as `monthlyRevenue`.

---

## 7. **Interviews** (Interviews page – sessions list)

| user  | domain          | time   | status     | date        |
|-------|-----------------|--------|------------|-------------|
| aditi | Python          | 15 min | Completed  | 10 Jan 2026 |
| rahul | DBMS            | 10 min | In Progress| 10 Jan 2026 |
| neha  | Data Structures | 20 min | Completed  | 09 Jan 2026 |

*Status: e.g. Completed, In Progress.*

---

## 8. **Recordings** (Recordings page – interview recordings)

| id | username | domain          | duration | date       | time    | recordingUrl                                                                 | fileSize |
|----|----------|-----------------|----------|------------|---------|-------------------------------------------------------------------------------|----------|
| 1  | aditi    | Python          | 15:32    | 2026-02-20 | 10:30 AM| https://your-aws-bucket.s3.amazonaws.com/recordings/aditi_python_20260220.mp4  | 45.2 MB  |
| 2  | rahul    | DBMS            | 12:18    | 2026-02-19 | 2:15 PM | https://your-aws-bucket.s3.amazonaws.com/recordings/rahul_dbms_20260219.mp4    | 38.7 MB  |

---

## 9. **Domains** (master list – used in Recordings, Reports, filters)

| domain          |
|-----------------|
| Python          |
| Data Structures |
| DBMS            |
| OS              |
| CN              |

*One column, one domain per row.*

---

## 10. **ReportUsers** (Reports page – user summary rows)

| id | name             | email                  | category   | totalInterviews | avgScore | lastInterview | status  |
|----|------------------|------------------------|------------|-----------------|----------|---------------|---------|
| 1  | Aditi Sharma     | aditi.sharma@email.com | Individual | 8               | 82       | 2026-02-20    | active  |
| 2  | Rahul Verma      | rahul.verma@email.com  | Individual | 12              | 74       | 2026-02-19    | active  |

---

## 11. **ReportInterviews** (Reports page – detailed interview metrics per user)

| userId | id  | date       | domain          | duration | score | eyeContact | emotion | posture |
|--------|-----|------------|-----------------|----------|-------|------------|---------|---------|
| 1      | 101 | 2026-02-20 | Python          | 15:32    | 85    | 82         | 76      | 88      |
| 1      | 102 | 2026-02-18 | Data Structures | 18:45    | 78    | 75         | 80      | 72      |
| 2      | 201 | 2026-02-19 | Python          | 14:20    | 72    | 68         | 70      | 75      |

*Link to ReportUsers via `userId`.*

---

## 12. **NotificationUsers** (Notifications – recipient list for emails)

| id | name             | email                  | category   | lastActive |
|----|------------------|------------------------|------------|------------|
| 1  | Aditi Sharma     | aditi.sharma@email.com | Individual | 2026-02-20 |
| 2  | Rahul Verma      | rahul.verma@email.com  | Individual | 2026-02-19 |

---

## 13. **SentEmails** (Notifications – sent emails history)

| id | to                    | subject              | message                                      | sentAt            | status    | opens |
|----|------------------------|----------------------|----------------------------------------------|-------------------|-----------|-------|
| 1  | Aditi Sharma, Rahul Verma | Interview Reminder   | This is a reminder for your upcoming...      | 2026-02-20 10:30 AM | delivered | 2     |
| 2  | All Users               | Platform Maintenance | Scheduled maintenance on Feb 25th...         | 2026-02-19 03:15 PM | delivered | 156   |

*`to` can be comma-separated names or "All Users".*

---

## 14. **EmailTemplates** (Notifications – email templates)

| id      | name                 | subject                    | message                                                                 | tags                    |
|---------|----------------------|----------------------------|-------------------------------------------------------------------------|-------------------------|
| general | General Message      | Important Update           | Dear [Name],\n\nWe have an important update...                          | General, Auto-populated |
| reminder| Interview Reminder   | Interview Reminder         | Dear [Name],\n\nThis is a friendly reminder...                          | Reminder, Auto-populated|
| welcome | Welcome Email        | Welcome to Interview Platform | Dear [Name],\n\nWelcome to Interview Platform!...                     | Welcome, Onboarding    |
| payment | Payment Confirmation | Payment Confirmation       | Dear [Name],\n\nThank you for your payment...                           | Payment, Auto-populated |
| feedback| Feedback Request     | We'd Love Your Feedback    | Dear [Name],\n\nHow was your interview experience?...                   | Feedback, Survey        |

*Use `\n` for new lines in message, or your app can replace a placeholder with actual newlines.*

---

## 15. **EmailAnalytics** (Notifications – analytics tab, single row)

| totalEmailsSent | openRate | clickRate | bounceRate |
|-----------------|----------|-----------|------------|
| 1247            | 68%      | 42%       | 3%         |

*First row = header, second row = values.*

---

## 16. **PricingPlans** (Pricing page – plan cards)

| name      | price     | period           | description | cta                | secondaryCta | features                                                    | newFeatures       | popular | borderColor |
|-----------|-----------|------------------|-------------|--------------------|--------------|-------------------------------------------------------------|-------------------|---------|-------------|
| Free      | ₹0        | /year for one person | Design anything... | Get started        |              | Easy drag-and-drop editor...\|1.6M+ templates...           | Affinity*\|Ad inspiration | false   | #e5e7eb     |
| Pro       | —         |                  |             | Upgrade            |              | Premium tools...\|3.6M+ templates...                        | Affinity with AI* | false   | #e5e7eb     |
| Business  | ₹6,500    | /year per person | Create content faster... | Start a free trial | | Collaboration...\|3.6M+ templates...                      | Affinity with AI* | true    | #2563eb     |
| Enterprise| Let's talk|                  | Empower your organisation... | Contact Sales | Book a demo | Enterprise-level security...\|SSO and SCIM...               | Affinity with AI* | false   | #e5e7eb     |

*Use pipe `|` to separate multiple features in `features` and `newFeatures` (e.g. feature1|feature2|feature3). For Business monthly/yearly price, app can use a separate column like `priceMonthly` or you pass both in one cell.*

---

## 17. **GlobalPricingFeatures** (Pricing page – footer “New Features”)

| featureName                 |
|-----------------------------|
| Affinity with AI*          |
| Ad inspiration and AI ad creation* |

*One feature per row.*

---

## 18. **AppConfig** (optional – sidebar, header, small config)

| key                 | value   |
|---------------------|--------|
| notificationCount  | 3      |
| adminDisplayName   | Admin  |

*Use for sidebar notification badge and header “Welcome, Admin” (e.g. “Welcome, {adminDisplayName}”).*

---

## Quick reference – sheet names and purpose

| Sheet name         | Used in        | Purpose                                      |
|--------------------|----------------|----------------------------------------------|
| Admins             | Login (server + client) | Allowed admin emails                    |
| DashboardStats     | Dashboard      | Total users, interviews, revenue, etc.       |
| RecentActivity     | Dashboard      | Recent activity list                         |
| TopPerformers      | Dashboard      | Top performers list                          |
| DomainPerformance  | Dashboard      | Per-domain stats                             |
| Users              | Users          | Full user/subscription table                 |
| Interviews         | Interviews     | Interview sessions list                      |
| Recordings         | Recordings     | Recording metadata + URLs                    |
| Domains            | Recordings, Reports | Domain dropdown/filters                 |
| ReportUsers        | Reports        | User summary for reports                     |
| ReportInterviews   | Reports        | Per-interview scores (eyeContact, emotion, posture) |
| NotificationUsers  | Notifications  | Recipient list                               |
| SentEmails         | Notifications  | Sent emails history                          |
| EmailTemplates     | Notifications  | Email templates                              |
| EmailAnalytics     | Notifications  | Analytics numbers                            |
| PricingPlans       | Pricing        | Plan name, price, features                   |
| GlobalPricingFeatures | Pricing     | Global “New Features” footer                 |
| AppConfig          | Sidebar, Header| notificationCount, adminDisplayName         |

---

## Notes for implementation

1. **First row** of each sheet should be the **header** (column names). Data starts from row 2.
2. **Empty cells**: Leave blank where value is optional (e.g. score in RecentActivity, secondaryCta in Pricing).
3. **Multi-value cells**: Use a consistent separator (e.g. `|` for features, comma for `to` in SentEmails) and parse in code.
4. **Pricing**: For monthly/yearly toggle, you can add columns `priceYearly` and `priceMonthly` and use the same sheet.
5. **APIs**: You’ll need a backend (or Google Apps Script) that reads these sheets (e.g. via Google Sheets API) and exposes REST endpoints your admin portal can call so the portal no longer uses dummy data.

Once these sheets and columns are in place, the next step is to add an API (e.g. in your Node server or via Google Apps Script) that fetches from this spreadsheet and returns JSON for each sheet so the React app can replace the current dummy values.
