# ECHO — AI Event Memory Layer
> "AI remembers the conversations that build communities."

## What is ECHO?
ECHO is a privacy-first AI Community Intelligence Platform for professional events. It understands event context and participant interactions to discover meaningful opportunities for collaboration and helps valuable professional relationships continue long after the event ends.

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
