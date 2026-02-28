# claude.md — AI Guidance for RoomSplit

This file constrains how AI agents (Claude, Copilot, etc.) should generate and modify code in this project.
Read this before making any changes.

---

## Project Summary

RoomSplit is a shared expense splitting app.
Stack: Flask (Python) backend, React frontend, PostgreSQL database.

---

## Architecture Rules

### Layer Boundaries — Never Cross These

| Layer | Responsibility | Must NOT |
|---|---|---|
| `routes/` | Parse HTTP request, call service/model, return JSON | Contain business logic or SQL |
| `models/` | Execute SQL, return raw data | Validate input or compute balances |
| `services/` | Business logic (e.g. balance calculation) | Handle HTTP or write SQL directly |
| `validators/` | Validate and sanitize input shape | Call DB or return HTTP responses |

**If you are unsure which layer a function belongs in, put logic in `services/`, not in `routes/`.**

---

## What You May Do

- Add new routes by creating a new `Blueprint` in `routes/` and registering it in `app.py`
- Add new model functions that execute parameterized SQL queries
- Add new validator functions in `validators/schemas.py`
- Add new service functions in `services/`
- Add tests in `tests/` using pytest

---

## What You Must Never Do

- **Never use string interpolation or f-strings in SQL queries.** Always use parameterized queries:
  ```python
  # WRONG
  cur.execute(f"SELECT * FROM users WHERE id = {user_id}")

  # CORRECT
  cur.execute("SELECT * FROM users WHERE id = %s", (user_id,))
  ```

- **Never put SQL in routes.** Routes call models. Models call the DB.

- **Never skip validation.** Every POST/PUT route must call a validator before hitting the model.

- **Never swallow exceptions silently.** Always let errors propagate or log them explicitly.

- **Never hardcode credentials.** All config comes from environment variables via `config.py`.

- **Never add a new dependency without updating `requirements.txt`.**

---

## Database Rules

- Always use `RealDictCursor` — rows must be dicts, never tuples.
- Always close connections after use (`conn.close()`).
- Never use ORM magic — raw psycopg2 only, keeping queries explicit and readable.
- Schema changes go in `schema.sql` only — never alter tables in Python code.

---

## API Design Rules

- All responses are JSON.
- Successful creation returns HTTP 201 with the created object.
- Validation errors return HTTP 400 with `{"error": "<message>"}`.
- Server errors return HTTP 500 with `{"error": "Internal server error"}`.
- Route paths use snake_case and are plural nouns: `/groups`, `/expenses`, `/users`.

---

## Frontend Rules

- All API calls go through `src/api/client.js` — never use `fetch` directly in components.
- All user-visible errors must be shown in the UI — never just `console.error`.
- State is managed with React `useState` — no Redux, no Context unless explicitly needed.
- Never use `localStorage` or `sessionStorage`.

---

## Testing Rules

- Tests go in `backend/tests/`.
- Each service function should have at least one test.
- Tests must not depend on external services — mock the DB or use fixtures.
- Run tests with: `pytest tests/`

---

## Code Style

- Python: follow PEP8. Max line length 100.
- JavaScript/JSX: functional components only, no class components.
- Variable names are descriptive — no single-letter names except loop indices.
- No commented-out code in commits.

---

## Logging

Use Python's built-in `logging` module, not `print`.

```python
import logging
logger = logging.getLogger(__name__)
logger.info("Expense created: group=%s amount=%s", group_id, amount)
logger.error("DB error in calculate_balances: %s", e)
```

---

## When in Doubt

- Prefer simple and explicit over clever and implicit.
- A smaller, correct system is better than a larger, fragile one.
- If a change touches more than 2 layers, reconsider the design.