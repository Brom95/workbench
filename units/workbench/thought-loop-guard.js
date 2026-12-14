// thought-loop-guard - the workbench's watch over the model's own generation for the failure where the model
// re-emits the same thought instead of converging (rows 1.1-1.2 of thought-loop-guard). Pure: no pi import, no
// journal, no settings reading - the extension wires it and owns those. The detection stands over the generated
// thought text only: text and thinking blocks of the assistant message; tool calls stand outside the watch, per
// the reader's answer of 2026-12-09.
//
// Run: bun test --timeout 30000 units/workbench/thought-loop-guard.test.mjs

// The unit bound: a repeated unit shorter than this stands out, because short repeats are legitimate content
// (list rows, short code lines). The scan bound: a unit longer than this is not a thought unit. The window: the
// inspection stands on the bounded tail of the block's text, not on its whole length.
export const DEFAULT_MIN_UNIT_CHARS = 100;
export const MAX_UNIT_CHARS = 2000;
export const INSPECTION_WINDOW_CHARS = 8000;
// The restarts the guard makes in one user turn before it stops cutting and tells the reader.
export const DEFAULT_MAX_RESTARTS = 2;

const CONTENT_RE = /[^\s]/;

// Inspect the tail of one text: does it end with at least two exact contiguous copies of one unit, the unit past
// the bound and carrying content? The answer names the act's numbers: the unit, the contiguous copies and the
// repeated characters. A text shorter than two units at the bound answers nothing.
export function inspectThoughtTail(text, opts) {
	const minUnit = Number(opts && opts.minUnitChars) > 0 ? Math.floor(Number(opts.minUnitChars)) : DEFAULT_MIN_UNIT_CHARS;
	const whole = String(text == null ? "" : text);
	const window = whole.length > INSPECTION_WINDOW_CHARS ? whole.slice(whole.length - INSPECTION_WINDOW_CHARS) : whole;
	const n = window.length;
	const maxUnit = Math.min(Math.floor(n / 2), MAX_UNIT_CHARS);
	for (let p = minUnit; p <= maxUnit; p++) {
		const unit = window.slice(n - p);
		if (!CONTENT_RE.test(unit)) continue;
		if (window.slice(n - 2 * p, n - p) !== unit) continue;
		let copies = 2;
		while (n - (copies + 1) * p >= 0 && window.slice(n - (copies + 1) * p, n - copies * p) === unit) copies++;
		return { loop: true, unit, copies, chars: unit.length * copies };
	}
	return { loop: false, unit: "", copies: 0, chars: 0 };
}

// The stall openers the reader configures: a phrase list and the allowed count in one block, the reader's word
// of 2026-12-10. The scan that stood over a hardcoded "let me" regex family false-fired on ordinary narration
// (measured 2026-12-10: 29 cuts, every one a filler hit), so the scan counts exact configured phrases instead:
// one phrase reaching the allowed count in one block is the stall; a list that stands empty stands the scan down.
export const DEFAULT_FILLER_PHRASES = ["let me do that"];
export const DEFAULT_FILLER_REPEATS = 3;

// Count the configured phrases over the whole block, case-insensitively and non-overlapping. One phrase
// reaching the allowed count is the stall: the run keeps announcing an act it has not taken. Phrases the list
// does not name - however many "let me" shapes narration carries - answer nothing.
export function inspectThoughtFiller(text, opts) {
	const phrases = Array.isArray(opts && opts.phrases) ? opts.phrases : DEFAULT_FILLER_PHRASES;
	const min = Number(opts && opts.minRepeats) > 0 ? Math.floor(Number(opts.minRepeats)) : DEFAULT_FILLER_REPEATS;
	const lowered = String(text == null ? "" : text).toLowerCase();
	let filler = "";
	let copies = 0;
	for (const phrase of phrases) {
		const key = String(phrase == null ? "" : phrase).toLowerCase().replace(/\s+/g, " ").trim();
		if (!key) continue;
		let n = 0;
		let at = lowered.indexOf(key);
		while (at !== -1) {
			n += 1;
			at = lowered.indexOf(key, at + key.length);
		}
		if (n > copies) { filler = key; copies = n; }
	}
	if (copies >= min) return { loop: true, filler, copies, chars: filler.length * copies };
	return { loop: false, filler: "", copies: 0, chars: 0 };
}

