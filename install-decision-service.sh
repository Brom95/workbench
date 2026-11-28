#!/usr/bin/env bash
# install-decision-service.sh - the decision service of a machine: one systemd user unit running llama.cpp in
# router mode over a decision GGUF on loopback, plus the record that lets a re-run be an update.
#
#   ./install-decision-service.sh [--server=<llama-server>] [--model-dir=<dir holding the gguf>]
#                                 [--port=9933] [--ctx=8192] [--ubatch=2048] [--dest=<unit dir>]
#                                 [--check] [--restart] [--force] [--help]
#
# What it promises:
#   * the unit file it writes is decision.service from this directory with its placeholders filled - the runner,
#     the model directory, the alias, the port and the batch size, each checked on this machine before anything
#     is written;
#   * it refuses to write for a machine with no llama.cpp runner, and for a model directory holding no GGUF;
#   * the record .decision-installed holds `installedPath<TAB>sha256<TAB>sourcePath`, so a defect found in the
#     installed unit knows the checkout the fix belongs to;
#   * --check answers installed / differs / missing for the unit, loaded / not loaded for what systemd holds,
#     and active / inactive for the process, writes nothing, and exits non-zero when the copy is missing or
#     differs or the unit is not loaded;
#   * an install over an edited copy is refused without --force, and with it the shipped bytes win;
#   * it never starts or restarts anything it was not asked to restart.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE="${HERE}/decision.service"
UNIT_NAME="pibot-decision.service"
UNIT_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
RECORD="${HERE}/.decision-installed"
SERVER="${DECISION_SERVER:-}"
MODEL_DIR="${DECISION_MODEL_DIR:-$HOME/Models/kev-4b}"
PORT="${DECISION_PORT:-9933}"
CTX="${DECISION_CTX:-8192}"
UBATCH="${DECISION_UBATCH:-2048}"
CHECK=0
RESTART=0
FORCE=0

usage() { sed -n "2,24p" "${BASH_SOURCE[0]}" | sed "s/^# \{0,1\}//"; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --server) [[ $# -ge 2 ]] || { printf 'ERROR: --server needs a value\n' >&2; exit 2; }; SERVER="$2"; shift 2 ;;
    --server=*) SERVER="${1#--server=}"; shift ;;
    --model-dir) [[ $# -ge 2 ]] || { printf 'ERROR: --model-dir needs a value\n' >&2; exit 2; }; MODEL_DIR="$2"; shift 2 ;;
    --model-dir=*) MODEL_DIR="${1#--model-dir=}"; shift ;;
    --port) [[ $# -ge 2 ]] || { printf 'ERROR: --port needs a value\n' >&2; exit 2; }; PORT="$2"; shift 2 ;;
    --port=*) PORT="${1#--port=}"; shift ;;
    --ctx) [[ $# -ge 2 ]] || { printf 'ERROR: --ctx needs a value\n' >&2; exit 2; }; CTX="$2"; shift 2 ;;
    --ctx=*) CTX="${1#--ctx=}"; shift ;;
    --ubatch) [[ $# -ge 2 ]] || { printf 'ERROR: --ubatch needs a value\n' >&2; exit 2; }; UBATCH="$2"; shift 2 ;;
    --ubatch=*) UBATCH="${1#--ubatch=}"; shift ;;
    --dest) [[ $# -ge 2 ]] || { printf 'ERROR: --dest needs a value\n' >&2; exit 2; }; UNIT_DIR="$2"; shift 2 ;;
    --dest=*) UNIT_DIR="${1#--dest=}"; shift ;;
    --check) CHECK=1; shift ;;
    --restart) RESTART=1; shift ;;
    --force) FORCE=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) printf 'ERROR: unknown argument: %s\n' "$1" >&2; usage >&2; exit 2 ;;
  esac
done

UNIT="${UNIT_DIR}/${UNIT_NAME}"

# The runner: named by the caller, then PATH, then the install this machine is known to keep.
find_server() {
  if [[ -n "${SERVER}" ]]; then [[ -x "${SERVER}" ]] && { printf '%s\n' "${SERVER}"; return 0; }; return 1; fi
  if command -v llama-server >/dev/null 2>&1; then command -v llama-server; return 0; fi
  if [[ -x "${HOME}/.unsloth/llama.cpp/llama-server" ]]; then printf '%s\n' "${HOME}/.unsloth/llama.cpp/llama-server"; return 0; fi
  return 1
}

# The model the unit serves: the GGUF in the model directory, its file name used as the alias a request names.
find_model() {
  [[ -d "${MODEL_DIR}" ]] || return 1
  local found
  found="$(find "${MODEL_DIR}" -maxdepth 1 -type f -name '*.gguf' | sort | head -1)"
  [[ -n "${found}" ]] || return 1
  printf '%s\n' "${found}"
}

sha_of() { sha256sum "$1" | cut -d' ' -f1; }

