from __future__ import annotations

from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

from services.gemini import generate_intro_message

router = APIRouter()


class IntroRequest(BaseModel):
    from_participant: dict[str, Any]
    to_participant: dict[str, Any]
    reasoning: str


@router.post('/generate')
def generate_intro(payload: IntroRequest) -> dict[str, Any]:
    return generate_intro_message(
        payload.from_participant,
        payload.to_participant,
        payload.reasoning,
    )