// The declaration phrases the reader's word of 2026-12-12 names and the record carries: the two the reader
// named («я застрял», «я зациклился») and the three the English record carries (measured 2026-12-12 over 47
// session files: "going in circles" 1,387 occurrences over 18 files, "stuck in a loop" 311 over 7, "keep
// looping" 56 over 8). The scan answers at the first appearance - the reader's word: the cut stands at the
// appearance, with no allowed count.
export const DEFAULT_DECLARATION_PHRASES = ["я застрял", "я зациклился", "going in circles", "stuck in a loop", "keep looping"];

// Count the configured declaration phrases over the whole block, case-insensitive and non-overlapping. The
// first appearance of one phrase is the stall: the model's own declaration that it is stuck or looped. A
// configured empty list stands the scan down; phrases the list does not name answer nothing.
export function inspectThoughtDeclaration(text, opts) {
	const phrases = Array.isArray(opts && opts.phrases) ? opts.phrases : DEFAULT_DECLARATION_PHRASES;
	const lowered = String(text == null ? "" : text).toLowerCase();
	let phrase = "";
	let copies = 0;
	for (const raw of phrases) {
		const key = String(raw == null ? "" : raw).toLowerCase().replace(/\s+/g, " ").trim();
		if (!key) continue;
		let n = 0;
		let at = lowered.indexOf(key);
		while (at !== -1) {
			n += 1;
			at = lowered.indexOf(key, at + key.length);
		}
		if (n > copies) { phrase = key; copies = n; }
	}
	if (copies >= 1) return { loop: true, phrase, copies, chars: phrase.length * copies };
	return { loop: false, phrase: "", copies: 0, chars: 0 };
}

// The chain scan: the reader's word of 2026-12-14 names the loop as a set of short sentences with low entropy.
// The scan takes the recent tail of the block, keeps the short natural-language sentences, and answers a loop
// when the chain reaches the chain length and the unique share of those sentences stands at or under the
// repetition ratio - the sentences circling one object instead of carrying new material. The short-sentence
// length, the chain length and the repetition ratio stand in the environment, as the guard's other bounds do;
// a configured chain length of zero stands the scan down, as an empty phrase list stands the configured scans
// down. Code fragments and lists stand out of the count: a sentence past the length, one starting off a letter,
// one under two words, or one that is not mostly letters and spaces is not a sentence of the chain.
export const DEFAULT_SHORT_CHARS = 90;
export const DEFAULT_CHAIN_MIN = 8;
export const DEFAULT_CHAIN_MAX_RATIO = 0.7;

const CHAIN_LETTER_RE = /^\p{L}/u;
const CHAIN_PLAIN_RE = /[\p{L}\p{Z}]/u;

export function inspectThoughtShortRun(text, opts) {
	const shortChars = Number(opts && opts.shortChars) > 0 ? Math.floor(Number(opts.shortChars)) : DEFAULT_SHORT_CHARS;
	const chainMin = Number(opts && opts.chainMin) >= 0 ? Math.floor(Number(opts.chainMin)) : DEFAULT_CHAIN_MIN;
	const maxRatio = Number(opts && opts.maxRatio) >= 0 && Number(opts.maxRatio) <= 1 ? Number(opts.maxRatio) : DEFAULT_CHAIN_MAX_RATIO;
	if (chainMin <= 0) return { loop: false, count: 0, uniqueShare: 0, chars: 0, unit: "" };
	const whole = String(text == null ? "" : text);
	const window = whole.length > INSPECTION_WINDOW_CHARS ? whole.slice(whole.length - INSPECTION_WINDOW_CHARS) : whole;
	const shorts = [];
	for (const part of window.split(/[.!?\n]+/)) {
		const s = part.trim();
		if (!s || s.length > shortChars || !CHAIN_LETTER_RE.test(s)) continue;
		if (s.split(/\s+/).length < 2) continue;
		let plain = 0;
		for (const ch of s) if (CHAIN_PLAIN_RE.test(ch)) plain++;
		if (plain / s.length <= 0.8) continue;
		shorts.push(s.toLowerCase().replace(/\s+/g, " ").trim());
	}
	const count = shorts.length;
	if (count < chainMin) return { loop: false, count, uniqueShare: 0, chars: 0, unit: "" };
	const freq = new Map();
	let unit = "";
	let best = 0;
	for (const s of shorts) {
		const c = (freq.get(s) || 0) + 1;
		freq.set(s, c);
		if (c > best) { best = c; unit = s; }
	}
	const uniqueShare = freq.size / count;
	const chars = shorts.reduce((sum, s) => sum + s.length, 0);
	if (uniqueShare <= maxRatio) return { loop: true, count, uniqueShare, chars, unit };
	return { loop: false, count, uniqueShare, chars: 0, unit: "" };
}

