# 🚀 Quick Start Guide

Get the Health Insurance Chatbot up and running in 5 minutes!

## ⚡ Fast Setup

### Step 1: Install Dependencies

```bash
cd health-insurance-chatbot/backend
npm install
```

### Step 2: Start the Backend

```bash
npm start
```

You should see:
```
✅ Server running on: http://localhost:3001
```

### Step 3: Open the Frontend

Open `frontend/public/index.html` in your browser, or use a local server:

```bash
# Option A: Direct file (easiest)
# Just double-click: frontend/public/index.html

# Option B: Python server
cd frontend/public
python -m http.server 3000
# Then open: http://localhost:3000

# Option C: Node http-server
npm install -g http-server
cd frontend/public
http-server -p 3000
# Then open: http://localhost:3000
```

## 🎉 That's It!

The chatbot should now be running. Start a conversation and get your personalized health insurance recommendation!

## 📝 Sample Conversation Flow

1. **Age**: Enter `35`
2. **Gender**: Select `Male` or `Female`
3. **Location**: Select `NSW`
4. **Income**: Select `Medium ($50,000 - $100,000)`
5. **Relationship**: Select `Family`
6. **Dependents**: Enter `2`
7. **Health Needs**: Select `Medium (Regular check-ups and specialist visits)`
8. **Existing Insurance**: Select `No`
9. **Budget**: Select `Medium ($100 - $200/month)`

The chatbot will then generate a personalized recommendation!

## 🔧 Troubleshooting

**Backend won't start?**
- Make sure you're in the `backend` directory
- Run `npm install` first
- Check if port 3001 is available

**Frontend can't connect?**
- Ensure backend is running on port 3001
- Check browser console for errors
- Try using `http://localhost:3000` instead of file://

**Need help?**
- Check the full [README.md](README.md) for detailed documentation
- Review API endpoints at: http://localhost:3001/

## 🎯 Test the API Directly

```bash
# Initialize a chat session
curl -X POST http://localhost:3001/api/chat/init

# Health check
curl http://localhost:3001/health
```

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API at http://localhost:3001/
- Customize products in `backend/src/config/products.json`
- Modify recommendation logic in `backend/src/services/recommendationService.js`

---

Happy chatting! 🏥💬