/**
 * Pure JavaScript mathematical & scientific calculation utilities (Category E — 20 tools).
 * Uses a safe recursive-descent math parser (NO eval or Function).
 */

/* ── Safe Recursive-Descent Math Parser (No eval!) ───────────────────────── */
export function evaluateMathExpression(expr = "", { x = null, angleUnit = "rad" } = {}) {
  const raw = String(expr).trim();
  if (!raw) throw new Error("Expression cannot be empty.");

  // Tokenize
  const tokens = [];
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = ch;
      i++;
      while (i < raw.length && /[0-9.eE]/.test(raw[i])) {
        if ((raw[i] === "e" || raw[i] === "E") && (raw[i + 1] === "+" || raw[i + 1] === "-")) {
          num += raw[i] + raw[i + 1];
          i += 2;
          continue;
        }
        num += raw[i++];
      }
      const val = Number(num);
      if (!Number.isFinite(val)) throw new Error(`Invalid number "${num}"`);
      tokens.push({ type: "num", value: val });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let id = ch;
      i++;
      while (i < raw.length && /[A-Za-z0-9_]/.test(raw[i])) id += raw[i++];
      tokens.push({ type: "id", value: id.toLowerCase() });
      continue;
    }
    if ("+-*/%^(),!".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}" in expression.`);
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (v) => (angleUnit === "deg" ? (v * Math.PI) / 180 : v);
  const fromRad = (v) => (angleUnit === "deg" ? (v * 180) / Math.PI : v);

  const factInt = (n) => {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
      throw new Error("Factorial requires an integer between 0 and 170.");
    }
    let acc = 1;
    for (let k = 2; k <= n; k++) acc *= k;
    return acc;
  };

  function parseExpression() {
    let left = parseTerm();
    while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm() {
    let left = parsePower();
    while (peek()?.type === "op" && (peek().value === "*" || peek().value === "/" || peek().value === "%")) {
      const op = consume().value;
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Division by zero.");
        left /= right;
      } else {
        if (right === 0) throw new Error("Modulo by zero.");
        left %= right;
      }
    }
    return left;
  }

  function parsePower() {
    const base = parseUnary();
    if (peek()?.type === "op" && peek().value === "^") {
      consume();
      const exp = parsePower(); // right-associative
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary() {
    if (peek()?.type === "op" && (peek().value === "-" || peek().value === "+")) {
      const op = consume().value;
      const v = parseUnary();
      return op === "-" ? -v : v;
    }
    return parsePostfix();
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek()?.type === "op" && peek().value === "!") {
      consume();
      val = factInt(val);
    }
    return val;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression.");
    if (tok.type === "num") {
      consume();
      return tok.value;
    }
    if (tok.type === "op" && tok.value === "(") {
      consume();
      const val = parseExpression();
      if (peek()?.value !== ")") throw new Error("Missing closing parenthesis ')'.");
      consume();
      return val;
    }
    if (tok.type === "id") {
      consume();
      const name = tok.value;
      if (name === "pi") return Math.PI;
      if (name === "e") return Math.E;
      if (name === "x") {
        if (x === null || x === undefined) throw new Error("Variable 'x' is not defined in this context.");
        return x;
      }
      if (peek()?.value !== "(") throw new Error(`Unknown identifier "${name}".`);
      consume(); // '('
      const args = [parseExpression()];
      while (peek()?.value === ",") {
        consume();
        args.push(parseExpression());
      }
      if (peek()?.value !== ")") throw new Error(`Missing ')' after ${name}(...).`);
      consume();

      const a = args[0];
      switch (name) {
        case "sin": return Math.sin(toRad(a));
        case "cos": return Math.cos(toRad(a));
        case "tan": return Math.tan(toRad(a));
        case "asin": return fromRad(Math.asin(a));
        case "acos": return fromRad(Math.acos(a));
        case "atan": return fromRad(Math.atan(a));
        case "sinh": return Math.sinh(a);
        case "cosh": return Math.cosh(a);
        case "tanh": return Math.tanh(a);
        case "sqrt":
          if (a < 0) throw new Error("Square root of negative number is not real.");
          return Math.sqrt(a);
        case "cbrt": return Math.cbrt(a);
        case "abs": return Math.abs(a);
        case "floor": return Math.floor(a);
        case "ceil": return Math.ceil(a);
        case "round": return Math.round(a);
        case "ln":
        case "loge":
          if (a <= 0) throw new Error("Logarithm input must be > 0.");
          return Math.log(a);
        case "log":
        case "log10":
          if (a <= 0) throw new Error("Logarithm input must be > 0.");
          return Math.log10(a);
        case "log2":
          if (a <= 0) throw new Error("Logarithm input must be > 0.");
          return Math.log2(a);
        case "exp": return Math.exp(a);
        case "pow":
          if (args.length < 2) throw new Error("pow(base, exp) requires 2 arguments.");
          return Math.pow(args[0], args[1]);
        case "min": return Math.min(...args);
        case "max": return Math.max(...args);
        default:
          throw new Error(`Unsupported function "${name}".`);
      }
    }
    throw new Error(`Unexpected token "${tok.value}".`);
  }

  const res = parseExpression();
  if (pos < tokens.length) {
    throw new Error(`Unexpected token "${tokens[pos].value}".`);
  }
  if (!Number.isFinite(res)) {
    throw new Error("Result is undefined or exceeds numeric range.");
  }
  return Number(res.toPrecision(12));
}

