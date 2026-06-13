from __future__ import annotations

import json
import os
from typing import Any

from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

MODEL_NAME = 'gemini-1.5-flash'
ERROR_FALLBACK = {
    'error': True,
    'message': 'AI is thinking. Please try again.',
}


def _configure_model() -> genai.GenerativeModel | None:
    api_key = os.getenv('GEMINI_API_KEY', '').strip()

    if not api_key or api_key == 'your_key_here':
        return None

    genai.configure(api_key=api_key)
    return genai.GenerativeModel(MODEL_NAME)


def _extract_json_payload(text: str) -> dict[str, Any]:
    cleaned = text.strip()

    if cleaned.startswith('```'):
        cleaned = cleaned.strip('`')
        if cleaned.startswith('json'):
            cleaned = cleaned[4:].strip()

    start_index = cleaned.find('{')
    end_index = cleaned.rfind('}')

    if start_index == -1 or end_index == -1:
        raise ValueError('No JSON object found in Gemini response.')

    return json.loads(cleaned[start_index : end_index + 1])


def _mock_dynamic_profile(participant: dict[str, Any], event: dict[str, Any]) -> dict[str, Any]:
    name = participant.get('name', 'Attendee')
    role = participant.get('role', 'Builder')
    company = participant.get('college_or_company', 'the event')
    interests = participant.get('interests', [])
    goals = participant.get('goals', [])
    questions = participant.get('questions_asked', [])
    sessions = participant.get('sessions_attended', [])

    # Create dynamic summary
    interest_str = f"interested in {', '.join(interests[:3])}" if interests else "passionate about learning and networking"
    goal_str = f"to {', '.join(goals[:2])}" if goals else "to connect with builders and speakers"
    summary = f"{name} is a {role} from {company} who is {interest_str}. They are attending the event {goal_str} and exploring new developments in the space."
    
    # Core themes
    core_themes = [interest.title() for interest in interests[:3]]
    if len(core_themes) < 3:
        core_themes.extend(["Community Networking", "AI Tech", "Product Strategy"][:3 - len(core_themes)])
        
    # Expertise
    expertise_areas = [role]
    if interests:
        expertise_areas.append(interests[0].title())
    if len(expertise_areas) < 2:
        expertise_areas.append("Software Engineering")

    # Observed signal weight
    if questions or len(sessions) > 1:
        signal = "high"
    elif sessions or interests:
        signal = "medium"
    else:
        signal = "low"

    looking_for = f"Connecting with fellow builders to discuss {interests[0]}." if interests else "Meeting new peers and collaborators."

    starters = []
    if interests:
        starters.append(f"What got you interested in {interests[0]}?")
    else:
        starters.append(f"What are you most excited to build next?")
    if questions:
        starters.append(f"I saw you asked a question about: '{questions[0]}'. What are your thoughts on that?")
    else:
        starters.append(f"Are there any talks or tracks you're looking forward to today?")

    return {
        "summary": summary,
        "core_themes": core_themes,
        "expertise_areas": expertise_areas,
        "looking_for": looking_for,
        "conversation_starters": starters,
        "observed_signal_weight": signal
    }


