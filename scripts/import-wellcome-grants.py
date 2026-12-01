#!/usr/bin/env python3
"""Extract the public Wellcome workbook into the Research Radar data format.

Download the workbook from https://wellcome.org/research-funding/funding-portfolio.
    python3 scripts/import-wellcome-grants.py grants.xlsx --as-of 2026-09-09

Wellcome grant data is licensed under CC BY 4.0. This export selects fields
from the Main Grant List and shortens descriptions to excerpts.
"""

from argparse import ArgumentParser
from datetime import date, timedelta
import json
from math import isfinite
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from zipfile import ZipFile


SOURCE_URL = "https://wellcome.org/research-funding/funding-portfolio"
SHEET_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
FIELDS = {
    "reference": "Internal ID",
    "title": "Title",
    "organisation": "Recipient Org:Name",
    "investigator": "Lead Applicant",
    "programme": "Grant Programme:Title",
    "abstract": "Description",
    "currency": "Currency",
    "amount": "Amount Awarded",
    "start": "Planned Dates:Start Date",
    "end": "Planned Dates:End Date",
    "awardDate": "Award Date",
}


def clean(value):
    if value is None:
        return ""
    return " ".join(str(value).split())


def cell_value(cell, strings):
    kind = cell.get("t")
    if kind == "inlineStr":
        return "".join(node.text or "" for node in cell.iter(SHEET_NS + "t"))
    value = cell.findtext(SHEET_NS + "v")
    if value is None or kind == "e":
        return None
    if kind == "s":
        return strings[int(value)]
    if kind in {"str", "d"}:
        return value
    return float(value)


def sheet_rows(workbook, path, strings):
    with workbook.open(path) as stream:
        for _, row in ET.iterparse(stream, events=("end",)):
            if row.tag != SHEET_NS + "row":
                continue
            yield {
                cell.get("r").rstrip("0123456789"): cell_value(cell, strings)
                for cell in row.findall(SHEET_NS + "c")
            }
            row.clear()


def iso_date(value, origin):
    if value is None or value == "":
        return ""
    if isinstance(value, (int, float)):
        return (origin + timedelta(days=int(value))).isoformat() if value > 0 else ""
    value = clean(value)
    if re.fullmatch(r"[12][0-9]{3}", value):
        return value
    return date.fromisoformat(value[:10]).isoformat()


def excerpt(value, limit):
    text = clean(value)
    if len(text) <= limit:
        return text
    if limit == 0:
        return ""
    beginning = text[: limit - 1].rstrip()
    boundary = beginning.rfind(" ")
    if boundary >= len(beginning) - 30 and boundary > len(beginning) // 2:
        beginning = beginning[:boundary]
    return beginning + "…"


def records_from_workbook(path, abstract_limit):
    with ZipFile(path) as workbook:
        manifest = ET.fromstring(workbook.read("xl/workbook.xml"))
        properties = manifest.find(SHEET_NS + "workbookPr")
        date_1904 = properties is not None and properties.get("date1904") in {"1", "true"}
        origin = date(1904, 1, 1) if date_1904 else date(1899, 12, 30)
        sheets = manifest.findall(f"{SHEET_NS}sheets/{SHEET_NS}sheet")
        sheet = next((entry for entry in sheets if entry.get("name") == "Main Grant List"), None)
        if sheet is None:
            raise ValueError("The workbook has no Main Grant List sheet.")
        relationships = ET.fromstring(workbook.read("xl/_rels/workbook.xml.rels"))
        relation = next(entry for entry in relationships if entry.get("Id") == sheet.get(REL_NS + "id"))
        target = relation.get("Target")
        sheet_path = target.lstrip("/") if target.startswith("/") else "xl/" + target
        strings_xml = ET.fromstring(workbook.read("xl/sharedStrings.xml"))
        strings = ["".join(node.text or "" for node in item.iter(SHEET_NS + "t")) for item in strings_xml]
        rows = sheet_rows(workbook, sheet_path, strings)
        columns = {clean(title): column for column, title in next(rows).items()}
        missing = set(FIELDS.values()) - set(columns)
        if missing:
            raise ValueError("Missing grant columns: " + ", ".join(sorted(missing)))
        field_columns = {key: columns[title] for key, title in FIELDS.items()}
        seen = set()
        for row_number, row in enumerate(rows, start=2):
            if not any(value is not None and value != "" for value in row.values()):
                continue
            values = {key: row.get(column) for key, column in field_columns.items()}
            reference = clean(values["reference"])
            identifier = re.sub(r"[^a-z0-9]+", "-", reference.lower()).strip("-")
            title = clean(values["title"])
            if not identifier or identifier in seen or not title:
                raise ValueError(f"Row {row_number} needs a unique grant identifier and a title.")
            seen.add(identifier)
            record = {"id": identifier, "title": title, "reference": reference}
            for field in ("organisation", "investigator", "programme"):
                value = clean(values[field])
                if value:
                    record[field] = value
            amount = values["amount"]
            if clean(values["currency"]).upper() == "GBP" and isinstance(amount, (int, float)):
                if isfinite(amount) and amount >= 0:
                    record["amount"] = int(amount) if amount % 1 == 0 else amount
            for field in ("start", "end", "awardDate"):
                value = iso_date(values[field], origin)
                if value:
                    record[field] = value
            description = excerpt(values["abstract"], abstract_limit)
            if description:
                record["abstract"] = description
            record["url"] = SOURCE_URL
            yield record


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    parser.add_argument("--as-of", type=date.fromisoformat, required=True, help="End date named on the workbook")
    parser.add_argument("--abstract-limit", type=int, default=210, help="Maximum excerpt length in characters")
    parser.add_argument(
        "--output", type=Path, default=Path(__file__).resolve().parents[1] / "public/funding/wellcome.json"
    )
    args = parser.parse_args()
    if args.abstract_limit < 0:
        parser.error("--abstract-limit must be non-negative")
    records = list(records_from_workbook(args.workbook, args.abstract_limit))
    if not records:
        raise ValueError("The Main Grant List contains no awards.")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.output.parent) as directory:
        pending = Path(directory) / args.output.name
        with pending.open("w", encoding="utf-8") as output:
            output.write('{"asOf":' + json.dumps(args.as_of.isoformat()) + ',"records":[\n')
            output.write(",\n".join(json.dumps(record, ensure_ascii=False, separators=(",", ":")) for record in records))
            output.write("\n]}\n")
        pending.replace(args.output)
    print(f"Imported {len(records):,} Wellcome records to {args.output} ({args.output.stat().st_size:,} bytes).")


if __name__ == "__main__":
    main()
