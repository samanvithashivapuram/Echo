from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

from services.gemini import generate_dynamic_profile

router = APIRouter()

DATA_FILE = Path(__file__).resolve().parent.parent / 'data' / 'event.json'


class ProfileRequest(BaseModel):
    participant: dict[str, Any]


@router.post('/generate')
def generate_profile(payload: ProfileRequest) -> dict[str, Any]:
    with DATA_FILE.open('r', encoding='utf-8') as data_file:
        event_data = json.load(data_file)

    return generate_dynamic_profile(payload.participant, event_data['event'])
