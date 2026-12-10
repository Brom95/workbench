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

// The stall openers a run reaches for when it is not converging: a short intent phrase ("let me do that") it
// re-emits across the block while the work stands still. The reader's word of 2026-12-10: several "let me do
// that" in one thought block must be tracked, because the tail scan stands over exact contiguous repeats and a
// varied tail slips past it. One phrase reaching the repeat bound is the stall; varied openers each standing
// once answer nothing.
export const FILLER_MIN_REPEATS = 3;
const FILLER_RE = /\blet me\b(?:\s+[a-z']+){0,2}/gi;

// Count the most-repeated short "let me" phrase over the whole block. One phrase reaching the repeat bound is
// the stall: the run keeps announcing an act it has not taken. Varied openers ("let me check", "let me read")
// each stand once and answer nothing.
export function inspectThoughtFiller(text, opts) {
	const min = Number(opts && opts.minRepeats) > 0 ? Math.floor(Number(opts.minRepeats)) : FILLER_MIN_REPEATS;
	const whole = String(text == null ? "" : text);
	const phrases = whole.match(FILLER_RE) || [];
	const counts = new Map();
	for (const p of phrases) {
		const key = p.toLowerCase().replace(/\s+/g, " ").trim();
		counts.set(key, (counts.get(key) || 0) + 1);
	}
	let filler = "";
	let copies = 0;
	for (const [key, n] of counts) {
		if (n > copies) { filler = key; copies = n; }
	}
	if (copies >= min) return { loop: true, filler, copies, chars: filler.length * copies };
	return { loop: false, filler: "", copies: 0, chars: 0 };
}

// The guard state: the per-message accumulator over the text and thinking blocks, the per-user-turn cut counter
// and the restart budget. feedBlocks takes the content blocks of the assistant message as pi streams them and
// answers the first loop detection, or null. resetMessage clears the accumulator when a new assistant message
// begins; resetTurn clears the accumulator and the counter when a new user turn begins. noteCut and noteRestart
// stand the guard's own acts; canRestart and state answer the budget the wiring asks before a cut or a restart.
export function createThoughtLoopGuard(opts) {
	const minUnitChars = Number(opts && opts.minUnitChars) > 0 ? Math.floor(Number(opts.minUnitChars)) : DEFAULT_MIN_UNIT_CHARS;
	const fillerMinRepeats = Number(opts && opts.minRepeats) > 0 ? Math.floor(Number(opts.minRepeats)) : FILLER_MIN_REPEATS;
	const maxRestarts = Number(opts && opts.maxRestarts) >= 0 ? Math.floor(Number(opts.maxRestarts)) : DEFAULT_MAX_RESTARTS;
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
				if (said.loop) return { blockIndex: i, unit: said.unit, copies: said.copies, chars: said.chars };
				const filler = inspectThoughtFiller(text, { minRepeats: fillerMinRepeats });
				if (filler.loop) return { blockIndex: i, unit: filler.filler, copies: filler.copies, chars: filler.chars };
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
