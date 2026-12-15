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


// The signature scan: the reader's word of 2026-12-15 names the loop as a thought circling one object with light
// paraphrase - the sentences reuse one pool of content words instead of carrying new material. The scan stands on
// the degeneration signal of arXiv:1904.09751 (Holtzman et al., "The Curious Case of Neural Text Degeneration":
// repetition is the degeneration mode of peaked decoding): a sliding window of sentence signatures over the tail
// block, each sentence measured against the union of the window before it: a sentence at or over the similarity
// bound repeats the content the tail already carries. A run of repeats at or over the run length that reaches the
// last sentence, with the unique share of the tail's content tokens at or under its bound, is the circling.
// The stopword list stands out of the count so the share measures content, not grammar. Bounds stand in the
// environment as the guard's other bounds do; a configured window of zero stands the scan down.
export const DEFAULT_SIGNATURE_WINDOW = 4;
export const DEFAULT_SIGNATURE_MIN_REPEATS = 3;
export const DEFAULT_SIGNATURE_MAX_SIMILARITY = 0.75;
export const DEFAULT_SIGNATURE_MAX_UNIQUE_SHARE = 0.4;

const SIGNATURE_STOPWORDS = new Set([
	"и","в","во","не","что","он","она","оно","они","мы","вы","я","с","со","как","а","то","от","по","за","из","у",
	"уже","для","но","или","если","бы","же","ли","чтобы","может","могут","быть","меня","себя","ещё","еще","очень",
	"можно","нельзя","нужно","всего","когда","где","этот","эта","эти","тот","та","те","здесь","там","все","всё",
	"ничего","нет","да","один","два","после","до","над","под","при","без","более","больше","свой","мой","твоя",
	"наш","ваш","его","ее","её","это","так","ни","ну","именно","почти","совсем","только","лишь","есть","был",
	"была","было","были","будет","будут","который","которую","которого","потому","сам","сама","сами","себе","им",
	"них","него","нее","тоже","также","о","об","к","ко","the","a","an","and","or","but","if","then","than","that",
	"this","these","those","of","in","on","at","to","for","with","by","from","as","is","are","was","were","be",
	"been","being","it","its","they","them","their","we","our","you","your","i","me","my","not","no","do","does",
	"did","have","has","had","will","would","can","could","should","may","might","must","about","into","over",
	"again","once","here","there","when","where","why","how","all","any","both","each","few","more","most","other",
	"some","such","only","own","same","so","too","very","just","now","also","because","after","before","out","up",
	"down","one","what","which","who","whom",
]);

// The content tokens of one sentence: lowercase, words of two letters or more, the stopword list out. The tokens
// are the signature the windows carry and compare.
function signatureTokensOf(sentence) {
	const words = sentence.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || [];
	const tokens = [];
	for (const w of words) if (!SIGNATURE_STOPWORDS.has(w)) tokens.push(w);
	return tokens;
}

