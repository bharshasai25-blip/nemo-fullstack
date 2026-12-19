"""Deterministic PDF/CSV bank-statement parsing. Scanned PDFs/OCR are intentionally unsupported."""
from __future__ import annotations

import csv
import hashlib
import io
import re
from datetime import datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any

from pypdf import PdfReader

DATE_FORMATS = (
    "%d %b %Y", "%d %B %Y", "%d-%m-%Y", "%d/%m/%Y", "%Y-%m-%d",
    "%d-%b-%Y", "%d/%b/%Y", "%d.%m.%Y", "%m/%d/%Y",
)
DATE_PATTERN = re.compile(r"^\s*(\d{1,2}[\s./-]+[A-Za-z]{3,9}[\s,/-]+\d{4}|\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{4}-\d{2}-\d{2})\b")
AMOUNT_PATTERN = re.compile(r"(?<![A-Za-z0-9])(?:INR\s*|Rs\.?\s*|₹\s*)?\(?-?\d[\d,]*(?:\.\d{1,2})?\)?(?!\d)", re.I)

HEADER_ALIASES = {
    "date": {"date", "transaction date", "txn date", "posting date", "value date", "transaction dt"},
    "description": {"description", "narration", "particulars", "details", "transaction details", "remarks", "remark"},
    "debit": {"debit", "debit amount", "withdrawal", "withdrawals", "withdrawn", "dr", "paid out"},
    "credit": {"credit", "credit amount", "deposit", "deposits", "deposited", "cr", "paid in"},
    "amount": {"amount", "transaction amount", "txn amount"},
    "type": {"type", "transaction type", "dr/cr", "cr/dr", "debit/credit", "nature"},
    "balance": {"balance", "closing balance", "available balance", "running balance"},
    "reference": {"reference", "reference no", "ref no", "transaction id", "txn id", "utr", "cheque no"},
}

CATEGORY_RULES = (
    ("Housing", ("rent", "house rent", "mortgage", "maintenance")),
    ("Groceries", ("grocery", "groceries", "supermarket", "freshmart", "vegetable", "provision", "daily needs")),
    ("Dining", ("restaurant", "cafe", "coffee", "food delivery", "swiggy", "zomato", "dining")),
    ("Transport", ("fuel", "petrol", "diesel", "uber", "ola", "cab", "ride", "metro", "bus", "transport")),
    ("Utilities", ("electricity", "power bill", "water bill", "internet", "broadband", "mobile bill", "recharge", "utility")),
    ("Health", ("pharmacy", "medical", "hospital", "clinic", "medicine", "health")),
    ("Shopping", ("shopping", "shopkart", "amazon", "flipkart", "retail", "store purchase")),
    ("Entertainment", ("streaming", "subscription", "movie", "cinema", "music", "netflix", "spotify")),
    ("Education", ("school", "college", "course", "tuition", "education")),
    ("Debt payments", ("loan emi", "emi", "credit card payment", "loan repayment")),
)
INCOME_HINTS = ("salary", "payroll", "interest credited", "dividend", "freelance income", "cashback received", "refund", "deposit received")


def _decimal(value: Any) -> Decimal | None:
    if value is None:
        return None
    text = str(value).strip().replace("₹", "").replace("INR", "").replace("Rs.", "").replace("Rs", "").replace(",", "").strip()
    if not text or text in {"-", "--", "—", "–"}:
        return None
    negative = text.startswith("(") and text.endswith(")")
    text = text.strip("() ")
    try:
        number = Decimal(text)
        return -abs(number) if negative else number
    except InvalidOperation:
        return None


def _date(value: Any):
    text = str(value or "").strip().replace(",", "")
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(text, fmt).date()
        except ValueError:
            pass
    # ISO timestamps are common in exported CSVs.
    try:
        return datetime.fromisoformat(text.replace("Z", "+00:00")).date()
    except ValueError:
        raise ValueError(f"Unsupported transaction date: {text or 'blank'}")


def _normalise_header(value: str) -> str:
    return re.sub(r"[^a-z0-9/ ]", "", (value or "").lower()).strip()