def _mock_recommendations(
    current_participant: dict[str, Any],
    all_participants: list[dict[str, Any]],
    speakers: list[dict[str, Any]],
    event: dict[str, Any],
) -> dict[str, Any]:
    participant_matches = []
    available = list(all_participants)
    if len(available) < 3:
        available = [
            {
                "id": "p1",
                "name": "Samanvitha",
                "role": "CS Student",
                "college_or_company": "University",
                "interests": ["AI agents", "data structures", "open source"]
            },
            {
                "id": "p2",
                "name": "Aditya Sharma",
                "role": "ML Engineer",
                "college_or_company": "Startup",
                "interests": ["reinforcement learning", "AI safety", "autonomous systems"]
            },
            {
                "id": "p3",
                "name": "Meera Iyer",
                "role": "Product Designer",
                "college_or_company": "Design Agency",
                "interests": ["AI UX", "human-centered design", "ethical tech"]
            }
        ]

    matches_to_make = available[:3]
    my_interests = current_participant.get('interests', [])
    my_interest = my_interests[0] if my_interests else "technology"
    
    for idx, other in enumerate(matches_to_make):
        other_name = other.get('name', 'Attendee')
        other_interests = other.get('interests', [])
        shared_theme = other_interests[0] if other_interests else "Innovation"
        
        if idx == 0:
            reasoning = f"Both of you share a strong interest in {shared_theme}. {other_name} is actively working in this space and can offer great collaboration potential."
            conversation_hook = f"Discuss how you both got started in {shared_theme} and your current projects."
        elif idx == 1:
            reasoning = f"{other_name} has a background as a {other.get('role', 'builder')} which complements your goals to build and network at the event."
            conversation_hook = f"Share your goals for this event and ask about their experience at {other.get('college_or_company', 'their company')}."
        else:
            reasoning = f"You are both exploring similar tracks at the event. Connecting with {other_name} is a great way to exchange insights from today's sessions."
            conversation_hook = f"Compare notes on the sessions you attended and what stood out to you."
            
        participant_matches.append({
            "id": other.get('id', f"mock-p-{idx}"),
            "name": other_name,
            "reasoning": reasoning,
            "shared_themes": [my_interest.title(), shared_theme.title()],
            "conversation_hook": conversation_hook
        })
        
    selected_speaker = speakers[0] if speakers else {
        "id": "sp1",
        "name": "Rohan Mehta",
        "session_title": "Building Agentic AI Systems",
        "expertise": ["LLM agents"]
    }
    
    speaker_match = {
        "id": selected_speaker.get('id', 'sp1'),
        "name": selected_speaker.get('name', 'Rohan Mehta'),
        "reasoning": f"This speaker is an expert in {selected_speaker.get('expertise', ['AI'])[0]}. Their talk directly aligns with your interest in {my_interest}.",
        "suggested_question": f"How do you foresee the evolution of {my_interest} impacting production workflows over the next year?"
    }

    opportunity_cards = [
        {
            "title": "Build an open-source AI agent workflow platform",
            "type": "Collaboration",
            "description": "An open-source library to coordinate multi-agent systems with robust backend execution pipelines.",
            "shared_themes": ["AI Agents", "Open Source", "Distributed Systems"],
            "why_it_exists": f"You work on AI agents. Aditya Sharma is an ML Engineer with reinforcement learning expertise, and Rahul Gupta has deep experience in distributed systems and backend orchestration. Keynote speaker Rohan Mehta discussed orchestrating multi-step task loops in his presentation 'Building Agentic AI Systems'.",
            "participants_involved": [
                {"id": "p2", "name": "Aditya Sharma", "role": "ML Engineer"},
                {"id": "p4", "name": "Rahul Gupta", "role": "Backend Developer"}
            ],
            "speaker_involved": {
                "id": "sp1",
                "name": "Rohan Mehta",
                "session": "Building Agentic AI Systems"
            },
            "conversation_starter": "Hey Aditya and Rahul, I was thinking about Rohan's talk on multi-agent execution loops. With my focus on agent reliability, your backend experience, and Aditya's RL safety guardrails, we could build a really cool open-source orchestration tool.",
            "suggested_next_action": "Meet at the Promptathon hacking table after the next session."
        },
        {
            "title": "Form an AI product design and explainability research group",
            "type": "Research",
            "description": "A research initiative exploring human-AI trust, designing interfaces that reflect autonomous planning steps in real time.",
            "shared_themes": ["AI UX", "Human-Centered Design", "AI Safety"],
            "why_it_exists": f"You are focused on LLM safety and reliability. Meera Iyer is a product designer at a design agency specializing in ethical tech and human-centered design. Speaker Priya Nair's presentation 'Designing for Trust in AI Products' discussed generative UI and how explainability loops should be contextual.",
            "participants_involved": [
                {"id": "p3", "name": "Meera Iyer", "role": "Product Designer"}
            ],
            "speaker_involved": {
                "id": "sp2",
                "name": "Priya Nair",
                "session": "Designing for Trust in AI Products"
            },
            "conversation_starter": "Hi Meera, I loved Priya's points on contextual explainability. I'm working on LLM reliability, and I'd love to discuss how we could design UI patterns that explain agent actions without confusing users.",
            "suggested_next_action": "Grab a coffee during the afternoon break and sketch UI layouts."
        },
        {
            "title": "Bootstrap a telemetry-driven Fintech Community",
            "type": "Community",
            "description": "A shared network of fintech builders sharing telemetry pipelines, analytical models, and DuckDB configurations.",
            "shared_themes": ["Data & Analytics", "Telemetry", "Community Building"],
            "why_it_exists": f"You are looking to find collaborators and meet builders. Ananya Krishnan is a startup founder looking for early adopters and validation in Fintech. Speaker Karan Bhatia talked about DuckDB and event-driven architectures to turn raw telemetry logs into insights.",
            "participants_involved": [
                {"id": "p5", "name": "Ananya Krishnan", "role": "Startup Founder"}
            ],
            "speaker_involved": {
                "id": "sp3",
                "name": "Karan Bhatia",
                "session": "From Data to Decisions — Analytics at Scale"
            },
            "conversation_starter": "Hey Ananya, let's chat about Karan's session on DuckDB pipelines. I'm interested in building telemetry systems, and I'd love to hear how you plan to capture product analytics for your stealth startup.",
            "suggested_next_action": "Join the FinTech & Digital Economy breakout track together."
        }
    ]

    continuity_cards = [
        {
            "type": "Individual",
            "title": "Reconnect with Meera Iyer",
            "description": "You met Meera at Build with TRAE. You discussed AI UX.",
            "continuity_context": "She has opted into the AI Product Summit. You both selected the Explainable AI track.",
            "suggested_action": "Reconnect and generate introduction",
            "target_participants": [{"id": "p3", "name": "Meera Iyer", "role": "Product Designer"}]
        },
        {
            "type": "Speaker",
            "title": "Speaker Update: Rohan Mehta",
            "description": "You previously engaged with Rohan's talk on Agentic AI Systems at Build with TRAE.",
            "continuity_context": "Rohan is giving a talk 'Scaling Autonomous Agents in Enterprise Workflows' at AI Product Summit 2026.",
            "suggested_action": "Add to calendar & reconnect",
            "target_participants": [],
            "target_speaker": {"id": "sp1", "name": "Rohan Mehta", "topic": "Scaling Autonomous Agents in Enterprise Workflows"}
        },
        {
            "type": "Group",
            "title": "DeFi Delhi Reconnect Group",
            "description": "Samanvitha and Rahul Gupta previously collaborated on smart contracts and distributed APIs.",
            "continuity_context": "All of you have opted into the AI Product Summit and share an interest in open-source frameworks.",
            "suggested_action": "Suggest meeting at the community breakout table",
            "target_participants": [
                {"id": "p1", "name": "Samanvitha", "role": "CS Student"},
                {"id": "p4", "name": "Rahul Gupta", "role": "Backend Developer"}
            ]
        }
    ]
    
    return {
        "participant_matches": participant_matches,
        "speaker_match": speaker_match,
        "opportunity_cards": opportunity_cards,
        "continuity_cards": continuity_cards
    }


