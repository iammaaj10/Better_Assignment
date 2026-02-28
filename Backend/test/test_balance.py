"""
Tests for RoomSplit backend.

Run with: pytest tests/ -v
"""

import pytest
from unittest.mock import patch, MagicMock
from services.balance_service import calculate_balances
from validators.schemas import validate_user, validate_group, validate_expense


# ─────────────────────────────────────────────
# balance_service tests
# ─────────────────────────────────────────────

def make_mock_cursor(members, expenses):
    """Helper: build a mock psycopg2 cursor returning given members and expenses."""
    cursor = MagicMock()
    cursor.fetchall.side_effect = [members, expenses]
    return cursor


def make_db(members, expenses):
    """Helper: patch get_connection to return a mock with given data."""
    cursor = make_mock_cursor(members, expenses)
    conn = MagicMock()
    conn.cursor.return_value = cursor
    return conn


@patch("services.balance_service.get_connection")
def test_empty_group_returns_empty_dict(mock_conn):
    """Group with no members should return empty dict, not error."""
    conn = make_db(members=[], expenses=[])
    mock_conn.return_value = conn

    result = calculate_balances(9999)
    assert result == {}


@patch("services.balance_service.get_connection")
def test_single_member_no_expenses(mock_conn):
    """Single member, no expenses — balance should be zero."""
    conn = make_db(
        members=[{"user_id": 1}],
        expenses=[]
    )
    mock_conn.return_value = conn

    result = calculate_balances(1)
    assert result == {1: 0}


@patch("services.balance_service.get_connection")
def test_two_members_one_pays(mock_conn):
    """
    Alice (1) and Bob (2) in group.
    Alice pays 100. Each share = 50.
    Alice balance = +100 - 50 = +50
    Bob balance   = 0   - 50 = -50
    """
    conn = make_db(
        members=[{"user_id": 1}, {"user_id": 2}],
        expenses=[{"paid_by": 1, "amount": "100.00"}]
    )
    mock_conn.return_value = conn

    result = calculate_balances(1)
    assert result[1] == pytest.approx(50.0)
    assert result[2] == pytest.approx(-50.0)


@patch("services.balance_service.get_connection")
def test_three_members_equal_split(mock_conn):
    """
    Three members, total expenses = 300 (all paid by user 1).
    Each share = 100.
    User 1: +300 - 100 = +200
    User 2:    0 - 100 = -100
    User 3:    0 - 100 = -100
    """
    conn = make_db(
        members=[{"user_id": 1}, {"user_id": 2}, {"user_id": 3}],
        expenses=[{"paid_by": 1, "amount": "300.00"}]
    )
    mock_conn.return_value = conn

    result = calculate_balances(1)
    assert result[1] == pytest.approx(200.0)
    assert result[2] == pytest.approx(-100.0)
    assert result[3] == pytest.approx(-100.0)


@patch("services.balance_service.get_connection")
def test_balances_sum_to_zero(mock_conn):
    """Net balances across all members must always sum to zero."""
    conn = make_db(
        members=[{"user_id": 1}, {"user_id": 2}, {"user_id": 3}],
        expenses=[
            {"paid_by": 1, "amount": "90.00"},
            {"paid_by": 2, "amount": "60.00"},
        ]
    )
    mock_conn.return_value = conn

    result = calculate_balances(1)
    assert sum(result.values()) == pytest.approx(0.0, abs=1e-9)


@patch("services.balance_service.get_connection")
def test_multiple_expenses_different_payers(mock_conn):
    """
    Two members. User 1 pays 60, User 2 pays 40. Total = 100. Share = 50 each.
    User 1: +60 - 50 = +10
    User 2: +40 - 50 = -10
    """
    conn = make_db(
        members=[{"user_id": 1}, {"user_id": 2}],
        expenses=[
            {"paid_by": 1, "amount": "60.00"},
            {"paid_by": 2, "amount": "40.00"},
        ]
    )
    mock_conn.return_value = conn

    result = calculate_balances(1)
    assert result[1] == pytest.approx(10.0)
    assert result[2] == pytest.approx(-10.0)


# ─────────────────────────────────────────────
# validator tests
# ─────────────────────────────────────────────

class TestValidateUser:
    def test_valid_user(self):
        validate_user({"name": "Alice"})  # must not raise

    def test_missing_name_raises(self):
        with pytest.raises(ValueError, match="Name is required"):
            validate_user({})

    def test_empty_dict_raises(self):
        with pytest.raises(ValueError):
            validate_user({})


class TestValidateGroup:
    def test_valid_group(self):
        validate_group({"name": "Goa Trip"})  # must not raise

    def test_missing_name_raises(self):
        with pytest.raises(ValueError, match="Group name is required"):
            validate_group({})


class TestValidateExpense:
    def test_valid_expense(self):
        validate_expense({"group_id": 1, "paid_by": 1, "amount": 50})  # must not raise

    def test_missing_group_id(self):
        with pytest.raises(ValueError, match="group_id is required"):
            validate_expense({"paid_by": 1, "amount": 50})

    def test_missing_paid_by(self):
        with pytest.raises(ValueError, match="paid_by is required"):
            validate_expense({"group_id": 1, "amount": 50})

    def test_missing_amount(self):
        with pytest.raises(ValueError, match="amount is required"):
            validate_expense({"group_id": 1, "paid_by": 1})

    def test_zero_amount_raises(self):
        with pytest.raises(ValueError, match="Amount must be positive"):
            validate_expense({"group_id": 1, "paid_by": 1, "amount": 0})

    def test_negative_amount_raises(self):
        with pytest.raises(ValueError, match="Amount must be positive"):
            validate_expense({"group_id": 1, "paid_by": 1, "amount": -10})

    def test_positive_amount_valid(self):
        validate_expense({"group_id": 1, "paid_by": 1, "amount": 0.01})  # must not raise