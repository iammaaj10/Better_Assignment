# RoomSplit

A shared expense splitting app for roommates and trips.
Built with Python + Flask (backend), React (frontend), and PostgreSQL (database).

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Fill in your DB credentials
psql -U postgres -d roomsplit -f schema.sql
python app.py
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env            # Set VITE_API_URL=http://localhost:5000
npm run dev
```

---

## Project Structure

```
roomsplit/
├── backend/
│   ├── app.py                  # Flask app entry point
│   ├── config.py               # Env-based DB config
│   ├── db.py                   # DB connection factory
│   ├── models/
│   │   ├── user_model.py
│   │   ├── group_model.py
│   │   └── expense_model.py
│   ├── routes/
│   │   ├── user_routes.py
│   │   ├── group_routes.py
│   │   └── expense_routes.py
│   ├── services/
│   │   └── balance_service.py  # Core split logic
│   ├── validators/
│   │   └── schemas.py          # Input validation
│   └── tests/
│       └── test_balance.py
├── frontend/
│   └── src/
│       ├── api/client.js
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── Spinner.jsx
│       └── pages/
│           ├── CreateGroup.jsx
│           ├── AddExpense.jsx
│           └── Balances.jsx
├── schema.sql
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/users` | Create a user |
| POST | `/groups` | Create a group |
| POST | `/groups/:id/members` | Add a member to a group |
| GET | `/groups/:id/members` | List members with names |
| POST | `/expenses` | Log an expense |
| GET | `/groups/:id/balances` | Get raw balances per user |

---

## Key Technical Decisions

### 1. Thin routes, logic in services
Routes handle HTTP only — validation and business logic live in validators and services respectively. This makes the core split logic (`balance_service.py`) independently testable without spinning up Flask.

### 2. `RealDictCursor` for all DB queries
All queries return `dict`-like rows instead of tuples. This makes code self-documenting (`row["amount"]` vs `row[2]`) and prevents positional bugs when schema columns are reordered.

### 3. Greedy settlement algorithm (frontend)
The `Balances` page computes "who pays whom" using a greedy creditor/debtor matching algorithm. This minimizes the number of transactions needed to settle a group — always optimal for simple splits.

### 4. Users created on member add
Rather than a separate user management screen, users are created inline when adding a group member. This collapses two steps into one for the common case and avoids orphaned users.

### 5. Validation at the boundary
All input is validated in `validators/schemas.py` before hitting the model layer. The model layer assumes valid data — it does not re-validate. This keeps validation centralized and models simple.

---

## Tradeoffs and Known Weaknesses

- **No authentication**: Any client can hit any endpoint. Acceptable for an assessment; production would require auth middleware.
- **Equal splits only**: The balance service divides expenses equally across all members. Unequal splits (e.g., by percentage or custom amount) are not supported.
- **No connection pooling**: Each request opens and closes its own DB connection. For production, use `psycopg2.pool` or SQLAlchemy with pooling.
- **Frontend state is ephemeral**: Refreshing the page loses the active group — state is held in React memory only. A URL-based routing approach (React Router) would fix this.
- **No pagination**: Expense and balance queries fetch all rows. For large groups this could be slow.

---

## Extension Approach

To add **unequal splits**:
1. Add a `splits` table: `(expense_id, user_id, amount)`
2. Populate it on `POST /expenses` based on submitted percentages or fixed amounts
3. Update `balance_service.py` to read from `splits` instead of dividing `amount / member_count`
4. No other files need to change — the service boundary isolates the change

To add **authentication**:
1. Add a `sessions` or JWT middleware in `app.py`
2. Protect routes with a decorator — routes themselves don't change
3. Scope `group_members` queries to the logged-in user

---

## Running Tests

```bash
cd backend
pytest tests/
```