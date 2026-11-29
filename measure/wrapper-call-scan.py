#!/usr/bin/env python3
"""Read one pi session record when every tool call goes through one wrapper.

In codemode-only mode the model is shown one tool: the wrapper script. The doors it really called - the
project's own, the shell, the reader's question door - live inside the script text, so a reading that counts
the outer calls prints one bucket and concludes that the project's doors were never touched. This reading
goes inside: it counts the doors called inside the scripts, names the scripts that died and the error each
died on, and puts the time each script held the run next to the doors it carried.

    measure/wrapper-call-scan.py SESSION.jsonl [--top 12] [--show-failures]

Reads only. Writes nothing.
"""

import argparse
import json
import os
import re
import sys
from collections import Counter
from datetime import datetime

INNER_CALL = re.compile(r"\btools\.([A-Za-z_][A-Za-z0-9_]*)\s*\(")
SCRIPT_ERROR = re.compile(r"Script error:\s*(.{0,90})", re.S)
WRAPPER = 'codemode'


def read_entries(path):
    """Yield the session's own entries; a line that is not JSON is named and skipped."""
    try:
        with open(path, encoding='utf-8', errors='replace') as handle:
            for number, line in enumerate(handle, 1):
                line = line.strip()
                if not line:
                    continue
                try:
                    yield json.loads(line)
                except ValueError:
                    print(f'line {number} is not JSON and was skipped', file=sys.stderr)
    except OSError as error:
        raise SystemExit(f'the session record could not be read: {error}') from error


def blocks_of(message):
    content = message.get('content')
    if isinstance(content, str):
        return [{'type': 'text', 'text': content}]
    if isinstance(content, list):
        return [block for block in content if isinstance(block, dict)]
    return []


def result_text(message):
    parts = []
    for block in blocks_of(message):
        text = block.get('text') or block.get('content') or ''
        if isinstance(text, list):
            text = json.dumps(text)
        parts.append(str(text))
    return '\n'.join(parts)


# Rows 1.1-1.3 of the-machine-counts-how-its-runs-fail: a death is reported under one of a fixed set of
# class names, in the order listed here, so two readings of two windows can be compared; the tail of the
# waiting is printed as seconds beside the total; and several session records are answered day by day
# rather than blended into one total.
DEATH_CLASSES = (
    ("script did not parse", re.compile(r"SyntaxError|Expected .*? but found|did not parse|invalid syntax", re.I)),
    ("script ran and faulted", re.compile(r"TypeError|ReferenceError|RangeError|is not a function|is not defined|not a function", re.I)),
    ("tool refused the argument", re.compile(r"Validation failed|refused|must be a string|no file matches|Invalid argument", re.I)),
    ("call cancelled or cut by its bound", re.compile(r"timeout:|timed out|killed|cancelled|canceled|abort", re.I)),
    ("edit changed nothing", re.compile(r"oldText was not found|Edit target not found|nothing was replaced|changed nothing|no match", re.I)),
)
UNCLASSIFIED = "unclassified"
DEFAULT_SLOW_BOUND_SECONDS = 60.0


def death_class(text):
    for name, pattern in DEATH_CLASSES:
        if pattern.search(text or ""):
            return name
    return UNCLASSIFIED


def empty_stats():
    return {
        "files": [],
        "outer": Counter(),
        "inner": Counter(),
        "inner_died": Counter(),
        "classes": Counter(),
        "class_examples": {},
        "durations": [],
        "calls": 0,
        "wrapper_calls": 0,
        "wrapper_died": 0,
        "seconds": 0.0,
        "tokens": Counter(),
        "windows": [],
    }


def merge(stats, other):
    for key in ("outer", "inner", "inner_died", "classes", "tokens"):
        stats[key].update(other[key])
    for name, examples in other["class_examples"].items():
        stats["class_examples"].setdefault(name, []).extend(examples)
    stats["files"].extend(other["files"])
    stats["durations"].extend(other["durations"])
    for key in ("calls", "wrapper_calls", "wrapper_died"):
        stats[key] += other[key]
    stats["seconds"] += other["seconds"]
    stats["windows"].extend(other["windows"])
    return stats


