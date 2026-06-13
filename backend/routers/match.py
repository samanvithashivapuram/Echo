from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

from services.gemini import generate_recommendations

router = APIRouter()

DATA_FILE = Path(__file__).resolve().parent.parent / 'data' / 'event.json'


class MatchRequest(BaseModel):
    participant: dict[str, Any]


@router.post('/recommend')
def recommend_matches(payload: MatchRequest) -> dict[str, Any]:
    with DATA_FILE.open('r', encoding='utf-8') as data_file:
        event_data = json.load(data_file)

    current_participant_id = payload.participant.get('id')
    participants = event_data.get('participants', [])
    other_participants = [
        participant
        for participant in participants
        if participant.get('id') != current_participant_id
    ]

    return generate_recommendations(
        payload.participant,
        other_participants,
        event_data.get('speakers', []),
        event_data.get('event', {}),
    )
