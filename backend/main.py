from __future__ import annotations

import json
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import intro, match, profile

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / 'data' / 'event.json'

app = FastAPI(title='ECHO Backend')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(profile.router, prefix='/api/profile', tags=['profile'])
app.include_router(match.router, prefix='/api/match', tags=['match'])
app.include_router(intro.router, prefix='/api/intro', tags=['intro'])


@app.get('/api/event')
def get_event() -> dict:
    with DATA_FILE.open('r', encoding='utf-8') as data_file:
        return json.load(data_file)
