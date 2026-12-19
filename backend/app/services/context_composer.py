"""Build user-scoped, date-aware financial context from verified PostgreSQL rows."""
from __future__ import annotations

import re
from calendar import monthrange
from datetime import date, datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.repositories.transaction_repository import TransactionRepository
from app.repositories.profile_repository import ProfileRepository
from app.repositories.budget_repository import BudgetRepository
from app.repositories.savings_repository import SavingsRepository
from app.services.financial_service import FinancialService

FINANCIAL_TIMEZONE = ZoneInfo("Asia/Kolkata")
MONTHS = {
    "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3,
    "april": 4, "apr": 4, "may": 5, "june": 6, "jun": 6,
    "july": 7, "jul": 7, "august": 8, "aug": 8, "september": 9, "sep": 9,
    "sept": 9, "october": 10, "oct": 10, "november": 11, "nov": 11,
    "december": 12, "dec": 12,
}
NUMBER_WORDS = {
    "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6,
    "seven": 7, "eight": 8, "nine": 9, "ten": 10, "eleven": 11, "twelve": 12,
    "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16,
    "seventeen": 17, "eighteen": 18, "nineteen": 19, "twenty": 20,
}
CATEGORY_ALIASES = {
    "Housing": ("housing", "rent", "house rent"),
    "Groceries": ("groceries", "grocery", "supermarket"),
    "Dining": ("dining", "restaurant", "restaurants", "eating out"),
    "Transport": ("transport", "travel", "fuel", "petrol", "cab"),
    "Utilities": ("utilities", "electricity", "internet", "mobile bill"),
    "Health": ("health", "medical", "pharmacy"),
    "Shopping": ("shopping", "online shopping"),
    "Entertainment": ("entertainment", "subscription", "streaming"),
    "Education": ("education", "course", "tuition"),
    "Debt payments": ("debt", "loan", "emi", "credit card"),
}

MONTH_PATTERN = "|".join(sorted(MONTHS, key=len, reverse=True))
ISO_DATE_RE = re.compile(r"(?<!\d)(20\d{2})-(\d{1,2})-(\d{1,2})(?!\d)")
LOCAL_DATE_RE = re.compile(r"(?<!\d)(\d{1,2})[/-](\d{1,2})[/-](20\d{2})(?!\d)")
SHORT_NUMERIC_DATE_RE = re.compile(r"(?<![\d/.-])(\d{1,2})[/-](\d{1,2})(?![\d/.-])")
WORD_DATE_PATTERNS = (
    re.compile(rf"\b(\d{{1,2}})(?:st|nd|rd|th)?\s+({MONTH_PATTERN})(?:\s*,?\s*(20\d{{2}}))?\b", re.I),
    re.compile(rf"\b({MONTH_PATTERN})\s+(\d{{1,2}})(?:st|nd|rd|th)?(?:\s*,?\s*(20\d{{2}}))?\b", re.I),
)


def _month_start(year: int, month: int) -> date:
    return date(year, month, 1)


def _month_end(year: int, month: int) -> date:
    return date(year, month, monthrange(year, month)[1])


def _shift_months(value: date, months: int) -> date:
    index = value.year * 12 + value.month - 1 + months
    year, month_index = divmod(index, 12)
    month = month_index + 1
    return date(year, month, min(value.day, monthrange(year, month)[1]))


def _month_keys_inclusive(start: date, end: date) -> set[str]:
    keys: set[str] = set()
    cursor = start.replace(day=1)
    last = end.replace(day=1)
    while cursor <= last:
        keys.add(cursor.strftime("%Y-%m"))
        cursor = _shift_months(cursor, 1)
    return keys


def _number(value: str) -> int | None:
    token = value.lower()
    return int(token) if token.isdigit() else NUMBER_WORDS.get(token)