// Inspect the tail of one text for the circling of one thought: the sliding window of sentence signatures over the
// tail block, the adjacent windows compared by the inclusion of their content-token sets, the unique share of the
// tail's content tokens over the whole window. The answer names the run's numbers: the sentences, the overlapping
// pairs, the unique share and the most frequent content token. A text under two windows answers nothing.
export function inspectThoughtSignature(text, opts) {
	const windowSize = Number(opts && opts.signatureWindow) >= 0 ? Math.floor(Number(opts.signatureWindow)) : DEFAULT_SIGNATURE_WINDOW;
	const minRepeats = Number(opts && opts.minRepeats) >= 0 ? Math.floor(Number(opts.minRepeats)) : DEFAULT_SIGNATURE_MIN_REPEATS;
	const maxSimilarity = Number(opts && opts.maxSimilarity) >= 0 && Number(opts.maxSimilarity) <= 1 ? Number(opts.maxSimilarity) : DEFAULT_SIGNATURE_MAX_SIMILARITY;
	const maxUniqueShare = Number(opts && opts.maxUniqueShare) >= 0 && Number(opts.maxUniqueShare) <= 1 ? Number(opts.maxUniqueShare) : DEFAULT_SIGNATURE_MAX_UNIQUE_SHARE;
	const quiet = { loop: false, count: 0, repeats: 0, uniqueShare: 0, chars: 0, unit: "" };
	if (windowSize <= 0 || minRepeats <= 0) return quiet;
	const whole = String(text == null ? "" : text);
	const window = whole.length > INSPECTION_WINDOW_CHARS ? whole.slice(whole.length - INSPECTION_WINDOW_CHARS) : whole;
	const sentences = [];
	for (const part of window.split(/[.!?\n]+/)) {
		const s = part.trim();
		if (!s || !CHAIN_LETTER_RE.test(s)) continue;
		if (s.split(/\s+/).length < 2) continue;
		let plain = 0;
		for (const ch of s) if (CHAIN_PLAIN_RE.test(ch)) plain++;
		if (plain / s.length <= 0.8) continue;
		const tokens = signatureTokensOf(s);
		if (tokens.length < 2) continue;
		sentences.push({ s, tokens });
	}
	const need = windowSize + minRepeats;
	if (sentences.length < need) return { loop: false, count: sentences.length, repeats: 0, uniqueShare: 0, chars: 0, unit: "" };
	const repeats = [];
	for (let i = windowSize; i < sentences.length; i++) {
		const known = new Set();
		for (let j = i - windowSize; j < i; j++) for (const t of sentences[j].tokens) known.add(t);
		let carried = 0;
		for (const t of sentences[i].tokens) if (known.has(t)) carried++;
		const similarity = sentences[i].tokens.length > 0 ? carried / sentences[i].tokens.length : 0;
		repeats.push(similarity >= maxSimilarity);
	}
	let run = 0;
	for (let i = repeats.length - 1; i >= 0 && repeats[i]; i--) run++;
	const freq = new Map();
	let unit = "";
	let best = 0;
	let total = 0;
	for (const row of sentences) {
		for (const t of row.tokens) {
			total++;
			const c = (freq.get(t) || 0) + 1;
			freq.set(t, c);
			if (c > best) { best = c; unit = t; }
		}
	}
	const uniqueShare = total > 0 ? freq.size / total : 0;
	const chars = sentences.reduce((sum, row) => sum + row.s.length, 0);
	if (run >= minRepeats && uniqueShare <= maxUniqueShare) return { loop: true, count: sentences.length, repeats: run, uniqueShare, chars, unit };
	return { loop: false, count: sentences.length, repeats: run, uniqueShare, chars: 0, unit: "" };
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
	const maxRestarts = Number(opts && opts.maxRestarts) >= 0 ? Math.floor(Number(opts.maxRestarts)) : DEFAULT_MAX_RESTARTS;
	const shortChars = Number(opts && opts.shortChars) > 0 ? Math.floor(Number(opts.shortChars)) : DEFAULT_SHORT_CHARS;
	const chainMin = Number(opts && opts.chainMin) >= 0 ? Math.floor(Number(opts.chainMin)) : DEFAULT_CHAIN_MIN;
	const chainMaxRatio = Number(opts && opts.maxRatio) >= 0 && Number(opts.maxRatio) <= 1 ? Number(opts.maxRatio) : DEFAULT_CHAIN_MAX_RATIO;
	const signatureWindow = Number(opts && opts.signatureWindow) > 0 ? Math.floor(Number(opts.signatureWindow)) : DEFAULT_SIGNATURE_WINDOW;
	const signatureMinRepeats = Number(opts && opts.signatureMinRepeats) > 0 ? Math.floor(Number(opts.signatureMinRepeats)) : DEFAULT_SIGNATURE_MIN_REPEATS;
	const signatureMaxSimilarity = Number(opts && opts.signatureMaxSimilarity) >= 0 && Number(opts.signatureMaxSimilarity) <= 1 ? Number(opts.signatureMaxSimilarity) : DEFAULT_SIGNATURE_MAX_SIMILARITY;
	const signatureMaxUniqueShare = Number(opts && opts.signatureMaxUniqueShare) >= 0 && Number(opts.signatureMaxUniqueShare) <= 1 ? Number(opts.signatureMaxUniqueShare) : DEFAULT_SIGNATURE_MAX_UNIQUE_SHARE;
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
				const sig = inspectThoughtSignature(text, { signatureWindow, minRepeats: signatureMinRepeats, maxSimilarity: signatureMaxSimilarity, maxUniqueShare: signatureMaxUniqueShare });
				if (sig.loop) return { blockIndex: i, kind: "signature", unit: sig.unit, copies: sig.count, chars: sig.chars };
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