record_note() {
  local dest="$1" src="$2"
  local tmp="${RECORD}.tmp.$$"
  if [[ -f "${RECORD}" ]]; then awk -F'\t' -v d="${dest}" '$1 != d' "${RECORD}" > "${tmp}"; else : > "${tmp}"; fi
  printf '%s\t%s\t%s\n' "${dest}" "$(sha_of "${dest}")" "${src}" >> "${tmp}"
  mv "${tmp}" "${RECORD}"
}

unit_loaded() { systemctl --user is-enabled "${UNIT_NAME}" >/dev/null 2>&1 || systemctl --user status "${UNIT_NAME}" >/dev/null 2>&1; }
unit_active() { [[ "$(systemctl --user is-active "${UNIT_NAME}" 2>/dev/null || true)" == "active" ]]; }

# The unit this checkout would write on this machine: the runner, the model and the alias are resolved here and
# nowhere else, so --check compares the installed bytes against the same reading an install would produce.
resolve_machine() {
  SERVER_PATH="$(find_server || true)"
  [[ -n "${SERVER_PATH}" ]] || { printf 'ERROR: this machine answers no llama-server - name one with --server\n' >&2; return 1; }
  MODEL_FILE="$(find_model || true)"
  [[ -n "${MODEL_FILE}" ]] || { printf 'ERROR: %s holds no .gguf, so there is no decision model to serve\n' "${MODEL_DIR}" >&2; return 1; }
  MODEL_ALIAS="$(basename "${MODEL_FILE}" .gguf)"
  RENDERED="$(sed -e "s|__SERVER__|${SERVER_PATH}|g" -e "s|__MODEL_DIR__|${MODEL_DIR}|g" -e "s|__PORT__|${PORT}|g" -e "s|__CTX__|${CTX}|g" -e "s|__UBATCH__|${UBATCH}|g" -e "s|__MODEL__|${MODEL_ALIAS}|g" "${TEMPLATE}")"
  return 0
}

if [[ "${CHECK}" == 1 ]]; then
  bad=0
  if ! resolve_machine; then bad=1; fi
  if [[ ! -e "${UNIT}" ]]; then printf '%-9s %s\n' 'missing' "${UNIT}"; bad=1
  elif cmp -s <(printf '%s\n' "${RENDERED:-}") "${UNIT}"; then printf '%-9s %s\n' 'installed' "${UNIT}"
  else printf '%-9s %s  (not the bytes this checkout would write)\n' 'differs' "${UNIT}"; bad=1; fi
  if unit_loaded; then printf '%-9s %s\n' 'declared' "${UNIT_NAME}"; else printf '%-9s %s\n' 'not declared' "${UNIT_NAME}"; bad=1; fi
  if unit_active; then printf '%-9s %s\n' 'active' "${UNIT_NAME}"; else printf '%-9s %s\n' 'inactive' "${UNIT_NAME}"; fi
  exit "${bad}"
fi

resolve_machine || exit 1
LISTENING="$(ss -ltnH 2>/dev/null | awk -v p=":${PORT}" '$4 ~ p { print $4; exit }')"
if [[ -n "${LISTENING}" ]] && ! unit_active; then
  printf 'ERROR: something already listens on %s and it is not this unit; name another port with --port\n' "${LISTENING}" >&2
  exit 1
fi
if [[ -e "${UNIT}" ]] && ! cmp -s <(printf '%s\n' "${RENDERED}") "${UNIT}"; then
  if [[ "${FORCE}" == 1 ]]; then printf '%-9s %s  (the installed bytes were replaced with what this checkout writes)\n' 'differs' "${UNIT}"
  else printf 'ERROR: %s is not the unit this checkout writes; --force installs these bytes, this run writes nothing\n' "${UNIT}" >&2; exit 1; fi
fi
mkdir -p "${UNIT_DIR}"
printf '%s\n' "${RENDERED}" > "${UNIT}"
record_note "${UNIT}" "${TEMPLATE}"
printf '%-9s %s  (from %s: %s serving %s on port %s, cores only)\n' 'installed' "${UNIT}" "${TEMPLATE}" "${SERVER_PATH}" "${MODEL_FILE}" "${PORT}"
printf 'ExecStart: %s\n' "$(sed -n 's/^ExecStart=//p' "${UNIT}")"

systemctl --user daemon-reload >/dev/null 2>&1 || true
if [[ "${RESTART}" == 1 ]]; then
  systemctl --user restart "${UNIT_NAME}"
  printf '%-9s %s\n' "$([[ "$(systemctl --user is-active "${UNIT_NAME}")" == "active" ]] && echo active || echo inactive)" "${UNIT_NAME}"
else
  printf '%-9s %s  (this run was not asked to start it; --restart does)\n' 'not started' "${UNIT_NAME}"
fi
printf 'record: %s\n' "${RECORD}"