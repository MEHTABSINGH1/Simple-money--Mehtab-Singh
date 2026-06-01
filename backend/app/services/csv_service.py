import csv, os
from datetime import datetime

BASE = os.path.join(os.path.dirname(__file__), "..", "..")
TRANSACTIONS_CSV = os.path.abspath(os.path.join(BASE, "transactions.csv"))
USERS_CSV        = os.path.abspath(os.path.join(BASE, "users.csv"))

TXN_HEADERS  = ["Transaction ID", "User ID", "Name", "Mobile", "Amount (₹)",
                 "Gold Qty (g)", "Gold Price (₹/g)", "Payment Method", "UPI Ref (UTR)",
                 "Merchant UPI", "Status", "Date & Time"]
USER_HEADERS = ["User ID", "Name", "Mobile", "Age", "Risk Profile",
                "Financial Goal", "Gender", "Registered At"]


def _ensure_headers(path: str, headers: list):
    if not os.path.exists(path):
        with open(path, "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerow(headers)


def export_transaction(txn, user):
    _ensure_headers(TRANSACTIONS_CSV, TXN_HEADERS)
    with open(TRANSACTIONS_CSV, "a", newline="", encoding="utf-8") as f:
        csv.writer(f).writerow([
            txn.transaction_id,
            user.id,
            user.full_name,
            user.mobile_number,
            txn.amount,
            round(txn.gold_quantity, 6),
            txn.gold_price,
            txn.payment_method,
            txn.upi_ref or "",
            txn.merchant_upi,
            txn.status,
            (txn.paid_at or txn.created_at).strftime("%Y-%m-%d %H:%M:%S"),
        ])


def export_user(user):
    _ensure_headers(USERS_CSV, USER_HEADERS)
    with open(USERS_CSV, "a", newline="", encoding="utf-8") as f:
        csv.writer(f).writerow([
            user.id,
            user.full_name,
            user.mobile_number,
            user.age or "",
            user.risk_profile,
            user.financial_goal,
            user.gender or "",
            user.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        ])