/* ── Helper: Parse Number List ───────────────────────────────────────────── */
export function parseNumberList(input = "") {
  const tokens = String(input).trim().split(/[\s,;]+/).filter(Boolean);
  if (tokens.length === 0) throw new Error("Enter at least one number.");
  return tokens.map((t) => {
    const n = Number(t);
    if (!Number.isFinite(n)) throw new Error(`Invalid number: "${t}"`);
    return n;
  });
}

/* ── 2. Percentage Calculator ────────────────────────────────────────────── */
export function calculatePercentage({ mode = "percent-of", a = 0, b = 0 } = {}) {
  const x = Number(a), y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error("Enter valid numbers.");
  if (mode === "percent-of") {
    const value = (x / 100) * y;
    return { value, formula: `${x}% of ${y} = ${Number(value.toPrecision(12))}` };
  }
  if (mode === "what-percent") {
    if (y === 0) throw new Error("Denominator (Y) cannot be zero.");
    const value = (x / y) * 100;
    return { value, formula: `${x} is ${Number(value.toPrecision(12))}% of ${y}` };
  }
  if (mode === "change") {
    if (x === 0) throw new Error("Starting value cannot be zero for percentage change.");
    const value = ((y - x) / Math.abs(x)) * 100;
    return { value, formula: `Change from ${x} to ${y} = ${value >= 0 ? "+" : ""}${Number(value.toPrecision(12))}%` };
  }
  throw new Error("Unknown percentage mode.");
}