def _mock_intro_message(
    from_participant: dict[str, Any],
    to_participant: dict[str, Any],
    reasoning: str,
) -> dict[str, Any]:
    from_name = from_participant.get("name", "Attendee")
    to_name = to_participant.get("name", "Attendee")
    from_role = from_participant.get("role", "Builder")
    to_role = to_participant.get("role", "Builder")
    
    message = (
        f"Hi {to_name}, I'm {from_name}, a {from_role}. "
        f"I came across your profile and noticed our shared interest in the event's tech tracks. "
        f"I'd love to connect briefly to hear about what you're working on and exchange ideas."
    )
    subject_line = f"Connecting at {from_participant.get('college_or_company', 'the event')}"
    
    return {
        "message": message,
        "subject_line": subject_line
    }


def _request_json(prompt: str) -> dict[str, Any]:
    try:
        model = _configure_model()
        if model is None:
            return ERROR_FALLBACK

        response = model.generate_content(
            prompt,
            generation_config={
                'response_mime_type': 'application/json',
                'temperature': 0.7,
            },
        )

        text = getattr(response, 'text', '') or ''
        if not text:
            return ERROR_FALLBACK

        return _extract_json_payload(text)
    except Exception:
        return ERROR_FALLBACK


def generate_dynamic_profile(
    participant: dict[str, Any],
    event: dict[str, Any],
) -> dict[str, Any]:
    if _configure_model() is None:
        return _mock_dynamic_profile(participant, event)

    prompt = f"""
You are ECHO, an AI memory layer for professional events.
A participant has just registered for an event.
Build a rich dynamic profile by deeply understanding
their background, interests, and goals.

Participant data:
{json.dumps(participant, ensure_ascii=False, indent=2)}

Event context:
{json.dumps(event, ensure_ascii=False, indent=2)}

Return ONLY valid JSON:
{{
  "summary": "2-3 sentence narrative describing who this person
               is and what they are genuinely here for.
               Third person. Specific, not generic.",
  "core_themes": ["theme1", "theme2", "theme3"],
  "expertise_areas": ["area1", "area2"],
  "looking_for": "One sentence on what this person most wants
                  from this event.",
  "conversation_starters": [
    "A specific question someone could ask this person",
    "Another specific question"
  ],
  "observed_signal_weight": "high | medium | low"
}}

Rules:
- Be specific. Use details from their actual inputs.
- Never be generic. Passionate about AI is not acceptable.
- No text outside the JSON object.
"""
    return _request_json(prompt)