class ContextComposer:
    def __init__(self, transactions=None, profiles=None, budgets=None, savings=None, today_provider=None):
        self.transactions = transactions or TransactionRepository()
        self.profiles = profiles or ProfileRepository()
        self.budgets = budgets or BudgetRepository()
        self.savings = savings or SavingsRepository()
        self.today_provider = today_provider or (lambda: datetime.now(FINANCIAL_TIMEZONE).date())

    @staticmethod
    def _infer_year(month: int, today: date, query: str, before: str = "") -> int:
        if re.search(r"\b(next|upcoming)\s*$", before):
            return today.year + (1 if month <= today.month else 0)
        if re.search(r"\b(last|previous|prior)\s*$", before):
            return today.year - (1 if month >= today.month else 0)
        if re.search(r"\b(last|previous|prior)\s+year\b", query):
            return today.year - 1
        if re.search(r"\b(next|upcoming)\s+year\b", query):
            return today.year + 1
        # Without a year, prefer the most recent occurrence of that month.
        return today.year - (1 if month > today.month else 0)

    def _extract_explicit_dates(self, query: str, today: date) -> list[tuple[int, date]]:
        found: list[tuple[int, date]] = []
        occupied: list[tuple[int, int]] = []

        for match in ISO_DATE_RE.finditer(query):
            try:
                found.append((match.start(), date(int(match.group(1)), int(match.group(2)), int(match.group(3)))))
                occupied.append(match.span())
            except ValueError:
                continue

        for match in LOCAL_DATE_RE.finditer(query):
            try:
                # Nemo's default locale is India: numeric dates are day/month/year.
                found.append((match.start(), date(int(match.group(3)), int(match.group(2)), int(match.group(1)))))
                occupied.append(match.span())
            except ValueError:
                continue

        for pattern in WORD_DATE_PATTERNS:
            for match in pattern.finditer(query):
                if any(match.start() < end and match.end() > start for start, end in occupied):
                    continue
                try:
                    if pattern is WORD_DATE_PATTERNS[0]:
                        day = int(match.group(1))
                        month = MONTHS[match.group(2).lower()]
                        year_token = match.group(3)
                    else:
                        month = MONTHS[match.group(1).lower()]
                        day = int(match.group(2))
                        year_token = match.group(3)
                    year = int(year_token) if year_token else self._infer_year(month, today, query, query[max(0, match.start() - 24):match.start()])
                    found.append((match.start(), date(year, month, day)))
                    occupied.append(match.span())
                except (TypeError, ValueError):
                    continue

        for match in SHORT_NUMERIC_DATE_RE.finditer(query):
            if any(match.start() < end and match.end() > start for start, end in occupied):
                continue
            try:
                day, month = int(match.group(1)), int(match.group(2))
                year = self._infer_year(month, today, query)
                found.append((match.start(), date(year, month, day)))
                occupied.append(match.span())
            except ValueError:
                continue

        # De-duplicate identical matches while preserving the order used in the question.
        unique: dict[tuple[int, date], None] = {}
        for item in sorted(found, key=lambda value: value[0]):
            unique[item] = None
        return list(unique)

    def _month_mentions(self, query: str) -> list[tuple[int, int, int | None]]:
        pattern = re.compile(rf"\b({MONTH_PATTERN})\b", re.I)
        mentions: list[tuple[int, int, int | None]] = []
        for match in pattern.finditer(query):
            token = match.group(1).lower()
            month = MONTHS[token]
            before = query[max(0, match.start() - 24):match.start()]
            after = query[match.end():match.end() + 12]
            year_match = re.match(r"\s*(20\d{2})\b", after)
            if not year_match:
                year_match = re.search(r"(20\d{2})\s*$", before)
            explicit_year = int(year_match.group(1)) if year_match else None

            # Avoid reading the modal verb "may" as the month unless the wording
            # explicitly places it in a date/month context.
            if token == "may" and explicit_year is None and not re.search(
                r"\b(in|during|for|of|last|past|previous|next|this)\s*$", before
            ) and not re.match(r"\s+(expenses|spending|transactions|income|budget|records)\b", after):
                continue
            mentions.append((match.start(), month, explicit_year))
        return mentions

    def _period_details(self, message: str, today: date) -> dict:
        query = re.sub(r"\s+", " ", message.lower()).strip()

        # Explicit calendar dates and date ranges take precedence.
        date_mentions = self._extract_explicit_dates(query, today)
        has_range_cue = bool(re.search(r"\b(between|from|through|until|till)\b", query)) or (
            bool(re.search(r"\bto\b", query))
            and not bool(re.search(r"\b(compare|compared|versus|vs)\b", query))
        )
        if len(date_mentions) >= 2 and has_range_cue:
            start, end = date_mentions[0][1], date_mentions[-1][1]
            if start > end:
                start, end = end, start
            return {"start": start, "end": end, "label": f"{start:%d %b %Y} to {end:%d %b %Y}", "type": "custom_date_range"}
        if date_mentions:
            chosen = date_mentions[0][1]
            return {"start": chosen, "end": chosen, "label": chosen.strftime("%d %B %Y"), "type": "specific_date"}

        number_pattern = r"(\d+|" + "|".join(NUMBER_WORDS) + r")"
        relative = re.search(
            rf"\b(last|past|previous|preceding)\s+{number_pattern}\s+(days?|weeks?|months?|quarters?|years?)\b",
            query,
        )
        if relative:
            qualifier, count_token, unit = relative.groups()
            count = _number(count_token) or 1
            unit = unit.lower()
            if unit.startswith("day"):
                start = today - timedelta(days=count - 1)
                end = today
            elif unit.startswith("week"):
                start = today - timedelta(days=count * 7 - 1)
                end = today
            elif unit.startswith("quarter"):
                quarter_start_month = ((today.month - 1) // 3) * 3 + 1
                current_quarter_start = date(today.year, quarter_start_month, 1)
                if qualifier == "last":  # Current quarter plus the preceding quarters.
                    start = _shift_months(current_quarter_start, -3 * (count - 1))
                    end = today
                elif qualifier in {"previous", "preceding"}:  # Completed quarters before this quarter.
                    end = current_quarter_start - timedelta(days=1)
                    start = _shift_months(current_quarter_start, -3 * count)
                else:  # Rolling N-quarter window.
                    start = _shift_months(today, -3 * count)
                    end = today
            elif unit.startswith("month"):
                if qualifier == "last":
                    start = _shift_months(today.replace(day=1), -(count - 1))
                    end = today
                elif qualifier in {"previous", "preceding"}:
                    end = today.replace(day=1) - timedelta(days=1)
                    start = _shift_months(end.replace(day=1), -(count - 1)).replace(day=1)
                else:  # "past N months" means a rolling N-month period.
                    start = _shift_months(today, -count)
                    end = today
            else:  # years
                if qualifier == "last":
                    start = date(today.year - count + 1, 1, 1)
                    end = today
                elif qualifier in {"previous", "preceding"}:
                    end = date(today.year, 1, 1) - timedelta(days=1)
                    start = date(end.year - count + 1, 1, 1)
                else:
                    start = _shift_months(today, -(count * 12))
                    end = today
            return {"start": start, "end": end, "label": f"{qualifier} {count} {unit}", "type": "rolling_range" if qualifier == "past" else "calendar_range"}

        if re.search(r"\b(all time|all-time|overall|entire history|entire record|all records|ever|historical records)\b", query):
            return {"start": None, "end": today, "label": "all recorded time", "type": "all_time"}

        if re.search(r"\b(today|this day)\b", query):
            return {"start": today, "end": today, "label": "today", "type": "specific_date"}
        if re.search(r"\byesterday\b", query):
            day = today - timedelta(days=1)
            return {"start": day, "end": day, "label": "yesterday", "type": "specific_date"}

        if re.search(r"\b(last week|previous week|prior week)\b", query):
            current_monday = today - timedelta(days=today.weekday())
            end = current_monday - timedelta(days=1)
            start = end - timedelta(days=6)
            return {"start": start, "end": end, "label": "previous calendar week", "type": "calendar_week"}
        if re.search(r"\b(past week|last 7 days)\b", query):
            start = today - timedelta(days=6)
            return {"start": start, "end": today, "label": "last 7 days", "type": "rolling_range"}
        if re.search(r"\b(this week|week to date)\b", query):
            start = today - timedelta(days=today.weekday())
            return {"start": start, "end": today, "label": "this week to date", "type": "calendar_week_to_date"}

        if re.search(r"\b(last month|previous month|prior month)\b", query):
            end = today.replace(day=1) - timedelta(days=1)
            start = end.replace(day=1)
            return {"start": start, "end": end, "label": end.strftime("%B %Y"), "type": "calendar_month"}
        if re.search(r"\bpast month\b", query):
            start = _shift_months(today, -1)
            return {"start": start, "end": today, "label": "past month", "type": "rolling_range"}
        if re.search(r"\b(this month|month to date|current month|monthly)\b", query):
            start = today.replace(day=1)
            return {"start": start, "end": today, "label": today.strftime("%B %Y (to date)"), "type": "calendar_month_to_date"}

        # Indian financial year: FY 2025-26 is 1 Apr 2025 through 31 Mar 2026.
        fy_match = re.search(r"\b(?:fy|financial year)\s*(20\d{2})(?:\s*[-/–]\s*(\d{2}|20\d{2}))?\b", query)
        if fy_match:
            start_year = int(fy_match.group(1))
            start = date(start_year, 4, 1)
            end = date(start_year + 1, 3, 31)
            end = min(end, today)
            return {"start": start, "end": end, "label": f"FY {start_year}-{str(start_year + 1)[-2:]}", "type": "financial_year"}
        if re.search(r"\b(previous financial year|last financial year|prior financial year)\b", query):
            current_fy_start = today.year if today.month >= 4 else today.year - 1
            start_year = current_fy_start - 1
            return {"start": date(start_year, 4, 1), "end": date(start_year + 1, 3, 31), "label": f"FY {start_year}-{str(start_year + 1)[-2:]}", "type": "financial_year"}
        if re.search(r"\b(this financial year|current financial year|financial year to date)\b", query):
            start_year = today.year if today.month >= 4 else today.year - 1
            return {"start": date(start_year, 4, 1), "end": today, "label": f"FY {start_year}-{str(start_year + 1)[-2:]} to date", "type": "financial_year_to_date"}

        if re.search(r"\b(last year|previous year|prior year)\b", query):
            year = today.year - 1
            return {"start": date(year, 1, 1), "end": date(year, 12, 31), "label": str(year), "type": "calendar_year"}
        if re.search(r"\bpast year\b", query):
            start = _shift_months(today, -12)
            return {"start": start, "end": today, "label": "past 12 months", "type": "rolling_range"}
        if re.search(r"\b(this year|year to date|current year|yearly|annually|annual spending|annual expenses)\b", query):
            return {"start": date(today.year, 1, 1), "end": today, "label": f"{today.year} (year to date)", "type": "year_to_date"}

        # Quarter expressions: Q1 2026, first quarter 2026, this/last quarter.
        quarter_match = re.search(r"\bq([1-4])\s*(20\d{2})\b|\b(?:first|second|third|fourth)\s+quarter\s+(?:of\s+)?(20\d{2})\b", query)
        if quarter_match:
            if quarter_match.group(1):
                quarter = int(quarter_match.group(1))
                year = int(quarter_match.group(2))
            else:
                quarter = {"first": 1, "second": 2, "third": 3, "fourth": 4}[quarter_match.group(0).split()[0]]
                year = int(quarter_match.group(3))
            start_month = 1 + (quarter - 1) * 3
            start = date(year, start_month, 1)
            end = _month_end(year, start_month + 2)
            return {"start": start, "end": end, "label": f"Q{quarter} {year}", "type": "calendar_quarter"}
        if re.search(r"\b(last quarter|previous quarter|prior quarter)\b", query):
            quarter_index = (today.month - 1) // 3
            end = date(today.year, quarter_index * 3 + 1, 1) - timedelta(days=1)
            start = _shift_months(end.replace(day=1), -2).replace(day=1)
            return {"start": start, "end": end, "label": f"Q{(start.month - 1) // 3 + 1} {start.year}", "type": "calendar_quarter"}
        if re.search(r"\b(this quarter|quarter to date|current quarter)\b", query):
            start_month = ((today.month - 1) // 3) * 3 + 1
            start = date(today.year, start_month, 1)
            return {"start": start, "end": today, "label": f"Q{(start_month - 1) // 3 + 1} {today.year} to date", "type": "calendar_quarter_to_date"}

        # Explicit month mentions, including month comparisons and month ranges.
        months = self._month_mentions(query)
        if months:
            year_tokens = [int(value) for value in re.findall(r"\b(19\d{2}|20\d{2})\b", query)]
            resolved: list[tuple[int, int]] = []
            previous_month: int | None = None
            inferred_year: int | None = None
            for index, (position, month, attached_year) in enumerate(months):
                before = query[max(0, position - 24):position]
                if attached_year is not None:
                    inferred_year = attached_year
                elif len(year_tokens) == 1:
                    inferred_year = year_tokens[0]
                elif len(year_tokens) >= len(months):
                    inferred_year = year_tokens[index]
                elif inferred_year is None or not has_range_cue:
                    inferred_year = self._infer_year(month, today, query, before)
                elif previous_month is not None and month < previous_month:
                    inferred_year += 1
                resolved.append((inferred_year, month))
                previous_month = month
            resolved.sort()
            first_year, first_month = resolved[0]
            last_year, last_month = resolved[-1]
            start = _month_start(first_year, first_month)
            end = _month_end(last_year, last_month)
            if (last_year, last_month) == (today.year, today.month):
                end = today
            return {"start": start, "end": end, "label": f"{start:%B %Y}" if len(resolved) == 1 else f"{start:%B %Y} to {end:%B %Y}", "type": "calendar_month" if len(resolved) == 1 else "month_range"}

        # Bare calendar year or year-to-year comparison, e.g. "spending in 2024".
        year_tokens = [int(value) for value in re.findall(r"\b(19\d{2}|20\d{2})\b", query)]
        if year_tokens:
            first_year, last_year = min(year_tokens), max(year_tokens)
            start = date(first_year, 1, 1)
            end = date(last_year, 12, 31)
            if last_year == today.year:
                end = today
            elif end > today:
                end = today
            label = str(first_year) if first_year == last_year else f"{first_year} to {last_year}"
            return {"start": start, "end": end, "label": label, "type": "calendar_year" if first_year == last_year else "year_range"}

        # No period mentioned: preserve Nemo's existing current-month default.
        start = today.replace(day=1)
        return {"start": start, "end": today, "label": f"{today:%B %Y} (to date, default)", "type": "default_current_month"}

    def _period(self, message: str, today: date):
        """Backward-compatible tuple helper for any existing internal callers."""
        details = self._period_details(message, today)
        return details["start"], details["end"], details["label"]

    def _category(self, message: str):
        query = message.casefold()
        for category, aliases in CATEGORY_ALIASES.items():
            for alias in sorted(aliases, key=len, reverse=True):
                if re.search(rf"(?<!\w){re.escape(alias)}(?!\w)", query):
                    return category
        return None

    def _fetch_transactions(self, user_id: str, start: date | None, end: date | None) -> list[dict]:
        if hasattr(self.transactions, "list_between"):
            return self.transactions.list_between(
                user_id,
                start_date=start.isoformat() if start else None,
                end_date=end.isoformat() if end else None,
            )

        # Compatibility with repository implementations injected by tests/older code.
        rows = self.transactions.list_for_user(user_id, limit=None)
        selected = []
        for row in rows:
            try:
                transaction_day = date.fromisoformat(str(row["transaction_date"])[:10])
            except (KeyError, TypeError, ValueError):
                continue
            if (start is None or transaction_day >= start) and (end is None or transaction_day <= end):
                selected.append(row)
        return selected

    def compose(self, user_id: str, message: str) -> dict:
        today = self.today_provider()
        period = self._period_details(message, today)
        start, end = period["start"], period["end"]
        profile = self.profiles.get(user_id) or {}
        category = self._category(message)
        period_rows = self._fetch_transactions(user_id, start, end)
        rows = [
            row for row in period_rows
            if not category or str(row.get("category") or "Other").casefold() == category.casefold()
        ]

        summary = FinancialService.summarize_rows(rows)
        income = Decimal(summary["income"])
        expenses = Decimal(summary["expenses"])
        entered_income = Decimal(str(profile.get("monthly_income") or 0))
        income_source = "recorded_transactions"
        current_month_start = today.replace(day=1)
        if income == 0 and category is None and start == current_month_start and end == today and entered_income > 0:
            income = entered_income
            income_source = "monthly_income_entered_by_user"

        net_cash_flow = income - expenses
        summary["income"] = format(income, ".2f")
        summary["income_source"] = income_source
        summary["calculated_remaining"] = None if category else format(net_cash_flow, ".2f")
        summary["net_cash_flow"] = format(net_cash_flow, ".2f")
        summary["transaction_count"] = len(rows)

        # Build period totals by month from the same rows used for the summary.
        monthly: dict[str, dict] = {}
        for row in rows:
            try:
                transaction_day = date.fromisoformat(str(row["transaction_date"])[:10])
            except (KeyError, TypeError, ValueError):
                continue
            month_key = transaction_day.strftime("%Y-%m")
            bucket = monthly.setdefault(month_key, {"month": month_key, "income": Decimal("0"), "expenses": Decimal("0"), "transaction_count": 0})
            amount = Decimal(str(row.get("amount") or 0))
            if row.get("kind") == "income":
                bucket["income"] += amount
            elif row.get("kind") == "expense":
                bucket["expenses"] += amount
            bucket["transaction_count"] += 1
        monthly_breakdown = [
            {
                "month": key,
                "income": format(value["income"], ".2f"),
                "expenses": format(value["expenses"], ".2f"),
                "net_cash_flow": format(value["income"] - value["expenses"], ".2f"),
                "transaction_count": value["transaction_count"],
            }
            for key, value in sorted(monthly.items())
        ]

        budgets = self.budgets.list_for_user(user_id)
        goals = self.savings.list_for_user(user_id)
        if start and end:
            matching_month_keys = _month_keys_inclusive(start, end)
        else:
            matching_month_keys = {str(item.get("month", ""))[:7] for item in budgets}
        active_budgets = [
            budget for budget in budgets
            if str(budget.get("month", ""))[:7] in matching_month_keys
            and (not category or str(budget.get("category", "")).casefold() == category.casefold())
        ]
        message_lower = message.casefold()
        relevant_budgets = active_budgets if ("budget" in message_lower or category) else active_budgets[:10]

        monthly_category_spend: dict[tuple[str, str], Decimal] = {}
        for row in period_rows:
            if row.get("kind") != "expense":
                continue
            try:
                transaction_day = date.fromisoformat(str(row["transaction_date"])[:10])
            except (KeyError, TypeError, ValueError):
                continue
            key = (transaction_day.strftime("%Y-%m"), str(row.get("category") or "Other"))
            monthly_category_spend[key] = monthly_category_spend.get(key, Decimal("0")) + Decimal(str(row.get("amount") or 0))

        budget_analysis = []
        for budget in relevant_budgets:
            month_key = str(budget.get("month", ""))[:7]
            budget_category = str(budget.get("category") or "Other")
            limit = Decimal(str(budget.get("monthly_limit") or 0))
            spent = monthly_category_spend.get((month_key, budget_category), Decimal("0"))
            budget_analysis.append({
                "month": month_key,
                "category": budget_category,
                "limit": format(limit, ".2f"),
                "spent": format(spent, ".2f"),
                "remaining": format(limit - spent, ".2f"),
                "utilization_percent": format((spent / limit * 100) if limit > 0 else Decimal("0"), ".1f"),
            })

        relevant_goals = goals if any(word in message_lower for word in ("goal", "save", "saving")) else goals[:5]
        goal_analysis = []
        for goal in relevant_goals:
            target = Decimal(str(goal.get("target_amount") or 0))
            saved = Decimal(str(goal.get("saved_amount") or 0))
            goal_analysis.append({
                "name": goal.get("name"),
                "target_amount": format(target, ".2f"),
                "saved_amount": format(saved, ".2f"),
                "remaining_to_target": format(max(target - saved, Decimal("0")), ".2f"),
                "progress_percent": format(min(saved / target * 100, Decimal("100")) if target > 0 else Decimal("0"), ".1f"),
            })

        data_notes = [
            "Figures use only transactions stored in this user's Nemo account and matching the selected period.",
            "The selected period is determined by the backend from the user's wording; do not replace it with the current month.",
            "Period boundaries are inclusive and dates use the Asia/Kolkata timezone.",
            "A calculated remaining amount/net cash flow is period income minus period expenses, not a live bank balance.",
            "Statement-imported transactions are included only after the user confirms the import.",
            "An entered monthly income estimate is distinguished from recorded income transactions.",
            "Transaction retrieval uses database-side date filters and pagination; it is not capped to the latest 1,000 rows for chat retrieval.",
        ]
        if not rows:
            data_notes.append("No matching transactions were found for the selected period and category. Do not invent figures or substitute another period.")
        if len(rows) > 75:
            data_notes.append(f"The context includes the first 75 matching transaction examples out of {len(rows)}; summary totals use all matching records.")

        return {
            "period": {
                "label": period["label"],
                "type": period["type"],
                "start": start.isoformat() if start else None,
                "end": end.isoformat() if end else None,
                "timezone": "Asia/Kolkata",
            },
            "currency": profile.get("currency", "INR"),
            "scope_category": category,
            "summary": summary,
            "monthly_breakdown": monthly_breakdown,
            "budgets": relevant_budgets,
            "budget_analysis": budget_analysis,
            "savings_goals": relevant_goals,
            "savings_goal_analysis": goal_analysis,
            "matching_transactions": rows[:75],
            "matching_transactions_returned": min(len(rows), 75),
            "matching_transactions_total": len(rows),
            "data_notes": data_notes,
        }