def _column_map(headers: list[str]) -> dict[str, str]:
    normalized = {_normalise_header(h): h for h in headers}
    found: dict[str, str] = {}
    for field, aliases in HEADER_ALIASES.items():
        for alias in aliases:
            key = _normalise_header(alias)
            match = next((original for candidate, original in normalized.items() if candidate == key or candidate.startswith(key + " ")), None)
            if match:
                found[field] = match
                break
    return found


def _category(description: str, kind: str) -> str:
    lower = description.lower()
    if kind == "income":
        return "Salary" if any(x in lower for x in ("salary", "payroll")) else "Other"
    for category, hints in CATEGORY_RULES:
        if any(hint in lower for hint in hints):
            return category
    return "Other"


def _make_transaction(transaction_date, description: str, amount: Decimal, kind: str, balance: Decimal | None = None, reference: str | None = None) -> dict:
    if amount <= 0:
        raise ValueError("Transaction amount must be greater than zero")
    description = re.sub(r"\s+", " ", (description or "Bank transaction")).strip()[:300]
    date_text = transaction_date.isoformat()
    category = _category(description, kind)
    raw_key = "|".join((date_text, kind, str(amount.quantize(Decimal('0.01'))), (reference or description).strip().lower()))
    fingerprint = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()
    return {
        "transaction_date": date_text,
        "description": description,
        "amount": str(amount.quantize(Decimal("0.01"))),
        "kind": kind,
        "category": category,
        "balance": str(balance.quantize(Decimal("0.01"))) if balance is not None else None,
        "reference": reference,
        "fingerprint": fingerprint,
    }


def parse_csv_statement(content: bytes) -> list[dict]:
    decoded = None
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            decoded = content.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    if decoded is None:
        raise ValueError("The CSV encoding could not be read")
    sample = decoded[:4096]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel
    reader = csv.DictReader(io.StringIO(decoded), dialect=dialect)
    if not reader.fieldnames:
        raise ValueError("The CSV file must contain a header row")
    columns = _column_map(reader.fieldnames)
    if "date" not in columns or "description" not in columns or not any(k in columns for k in ("debit", "credit", "amount")):
        raise ValueError("CSV needs date, description/narration, and debit/credit or amount columns")
    rows = []
    for line_number, raw in enumerate(reader, start=2):
        if not any(str(v or "").strip() for v in raw.values()):
            continue
        try:
            txn_date = _date(raw.get(columns["date"]))
            description = str(raw.get(columns.get("description", "")) or "").strip()
            debit = _decimal(raw.get(columns["debit"])) if "debit" in columns else None
            credit = _decimal(raw.get(columns["credit"])) if "credit" in columns else None
            balance = _decimal(raw.get(columns["balance"])) if "balance" in columns else None
            if debit is not None and debit != 0:
                amount, kind = abs(debit), "expense"
            elif credit is not None and credit != 0:
                amount, kind = abs(credit), "income"
            elif "amount" in columns:
                amount_value = _decimal(raw.get(columns["amount"]))
                if amount_value is None or amount_value == 0:
                    continue
                type_text = str(raw.get(columns.get("type", "")) or "").lower()
                if any(x in type_text for x in ("cr", "credit", "deposit", "income")):
                    kind = "income"
                elif any(x in type_text for x in ("dr", "debit", "withdraw")):
                    kind = "expense"
                elif amount_value < 0:
                    kind = "expense"  # Signed CSV convention: negative values are debits.
                else:
                    kind = "income"  # Signed CSV convention: positive values are credits.
                amount = abs(amount_value)
            else:
                continue
            reference = str(raw.get(columns.get("reference", "")) or "").strip() or None
            rows.append(_make_transaction(txn_date, description, amount, kind, balance, reference))
        except ValueError as exc:
            raise ValueError(f"CSV row {line_number}: {exc}") from exc
    if not rows:
        raise ValueError("No usable transactions were found in the CSV. Check the date, description, debit and credit columns.")
    return rows


def _money_cell(line: str):
    cleaned = line.strip().replace("₹", "").replace("INR", "").replace("Rs.", "").replace("Rs", "").strip()
    if cleaned in {"-", "--", "—", "–"}:
        return None, True
    value = _decimal(cleaned)
    if value is not None and re.fullmatch(r"\(?-?[\d,]+(?:\.\d{1,2})?\)?", cleaned):
        return value, True
    return None, False