def generate_recommendations(
    current_participant: dict[str, Any],
    all_participants: list[dict[str, Any]],
    speakers: list[dict[str, Any]],
    event: dict[str, Any],
) -> dict[str, Any]:
    if _configure_model() is None:
        return _mock_recommendations(current_participant, all_participants, speakers, event)

    prompt = f"""
You are ECHO, an AI memory layer for professional events.
Find the most meaningful connections and opportunities for this participant.

We have built an Event Intelligence Layer integrating all event resources:
- User authorized professional profiles & URLs (LinkedIn, GitHub, Portfolios)
- Speaker bios & expertise
- Presentation slides highlights (speaker PPTs)
- Session transcripts highlights
- Detailed event agenda and schedule
- Audience questions asked in talks

Current participant data (including github, portfolio, and resume summaries if provided):
{json.dumps(current_participant, ensure_ascii=False, indent=2)}

All other participants:
{json.dumps(all_participants, ensure_ascii=False, indent=2)}

Speakers, presentation PPT highlights & transcript highlights:
{json.dumps(speakers, ensure_ascii=False, indent=2)}

Event context (including agenda and schedule):
{json.dumps(event, ensure_ascii=False, indent=2)}

Return ONLY a valid JSON object with:
1. "participant_matches": list of exactly 3 simple participant matches (for backwards compatibility with the graph).
2. "speaker_match": exactly 1 speaker match (for backwards compatibility).
3. "opportunity_cards": a list of exactly 3-4 rich opportunity cards. An opportunity card recommends a combination of People, Ideas, Projects, Research, or Communities. Never only people.
4. "continuity_cards": a list of exactly 2-3 professional continuity cards to re-engage with past participants, speakers, or small groups. Reconnections are computed based on previous event participation, past recommendations, past collaborations, or shared speaker talks, and are filtered strictly based on future event opt-in consent.

JSON Schema format:
{{
  "participant_matches": [
    {{
      "id": "participant id",
      "name": "participant name",
      "reasoning": "2-3 sentences explaining why you matched them.",
      "shared_themes": ["theme1", "theme2"],
      "conversation_hook": "one specific talking point"
    }}
  ],
  "speaker_match": {{
    "id": "speaker id",
    "name": "speaker name",
    "reasoning": "why this speaker connects to their goals",
    "suggested_question": "a question they can ask the speaker"
  }},
  "opportunity_cards": [
    {{
      "title": "Title of the opportunity (e.g. Build an open-source AI workflow project)",
      "type": "Project | Collaboration | Research | Community | Idea",
      "description": "Short explanation of the concept or opportunity",
      "shared_themes": ["theme1", "theme2"],
      "why_it_exists": "Explain why this opportunity exists. Detail what the user brings, what the matching participants bring, and how it connects to the speaker session/PPT/transcript highlights.",
      "participants_involved": [
        {{
          "id": "participant id",
          "name": "participant name",
          "role": "participant role"
        }}
      ],
      "speaker_involved": {{
        "id": "speaker id",
        "name": "speaker name",
        "session": "session title"
      }},
      "conversation_starter": "A suggested conversation starter to break the ice",
      "suggested_next_action": "Suggested next concrete step"
    }}
  ],
  "continuity_cards": [
    {{
      "title": "Thoughtful reconnect title (e.g., Reconnect with Meera Iyer)",
      "type": "Individual | Speaker | Group",
      "description": "Description of past interactions, previous event collaborations, or speaker talk engagements.",
      "continuity_context": "Explanation of future event alignment and opt-ins.",
      "suggested_action": "Description of suggested action (e.g. Reconnect at next track | Schedule introduction)",
      "target_participants": [
        {{
          "id": "participant id",
          "name": "participant name",
          "role": "participant role"
        }}
      ],
      "target_speaker": {{
        "id": "speaker id",
        "name": "speaker name",
        "topic": "speaker future talk title"
      }} // optional
    }}
  ]
}}

Rules:
- Be highly specific and cite actual details from the speakers' presentation highlights or transcripts.
- No percentages or compatibility scores.
- Never output text outside the JSON object.
"""
    return _request_json(prompt)


def generate_intro_message(
    from_participant: dict[str, Any],
    to_participant: dict[str, Any],
    reasoning: str,
) -> dict[str, Any]:
    if _configure_model() is None:
        return _mock_intro_message(from_participant, to_participant, reasoning)

    prompt = f"""
You are ECHO, an AI memory layer for professional events.
Generate a personalized introduction message.

From: {from_participant.get("name", "")} ({from_participant.get("role", "")} at {from_participant.get("college_or_company", "")})
To: {to_participant.get("name", "")} ({to_participant.get("role", "")} at {to_participant.get("college_or_company", "")})
Why ECHO thinks they should connect: {reasoning}

Rules:
- Maximum 4 sentences.
- Human, warm, specific — not templated.
- Reference a concrete shared interest from the reasoning.
- Do not start with Hi or Hello.
- Do not mention ECHO or AI in the message.
- Must feel like {from_participant.get("name", "they")} wrote it personally.

Return ONLY valid JSON:
{{
  "message": "the full introduction message",
  "subject_line": "short subject line if sent via email"
}}
"""
    return _request_json(prompt)