def collect(path):
    stats = empty_stats()
    stats["files"].append(path)
    in_window = {"calls": 0, "died": 0, "tokens": Counter()}
    script_of = {}

    for entry in read_entries(path):
        message = entry.get("message") or entry
        role = message.get("role")
        usage = message.get("usage") or {}
        for key in ("input", "output", "cacheRead", "cacheWrite"):
            value = usage.get(key) or 0
            stats["tokens"][key] += value
            in_window["tokens"][key] += value

        if role == "user":
            text = " ".join(block.get("text", "") for block in blocks_of(message)).strip()
            if text:
                stats["windows"].append(in_window)
                in_window = {"calls": 0, "died": 0, "tokens": Counter()}
        elif role == "assistant":
            for block in blocks_of(message):
                if block.get("type") != "toolCall":
                    continue
                name = block.get("name", "?")
                stats["outer"][name] += 1
                stats["calls"] += 1
                in_window["calls"] += 1
                if name != WRAPPER:
                    continue
                stats["wrapper_calls"] += 1
                source = json.dumps(block.get("arguments") or {})
                doors = INNER_CALL.findall(source)
                for door in doors:
                    stats["inner"][door] += 1
                script_of[block.get("id", "")] = doors
        elif role == "toolResult":
            call_id = message.get("toolCallId", "")
            if message.get("toolName") != WRAPPER or call_id not in script_of:
                continue
            duration = (message.get("durationMs") or 0) / 1000.0
            stats["seconds"] += duration
            stats["durations"].append(duration)
            doors = script_of[call_id]
            if message.get("isError"):
                stats["wrapper_died"] += 1
                in_window["died"] += 1
                found = SCRIPT_ERROR.search(result_text(message))
                raw = found.group(1) if found else result_text(message)
                label = " ".join(raw.split())[:90]
                name = death_class(label)
                stats["classes"][name] += 1
                stats["class_examples"].setdefault(name, []).append((label, doors))
                for door in doors:
                    stats["inner_died"][door] += 1
    stats["windows"].append(in_window)
    return stats


# Row 1.3 of the-tool-surface-answers-its-own-failures: the two classes that change answers are counted again
# over records that carry the mechanisms beside them, so the comparison of before and after is a reading
# anyone can re-run rather than a memory of a session. The wrapper's own prefix marks a script that never
# started; the workbench line beside such an answer marks a record that holds the mechanism.
# The advice is one block the workbench appends at the end of the answer, so the reading looks for a block that
# starts with the line: a record that merely quotes the phrase - a file listing read back, a test fixture, this
# change's own text - is not an advised death. Measured 2026-11-29: a reading that matched the phrase anywhere
# counted one living answer in this session's own record as advised.
ADVICE_MARK = "workbench: the script never parsed"
PARSE_DEATH = re.compile(
    r"Script error:[\s\S]{0,400}?(SyntaxError|Unexpected token|Unexpected identifier|expected .*? but found|did not parse|invalid syntax)",
    re.I,
)
SHAPE_REFUSAL = re.compile(
    r"Validation failed for tool|stands at both levels|arrived at the top level|an action's own arguments belong under args"
)


def mechanism_counts(path):
    wrapper_calls = 0
    never_parsed = 0
    advised = 0
    shape_refusals = 0
    for entry in read_entries(path):
        message = entry.get("message") if isinstance(entry, dict) else None
        if not isinstance(message, dict) or message.get("role") != "toolResult":
            continue
        text = result_text(message)
        if message.get("toolName") == "codemode":
            wrapper_calls += 1
            if PARSE_DEATH.search(text):
                never_parsed += 1
                # The advice is its own block appended at the end of the answer, so only a block that starts
                # with the line counts. A record that merely quotes the line - a file listing read back, a
                # fixture, this change's own text - is not an advised death: measured 2026-11-29, a reading
                # that matched the phrase anywhere counted one living answer in this session's own record.
                if any(str(block.get("text") or block.get("content") or "").lstrip().startswith(ADVICE_MARK)
                       for block in blocks_of(message)):
                    advised += 1
        if SHAPE_REFUSAL.search(text):
            shape_refusals += 1
    return {
        "file": path,
        "wrapper_calls": wrapper_calls,
        "scripts_never_parsed": never_parsed,
        "scripts_never_parsed_advised": advised,
        "shape_refusals": shape_refusals,
    }


def day_of(path):
    """The day a record belongs to: the date its own file name carries, else the day it was written."""
    named = re.match(r"(\d{4}-\d{2}-\d{2})", os.path.basename(path))
    if named:
        return named.group(1)
    return datetime.fromtimestamp(os.path.getmtime(path)).strftime("%Y-%m-%d")


