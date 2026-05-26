# 🏥 Health Insurance Chatbot Recommendation System

A conversational AI-powered chatbot that helps users find the perfect health insurance plan based on their personal profile and needs. Built with Node.js (Express) backend and vanilla JavaScript frontend.

## 🎯 Features

- **Interactive Chatbot**: Step-by-step conversation to collect customer information
- **Smart Recommendations**: AI-powered scoring algorithm to suggest the best insurance plan
- **4 Insurance Tiers**: Basic, Bronze, Silver, and Gold coverage options
- **Real-time Validation**: Input validation with helpful error messages
- **Session Management**: Maintains conversation state across interactions
- **Responsive UI**: Beautiful, mobile-friendly chat interface
- **Progress Tracking**: Visual progress indicator during conversation
- **Detailed Recommendations**: Comprehensive breakdown of suggested plans with reasoning

## 📋 Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Customization](#customization)
- [Troubleshooting](#troubleshooting)

## 🏗️ Architecture

```
┌─────────────────┐
│  Frontend (UI)  │
│  HTML/CSS/JS    │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│  Express API    │
│  (Port 3001)    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌─────────┐ ┌──────────────┐
│ Chat    │ │Recommendation│
│ Service │ │   Service    │
└─────────┘ └──────────────┘
    │              │
    ▼              ▼
┌─────────────────────────┐
│   Session Management    │
│   (In-Memory Store)     │
└─────────────────────────┘
```

## 📦 Prerequisites

- **Node.js** (v14 or higher)
- **npm** (v6 or higher)
- A modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Installation

### 1. Clone or Download the Project

```bash
cd health-insurance-chatbot
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

This will install:
- express
- cors
- uuid
- dotenv

### 3. Configure Environment Variables (Optional)

The backend comes with default settings, but you can customize them:

```bash
# backend/.env
PORT=3001
HOST=localhost
NODE_ENV=development
```

## ▶️ Running the Application

### Start the Backend Server

```bash
cd backend
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:
```
========================================
🏥 Health Insurance Chatbot API
========================================

✅ Server running on: http://localhost:3001

📋 API Endpoints:
   - Health Check: http://localhost:3001/health
   - API Docs: http://localhost:3001/
   ...
```

### Open the Frontend

Simply open the frontend HTML file in your browser:

**Option 1: Direct File Access**
```bash
# Navigate to frontend directory
cd frontend/public

# Open index.html in your default browser
# Windows:
start index.html

# macOS:
open index.html

# Linux:
xdg-open index.html
```

**Option 2: Using a Local Server (Recommended)**

```bash
# Using Python
cd frontend/public
python -m http.server 3000

# Using Node.js http-server
npm install -g http-server
cd frontend/public
http-server -p 3000
```

Then open: `http://localhost:3000`

## 📚 API Documentation

### Chat Endpoints

#### Initialize Chat Session
```http
POST /api/chat/init
```

**Response:**
```json
{
  "success": true,
  "sessionId": "uuid-v4",
  "botMessage": "Welcome message...",
  "currentState": "welcome",
  "progress": 0
}
```

#### Send Message
```http
POST /api/chat/message
Content-Type: application/json

{
  "sessionId": "uuid-v4",
  "message": "25"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "uuid-v4",
  "botMessage": "Next question...",
  "currentState": "ask_gender",
  "progress": 10,
  "options": ["Male", "Female", "Other"]
}
```

#### Get Conversation History
```http
GET /api/chat/history/:sessionId
```

#### Get Customer Profile
```http
GET /api/chat/profile/:sessionId
```

#### Reset Session
```http
DELETE /api/chat/session/:sessionId
```

### Recommendation Endpoints

#### Get Recommendation
```http
GET /api/recommendation/:sessionId
```

**Response:**
```json
{
  "success": true,
  "recommendation": {
    "product": "Silver Cover",
    "score": 185,
    "reasoning": ["..."],
    "features": ["..."],
    "estimatedPremium": "$180/month",
    "alternatives": [...]
  }
}
```

#### Get All Products
```http
GET /api/recommendation/products/all
```

#### Compare Products
```http
POST /api/recommendation/compare
Content-Type: application/json

{
  "sessionId": "uuid-v4",
  "productIds": ["basic", "bronze"]
}
```

#### Direct Recommendation (No Session)
```http
POST /api/recommendation/direct
Content-Type: application/json

{
  "customer": {
    "age": 35,
    "location": "NSW",
    "income": "medium",
    "relationshipStatus": "family",
    "dependents": 2,
    "healthNeeds": "medium",
    "existingInsurance": false,
    "budget": "medium"
  }
}
```

## 📁 Project Structure

```
health-insurance-chatbot/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── chatController.js           # Chat API handlers
│   │   │   └── recommendationController.js # Recommendation handlers
│   │   ├── services/
│   │   │   ├── chatService.js              # Conversation flow logic
│   │   │   ├── recommendationService.js    # Scoring algorithm
│   │   │   ├── validationService.js        # Input validation
│   │   │   └── sessionService.js           # Session management
│   │   ├── models/
│   │   │   ├── Customer.js                 # Customer data model
│   │   │   ├── Product.js                  # Product model
│   │   │   └── Conversation.js             # Conversation state
│   │   ├── routes/
│   │   │   ├── chatRoutes.js               # Chat endpoints
│   │   │   └── recommendationRoutes.js     # Recommendation endpoints
│   │   ├── config/
│   │   │   └── products.json               # Product catalog
│   │   └── app.js                          # Express app config
│   ├── server.js                           # Server entry point
│   ├── package.json
│   └── .env
├── frontend/
│   └── public/
│       ├── index.html                      # Main HTML
│       ├── style.css                       # Styling
│       └── app.js                          # Frontend logic
└── README.md
```

## 🔄 How It Works

### Conversation Flow

1. **Welcome** → User starts conversation
2. **Age** → Collects age (18-120)
3. **Gender** → Optional gender selection
4. **Location** → Australian state (NSW, VIC, QLD, etc.)
5. **Income** → Income range (low/medium/high)
6. **Relationship Status** → Single/Couple/Family
7. **Dependents** → Number of dependents
8. **Health Needs** → Basic/Medium/Premium
9. **Existing Insurance** → Yes/No
10. **Budget** → Monthly budget range
11. **Recommendation** → AI generates personalized suggestion

### Recommendation Algorithm

The system uses a **multi-factor scoring algorithm** that considers:

- **Age**: Different age groups have different healthcare needs
- **Family Status**: Singles, couples, and families require different coverage
- **Income & Budget**: Affordability and financial capacity
- **Health Needs**: Basic, medium, or premium healthcare requirements
- **Location**: State-based healthcare cost variations
- **Existing Insurance**: Loyalty benefits

Each product (Basic, Bronze, Silver, Gold) receives a score, and the highest-scoring product is recommended.

### Example Scoring Rules

```javascript
// Age < 30 + Low Budget → Basic Cover (High Score)
if (age < 30 && budget === 'low') {
  scores.basic += 80;
}

// Family with Kids → Silver/Gold (High Score)
if (relationshipStatus === 'family' && dependents > 0) {
  scores.silver += 40;
  scores.gold += 50;
}

// High Income + Premium Needs → Gold (High Score)
if (income === 'high' && healthNeeds === 'premium') {
  scores.gold += 120;
}
```

## 🎨 Customization

### Adding New Products

Edit `backend/src/config/products.json`:

```json
{
  "id": "platinum",
  "name": "Platinum Cover",
  "tier": 5,
  "basePrice": 350,
  "features": ["..."],
  "targetAudience": ["..."]
}
```

### Modifying Recommendation Logic

Edit `backend/src/services/recommendationService.js`:

```javascript
calculateScores(customer) {
  // Add your custom scoring logic
  if (customer.customField === 'value') {
    scores.productId += 50;
  }
}
```

### Changing Conversation Questions

Edit `backend/src/services/chatService.js`:

```javascript
getBotMessage(state, customer) {
  // Modify or add new questions
}
```

### Styling the Frontend

Edit `frontend/public/style.css` to customize colors, fonts, and layout.

## 🐛 Troubleshooting

### Backend won't start

**Error**: `Port 3001 already in use`
- **Solution**: Change the PORT in `.env` file or kill the process using port 3001

**Error**: `Cannot find module 'express'`
- **Solution**: Run `npm install` in the backend directory

### Frontend can't connect to backend

**Error**: `Failed to fetch` or CORS errors
- **Solution**: Ensure backend is running on port 3001
- **Solution**: Check that CORS is enabled in `backend/src/app.js`

### Session expires too quickly

- **Solution**: Increase `SESSION_TTL` in `backend/.env` (value in milliseconds)

### Recommendation not generating

- **Solution**: Ensure all required customer fields are filled
- **Solution**: Check browser console for errors
- **Solution**: Verify backend logs for errors

## 🧪 Testing the API

### Using cURL

```bash
# Initialize chat
curl -X POST http://localhost:3001/api/chat/init

# Send message
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"your-session-id","message":"25"}'

# Get recommendation
curl http://localhost:3001/api/recommendation/your-session-id
```

### Using Postman

1. Import the API endpoints
2. Create a new request collection
3. Test each endpoint with sample data

## 📊 Product Tiers

| Tier | Name | Base Price | Target Audience |
|------|------|------------|-----------------|
| 1 | Basic Cover | $80/month | Young adults, low budget |
| 2 | Bronze Cover | $120/month | Singles, couples without kids |
| 3 | Silver Cover | $180/month | Families, moderate needs |
| 4 | Gold Cover | $280/month | High income, premium needs |

## 🔒 Security Notes

- This is a demo application with in-memory session storage
- For production, implement:
  - Database for persistent storage
  - Authentication and authorization
  - Rate limiting
  - Input sanitization
  - HTTPS/SSL
  - Environment-based configuration

## 📝 License

This project is created for demonstration purposes.

## 👨‍💻 Author

Built with ❤️ by Bob

## 🤝 Contributing

Feel free to fork, modify, and use this project for your needs!

---

**Version**: 1.0.0  
**Last Updated**: May 2026