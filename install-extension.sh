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
#   * the rule lines this checkout names for the workbench's own skills and tools are ensured in <agent-dir>/RULES.md:
#     only the missing ones are appended, no line of that file is rewritten or removed, and the counts are said;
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

usage() { sed -n "2,23p" "${BASH_SOURCE[0]}" | sed "s/^# \{0,1\}//"; }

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
RULES_FILE="${AGENT_DIR}/RULES.md"
MANIFEST_NAME="$(sed -n 's/.*"name": "\([^"]*\)".*/\1/p' "${REPO_DIR}/package.json" | head -1)"
if [[ "${MANIFEST_NAME}" != "${PACKAGE_NAME}" ]]; then
  printf "ERROR: %s declares the package name %s, and this installer writes %s\n" "${REPO_DIR}/package.json" "${MANIFEST_NAME:-nothing}" "${PACKAGE_NAME}" >&2
  exit 1
fi

# What this checkout ships into the package: the manifest, the source files the entry point loads, every file
# under the skills directory the manifest declares, and every measure script the measure tool can run together with
# the files under the measure directory those scripts start. No rules text is shipped - the machine's rules stand in
# one file at the agent home - and a copy an older install left behind is retired by name.
# A file not named here is not this installer's to install, and a recorded destination not named here is a
# leftover of an older run.
collect_shipped() {
  # No rules text is shipped: the machine's rules stand in one file at the agent home (row 2.1 of
  # the-rules-file-is-one-file-in-the-agent-home), and an installed package that carried a copy of them has that copy retired by name.
  local out=(package.json units/workbench/index.ts units/workbench/kernel.js units/workbench/openspec-core.js units/workbench/unit-support-core.js units/workbench/background-work.js units/workbench/measure-tools.js)
  if [[ -d "${REPO_DIR}/skills" ]]; then
    while IFS= read -r rel; do out+=("skills/${rel#./}"); done < <(cd "${REPO_DIR}/skills" && find . -type f | sort)
  fi
  # The measure tool runs its measures from the package the harness loaded (units/workbench/index.ts builds
  # measureDir from WORKBENCH_SOURCE_ROOT), so the measures travel with it. A measure's own test stays in the
  # checkout: the installed package holds no test a run could read as the checkout's (row 1.1 of
  # the-installed-copy-carries-the-measures-its-own-tool-runs).
  if [[ -d "${REPO_DIR}/measure" ]]; then
    while IFS= read -r rel; do out+=("measure/${rel#./}"); done < <(cd "${REPO_DIR}/measure" && find . -type f ! -name '*.test.mjs' | sort)
  fi
  printf '%s\n' "${out[@]}"
}
mapfile -t SHIPPED < <(collect_shipped)

# The rule lines this checkout names for the workbench's own skills and tools (rules/skill-and-tool-rules.md).
# They are written INTO the machine's one rules file, which stays the only rules text a run is greeted with; this
# list is not a second rules text and no part of the extension reads it.
named_rule_lines() {
  [[ -f "${RULES_SOURCE}" ]] || return 0
  while IFS= read -r line; do [[ "${line}" == "- "* ]] && printf '%s\n' "${line}"; done < "${RULES_SOURCE}"
}

ensure_rule_lines() {
  local added=0 stood=0 line
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    if [[ -f "${RULES_FILE}" ]] && grep -Fxq -- "${line}" "${RULES_FILE}"; then stood=$((stood + 1)); continue; fi
    [[ -f "${RULES_FILE}" ]] || : > "${RULES_FILE}"
    [[ -s "${RULES_FILE}" && "$(tail -c 1 "${RULES_FILE}")" != "" ]] && printf '\n' >> "${RULES_FILE}"
    printf '%s\n' "${line}" >> "${RULES_FILE}"
    added=$((added + 1))
  done < <(named_rule_lines)
  printf 'rules: %d added, %d already standing  (%s)\n' "${added}" "${stood}" "${RULES_FILE}"
}

missing_rule_lines() {
  local missing=0 line
  while IFS= read -r line; do
    [[ -z "${line}" ]] && continue
    if [[ -f "${RULES_FILE}" ]] && grep -Fxq -- "${line}" "${RULES_FILE}"; then continue; fi
    missing=$((missing + 1))
  done < <(named_rule_lines)
  printf '%s' "${missing}"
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
  printf 'rules: %s missing  (%s)\n' "$(missing_rule_lines)" "${RULES_FILE}"
  exit "${bad}"
fi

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

for dir_in_units in units skills measure; do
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

ensure_rule_lines

printf 'package: %s\nrecord: %s\n' "${PKG}" "${RECORD}"