/* ── 3 & 4 & 5 & 19. Statistical Calculators ─────────────────────────────── */
export function calculateStats(nums = []) {
  if (!nums.length) throw new Error("Enter at least one number.");
  const n = nums.length;
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  const freq = new Map();
  let maxFreq = 0;
  for (const v of nums) {
    const f = (freq.get(v) || 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes = maxFreq > 1
    ? Array.from(freq.entries()).filter(([, f]) => f === maxFreq).map(([v]) => v).sort((a, b) => a - b)
    : [];

  const sqDiffSum = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const popVariance = sqDiffSum / n;
  const popStdDev = Math.sqrt(popVariance);
  const sampleVariance = n > 1 ? sqDiffSum / (n - 1) : 0;
  const sampleStdDev = n > 1 ? Math.sqrt(sampleVariance) : 0;

  return {
    count: n,
    sum,
    mean,
    median,
    modes,
    modeFrequency: maxFreq > 1 ? maxFreq : 0,
    min: sorted[0],
    max: sorted[n - 1],
    range: sorted[n - 1] - sorted[0],
    sorted,
    popVariance,
    popStdDev,
    sampleVariance,
    sampleStdDev,
    cvPopulation: mean !== 0 ? (popStdDev / Math.abs(mean)) * 100 : null,
    cvSample: mean !== 0 && n > 1 ? (sampleStdDev / Math.abs(mean)) * 100 : null,
  };
}

/* ── 6. GCD and LCM (BigInt) ─────────────────────────────────────────────── */
function gcdBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function calculateGcdLcm(input = "") {
  const tokens = String(input).trim().split(/[\s,;]+/).filter(Boolean);
  if (tokens.length < 2) throw new Error("Enter at least two integers.");
  const vals = tokens.map((t) => {
    if (!/^-?\d+$/.test(t)) throw new Error(`Invalid integer: "${t}"`);
    return BigInt(t);
  });
  let g = vals[0] < 0n ? -vals[0] : vals[0];
  let l = vals[0] < 0n ? -vals[0] : vals[0];
  for (let i = 1; i < vals.length; i++) {
    const v = vals[i] < 0n ? -vals[i] : vals[i];
    g = gcdBig(g, v);
    l = g === 0n || v === 0n ? 0n : (l / gcdBig(l, v)) * v;
  }
  return { gcd: g.toString(), lcm: l.toString(), numbers: vals.map((v) => v.toString()) };
}

/* ── 7. Prime Factorization ──────────────────────────────────────────────── */
export function primeFactorization(nInput) {
  const n = Number(nInput);
  if (!Number.isInteger(n) || n < 2 || n > 1e15) {
    throw new Error("Enter an integer between 2 and 1,000,000,000,000,000.");
  }
  let rem = n;
  const factors = [];
  const counts = new Map();

  const record = (p) => {
    factors.push(p);
    counts.set(p, (counts.get(p) || 0) + 1);
  };

  while (rem % 2 === 0) {
    record(2);
    rem /= 2;
  }
  let d = 3;
  while (d * d <= rem) {
    while (rem % d === 0) {
      record(d);
      rem /= d;
    }
    d += 2;
  }
  if (rem > 1) record(rem);

  const exponential = Array.from(counts.entries())
    .map(([p, exp]) => (exp > 1 ? `${p}^${exp}` : `${p}`))
    .join(" × ");

  return {
    number: n,
    isPrime: factors.length === 1,
    factors,
    exponential,
    uniquePrimes: Array.from(counts.keys()),
  };
}

/* ── 8. Quadratic Equation Solver ────────────────────────────────────────── */
export function solveQuadratic(aIn, bIn, cIn) {
  const a = Number(aIn), b = Number(bIn), c = Number(cIn);
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    throw new Error("Coefficients a, b, and c must be finite numbers.");
  }
  if (a === 0) {
    if (b === 0) {
      throw new Error(c === 0 ? "Infinite solutions (0 = 0)." : "No solution (contradiction).");
    }
    const root = -c / b;
    return { type: "linear", discriminant: null, roots: [String(Number(root.toPrecision(10)))], vertex: null };
  }
  const disc = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  const fmt = (v) => String(Number(v.toPrecision(10)));

  if (disc > 0) {
    const r1 = (-b + Math.sqrt(disc)) / (2 * a);
    const r2 = (-b - Math.sqrt(disc)) / (2 * a);
    return { type: "two-real", discriminant: disc, roots: [fmt(r1), fmt(r2)], vertex: [fmt(vx), fmt(vy)] };
  }
  if (disc === 0) {
    return { type: "one-real", discriminant: 0, roots: [fmt(vx)], vertex: [fmt(vx), fmt(vy)] };
  }
  const imag = Math.sqrt(-disc) / (2 * a);
  const absImag = fmt(Math.abs(imag));
  const realStr = fmt(vx);
  return {
    type: "complex",
    discriminant: disc,
    roots: [`${realStr} + ${absImag}i`, `${realStr} - ${absImag}i`],
    vertex: [fmt(vx), fmt(vy)],
  };
}

/* ── 9 & 10. Permutation, Combination & Factorial (BigInt) ───────────────── */
function bigFactorial(n) {
  let res = 1n;
  for (let i = 2n; i <= BigInt(n); i++) res *= i;
  return res;
}

export function calculateFactorial(nIn) {
  const n = Number(nIn);
  if (!Number.isInteger(n) || n < 0 || n > 1000) {
    throw new Error("Enter an integer between 0 and 1,000.");
  }
  const val = bigFactorial(n).toString();
  let trailingZeros = 0;
  for (let p = 5; p <= n; p *= 5) trailingZeros += Math.floor(n / p);
  return { n, value: val, digits: val.length, trailingZeros };
}

export function calculatePermComb(nIn, rIn, withRepetition = false) {
  const n = Number(nIn), r = Number(rIn);
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0) {
    throw new Error("n and r must be non-negative integers.");
  }
  if (n > 500 || r > 500) {
    throw new Error("n and r must be ≤ 500 to avoid oversized outputs.");
  }
  if (!withRepetition && r > n) {
    throw new Error("Without repetition, r cannot exceed n.");
  }
  if (withRepetition) {
    const perm = (BigInt(n) ** BigInt(r)).toString();
    const comb = n === 0 && r === 0 ? "1" : n === 0 ? "0" : (bigFactorial(n + r - 1) / (bigFactorial(r) * bigFactorial(n - 1))).toString();
    return { nPr: perm, nCr: comb };
  }
  const nFact = bigFactorial(n);
  const nMinusRFact = bigFactorial(n - r);
  const rFact = bigFactorial(r);
  return {
    nPr: (nFact / nMinusRFact).toString(),
    nCr: (nFact / (rFact * nMinusRFact)).toString(),
  };
}

