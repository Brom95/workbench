#!/usr/bin/env bash
# install-extension.sh - the workbench extension as an installed, declared package of the agent home.
#
#   ./install-extension.sh [--agent-dir=<dir>] [--repo-dir=<dir>] [--pi=<program>] [--check] [--force] [--help]
#
# What it promises:
#   * the package directory it writes is <agent-dir>/packages/pi-workbench, holding the manifest, the unit's
#     source files, the skills the manifest declares and the measures the measure tool of an installed copy runs -
#     the same bytes this checkout ships, so an installed copy can be checked against its source and loaded on its
#     own, and a measure taken on it is taken from files this installer wrote;
#   * .installed-record holds `installedPath<TAB>sha256<TAB>sourcePath` for every file this installer wrote, so
#     a session that finds a defect in an installed copy knows the checkout the fix belongs to;
#   * the harness is asked to declare the installed package, and a declaration resolving to this checkout is
#     removed - a machine that loads the checkout has no installed copy to check, retire, or update;
#   * --check answers installed / differs / missing and declared / not declared, writes nothing, and exits
#     non-zero when a copy differs, is missing, is undeclared, or still resolves to this checkout;
#   * an install over an edited copy is refused without --force, and with it the shipped bytes win;
#   * the rule lines this checkout names for the workbench's own skills and tools are ensured in the machine's
#     own rules text at <agent-dir>/MACHINE_RULES.md; the reader's RULES.md is never written by this installer:
#     only the missing ones are appended, no line of that file is rewritten or removed, and the counts are said;
#     a line that sends a run to a skill names the path of that skill's file, and a list holding one that does not
#     is refused before anything is written;
#   * a file this installer wrote and this run no longer ships is retired by name; a file it never wrote is
#     kept and named as not its own.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AGENT_DIR="${PI_CONFIG_DIR:-$HOME/.pi/agent}"
REPO_DIR="${HERE}"
PI_BIN="pi"
PACKAGE_NAME="pi-workbench"
CHECK=0
FORCE=0

usage() { sed -n "2,24p" "${BASH_SOURCE[0]}" | sed "s/^# \{0,1\}//"; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --agent-dir) [[ $# -ge 2 ]] || { printf "ERROR: --agent-dir needs a value\n" >&2; exit 2; }; AGENT_DIR="$2"; shift 2 ;;
    --agent-dir=*) AGENT_DIR="${1#--agent-dir=}"; shift ;;
    --repo-dir) [[ $# -ge 2 ]] || { printf "ERROR: --repo-dir needs a value\n" >&2; exit 2; }; REPO_DIR="$2"; shift 2 ;;
    --repo-dir=*) REPO_DIR="${1#--repo-dir=}"; shift ;;
    --pi) [[ $# -ge 2 ]] || { printf "ERROR: --pi needs a value\n" >&2; exit 2; }; PI_BIN="$2"; shift 2 ;;
    --pi=*) PI_BIN="${1#--pi=}"; shift ;;
    --check) CHECK=1; shift ;;
    --force) FORCE=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) printf "ERROR: unknown argument: %s\n" "$1" >&2; usage >&2; exit 2 ;;
  esac
done

