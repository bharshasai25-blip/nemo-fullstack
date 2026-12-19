from app.services.statement_parser import parse_csv_statement


def test_parses_debit_credit_csv():
    payload = (
        "Date,Narration,Debit,Credit,Balance\n"
        "01-12-2026,Salary,,50000.00,50000.00\n"
        "02-12-2026,Groceries,2500.00,,47500.00\n"
    ).encode()
    rows = parse_csv_statement(payload)
    assert len(rows) == 2
    assert rows[0]["kind"] == "income"
    assert rows[1]["kind"] == "expense"
    assert rows[1]["category"] == "Groceries"


def test_parses_signed_amount_csv():
    payload = (
        "Date,Description,Amount,Type\n"
        "01-12-2026,Salary,50000.00,CR\n"
        "02-12-2026,Groceries,2500.00,DR\n"
    ).encode()
    rows = parse_csv_statement(payload)
    assert [row["kind"] for row in rows] == ["income", "expense"]


def test_parses_negative_signed_amount_as_expense():
    payload = "Date,Description,Amount\n01-12-2026,Purchase,-100.00\n".encode()
    rows = parse_csv_statement(payload)
    assert rows[0]["kind"] == "expense"
    assert rows[0]["amount"] == "100.00"


def test_parses_included_sample_pdf():
    from pathlib import Path
    from app.services.statement_parser import parse_pdf_statement
    sample = Path(__file__).resolve().parents[2] / "samples" / "nemo_sample_bank_statement.pdf"
    rows = parse_pdf_statement(sample.read_bytes())
    assert len(rows) == 15
    assert rows[0]["kind"] == "income"
    assert rows[1]["category"] == "Groceries"
    assert rows[-1]["description"] == "Groceries - Daily Needs Store"
