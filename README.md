# ECHO — AI Event Memory Layer
> "AI remembers the conversations that build communities."

## What is ECHO?
ECHO is an AI-powered platform that transforms events into persistent communities by combining registration data with live event interactions to build dynamic professional identities.

## Setup
### Backend
cd backend
pip install -r requirements.txt
Add GEMINI_API_KEY to .env
uvicorn main:app --reload

### Frontend
cd frontend
npm install
npm run dev

## Demo Flow
1. Open localhost:5173
2. Enable Demo Mode (top right) for instant pre-fill
3. Register → see AI build your profile
4. View recommendations with human reasoning
5. Generate intro messages
6. See the community graph

## Built at
Build with TRAE · Delhi · June 13, 2026