PKG="${AGENT_DIR}/packages/${PACKAGE_NAME}"
RECORD="${PKG}/.installed-record"
RULES_SOURCE="${REPO_DIR}/rules/skill-and-tool-rules.md"
# A line an earlier change wrote into the live machine rules text and this checkout no longer carries is
# named in rules/retired-rule-lines.md (row 1.2 of the-codemode-description-stands-in-the-rules-alone). The
# `> ` prefix keeps it out of named_rule_lines, which reads only lines starting with "- ".
RULES_RETIRE_SOURCE="${REPO_DIR}/rules/retired-rule-lines.md"
MACHINE_RULES_FILE="${AGENT_DIR}/MACHINE_RULES.md"
MANIFEST_NAME="$(sed -n 's/.*"name": "\([^"]*\)".*/\1/p' "${REPO_DIR}/package.json" | head -1)"
# The npm name may carry a scope (@brom95/pi-workbench); the package directory this installer writes is the
# unscoped basename, so the check compares the basename, not the full scoped name.
MANIFEST_BASENAME="${MANIFEST_NAME#@*/}"
if [[ "${MANIFEST_BASENAME}" != "${PACKAGE_NAME}" ]]; then
  printf "ERROR: %s declares the package name %s, and this installer writes %s\n" "${REPO_DIR}/package.json" "${MANIFEST_NAME:-nothing}" "${PACKAGE_NAME}" >&2
  exit 1
fi

# What this checkout ships into the package: the manifest, the source files the entry point loads, every file
# under the skills directory the manifest declares, and every measure script the measure tool can run together with
# the files under the measure directory those scripts start. No rules text is shipped - the machine's rules stand in
# the two watched texts at the agent home, the reader's RULES.md and the machine's MACHINE_RULES.md - and a copy an
# older install left behind is retired by name.
# A file not named here is not this installer's to install, and a recorded destination not named here is a
# leftover of an older run.
collect_shipped() {
  # No rules text is shipped: the machine's rules stand in one file at the agent home (row 2.1 of
  # the-rules-file-is-one-file-in-the-agent-home), and an installed package that carried a copy of them has that copy retired by name.
  local out=(package.json units/workbench/index.ts units/workbench/kernel.js units/workbench/journal.js units/workbench/discovery.ts units/workbench/openspec-core.js units/workbench/unit-support-core.js units/workbench/background-work.js units/workbench/cell-options.js units/workbench/standing-prompt.js units/workbench/declaration-carrier.js)
  if [[ -d "${REPO_DIR}/skills" ]]; then
    while IFS= read -r rel; do out+=("skills/${rel#./}"); done < <(cd "${REPO_DIR}/skills" && find . -type f | sort)
  fi
  # Row 1.1 of the-repl-door-is-wired-and-the-run-reaches-it: the door a repl session is handed runs the vendored
  # REPL, so the installed copy carries the runtime under units/workbench/repl/ - the same bytes this checkout ships,
  # the child process the runtime spawns sitting beside the module that spawns it.
  if [[ -d "${REPO_DIR}/units/workbench/repl" ]]; then
    while IFS= read -r rel; do out+=("units/workbench/repl/${rel#./}"); done < <(cd "${REPO_DIR}/units/workbench/repl" && find . -type f | sort)
  fi
  # Row 1.2 of the-machine-stops-measuring-its-runs: the unit registers no measure tool, so the package carries no
  # measure directory. What an installed copy holds under measure/ is retired by name further down this file.
  printf '%s\n' "${out[@]}"
}
mapfile -t SHIPPED < <(collect_shipped)

# The rule lines this checkout names for the workbench's own skills and tools (rules/skill-and-tool-rules.md).
# They are written INTO the machine's own rules text (MACHINE_RULES.md at the agent home), the block the machine
# composes for every request; the reader's own RULES.md is not this installer's to write. The list itself is not a
# rules text a run is greeted with, and no part of the extension reads it.
named_rule_lines() {
  [[ -f "${RULES_SOURCE}" ]] || return 0
  while IFS= read -r line; do [[ "${line}" == "- "* ]] && printf '%s\n' "${line}"; done < "${RULES_SOURCE}"
}

ensure_rule_lines() {
  local added=0 stood=0 line
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    if [[ -f "${MACHINE_RULES_FILE}" ]] && grep -Fxq -- "${line}" "${MACHINE_RULES_FILE}"; then stood=$((stood + 1)); continue; fi
    [[ -f "${MACHINE_RULES_FILE}" ]] || : > "${MACHINE_RULES_FILE}"
    [[ -s "${MACHINE_RULES_FILE}" && "$(tail -c 1 "${MACHINE_RULES_FILE}")" != "" ]] && printf '\n' >> "${MACHINE_RULES_FILE}"
    printf '%s\n' "${line}" >> "${MACHINE_RULES_FILE}"
    added=$((added + 1))
  done < <(named_rule_lines)
  printf 'rules: %d added, %d already standing  (%s)\n' "${added}" "${stood}" "${MACHINE_RULES_FILE}"
}

missing_rule_lines() {
  local missing=0 line
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    if [[ -f "${MACHINE_RULES_FILE}" ]] && grep -Fxq -- "${line}" "${MACHINE_RULES_FILE}"; then continue; fi
    missing=$((missing + 1))
  done < <(named_rule_lines)
  printf '%s' "${missing}"
}

# The lines this checkout retires (rules/retired-rule-lines.md), each stored with a `> ` prefix so the list of
# lines to ensure never reads it.
retired_rule_lines() {
  [[ -f "${RULES_RETIRE_SOURCE}" ]] || return 0
  while IFS= read -r line; do [[ "${line}" == "> "* ]] && printf '%s\n' "${line#> }"; done < "${RULES_RETIRE_SOURCE}"
}

# Row 1.2 of the-codemode-description-stands-in-the-rules-alone, on the reader's word of 2026-12-02 that the tool
# catalog and the shell name leave the standing text ("bash leaves the rules"): a retired line is taken out of the
# live machine rules text, every other line of that text keeping its bytes and its place. The reader's own rules
# text is never opened here.
retire_rule_lines() {
  local removed=0 line tmp rc
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    [[ -f "${MACHINE_RULES_FILE}" ]] || continue
    grep -Fxq -- "${line}" "${MACHINE_RULES_FILE}" || continue
    tmp="${MACHINE_RULES_FILE}.retire"
    # grep -Fxv exits 1 when the inverted selection comes back empty - the retired line stood alone in the text
    # and the removal left nothing behind, which is the line gone, not a failure. Only a real error (exit 2)
    # leaves it standing. Row 2.2 of the-installer-retires-the-last-line-of-the-live-text.
    rc=0
    grep -Fxv -- "${line}" "${MACHINE_RULES_FILE}" > "${tmp}" || rc=$?
    if [[ ${rc} -gt 1 ]]; then rm -f "${tmp}"; continue; fi
    cat "${tmp}" > "${MACHINE_RULES_FILE}"
    rm -f "${tmp}"
    removed=$((removed + 1))
    printf '          retired %s\n' "${line:0:110}"
  done < <(retired_rule_lines)
  printf 'rules: %d retired  (%s)\n' "${removed}" "${MACHINE_RULES_FILE}"
}

retired_rule_lines_standing() {
  local count=0 line
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    [[ -f "${MACHINE_RULES_FILE}" ]] || continue
    if grep -Fxq -- "${line}" "${MACHINE_RULES_FILE}"; then count=$((count + 1)); fi
  done < <(retired_rule_lines)
  printf '%s' "${count}"
}

# Row 3.1 of 2026-12-02-code-rules-gathered-into-one-skill-the-machine-names, on the reader's word of 2026-12-02 that
# the paths to the skills are stated fully: a line of the list that sends a run to a skill names the file a run
# opens. A line naming a skill by its bare name is refused - a route a run follows reaches a file, not a guess.
route_lines_without_a_skill_path() {
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    [[ "${line}" != *[Ss]kill* ]] && continue
    [[ "${line}" == *SKILL.md* ]] && continue
    printf '%s\n' "${line}"
  done < <(named_rule_lines)
}

# Row: align the installer with the structure of the skills - a route line sends a run to a skill the checkout must
# ship. A line routing a run to a skill this checkout does not hold writes a route no run can follow; the install
# refuses it before it writes anything, the same as a line naming a skill by a bare name.
route_lines_naming_a_skill_not_shipped() {
  local line name
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    if [[ "${line}" =~ skills/([^/]+)/SKILL[.]md ]]; then
      name="${BASH_REMATCH[1]}"
      [[ -f "${REPO_DIR}/skills/${name}/SKILL.md" ]] || printf '%s\n' "${line}"
    fi
  done < <(named_rule_lines)
}

sha_of() { sha256sum "$1" | cut -d' ' -f1; }

record_note() {
  local dest="$1" src="$2"
  local tmp="${RECORD}.tmp.$$"
  if [[ -f "${RECORD}" ]]; then
    awk -F'\t' -v d="${dest}" '$1 != d' "${RECORD}" > "${tmp}"
  else
    : > "${tmp}"
  fi
  printf '%s\t%s\t%s\n' "${dest}" "$(sha_of "${dest}")" "${src}" >> "${tmp}"
  mv "${tmp}" "${RECORD}"
}

# pi list prints the source it declared and the directory it resolves to under it. Measured 2026-11-27: pi remove
# rejects the printed relative source with "No matching package found" and accepts the resolved directory, so the
# resolved directory is what this installer hands to it.
declared_checkout_of() {
  local want="$1"
  while IFS= read -r line; do
    if [[ "${line}" == "    "* ]]; then
      local resolved="${line#    }"
      if [[ "${resolved}" == "${want}"* ]]; then printf '%s\n' "${resolved}"; return 0; fi
    fi
  done < <("${PI_BIN}" list 2>/dev/null || true)
  return 1
}

declares_checkout_now() { "${PI_BIN}" list 2>/dev/null | grep -q "${REPO_DIR}"; }

declares_pkg=0
if "${PI_BIN}" list 2>/dev/null | grep -q "${PKG}"; then declares_pkg=1; fi

if [[ "${CHECK}" == 1 ]]; then
  bad=0
  for rel in "${SHIPPED[@]}"; do
    src="${REPO_DIR}/${rel}"; dest="${PKG}/${rel}"
    if [[ ! -e "${dest}" ]]; then printf '%-9s %s\n' "missing" "${dest}"; bad=1; continue; fi
    if cmp -s "${src}" "${dest}"; then printf '%-9s %s\n' "installed" "${dest}"
    else printf '%-9s %s  (not the bytes this checkout ships)\n' "differs" "${dest}"; bad=1; fi
  done
  if [[ "${declares_pkg}" == 1 ]]; then printf '%-9s %s\n' "declared" "${PKG}"; else printf '%-9s %s\n' "not declared" "${PKG}"; bad=1; fi
  if declares_checkout_now; then printf '%-9s %s  (the machine still declares this checkout)\n' "checkout" "${REPO_DIR}"; bad=1; fi
  printf 'rules: %s missing, %s retired lines still standing  (%s)\n' "$(missing_rule_lines)" "$(retired_rule_lines_standing)" "${MACHINE_RULES_FILE}"
  if [[ "$(retired_rule_lines_standing)" != 0 ]]; then bad=1; fi
  routes_out="$(route_lines_without_a_skill_path)"
  if [[ -n "${routes_out}" ]]; then
    printf '%-9s %s\n' "no path" "a named rule sends a run to a skill without naming the file a run opens"; bad=1
    while IFS= read -r line; do [[ -n "${line}" ]] && printf '          %s\n' "${line:0:110}"; done <<< "${routes_out}"
  fi
  routes_not_shipped="$(route_lines_naming_a_skill_not_shipped)"
  if [[ -n "${routes_not_shipped}" ]]; then
    printf '%-9s %s\n' "no skill" "a named rule sends a run to a skill this checkout does not ship"; bad=1
    while IFS= read -r line; do [[ -n "${line}" ]] && printf '          %s\n' "${line:0:110}"; done <<< "${routes_not_shipped}"
  fi
  settings_check="$(node "${REPO_DIR}/install-settings.mjs" --agent-dir "${AGENT_DIR}" --check || true)"
  printf '%s\n' "${settings_check}"
  case "${settings_check}" in
    *"settings wrong"*|*"not readable json"*) bad=1 ;;
  esac
  exit "${bad}"
fi

# A list whose route line names a skill by a bare name writes a route no run can follow: the install refuses it
# before it writes anything.
while IFS= read -r line; do
  [[ -z "${line}" ]] && continue
  printf 'ERROR: a named rule sends a run to a skill without naming the file a run opens (%s):\n%s\n' "${RULES_SOURCE}" "${line}" >&2
  exit 1
done < <(route_lines_without_a_skill_path)

# A list whose route line sends a run to a skill this checkout does not ship writes a route no run can follow: the
# install refuses it before it writes anything.
while IFS= read -r line; do
  [[ -z "${line}" ]] && continue
  printf 'ERROR: a named rule sends a run to a skill this checkout does not ship (%s):\n%s\n' "${RULES_SOURCE}" "${line}" >&2
  exit 1
done < <(route_lines_naming_a_skill_not_shipped)

for rel in "${SHIPPED[@]}"; do
  src="${REPO_DIR}/${rel}"; dest="${PKG}/${rel}"
  if [[ ! -f "${src}" ]]; then printf "ERROR: this checkout declares %s and does not hold it\n" "${rel}" >&2; exit 1; fi
  if [[ -e "${dest}" ]] && ! cmp -s "${src}" "${dest}"; then
    if [[ "${FORCE}" == 1 ]]; then
      printf '%-9s %s  (the installed bytes were replaced with what this checkout ships)\n' "differs" "${dest}"
    else
      printf '%-9s %s  (not the bytes this checkout ships; --force installs them, this run writes nothing)\n' "differs" "${dest}" >&2
      exit 1
    fi
  fi
  mkdir -p "$(dirname "${dest}")"
  cp "${src}" "${dest}"
  record_note "${dest}" "${src}"
  printf '%-9s %s  (from %s)\n' "installed" "${dest}" "${src}"
done

shipped_holds() { local want="$1"; for rel in "${SHIPPED[@]}"; do [[ "${PKG}/${rel}" == "${want}" ]] && return 0; done; return 1; }
if [[ -f "${RECORD}" ]]; then
  while IFS=$'\t' read -r dest _sha _src; do
    [[ -z "${dest}" ]] && continue
    [[ "${dest}" == "${PKG}/"* ]] || continue
    if shipped_holds "${dest}"; then continue; fi
    if [[ -e "${dest}" ]]; then
      rm "${dest}"
      printf '%-9s %s  (this installer wrote it, this run does not ship it)\n' "retired" "${dest}"
    fi
    tmp="${RECORD}.tmp.$$"; awk -F'\t' -v d="${dest}" '$1 != d' "${RECORD}" > "${tmp}"; mv "${tmp}" "${RECORD}"
  done < "${RECORD}"
fi

# Row 2.1 of the-specs-stop-ordering-readings-the-machine-no-longer-runs: a file retired above leaves its
# directory standing when this run ships no name under it - an empty directory under the installed copy is the
# shell of a retired name (measure/ and skills/<retired>/ are what an older install left behind), and the
# installer removes it. find walks with -depth, so a directory emptied by this pass is visited after its empty
# children are gone and removed with the pass that emptied them; a directory holding any file is never touched.
find "${PKG}" -mindepth 1 -depth -type d -empty -print -delete | while IFS= read -r empty_dir; do
  printf '%-9s %s  (empty after its retired names left)\n' "retired" "${empty_dir}"
done

for dir_in_units in units skills measure; do  # measure stays in the list: it names what an older install left behind, so it can be retired
  [[ -d "${PKG}/${dir_in_units}" ]] || continue
  while IFS= read -r file; do
    grep -qF "${file}" "${RECORD}" 2>/dev/null && continue
    printf '%-9s %s  (no record line claims it, so this installer leaves it standing)\n' "kept" "${file}"
  done < <(find "${PKG}/${dir_in_units}" -type f | sort)
done

old="$(declared_checkout_of "${REPO_DIR}" || true)"
if [[ -n "${old}" ]]; then
  "${PI_BIN}" remove "${old}" >/dev/null 2>&1 || true
  if declares_checkout_now; then
    printf '%-9s %s  (the harness still resolves a declaration to this checkout; the removal did not take)\n' "declaration:" "still declared ${old}" >&2
    exit 1
  fi
  printf '%-9s %s  (the harness now loads the installed package instead)\n' "declaration:" "removed ${old}"
fi
if [[ "${declares_pkg}" == 1 ]]; then
  printf '%-9s %s  (the harness already names it)\n' "declaration:" "declared ${PKG}"
else
  "${PI_BIN}" install "${PKG}" >/dev/null 2>&1 || true
  printf '%-9s %s\n' "declaration:" "declared ${PKG}"
fi

# Row 1.2: the lines this checkout retires leave the live text before the lines it names are ensured, so one
# install ends with the list the checkout holds and nothing else standing from an older shape of it.
retire_rule_lines
ensure_rule_lines

# Row 3.5 of the-system-prompt-holds-rules-not-tool-or-skill-lists: the settings that leave the script door the only
# declaration. The step writes only what is missing or stands wrong and says its counts; a setting the reader wrote
# stands untouched.
settings_out="$(node "${REPO_DIR}/install-settings.mjs" --agent-dir "${AGENT_DIR}" || true)"
printf '%s\n' "${settings_out}"
case "${settings_out}" in
  *"not readable json"*)
    printf 'ERROR: the settings step wrote nothing (%s)\n' "${AGENT_DIR}/settings.json" >&2
    exit 1
    ;;
esac

printf 'package: %s\nrecord: %s\n' "${PKG}" "${RECORD}"
