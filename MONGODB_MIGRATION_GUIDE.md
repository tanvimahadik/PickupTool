# MongoDB Migration Guide

## Overview
This guide will help you migrate from SQLite to MongoDB for better scalability and performance.

## Prerequisites

### 1. Install MongoDB

**Windows:**
```bash
# Download MongoDB Community Server from:
https://www.mongodb.com/try/download/community

# Or use Chocolatey:
choco install mongodb

# Or use MongoDB Atlas (Cloud):
https://www.mongodb.com/cloud/atlas/register
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# Or follow official guide:
https://docs.mongodb.com/manual/installation/
```

### 2. Start MongoDB

**Local MongoDB:**
```bash
# Windows (run as service)
net start MongoDB

# Mac/Linux
mongod --dbpath /path/to/data/directory

# Or use default path
mongod
```

**MongoDB Atlas (Cloud):**
- Create free cluster at https://www.mongodb.com/cloud/atlas
- Get connection string
- Add to .env file

## Installation Steps

### Step 1: Install Dependencies

```bash
cd backend
npm install mongoose bcrypt
```

### Step 2: Update Environment Variables

Add to your `backend/.env` file:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/interview_system

# For MongoDB Atlas (Cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/interview_system?retryWrites=true&w=majority

# Keep existing variables
AWS_REGION=your-region
AWS_ACCESS_KEY=your-key
AWS_SECRET_KEY=your-secret
AWS_BUCKET_NAME=your-bucket
PORT=5000
```

### Step 3: Run Migration Script

```bash
# This will migrate all data from SQLite to MongoDB
npm run migrate
```

The migration script will:
- ✅ Migrate all users
- ✅ Migrate all interview answers
- ✅ Create session records
- ✅ Index PDF reports
- ✅ Preserve all relationships

### Step 4: Verify Migration

```bash
# Connect to MongoDB shell
mongosh

# Or for older versions
mongo

# Check databases
show dbs

# Use your database
use interview_system

# Check collections
show collections

# Count documents
db.users.countDocuments()
db.answers.countDocuments()
db.sessions.countDocuments()
db.reports.countDocuments()

# View sample data
db.users.findOne()
db.answers.findOne()
```

### Step 5: Update Server (Optional)

The new MongoDB-based server is in `server-mongodb.js`. To use it:

```bash
# Rename current server
mv server.js server-sqlite.js

# Rename MongoDB server
mv server-mongodb.js server.js