// The guard state: the per-message accumulator over the text and thinking blocks, the per-user-turn cut counter
// and the restart budget. feedBlocks takes the content blocks of the assistant message as pi streams them and
// answers the first loop detection, or null. resetMessage clears the accumulator when a new assistant message
// begins; resetTurn clears the accumulator and the counter when a new user turn begins. noteCut and noteRestart
// stand the guard's own acts; canRestart and state answer the budget the wiring asks before a cut or a restart.
export function createThoughtLoopGuard(opts) {
	const minUnitChars = Number(opts && opts.minUnitChars) > 0 ? Math.floor(Number(opts.minUnitChars)) : DEFAULT_MIN_UNIT_CHARS;
	const fillerPhrases = Array.isArray(opts && opts.phrases) ? opts.phrases : DEFAULT_FILLER_PHRASES;
	const fillerMinRepeats = Number(opts && opts.minRepeats) > 0 ? Math.floor(Number(opts.minRepeats)) : DEFAULT_FILLER_REPEATS;
	const declarationPhrases = Array.isArray(opts && opts.declarationPhrases) ? opts.declarationPhrases : DEFAULT_DECLARATION_PHRASES;
	const maxRestarts = Number(opts && opts.maxRestarts) >= 0 ? Math.floor(Number(opts.maxRestarts)) : DEFAULT_MAX_RESTARTS;
	const shortChars = Number(opts && opts.shortChars) > 0 ? Math.floor(Number(opts.shortChars)) : DEFAULT_SHORT_CHARS;
	const chainMin = Number(opts && opts.chainMin) >= 0 ? Math.floor(Number(opts.chainMin)) : DEFAULT_CHAIN_MIN;
	const chainMaxRatio = Number(opts && opts.maxRatio) >= 0 && Number(opts.maxRatio) <= 1 ? Number(opts.maxRatio) : DEFAULT_CHAIN_MAX_RATIO;
	let accum = [];
	let cuts = 0;
	let restarts = 0;
	return {
		feedBlocks(content) {
			const blocks = Array.isArray(content) ? content : [];
			for (let i = 0; i < blocks.length; i++) {
				const block = blocks[i];
				let text = null;
				if (block && block.type === "text" && typeof block.text === "string") text = block.text;
				else if (block && block.type === "thinking" && typeof block.thinking === "string") text = block.thinking;
				else continue; // toolCall and every other block stand outside the watch
				accum[i] = text;
				const said = inspectThoughtTail(text, { minUnitChars });
				if (said.loop) return { blockIndex: i, kind: "tail", unit: said.unit, copies: said.copies, chars: said.chars };
				const chain = inspectThoughtShortRun(text, { shortChars, chainMin, maxRatio: chainMaxRatio });
				if (chain.loop) return { blockIndex: i, kind: "chain", unit: chain.unit, copies: chain.count, chars: chain.chars };
				const declaration = inspectThoughtDeclaration(text, { phrases: declarationPhrases });
				if (declaration.loop) return { blockIndex: i, kind: "declaration", unit: declaration.phrase, copies: declaration.copies, chars: declaration.chars };
				const filler = inspectThoughtFiller(text, { phrases: fillerPhrases, minRepeats: fillerMinRepeats });
				if (filler.loop) return { blockIndex: i, kind: "filler", unit: filler.filler, copies: filler.copies, chars: filler.chars };
			}
			return null;
		},
		resetMessage() { accum = []; },
		resetTurn() { accum = []; cuts = 0; restarts = 0; },
		noteCut() { cuts += 1; },
		noteRestart() { restarts += 1; },
		canRestart() { return restarts < maxRestarts; },
		state() { return { cuts, restarts, maxRestarts }; },
	};
}
