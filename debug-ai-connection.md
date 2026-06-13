# Debug Session: ai-connection-error [OPEN]

## Symptom
- UI shows: "ECHO couldn't connect to AI right now. Please try again."

## Scope
- Affects AI-backed profile, match, and intro generation flows.

## Hypotheses
1. `GEMINI_API_KEY` is missing, placeholder, or unreadable by the running backend.
2. The active backend server is not the latest code or is running from a different environment.
3. Gemini credentials exist, but the API/model request is failing at runtime.
4. Frontend requests are being routed to the wrong backend port or instance.
5. The backend returns a malformed payload that the frontend treats as an AI failure.

## Evidence Log
- Pending

## Instrumentation
- Pending

## Fix
- Pending

## Verification
- Pending