# Or update package.json to use server-mongodb.js
```

## MongoDB Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  username: String (unique, indexed),
  email: String (unique),
  password: String (hashed),
  category: String (Individual/Coach/Institute),
  domain: String,
  planType: String (Monthly/Yearly/Four Year),
  subscriptionDate: Date,
  expiryDate: Date,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Answers Collection
```javascript
{
  _id: ObjectId,
  sessionId: String (indexed),
  username: String (indexed),
  userId: ObjectId (ref: User),
  domain: String,
  subjectName: String,
  question: String,
  questionNumber: Number,
  videoUrl: String,
  videoFilename: String,
  s3Key: String,
  analysisResult: Mixed (JSON),
  scores: {
    eyeContact: Number,
    emotion: Number,
    posture: Number,
    overall: Number,
    grammar: Number,
    accuracy: Number
  },
  status: String (pending/analyzing/completed/failed),
  timestamp: Date (indexed),
  createdAt: Date,
  updatedAt: Date
}
```

### Sessions Collection
```javascript
{
  _id: ObjectId,
  sessionId: String (unique, indexed),
  username: String (indexed),
  userId: ObjectId (ref: User),
  domain: String,
  subjectName: String,
  totalQuestions: Number,
  completedQuestions: Number,
  status: String (in-progress/completed/abandoned),
  startTime: Date,
  endTime: Date,
  duration: Number (seconds),
  scores: {
    avgEyeContact: Number,
    avgEmotion: Number,
    avgPosture: Number,
    avgOverall: Number
  },
  reportGenerated: Boolean,
  reportId: ObjectId (ref: Report),
  createdAt: Date,
  updatedAt: Date
}
```

### Reports Collection
```javascript
{
  _id: ObjectId,
  username: String (indexed),
  userId: ObjectId (ref: User),
  sessionId: String (indexed),
  filename: String (unique),
  filePath: String,
  fileSize: Number (bytes),
  reportType: String,
  domain: String,
  summary: {
    totalQuestions: Number,
    avgScore: Number,
    duration: String
  },
  status: String (generating/completed/failed),
  generatedAt: Date (indexed),
  downloadCount: Number,
  lastDownloaded: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Advantages of MongoDB

### 1. **Better Performance**
- Faster queries with proper indexing
- Better handling of large datasets
- Efficient aggregation pipelines

### 2. **Scalability**
- Horizontal scaling with sharding
- Replica sets for high availability
- Cloud-ready with MongoDB Atlas

### 3. **Flexibility**
- Schema-less design
- Easy to add new fields
- Better handling of nested data (analysis results)

### 4. **Rich Queries**
- Powerful aggregation framework
- Complex filtering and sorting
- Built-in text search

### 5. **Modern Features**
- Change streams for real-time updates
- Transactions support
- GridFS for large files

## API Endpoints (No Changes Required)

All existing API endpoints work the same way:
- ✅ `/api/user-reports` - Get user reports
- ✅ `/api/user-interviews` - Get interview history
- ✅ `/api/user-stats` - Get user statistics
- ✅ `/generate-report` - Generate PDF reports
- ✅ `/upload-answer` - Upload interview answers

## Rollback Plan

If you need to rollback to SQLite:

```bash
# Restore original server
mv server-sqlite.js server.js

# Keep MongoDB as backup
# Your SQLite database is still intact at backend/users.db
```

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Check MongoDB service
# Windows:
net start MongoDB

# Mac/Linux:
brew services start mongodb-community
```

### Migration Errors
```bash
# Check logs
npm run migrate 2>&1 | tee migration.log

# Verify SQLite database exists
ls -la backend/users.db

# Check MongoDB connection
mongosh "mongodb://localhost:27017/interview_system"
```

### Port Conflicts
```bash
# MongoDB default port: 27017
# Check if port is in use
netstat -an | grep 27017

# Change port in .env if needed
MONGODB_URI=mongodb://localhost:27018/interview_system
```

## Performance Tips

### 1. Create Indexes
```javascript
// Already created in models, but you can add more:
db.answers.createIndex({ "scores.overall": -1 })
db.sessions.createIndex({ "scores.avgOverall": -1 })
```

### 2. Use Aggregation Pipelines
```javascript
// Example: Get top performers
db.sessions.aggregate([
  { $match: { status: "completed" } },
  { $sort: { "scores.avgOverall": -1 } },
  { $limit: 10 }
])
```

### 3. Enable Compression
```javascript
// In database.js
mongoose.connect(mongoURI, {
  compressors: ['zlib']
})
```

## Monitoring

### MongoDB Compass (GUI)
```bash
# Download from:
https://www.mongodb.com/products/compass

# Connect to: mongodb://localhost:27017
```

### Command Line Monitoring
```bash
# Show database stats
mongosh --eval "db.stats()"

# Show collection stats
mongosh interview_system --eval "db.answers.stats()"

# Monitor operations
mongosh --eval "db.currentOp()"
```

## Backup and Restore

### Backup
```bash
# Backup entire database
mongodump --db interview_system --out ./backup

# Backup specific collection
mongodump --db interview_system --collection users --out ./backup
```

### Restore
```bash
# Restore entire database
mongorestore --db interview_system ./backup/interview_system

# Restore specific collection
mongorestore --db interview_system --collection users ./backup/interview_system/users.bson
```

## Next Steps

1. ✅ Install MongoDB
2. ✅ Update .env file
3. ✅ Run migration: `npm run migrate`
4. ✅ Verify data in MongoDB
5. ✅ Test API endpoints
6. ✅ Update server.js (optional)
7. ✅ Monitor performance
8. ✅ Set up backups

## Support

For issues or questions:
- MongoDB Documentation: https://docs.mongodb.com/
- Mongoose Documentation: https://mongoosejs.com/docs/
- MongoDB University (Free): https://university.mongodb.com/