def report(stats, top, show_failures, slow_bound, label=""):
    print(f"day {label} " if label else (f"file: {stats['files'][0]}" if len(stats["files"]) == 1 else f"{len(stats['files'])} records"))
    print(f"tool calls the model made: {stats['calls']}  of which the wrapper: {stats['wrapper_calls']}  (this day)" if label
          else f"tool calls the model made: {stats['calls']}  of which the wrapper: {stats['wrapper_calls']}")
    for name, count in stats["outer"].most_common(top):
        if name != WRAPPER:
            print(f"  outside the wrapper: {name} {count}")
    print(f"door calls read out of the wrapper scripts: {sum(stats['inner'].values())}")
    for name, count in stats["inner"].most_common(top):
        print(f"  {name:<22} {count:>4}   in scripts that died: {stats['inner_died'].get(name, 0)}")
    rate = f"  ({100.0 * stats['wrapper_died'] / stats['wrapper_calls']:.1f}%)" if stats["wrapper_calls"] else ""
    print(f"wrapper scripts that died: {stats['wrapper_died']} of {stats['wrapper_calls']}{rate}")
    # Row 1.1: the deaths are named by class, in the order DEATH_CLASSES lists them, and a death no class
    # covers is printed under its own name rather than dropped.
    print("deaths by class:")
    for name in [entry[0] for entry in DEATH_CLASSES] + [UNCLASSIFIED]:
        count = stats["classes"].get(name, 0)
        if not count:
            continue
        print(f"  {count:>3}  {name}")
    if show_failures:
        for name in [entry[0] for entry in DEATH_CLASSES] + [UNCLASSIFIED]:
            for label_text, doors in stats["class_examples"].get(name, []):
                print(f"  {name}: {label_text}  doors: {', '.join(sorted(set(doors))) or 'none'}")
    print(f"wrapper wall time: {stats['seconds']:.0f}s total")
    # Row 1.2: the tail of the waiting, as numbers - the seconds held by calls over the bound named here,
    # the longest call, and its share of what the run waited inside tools.
    slow = [duration for duration in stats["durations"] if duration > slow_bound]
    held = sum(slow)
    longest = max(stats["durations"]) if stats["durations"] else 0.0
    share = (100.0 * longest / stats["seconds"]) if stats["seconds"] > 0 else 0.0
    print(f"the tail of the waiting (over {slow_bound:.0f} s, --slow-bound): {len(slow)} call(s) holding {held:.0f}s of {stats['seconds']:.0f}s")
    print(f"  the tail holds {(100.0 * held / stats['seconds']) if stats['seconds'] > 0 else 0.0:.0f}% of what the run waited inside tools")
    print(f"  longest call: {longest:.1f}s  ({share:.0f}% of the wrapper wall time)")
    print("tokens: " + "  ".join(f"{key} {stats['tokens'][key]}" for key in ("input", "output", "cacheRead", "cacheWrite")))
    print("windows between reader messages: calls, died, cache read")
    for window in stats["windows"]:
        print(f"  {window['calls']:>4} calls, {window['died']:>2} died, cacheRead {window['tokens']['cacheRead']}")


def json_window(path):
    """One record as data: what it cost, what died, and under which class."""
    stats = collect(path)
    return {
        "record": os.path.basename(path),
        "day": day_of(path),
        "sessions": len(stats["files"]),
        "calls": stats["calls"],
        "wrapper_calls": stats["wrapper_calls"],
        "wrapper_died": stats["wrapper_died"],
        "inner": dict(stats["inner"]),
        "classes": dict(stats["classes"]),
        "seconds": round(stats["seconds"], 1),
    }


def main():
    doc = __doc__ or ""
    parser = argparse.ArgumentParser(description=doc.splitlines()[0] if doc else "")
    parser.add_argument("session", nargs="+", help="one or more pi session JSONL files; several are answered day by day")
    parser.add_argument("--top", type=int, default=12, help="how many names to print per section")
    parser.add_argument("--show-failures", action="store_true", help="print every death under its class")
    parser.add_argument("--slow-bound", type=float, default=DEFAULT_SLOW_BOUND_SECONDS,
                        help="the bound a call must exceed to count as the tail of the waiting, in seconds")
    # Row 1.4 of the-standing-rules-block-is-placed-and-counted: a comparison of two windows has to be made by
    # another reading, so the numbers are also answerable as data - one window per record, in the order named.
    parser.add_argument("--json", action="store_true", help="answer each record as one JSON object instead of printed lines")
    # Row 1.3 of the-tool-surface-answers-its-own-failures: the two classes named by that change, per record,
    # answered as data so a later reading can be set beside an earlier one.
    parser.add_argument("--mechanisms", action="store_true",
                        help="count, per record, the wrapper calls whose script never parsed, how many of those answers carry the workbench's advice line, and the calls refused for the shape of their arguments")
    args = parser.parse_args()

    if args.mechanisms:
        records = [mechanism_counts(path) for path in args.session]
        total = {key: sum(record[key] for record in records)
                 for key in ("wrapper_calls", "scripts_never_parsed", "scripts_never_parsed_advised", "shape_refusals")}
        print(json.dumps({"mode": "mechanisms", "records": records, "total": total}, ensure_ascii=False))
        return 0

    if args.json:
        print(json.dumps([json_window(path) for path in args.session]))
        return 0

    if len(args.session) == 1:
        report(collect(args.session[0]), args.top, args.show_failures, args.slow_bound)
        return 0

    # Row 1.3: several records are answered per day, each day with its own call counts and its own class
    # numbers. The days are printed in date order, not in the order the files were named.
    days = {}
    for path in args.session:
        key = day_of(path)
        stats = collect(path)
        days[key] = merge(days[key], stats) if key in days else stats
    for key in sorted(days):
        report(days[key], args.top, args.show_failures, args.slow_bound, label=key)
    return 0


if __name__ == "__main__":
    sys.exit(main())