def parse_pdf_statement(content: bytes) -> list[dict]:
    try:
        reader = PdfReader(io.BytesIO(content))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception as exc:
        raise ValueError("The PDF could not be read. Please upload a valid, unencrypted PDF.") from exc
    if not text.strip():
        raise ValueError("This PDF contains no selectable text. Scanned/image-only PDFs are not supported yet.")
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    blocks: list[tuple[Any, list[str]]] = []
    current_date = None
    current_lines: list[str] = []
    for line in lines:
        match = DATE_PATTERN.match(line)
        if match:
            try:
                parsed_date = _date(match.group(1))
            except ValueError:
                parsed_date = None
            if parsed_date:
                if current_date is not None:
                    blocks.append((current_date, current_lines))
                current_date = parsed_date
                remainder = line[match.end():].strip()
                current_lines = [remainder] if remainder else []
                continue
        if current_date is not None:
            current_lines.append(line)
    if current_date is not None:
        blocks.append((current_date, current_lines))

    rows = []
    previous_balance: Decimal | None = None
    opening_match = re.search(r"opening balance[\s\S]{0,160}?([\d,]+\.\d{1,2})", text, re.I)
    if opening_match:
        previous_balance = _decimal(opening_match.group(1))

    for txn_date, block_lines in blocks:
        cells = []
        descriptions = []
        references = []
        for line in block_lines:
            if line.lower().startswith(("important:", "end of statement", "disclaimer:")):
                break
            value, is_cell = _money_cell(line)
            if is_cell:
                cells.append(value)
                continue
            if re.fullmatch(r"[A-Z0-9]{2,}(?:[-/][A-Z0-9]+)+", line.strip(), re.I):
                references.append(line)
            elif not re.search(r"\b(?:page|balance brought forward|continued)\b", line, re.I):
                descriptions.append(line)
        nonempty = [v for v in cells if v is not None]
        if not nonempty:
            # Fallback for banks that print a transaction row on one line.
            tokens = [_decimal(x) for x in AMOUNT_PATTERN.findall(" ".join(block_lines))]
            nonempty = [v for v in tokens if v is not None]
        if not nonempty:
            continue

        amount = None
        balance = None
        kind = None
        # Prefer explicit debit/credit columns. This also handles PDF text that
        # flattens a whole row onto one line instead of returning one cell per line.
        column_values = cells if len(cells) >= 3 else nonempty
        if len(column_values) >= 3:
            debit, credit, balance_cell = column_values[-3], column_values[-2], column_values[-1]
            balance = balance_cell
            if debit is not None and debit != 0:
                amount, kind = abs(debit), "expense"
            elif credit is not None and credit != 0:
                amount, kind = abs(credit), "income"
        if amount is None:
            if len(nonempty) >= 2:
                amount, balance = nonempty[-2], nonempty[-1]
            else:
                amount = nonempty[-1]
            text_block = " ".join(block_lines).lower()
            if balance is not None and previous_balance is not None and balance != previous_balance:
                kind = "income" if balance > previous_balance else "expense"
            elif " dr" in text_block or "debit" in text_block or any(h in text_block for h in ("purchase", "withdrawal", "payment", "bill", "rent", "groceries", "restaurant")):
                kind = "expense"
            elif " cr" in text_block or "credit" in text_block or any(h in text_block for h in INCOME_HINTS):
                kind = "income"
            else:
                raise ValueError("Could not determine debit or credit for a PDF transaction. Try exporting the statement as CSV.")
        if amount is None or amount <= 0:
            continue
        description = " ".join(descriptions).strip()
        reference = " ".join(references).strip() or None
        rows.append(_make_transaction(txn_date, description, amount, kind, balance, reference))
        if balance is not None:
            previous_balance = balance

    if not rows:
        raise ValueError("No transactions could be extracted. This PDF layout may not be supported; try a CSV export instead.")
    return rows


def parse_statement(filename: str, content: bytes) -> list[dict]:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf" and content.startswith(b"%PDF"):
        return parse_pdf_statement(content)
    if suffix == ".csv":
        return parse_csv_statement(content)
    raise ValueError("Only PDF and CSV bank statements are supported")