/* ── 11. Fibonacci Calculator ────────────────────────────────────────────── */
export function calculateFibonacci(nIn) {
  const n = Number(nIn);
  if (!Number.isInteger(n) || n < 0 || n > 1000) {
    throw new Error("Enter an index n between 0 and 1,000.");
  }
  const seq = [0n];
  if (n >= 1) seq.push(1n);
  for (let i = 2; i <= n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return {
    n,
    nthValue: seq[n].toString(),
    sequence: seq.map((x) => x.toString()),
  };
}

/* ── 12. Prime Number Calculator ─────────────────────────────────────────── */
function isPrimeInt(n) {
  if (n < 2) return { prime: false, divisor: null };
  if (n === 2 || n === 3) return { prime: true, divisor: null };
  if (n % 2 === 0) return { prime: false, divisor: 2 };
  if (n % 3 === 0) return { prime: false, divisor: 3 };
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0) return { prime: false, divisor: i };
    if (n % (i + 2) === 0) return { prime: false, divisor: i + 2 };
  }
  return { prime: true, divisor: null };
}

export function analyzePrime(nIn, rangeEndIn = null) {
  if (rangeEndIn !== null && rangeEndIn !== "") {
    const start = Math.max(2, Math.ceil(Number(nIn)));
    const end = Math.floor(Number(rangeEndIn));
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
      throw new Error("Enter a valid range where start ≤ end.");
    }
    if (end - start > 100000) {
      throw new Error("Range span must be ≤ 100,000 numbers.");
    }
    const primes = [];
    for (let k = start; k <= end; k++) {
      if (isPrimeInt(k).prime) primes.push(k);
    }
    return { mode: "range", start, end, primes, count: primes.length };
  }

  const n = Number(nIn);
  if (!Number.isInteger(n) || n < 0 || n > 1e14) {
    throw new Error("Enter a non-negative integer ≤ 10^14.");
  }
  const check = isPrimeInt(n);
  let nextPrime = Math.max(2, n + 1);
  while (!isPrimeInt(nextPrime).prime) nextPrime++;
  let prevPrime = n - 1;
  while (prevPrime >= 2 && !isPrimeInt(prevPrime).prime) prevPrime--;

  return {
    mode: "single",
    number: n,
    isPrime: check.prime,
    smallestDivisor: check.divisor,
    nextPrime,
    prevPrime: prevPrime >= 2 ? prevPrime : null,
  };
}

/* ── 13 & 14. Matrix Transpose & Subtraction ─────────────────────────────── */
export function parseMatrix(input = "") {
  const rows = String(input)
    .trim()
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean);
  if (rows.length === 0) throw new Error("Matrix cannot be empty.");
  const matrix = rows.map((row) =>
    row.split(/[\s,;]+/).filter(Boolean).map((cell) => {
      const val = Number(cell);
      if (!Number.isFinite(val)) throw new Error(`Invalid matrix value "${cell}"`);
      return val;
    })
  );
  const cols = matrix[0].length;
  if (cols === 0 || matrix.some((r) => r.length !== cols)) {
    throw new Error("All rows in the matrix must have the exact same number of columns.");
  }
  return matrix;
}

export function formatMatrix(m) {
  return m.map((r) => r.map((v) => Number(v.toPrecision(10))).join("\t")).join("\n");
}

export function transposeMatrix(input = "") {
  const m = parseMatrix(input);
  const rows = m.length;
  const cols = m[0].length;
  const t = Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (__, r) => m[r][c])
  );
  return { matrix: t, formatted: formatMatrix(t), dimensions: `${cols} × ${rows}` };
}

