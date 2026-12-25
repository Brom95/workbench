// Generic helpers shared by the remaining workbench tools. This module has no
// Planning, artifact, goal or CLI dependencies.

export function normalizeRule(text) {
return String(text === undefined ? "" : text).replace(/^\s*[-*+]\s+/, "").replace(/\s+/g, " ").trim();
}

export function ruleAlreadyPresent(fileText, rule) {
const want = normalizeRule(rule);
if (want === "") return false;
return String(fileText === undefined ? "" : fileText).split("\n").some((line) => normalizeRule(line) === want);
}

export function ruleLine(rule) {
return "- " + normalizeRule(rule);
}

export function appendRule(existing, rule) {
const line = ruleLine(rule);
if (existing === null || existing === undefined) return { created: true, text: "# Rules\n\n" + line + "\n" };
return { created: false, text: String(existing).replace(/\s+$/, "") + "\n\n" + line + "\n" };
}

export function declarationShape(parameters) {
const props = (parameters && parameters.properties) || {};
const names = Object.keys(props);
const enumOf = (name) => {
const entry = props[name];
return entry && Array.isArray(entry.enum) ? entry.enum.map(String) : null;
};
return { args: names, actionValues: names.includes("action") ? enumOf("action") : null };
}

export const RESEARCH_SHAPES = [
{ name: "a web source named by its address", re: /https?:\/\/[^\s)"']{4,}/ },
{ name: "a search engine named together with the day it was read", re: /(yandex|google|bing|duckduckgo)[^\n]{0,140}\d{4}-\d{2}-\d{2}|\d{4}-\d{2}-\d{2}[^\n]{0,140}(yandex|google|bing|duckduckgo)/i },
{ name: "a reading of this machine's own records", re: /(run_measure|measure\/[a-z0-9-]+\.mjs|session records|sessions since \d{4}-\d{2}-\d{2}|\bjournal\b)/i },
{ name: "the installed machine named by a path under its agent home", re: /~?\/\.pi\/agent\/|\.pi\/agent\/packages\// },
];

export function researchReadingOf(files) {
const texts = Array.isArray(files) ? files : [];
const found = [];
for (const shape of RESEARCH_SHAPES) {
for (const entry of texts) {
const body = String((entry && entry.text) || "");
const at = body.search(shape.re);
if (at < 0) continue;
found.push({ shape: shape.name, file: String((entry && entry.file) || ""), quote: body.slice(Math.max(0, at - 70), at + 110).replace(/\s+/g, " ").trim() });
break;
}
}
return { found: found, looked: RESEARCH_SHAPES.map((shape) => shape.name) };
}

export const RULE_HOME_NAMES = Object.freeze(["machine rules text", "reader rules text", "repository rules file", "skill"]);
const WORKBENCH_OWNED_RE = /\bworkbench\b|agent_rules|codemode|\btool\b|\brules tool\b|machine rules|MACHINE_RULES|stategate|pi-workbench/i;
const GLOBAL_READER_RE = /\b(?:reader|user|global|every project|all projects|report|draft|decision)\b/i;
const PROJECT_READER_RE = /\b(?:project|repository|repo|local|one repository|this repository)\b/i;
const SKILL_ROUTE_RE = /\brule\s*:\s*skill\b|\broute\b|\bopen\b[^\n]*SKILL\.md|\buse\b[^\n]*\bskill\b/i;

function ruleHomeCandidate(home, path, fact) {
return { home: home, path: String(path || ""), fact: fact };
}

// The home is read from the sentence, not from a caller's scope. The optional paths are facts the tool can name in
// its answer; a target is only a fallback for an unrouted plain sentence. A sentence that names two kinds of home is
// returned as ambiguous with every candidate, and the caller writes nothing.
export function ruleHomeReadingOf(rule, namedFile, skills, options) {
const said = String(rule || "");
const opts = options || {};
const target = String(opts.target || "").trim();
const named = (skills || []).filter((skill) => new RegExp("(^|[^a-z0-9_-])" + skill.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9_-])", "i").test(said));
const ownsWorkbench = WORKBENCH_OWNED_RE.test(said);
const routeRequest = SKILL_ROUTE_RE.test(said);
const globalCue = GLOBAL_READER_RE.test(said) && !/\b(?:project|repository|repo)\b/i.test(said);
const projectCue = PROJECT_READER_RE.test(said);
const machinePath = String(opts.machinePath || (target === "machine" ? namedFile : "") || "");
const readerPath = String(opts.readerPath || (target === "user" ? namedFile : "") || "");
const projectPath = String(opts.projectPath || (target === "project" ? namedFile : "") || "");
const candidates = [];
const add = (candidate) => {
if (!candidates.some((held) => held.home === candidate.home && held.path === candidate.path)) candidates.push(candidate);
};
const targetCandidate = () => {
if (target === "machine") add(ruleHomeCandidate("machine rules text", machinePath, "the call named target machine"));
if (target === "user") add(ruleHomeCandidate("reader rules text", readerPath, "the call named target user"));
if (target === "project") add(ruleHomeCandidate("repository rules file", projectPath, "the call named target project"));
};

if (named.length > 0 && !routeRequest) {
// A skill that already carries the situation is an answer, not a rules sentence. A workbench-owned skill is
// instead a mechanism rule and belongs to the machine text.
for (const skill of named) {
const workbenchSkill = /(?:^|\/)packages\/pi-workbench\/skills\/|\/skills\//.test(skill.file) && ownsWorkbench;
if (workbenchSkill) add(ruleHomeCandidate("machine rules text", machinePath, "the sentence names workbench-owned skill " + skill.name));
else add(ruleHomeCandidate("skill", skill.file, "the rule names " + skill.name + ", which the machine holds at " + skill.file));
}
} else if (named.length > 0 && routeRequest) {
// A route is a pointer to a skill, written in the reader's owning text. Project routes never leak into global
// AGENTS or MACHINE_RULES; an explicit machine target is retained for machine-owned routes.
if (projectCue || target === "project") add(ruleHomeCandidate("repository rules file", projectPath, "the sentence names a project skill or extension route"));
else if (target === "machine") add(ruleHomeCandidate("machine rules text", machinePath, "the call named a machine skill route"));
else add(ruleHomeCandidate("reader rules text", readerPath, "the sentence names a skill route for the reader"));
for (const skill of named) add(ruleHomeCandidate("skill", skill.file, "the route points to " + skill.name + " at " + skill.file));
} else {
if (ownsWorkbench) add(ruleHomeCandidate("machine rules text", machinePath, "the sentence names a mechanism or tool the workbench owns"));
if (globalCue) add(ruleHomeCandidate("reader rules text", readerPath, "the sentence speaks of how the reader wants every project's work handled"));
if (projectCue) add(ruleHomeCandidate("repository rules file", projectPath, "the sentence speaks of how one project is worked"));
// A target is a fallback only when the sentence itself gives no home. This preserves the old plain-rule call shape
// without letting a scope word override an unambiguous sentence.
if (candidates.length === 0) targetCandidate();
}

// If a target adds a second home to an already routed sentence, that is ambiguity too: refuse rather than silently
// choosing between the sentence and the caller's scope.
if (candidates.length > 0 && target !== "") {
const before = candidates.length;
targetCandidate();
if (candidates.length > before && !(candidates.length === 1 && candidates[0].home === (target === "machine" ? "machine rules text" : target === "user" ? "reader rules text" : "repository rules file"))) {
// The target candidate is useful in the report, but it must not turn a single inferred home into a write when it
// names a different file. Leave both candidates in the answer.
}
}

// A route request names a skill as its destination, not as a second rules home. The skill candidate is therefore
// reported as passedOver and does not make an otherwise unique route ambiguous.
const skillCandidates = candidates.filter((candidate) => candidate.home === "skill");
const writingCandidates = candidates.filter((candidate) => candidate.home !== "skill");
const ambiguous = writingCandidates.length > 1 || (writingCandidates.length === 0 && skillCandidates.length === 0);
const chosen = writingCandidates.length === 1 ? writingCandidates[0] : null;
const passedOver = skillCandidates;
if (ambiguous || writingCandidates.length === 0 && skillCandidates.length > 1) {
return {
home: "ambiguous",
path: "",
sentence: said,
fact: "more than one home fits: " + candidates.map((candidate) => candidate.home + (candidate.path ? " at " + candidate.path : "") + " (" + candidate.fact + ")").join("; "),
candidates: candidates,
passedOver: passedOver,
};
}
if (chosen) {
let sentence = said;
if (passedOver.length > 0 && /\brule\s*:\s*skill\b/i.test(said) === false && SKILL_ROUTE_RE.test(said)) {
const skill = passedOver[0];
sentence = "rule: skill " + skill.name + " at " + skill.file;
}
return {
home: chosen.home,
path: chosen.path,
sentence: sentence,
fact: chosen.fact,
candidates: candidates,
passedOver: passedOver,
routeSkill: passedOver.length > 0 ? passedOver[0] : null,
};
}
if (skillCandidates.length === 1) {
const skill = skillCandidates[0];
return {
home: "skill",
path: skill.path,
sentence: said,
fact: skill.fact,
candidates: candidates,
passedOver: skillCandidates,
skillFile: skill.path,
};
}
return {
home: "ambiguous",
path: "",
sentence: said,
fact: "no home is named by the sentence; name target machine, user or project, or make the rule's owner explicit",
candidates: candidates.length > 0 ? candidates : [
ruleHomeCandidate("machine rules text", machinePath, "workbench mechanism reading"),
ruleHomeCandidate("reader rules text", readerPath, "global reader reading"),
ruleHomeCandidate("repository rules file", projectPath, "project reading"),
],
passedOver: [],
};
}

export function foreignPlaceReadingOf(foreign, routes, packages, skillsHome) {
const name = String((foreign && foreign.name) || "").trim();
const work = String((foreign && foreign.work) || name).toLowerCase();
const words = work.split(/[^a-z0-9-]+/).filter((word) => word.length > 3);
const hit = (routes || []).find((route) => words.some((word) => String(route.situation || "").includes(word)));
const shipper = (packages || []).find((pkg) => ((pkg && pkg.names) || []).includes(name));
const home = String((foreign && foreign.package) || (shipper ? shipper.id : ""));
return {
name: name,
home: hit ? "the entry skill " + hit.file + ", named in " + hit.rulesText : "no route of the machine carries it",
entrySkill: hit ? hit.file : "",
rulesText: hit ? hit.rulesText : "",
package: shipper ? shipper.id : home,
grows: hit || !skillsHome ? "" : String(skillsHome).replace(/\/$/, "") + "/" + name + "/SKILL.md",
wrote: false,
};
}
