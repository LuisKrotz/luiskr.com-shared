# `shared\local-modules\minimatch\index.js`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\local-modules\minimatch\index.js`           |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `matchOne`

/* match a/b/).
// This does not apply to rows that end in **, rows that end in a
// root, or preserveMultipleSlashes (which can leave more
// than one '' at the end). At level 2, it does not apply if that
// portion is `.` or `..`, which can be
// resolved away. Level 2 only takes other portions out of the
// middle of the path.
//
// A row of `**/x` then matches if the ** can walk the portions
// before the one that x matches, the same as #matchGlobstar. At
// level 2, this is only known if none of them are `.` or `..`, so
// that the path does not change when it is resolved.
#canMatch(f) {
const sep = !this.isWindows || !f.includes('\\') ? '/'
: f.includes('/') ? 'both'
: '\\';
// the portions that f.split(/\/+/) would end with, and where they
// start in f, found when a row needs them. `ends` is 0 until they
// are found, then 1, or -1 if they can not be used.
let ends = this.#endCheck ? 0 : -1;
let last = '';
let lastStart = 0;
let prev;
let prevStart = 0;
const dot = !!this.options.dot;
// A string compare is cheaper than includes(), and a Matcher test
// costs more, so the cheaper check goes first.
ROWS: for (let r = 0; r < this.set.length; r++) {
const row = this.set[r];
const p = row[row.length - 1];
let end = ends !== -1 && this.#endRows[r] && p !== exports.GLOBSTAR;
if (end && ends === 0) {
const i = lastSep(f, f.length, sep);
lastStart = i + 1;
last = f.slice(lastStart);
if (last === '' && i >= 0) {
let j = i;
while (j > 0 && isSep(f.charCodeAt(j - 1), sep))
j--;
prevStart = j === 0 ? 0 : lastSep(f, j - 1, sep) + 1;
prev = f.slice(prevStart, j);
}
const resolves = this.#level2 &&
(isDots(last) ||
(last === '' && prev !== undefined && isDots(prev)));
ends = resolves ? -1 : 1;
end = !resolves;
}
let tailStart = -1;
if (end && typeof p === 'string') {
tailStart = endIndex(p, last, lastStart, prev, prevStart);
if (tailStart === -1)
continue;
}
if (this.#literalCheck) {
for (const l of this.#literals[r]) {
if (!f.includes(l))
continue ROWS;
}
}
if (end && typeof p === 'object') {
tailStart = endIndex(p, last, lastStart, prev, prevStart);
if (tailStart === -1)
continue;
}
const shape = this.#shapes[r];
if (shape === 'base' && end)
return 'yes';
if (shape === 'tail' && end) {
if (this.#level2 && dotPortion(f, 0, tailStart, true, sep)) {
return 'maybe';
}
if (!dotPortion(f, 0, tailStart, dot, sep))
return 'yes';
continue;
}
if (shape === 'mid' || shape === 'head') {
const m = this.#walk(f, row, shape === 'head', dot, sep);
if (m !== 'no')
return m;
continue;
}
return 'maybe';
}
return 'no';
}
// Match a row of a known shape against the split path, the same as
// #matchGlobstar and #matchGlobStarBodySections do. None of these
// rows have a drive letter, so they start at the first portion.
#matchShape(file, row, shape) {
const dot = !!this.options.dot;
const n = file.length;
if (shape === 'head') {
// x, then at least one portion that ** can walk
if (n < 2 || !portionMatch(row[0], file[0])) {
return false;
}
for (let i = 1; i < n; i++)
if (!walkable(file[i], dot))
return false;
return true;
}
const x = row[1];
if (shape === 'tail') {
// x is the last portion, or the one before a trailing ''
let t = n - 1;
if (!portionMatch(x, file[t])) {
if (file[t] !== '' || n === 1 || !portionMatch(x, file[--t])) {
return false;
}
}
for (let i = 0; i < t; i++)
if (!walkable(file[i], dot))
return false;
return true;
}
// mid: the first x that ** can walk to, with a portion after it,
// and ** can walk all of those
for (let k = 0; k < n; k++) {
if (portionMatch(x, file[k]) && k + 1 < n) {
let i = k + 1;
while (i < n && walkable(file[i], dot))
i++;
if (i === n)
return true;
}
if (!walkable(file[k], dot))
return false;
}
return false;
}
// Match a row of `**/x/**` or `x/**` against the path, the same as
// #matchGlobstar and #matchGlobStarBodySections do once it is split.
// x must match a portion (the first one, for `x/**`), the ** before
// it must be able to walk the portions before that one, and there
// must be a portion after it, which the ** after it can walk. At
// level 2, this is only known if no portion is `.` or `..`.
#walk(f, row, head, dot, sep) {
if (this.#level2 && dotPortion(f, 0, f.length, true, sep))
return 'maybe';
const x = row[head ? 0 : 1];
// the last portion has none after it, so it can not be x
let s = 0;
for (let e = nextSep(f, s, sep); e !== -1; e = nextSep(f, s, sep)) {
// the start of the next portion
let next = e + 1;
while (next < f.length && isSep(f.charCodeAt(next), sep))
next++;
const hit = typeof x === 'string' ?
e - s === x.length && f.startsWith(x, s)
: e > s && x.testUnchecked(f.slice(s, e));
if (hit && !dotPortion(f, next, f.length, dot, sep))
return 'yes';
if (head || dotPortion(f, s, next, dot, sep))
return 'no';
s = next;
}
return 'no';
}
// the last split, if it was the same path with the same split
// settings
#cachedSplit(f) {
const last = lastSplit;
return (last?.f === f &&
last.isWindows === this.isWindows &&
last.preserveMultipleSlashes === this.preserveMultipleSlashes &&
last.normalize === this.#form) ?
last
: undefined;
}
// split a path for match(), and keep the parts for the next call
#split(f) {
const { isWindows, preserveMultipleSlashes } = this;
// windows: need to use /, not \
let parts = this.#slashSplit(isWindows ? f.split('\\').join('/') : f);
// normalize each portion, so that a char that normalizes to `/`
// does not make a new portion
const normalize = this.#form;
if (normalize)
parts = parts.map(p => p.normalize(normalize));
lastSplit = {
f,
isWindows,
preserveMultipleSlashes,
normalize,
parts,
};
return lastSplit;
}
// resolve `.` and `..` portions of a path, for level 2
#levelTwoFileOptimize(file) {
// work on a copy, so that the cached parts do not change
const parts = [...file];
let didSomething = false;
do {
didSomething = false;
// <pre>/<e>/<rest> -> <pre>/<rest>
if (!this.preserveMultipleSlashes) {
for (let i = 1; i < parts.length - 1; i++) {
const p = parts[i];
// don't squeeze out UNC patterns
if (i === 1 && p === '' && parts[0] === '')
continue;
if (p === '.' || p === '') {
didSomething = true;
parts.splice(i, 1);
i--;
}
}
if (parts[0] === '.' &&
parts.length === 2 &&
(parts[1] === '.' || parts[1] === '')) {
didSomething = true;
parts.pop();
}
}
// <pre>/<p>/../<rest> -> <pre>/<rest>
// .. can not remove the root of a Windows path
const root = this.#rootIndex(parts) + 1;
let dd = root;
while (-1 !== (dd = parts.indexOf('..', dd + 1))) {
const p = parts[dd - 1];
if (p && p !== '.' && p !== '..' && p !== '**') {
didSomething = true;
parts.splice(dd - 1, 2);
dd = Math.max(dd - 2, root);
}
}
} while (didSomething);
return parts.length === 0 ? [''] : parts;
}
// First phase: single-pattern processing
// <pre> is 1 or more portions
// <rest> is 1 or more portions
// <p> is any portion other than ., .., '', or **
// <e> is . or ''
//
// **/.. is _brutal_ for filesystem walking performance, because
// it effectively resets the recursive walk each time it occurs,
// and ** cannot be reduced out by a .. pattern part like a regexp
// or most strings (other than .., ., and '') can be.
//
// <pre>/**/../<p>/<p>/<rest> -> {<pre>/../<p>/<p>/<rest>,<pre>/**/<p>/<p>/<rest>}
// <pre>/<e>/<rest> -> <pre>/<rest>
// <pre>/<p>/../<rest> -> <pre>/<rest>
// **/**/<rest> -> **/<rest>
//
// **/\*/<rest> -> \*/**/<rest> <== not valid because ** doesn't follow
// this WOULD be allowed if ** did follow symlinks, or * didn't
firstPhasePreProcess(globParts) {
// each **/.. split doubles the patterns, and adds a copy of the
// whole pattern. Throw if either gets too large. A partial split
// would match some paths and not others, depending on which rows
// the pass reached first.
const braceExpandMax = limit(this.options.braceExpandMax) ?? DEFAULT_BRACE_EXPAND_MAX;
let splitCells = 0;
const maxSplitCells = 1_000_000;
let didSomething = false;
do {
didSomething = false;
// <pre>/**/../<p>/<p>/<rest> -> {<pre>/../<p>/<p>/<rest>,<pre>/**/<p>/<p>/<rest>}
for (let parts of globParts) {
let gs = -1;
while (-1 !== (gs = parts.indexOf('**', gs + 1))) {
let gss = gs;
while (parts[gss + 1] === '**') {
// <pre>/**/**/<rest> -> <pre>/**/<rest>
gss++;
}
// eg, if gs is 2 and gss is 4, that means we have 3 **
// parts, and can remove 2 of them.
if (gss > gs) {
parts.splice(gs + 1, gss - gs);
}
let next = parts[gs + 1];
const p = parts[gs + 2];
const p2 = parts[gs + 3];
if (next !== '..')
continue;
if (!p ||
p === '.' ||
p === '..' ||
!p2 ||
p2 === '.' ||
p2 === '..') {
continue;
}
// Check before changing parts or allocating the new row.
const addedCells = parts.length - 1;
if (globParts.length >= braceExpandMax ||
splitCells + addedCells > maxSplitCells) {
throw new RangeError(`optimizationLevel 2: too many patterns from '**/..'`);
}
didSomething = true;
// edit parts in place, and push the new one
parts.splice(gs, 1);
const other = parts.slice(0);
other[gs] = '**';
splitCells += addedCells;
globParts.push(other);
gs--;
}
// <pre>/<e>/<rest> -> <pre>/<rest>
if (!this.preserveMultipleSlashes) {
for (let i = 1; i < parts.length - 1; i++) {
const p = parts[i];
// don't squeeze out UNC patterns
if (i === 1 && p === '' && parts[0] === '')
continue;
if (p === '.' || p === '') {
didSomething = true;
parts.splice(i, 1);
i--;
}
}
if (parts[0] === '.' &&
parts.length === 2 &&
(parts[1] === '.' || parts[1] === '')) {
didSomething = true;
parts.pop();
}
}
// <pre>/<p>/../<rest> -> <pre>/<rest>
// .. can not remove the root of a Windows path
const root = this.#rootIndex(parts) + 1;
let dd = root;
while (-1 !== (dd = parts.indexOf('..', dd + 1))) {
const p = parts[dd - 1];
if (p && p !== '.' && p !== '..' && p !== '**') {
didSomething = true;
const needDot = dd === 1 && parts[dd + 1] === '**';
const splin = needDot ? ['.'] : [];
parts.splice(dd - 1, 2, ...splin);
if (parts.length === 0)
parts.push('');
dd = Math.max(dd - 2, root);
}
}
}
} while (didSomething);
return globParts;
}
// second phase: multi-pattern dedupes
// {<pre>/<rest>,<pre>/<rest>} -> <pre>/<rest>
// {<pre>/_/<rest>,<pre>/<p>/<rest>} -> <pre>/_/<rest>
secondPhasePreProcess(globParts) {
const keys = new Set();
const rows = globParts.filter(parts => {
const key = parts.join('/');
if (keys.has(key))
return false;
keys.add(key);
return true;
});
// A row is covered by another row that has `*` at some positions,
// and is the same at all others. Collect each distinct set of `*`
// positions, then look up each row with `*` put at those positions.
const stars = new Map();
for (const parts of rows) {
const s = [];
for (let i = 0; i < parts.length; i++) {
if (parts[i] === '_')
s.push(i);
}
if (s.length)
stars.set(s.join(','), s);
}
// Each row is checked against each set of `*` positions, so skip
// this if there are too many. The patterns match the same paths
// either way.
if (!stars.size || rows.length * stars.size > 100_000)
return rows;
const { dot } = this.options;
return rows.filter(parts => {
for (const s of stars.values()) {
if (s[s.length - 1] >= parts.length)
continue;
const c = [...parts];
let ok = true;
let changed = false;
for (const i of s) {
const p = parts[i];
if (p === '_')
continue;
if (!p || p === '**' || (!dot && p.startsWith('.'))) {
ok = false;
break;
}
c[i] = '*';
changed = true;
}
if (ok && changed && keys.has(c.join('/')))
return false;
}
return true;
});
}
parseNegate() {
if (this.nonegate)
return;
const pattern = this.pattern;
let negate = false;
let negateOffset = 0;
for (let i = 0; i < pattern.length && pattern.charAt(i) === '!'; i++) {
negate = !negate;
negateOffset++;
}
if (negateOffset)
this.pattern = pattern.slice(negateOffset);
this.negate = negate;
}
/**
Match a `/`-split path against one row of the parsed pattern set.
This restores the minimatch v10 API consumed by typedoc while the
security-fixed v11 matcher remains authoritative underneath.

- `@param` {string[]} file split path portions
- `@param` {unknown[]} pattern parsed pattern row
- `@param` {boolean} partial whether an uncontradicted path prefix matches
- `@returns` {boolean} whether the row matches