export function subtractMatrices(inputA = "", inputB = "", addMode = false) {
  const a = parseMatrix(inputA);
  const b = parseMatrix(inputB);
  if (a.length !== b.length || a[0].length !== b[0].length) {
    throw new Error(`Dimension mismatch: Matrix A is ${a.length}×${a[0].length}, Matrix B is ${b.length}×${b[0].length}.`);
  }
  const out = a.map((row, r) =>
    row.map((val, c) => (addMode ? val + b[r][c] : val - b[r][c]))
  );
  return { matrix: out, formatted: formatMatrix(out), dimensions: `${a.length} × ${a[0].length}` };
}

/* ── 15. Rectangle Area Calculator ───────────────────────────────────────── */
export function calculateRectangle(widthIn, heightIn) {
  const w = Number(widthIn), h = Number(heightIn);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    throw new Error("Width and height must be positive numbers.");
  }
  return {
    area: Number((w * h).toPrecision(12)),
    perimeter: Number((2 * (w + h)).toPrecision(12)),
    diagonal: Number(Math.hypot(w, h).toPrecision(12)),
  };
}

/* ── 16. Binary Division Calculator ──────────────────────────────────────── */
export function divideBinary(dividendStr = "", divisorStr = "") {
  const aStr = String(dividendStr).trim().replace(/^0b/i, "");
  const bStr = String(divisorStr).trim().replace(/^0b/i, "");
  if (!/^[01]+$/.test(aStr) || !/^[01]+$/.test(bStr)) {
    throw new Error("Both dividend and divisor must be valid binary integers (0 and 1 only).");
  }
  const dividend = BigInt("0b" + aStr);
  const divisor = BigInt("0b" + bStr);
  if (divisor === 0n) throw new Error("Division by zero is undefined.");
  const quotient = dividend / divisor;
  const remainder = dividend % divisor;
  return {
    quotientBinary: quotient.toString(2),
    remainderBinary: remainder.toString(2),
    dividendDecimal: dividend.toString(10),
    divisorDecimal: divisor.toString(10),
    quotientDecimal: quotient.toString(10),
    remainderDecimal: remainder.toString(10),
  };
}

/* ── 17. Convolution Calculator ──────────────────────────────────────────── */
export function calculateConvolution(seqAStr = "", seqBStr = "") {
  const a = parseNumberList(seqAStr);
  const b = parseNumberList(seqBStr);
  const len = a.length + b.length - 1;
  const out = new Array(len).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      out[i + j] += a[i] * b[j];
    }
  }
  return {
    a,
    b,
    result: out.map((v) => Number(v.toPrecision(12))),
  };
}

/* ── 18. Modular Inverse Calculator ──────────────────────────────────────── */
export function modularInverse(aIn, mIn) {
  if (!/^-?\d+$/.test(String(aIn).trim()) || !/^-?\d+$/.test(String(mIn).trim())) {
    throw new Error("Both a and m must be integers.");
  }
  const a = BigInt(String(aIn).trim());
  const m = BigInt(String(mIn).trim());
  if (m <= 1n) throw new Error("Modulus m must be greater than 1.");

  let oldR = ((a % m) + m) % m;
  let r = m;
  let oldS = 1n;
  let s = 0n;

  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }

  if (oldR !== 1n) {
    throw new Error(`No modular inverse exists because gcd(${a}, ${m}) = ${oldR} ≠ 1.`);
  }
  const inv = ((oldS % m) + m) % m;
  return {
    inverse: inv.toString(),
    verification: `(${a} × ${inv}) mod ${m} = ${(((a * inv) % m) + m) % m}`,
  };
}

/* ── 20. Simpson's Rule Calculator ───────────────────────────────────────── */
export function simpsonsRule(expr = "x^2", aIn = 0, bIn = 1, nIn = 10) {
  const a = Number(aIn), b = Number(bIn), n = Number(nIn);
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error("Bounds a and b must be finite numbers.");
  if (!Number.isInteger(n) || n < 2 || n > 10000 || n % 2 !== 0) {
    throw new Error("Number of subintervals n must be an even integer between 2 and 10,000.");
  }
  const h = (b - a) / n;
  let sum = evaluateMathExpression(expr, { x: a }) + evaluateMathExpression(expr, { x: b });
  for (let i = 1; i < n; i++) {
    const xi = a + i * h;
    const fx = evaluateMathExpression(expr, { x: xi });
    sum += (i % 2 === 1 ? 4 : 2) * fx;
  }
  const integral = (h / 3) * sum;
  return {
    integral: Number(integral.toPrecision(12)),
    stepSize: Number(h.toPrecision(10)),
    subintervals: n,
  };
}
