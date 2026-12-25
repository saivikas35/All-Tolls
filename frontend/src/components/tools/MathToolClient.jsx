"use client";

import React, { useMemo, useState } from "react";
import ToolWorkspace, { ClearButton, CopyButton, StatCard } from "./ToolWorkspace";
import {
  analyzePrime,
  calculateConvolution,
  calculateFactorial,
  calculateFibonacci,
  calculateGcdLcm,
  calculatePercentage,
  calculatePermComb,
  calculateRectangle,
  calculateStats,
  divideBinary,
  evaluateMathExpression,
  modularInverse,
  parseNumberList,
  primeFactorization,
  simpsonsRule,
  solveQuadratic,
  subtractMatrices,
  transposeMatrix,
} from "@/lib/tools/mathTools";

const MATH_META = {
  "scientific-calculator": { title: "Scientific Calculator", description: "Evaluate scientific expressions with trig, logarithms, factorials, powers, and constants safely." },
  "percentage-calculator": { title: "Percentage Calculator", description: "Compute X% of Y, percentage ratios, and percentage increase or decrease." },
  "average-calculator": { title: "Average Calculator", description: "Calculate arithmetic mean, sum, count, min, max, and range from a number list." },
  "mean-median-mode-calculator": { title: "Mean, Median & Mode Calculator", description: "Compute central tendency statistics and sorted dataset summary." },
  "standard-deviation-calculator": { title: "Standard Deviation Calculator", description: "Calculate sample and population standard deviation and variance." },
  "gcd-lcm-calculator": { title: "GCD & LCM Calculator", description: "Find Greatest Common Divisor and Least Common Multiple for two or more integers." },
  "prime-factorization-calculator": { title: "Prime Factorization Calculator", description: "Decompose any positive integer into its prime factors and exponential form." },
  "quadratic-equation-solver": { title: "Quadratic Equation Solver", description: "Solve ax² + bx + c = 0 for real or complex roots, discriminant, and vertex." },
  "permutation-combination-calculator": { title: "Permutation & Combination Calculator", description: "Compute exact nPr and nCr (with or without repetition) using arbitrary-precision BigInt." },
  "factorial-calculator": { title: "Factorial Calculator", description: "Compute exact n! up to 1,000 with digit count and trailing zero count." },
  "fibonacci-calculator": { title: "Fibonacci Calculator", description: "Find the nth Fibonacci number and sequence up to n = 1,000." },
  "prime-number-calculator": { title: "Prime Number Calculator", description: "Test primality, find nearest primes, or list all primes within a range." },
  "matrix-transpose-calculator": { title: "Matrix Transpose Calculator", description: "Compute the transpose Aᵀ of any m × n matrix." },
  "matrix-subtraction-calculator": { title: "Matrix Subtraction Calculator", description: "Subtract (or add) two matrices of matching dimensions." },
  "rectangle-area-calculator": { title: "Rectangle Area Calculator", description: "Calculate area, perimeter, and diagonal length of a rectangle." },
  "binary-division-calculator": { title: "Binary Division Calculator", description: "Divide binary integers and inspect quotient and remainder in binary and decimal." },
  "convolution-calculator": { title: "Convolution Calculator", description: "Compute the 1D discrete linear convolution (a * b) of two numeric sequences." },
  "modular-inverse-calculator": { title: "Modular Inverse Calculator", description: "Calculate a⁻¹ mod m using the Extended Euclidean Algorithm." },
  "coefficient-of-variation-calculator": { title: "Coefficient of Variation Calculator", description: "Compute relative dispersion (CV = σ / μ × 100%) for sample and population data." },
  "simpsons-rule-calculator": { title: "Simpson's Rule Calculator", description: "Approximate definite integrals ∫ f(x) dx numerically using Simpson's 1/3 Rule." },
};

export default function MathToolClient({ toolId }) {
  const meta = MATH_META[toolId] || { title: toolId, description: "" };

  // Scientific calculator
  const [sciExpr, setSciExpr] = useState("sin(45)^2 + cos(45)^2 + sqrt(144)");
  const [angleUnit, setAngleUnit] = useState("deg");
  const [history, setHistory] = useState([]);

  // Percentage
  const [pctMode, setPctMode] = useState("percent-of");
  const [pctA, setPctA] = useState("15");
  const [pctB, setPctB] = useState("240");

  // Number list tools (Average, MMM, StdDev, CV, GCD/LCM)
  const [numList, setNumList] = useState(
    toolId === "gcd-lcm-calculator" ? "24, 36, 60" : "10, 12, 23, 23, 16, 23, 21, 16"
  );

  // Single integer tools (Prime factorization, Factorial, Fibonacci, Prime)
  const [intInput, setIntInput] = useState(toolId === "factorial-calculator" ? "10" : toolId === "fibonacci-calculator" ? "15" : "360");
  const [rangeEnd, setRangeEnd] = useState("");

  // Quadratic
  const [qa, setQa] = useState("1");
  const [qb, setQb] = useState("-5");
  const [qc, setQc] = useState("6");

  // Perm & Comb
  const [pcN, setPcN] = useState("10");
  const [pcR, setPcR] = useState("3");
  const [pcRep, setPcRep] = useState(false);

  // Matrices
  const [matA, setMatA] = useState("1 2 3\n4 5 6");
  const [matB, setMatB] = useState("1 1 1\n2 2 2");
  const [matAdd, setMatAdd] = useState(false);

  // Rectangle
  const [rectW, setRectW] = useState("12");
  const [rectH, setRectH] = useState("5");

  // Binary division
  const [binA, setBinA] = useState("11010");
  const [binB, setBinB] = useState("101");

  // Convolution
  const [convA, setConvA] = useState("1, 2, 3");
  const [convB, setConvB] = useState("4, 5");

  // Modular inverse
  const [modA, setModA] = useState("3");
  const [modM, setModM] = useState("11");

  // Simpson's rule
  const [simExpr, setSimExpr] = useState("x^2 + 1");
  const [simA, setSimA] = useState("0");
  const [simB, setSimB] = useState("3");
  const [simN, setSimN] = useState("10");

  const result = useMemo(() => {
    try {
      switch (toolId) {
        case "scientific-calculator": {
          const val = evaluateMathExpression(sciExpr, { angleUnit });
          return { val: String(val), error: "" };
        }
        case "percentage-calculator":
          return { pct: calculatePercentage({ mode: pctMode, a: pctA, b: pctB }), error: "" };
        case "average-calculator":
        case "mean-median-mode-calculator":
        case "standard-deviation-calculator":
        case "coefficient-of-variation-calculator": {
          const nums = parseNumberList(numList);
          return { stats: calculateStats(nums), error: "" };
        }
        case "gcd-lcm-calculator":
          return { gcdLcm: calculateGcdLcm(numList), error: "" };
        case "prime-factorization-calculator":
          return { pf: primeFactorization(intInput), error: "" };
        case "quadratic-equation-solver":
          return { quad: solveQuadratic(qa, qb, qc), error: "" };
        case "permutation-combination-calculator":
          return { pc: calculatePermComb(pcN, pcR, pcRep), error: "" };
        case "factorial-calculator":
          return { fact: calculateFactorial(intInput), error: "" };
        case "fibonacci-calculator":
          return { fib: calculateFibonacci(intInput), error: "" };
        case "prime-number-calculator":
          return { prime: analyzePrime(intInput, rangeEnd.trim() ? rangeEnd : null), error: "" };
        case "matrix-transpose-calculator":
          return { mat: transposeMatrix(matA), error: "" };
        case "matrix-subtraction-calculator":
          return { mat: subtractMatrices(matA, matB, matAdd), error: "" };
        case "rectangle-area-calculator":
          return { rect: calculateRectangle(rectW, rectH), error: "" };
        case "binary-division-calculator":
          return { binDiv: divideBinary(binA, binB), error: "" };
        case "convolution-calculator":
          return { conv: calculateConvolution(convA, convB), error: "" };
        case "modular-inverse-calculator":
          return { modInv: modularInverse(modA, modM), error: "" };
        case "simpsons-rule-calculator":
          return { sim: simpsonsRule(simExpr, simA, simB, simN), error: "" };
        default:
          return { error: "" };
      }
    } catch (err) {
      return { error: err.message || "Invalid input." };
    }
  }, [
    toolId, sciExpr, angleUnit, pctMode, pctA, pctB, numList, intInput, rangeEnd,
    qa, qb, qc, pcN, pcR, pcRep, matA, matB, matAdd, rectW, rectH,
    binA, binB, convA, convB, modA, modM, simExpr, simA, simB, simN
  ]);

  const appendSci = (tok) => setSciExpr((prev) => prev + tok);

  return (
    <ToolWorkspace title={meta.title} description={meta.description} category="Calculators" error={result.error}>
      {toolId === "scientific-calculator" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 bg-gray-100 rounded-xl">
              {["deg", "rad"].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setAngleUnit(u)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase transition ${angleUnit === u ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600"}`}
                >
                  {u}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <ClearButton onClick={() => setSciExpr("")} />
              <CopyButton text={result.val || ""} />
            </div>
          </div>

          <div className="rounded-2xl bg-gray-900 text-white p-5 space-y-2">
            <input
              value={sciExpr}
              onChange={(e) => setSciExpr(e.target.value)}
              placeholder="Enter expression e.g. 2 * sin(30) + sqrt(16)"
              className="w-full bg-transparent font-mono text-base sm:text-lg text-gray-300 outline-none"
            />
            <div className="text-right text-3xl font-bold font-mono text-indigo-300 break-all">
              {result.error ? "Error" : result.val ?? "0"}
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {[
              "sin(", "cos(", "tan(", "sqrt(", "log(", "ln(",
              "pi", "e", "(", ")", "^", "!",
              "7", "8", "9", "/", "abs(", "round(",
              "4", "5", "6", "*", "floor(", "ceil(",
              "1", "2", "3", "-", "%", "cbrt(",
              "0", ".", "+", "exp(", "min(", "max(",
            ].map((btn) => (
              <button
                key={btn}
                type="button"
                onClick={() => appendSci(btn)}
                className="py-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-300 font-mono text-sm font-semibold text-gray-800 transition"
              >
                {btn}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!!result.error || !sciExpr.trim()}
            onClick={() => setHistory((h) => [{ expr: sciExpr, val: result.val }, ...h.slice(0, 9)])}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:bg-gray-300"
          >
            Save to Calculation History
          </button>

          {history.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase text-gray-500">History</div>
              {history.map((h, i) => (
                <div key={i} className="flex justify-between items-center px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-xs font-mono">
                  <button type="button" onClick={() => setSciExpr(h.expr)} className="text-indigo-600 hover:underline truncate mr-3">{h.expr}</button>
                  <span className="font-bold text-gray-900">= {h.val}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {toolId === "percentage-calculator" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              ["percent-of", "What is X% of Y?"],
              ["what-percent", "X is what % of Y?"],
              ["change", "% Change from X to Y"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPctMode(id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${pctMode === id ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                {pctMode === "percent-of" ? "Percentage (X%)" : pctMode === "what-percent" ? "Part (X)" : "Initial Value (X)"}
              </label>
              <input type="number" step="any" value={pctA} onChange={(e) => setPctA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                {pctMode === "percent-of" ? "Base Value (Y)" : pctMode === "what-percent" ? "Total (Y)" : "Final Value (Y)"}
              </label>
              <input type="number" step="any" value={pctB} onChange={(e) => setPctB(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-mono" />
            </div>
          </div>

          {result.pct && (
            <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-5 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-xs font-semibold uppercase text-indigo-600">Result</div>
                <div className="text-2xl font-bold text-indigo-950 mt-0.5">{result.pct.formula}</div>
              </div>
              <CopyButton text={String(result.pct.value)} />
            </div>
          )}
        </div>
      )}

      {["average-calculator", "mean-median-mode-calculator", "standard-deviation-calculator", "coefficient-of-variation-calculator", "gcd-lcm-calculator"].includes(toolId) && (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
              Enter {toolId === "gcd-lcm-calculator" ? "Integers" : "Numbers"} (comma, space, or newline separated)
            </label>
            <textarea
              value={numList}
              onChange={(e) => setNumList(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>

          {toolId === "gcd-lcm-calculator" && result.gcdLcm && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard label="GCD (Greatest Common Divisor)" value={result.gcdLcm.gcd} highlight />
              <StatCard label="LCM (Least Common Multiple)" value={result.gcdLcm.lcm} highlight />
            </div>
          )}

          {result.stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {toolId === "average-calculator" && (
                <>
                  <StatCard label="Arithmetic Mean" value={Number(result.stats.mean.toPrecision(10))} highlight />
                  <StatCard label="Sum" value={Number(result.stats.sum.toPrecision(10))} />
                  <StatCard label="Count" value={result.stats.count} />
                  <StatCard label="Min / Max" value={`${result.stats.min} / ${result.stats.max}`} sub={`Range: ${result.stats.range}`} />
                </>
              )}
              {toolId === "mean-median-mode-calculator" && (
                <>
                  <StatCard label="Mean" value={Number(result.stats.mean.toPrecision(10))} highlight />
                  <StatCard label="Median" value={Number(result.stats.median.toPrecision(10))} highlight />
                  <StatCard label="Mode(s)" value={result.stats.modes.length ? result.stats.modes.join(", ") : "No mode"} sub={result.stats.modeFrequency ? `Freq: ${result.stats.modeFrequency}` : "All unique"} />
                  <StatCard label="Range" value={Number(result.stats.range.toPrecision(10))} sub={`Count: ${result.stats.count}`} />
                </>
              )}
              {toolId === "standard-deviation-calculator" && (
                <>
                  <StatCard label="Sample Std Dev (s)" value={Number(result.stats.sampleStdDev.toPrecision(10))} highlight />
                  <StatCard label="Population Std Dev (σ)" value={Number(result.stats.popStdDev.toPrecision(10))} highlight />
                  <StatCard label="Sample Variance (s²)" value={Number(result.stats.sampleVariance.toPrecision(10))} />
                  <StatCard label="Mean (μ)" value={Number(result.stats.mean.toPrecision(10))} sub={`N = ${result.stats.count}`} />
                </>
              )}
              {toolId === "coefficient-of-variation-calculator" && (
                <>
                  <StatCard label="Sample CV (%)" value={result.stats.cvSample !== null ? `${Number(result.stats.cvSample.toPrecision(8))}%` : "N/A (mean = 0)"} highlight />
                  <StatCard label="Population CV (%)" value={result.stats.cvPopulation !== null ? `${Number(result.stats.cvPopulation.toPrecision(8))}%` : "N/A (mean = 0)"} highlight />
                  <StatCard label="Mean (μ)" value={Number(result.stats.mean.toPrecision(10))} />
                  <StatCard label="Sample Std Dev (s)" value={Number(result.stats.sampleStdDev.toPrecision(10))} />
                </>
              )}
            </div>
          )}
        </div>
      )}

      {["prime-factorization-calculator", "factorial-calculator", "fibonacci-calculator", "prime-number-calculator"].includes(toolId) && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
                {toolId === "prime-number-calculator" ? "Number (or Range Start)" : "Integer Input (n)"}
              </label>
              <input type="number" value={intInput} onChange={(e) => setIntInput(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
            {toolId === "prime-number-calculator" && (
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Optional Range End (leave empty for single check)</label>
                <input type="number" value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} placeholder="e.g. 100" className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
              </div>
            )}
          </div>

          {result.pf && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Exponential Form" value={result.pf.exponential} highlight />
              <StatCard label="Primality" value={result.pf.isPrime ? "Prime" : "Composite"} />
              <StatCard label="Prime Factors" value={result.pf.factors.join(" × ")} />
            </div>
          )}

          {result.fact && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard label="Input (n)" value={`${result.fact.n}!`} />
                <StatCard label="Total Digits" value={result.fact.digits} highlight />
                <StatCard label="Trailing Zeros" value={result.fact.trailingZeros} />
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold uppercase text-gray-500">Exact BigInt Result</span>
                  <CopyButton text={result.fact.value} />
                </div>
                <div className="font-mono text-sm break-all text-gray-900">{result.fact.value}</div>
              </div>
            </div>
          )}

          {result.fib && (
            <div className="space-y-3">
              <StatCard label={`F(${result.fib.n})`} value={result.fib.nthValue} highlight />
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold uppercase text-gray-500">Sequence F(0)…F({result.fib.n})</span>
                  <CopyButton text={result.fib.sequence.join(", ")} />
                </div>
                <div className="font-mono text-xs sm:text-sm break-all text-gray-800 max-h-64 overflow-auto">{result.fib.sequence.join(", ")}</div>
              </div>
            </div>
          )}

          {result.prime && result.prime.mode === "single" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label={`Is ${result.prime.number} Prime?`} value={result.prime.isPrime ? "Yes — Prime" : `No (divisible by ${result.prime.smallestDivisor ?? "N/A"})`} highlight />
              <StatCard label="Previous Prime" value={result.prime.prevPrime ?? "None"} />
              <StatCard label="Next Prime" value={result.prime.nextPrime} />
            </div>
          )}

          {result.prime && result.prime.mode === "range" && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold uppercase text-gray-500">Found {result.prime.count} Primes in [{result.prime.start}, {result.prime.end}]</span>
                <CopyButton text={result.prime.primes.join(", ")} />
              </div>
              <div className="font-mono text-xs sm:text-sm break-all max-h-64 overflow-auto">{result.prime.primes.join(", ")}</div>
            </div>
          )}
        </div>
      )}

      {toolId === "quadratic-equation-solver" && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[["a (x²)", qa, setQa], ["b (x)", qb, setQb], ["c (const)", qc, setQc]].map(([label, val, setVal]) => (
              <div key={label}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
                <input type="number" step="any" value={val} onChange={(e) => setVal(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2.5 font-mono text-sm" />
              </div>
            ))}
          </div>
          {result.quad && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Roots" value={result.quad.roots.join(" , ")} highlight />
              <StatCard label="Discriminant (Δ)" value={result.quad.discriminant ?? "Linear"} />
              <StatCard label="Vertex (h, k)" value={result.quad.vertex ? `(${result.quad.vertex.join(", ")})` : "N/A"} />
            </div>
          )}
        </div>
      )}

      {toolId === "permutation-combination-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Total Items (n ≤ 500)</label>
              <input type="number" min={0} max={500} value={pcN} onChange={(e) => setPcN(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2.5 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Selected Items (r ≤ 500)</label>
              <input type="number" min={0} max={500} value={pcR} onChange={(e) => setPcR(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2.5 font-mono text-sm" />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 pb-2.5 cursor-pointer">
              <input type="checkbox" checked={pcRep} onChange={(e) => setPcRep(e.target.checked)} className="accent-indigo-600" />
              Allow repetition
            </label>
          </div>
          {result.pc && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard label="Permutations (nPr)" value={result.pc.nPr} highlight />
              <StatCard label="Combinations (nCr)" value={result.pc.nCr} highlight />
            </div>
          )}
        </div>
      )}

      {(toolId === "matrix-transpose-calculator" || toolId === "matrix-subtraction-calculator") && (
        <div className="space-y-5">
          {toolId === "matrix-subtraction-calculator" && (
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" checked={matAdd} onChange={(e) => setMatAdd(e.target.checked)} className="accent-indigo-600" />
              Switch to Matrix Addition (A + B)
            </label>
          )}
          <div className={`grid grid-cols-1 ${toolId === "matrix-subtraction-calculator" ? "md:grid-cols-2" : ""} gap-4`}>
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Matrix A (rows by newline, cols by space/comma)</label>
              <textarea value={matA} onChange={(e) => setMatA(e.target.value)} rows={5} className="w-full rounded-xl border border-gray-300 p-3 font-mono text-sm" />
            </div>
            {toolId === "matrix-subtraction-calculator" && (
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Matrix B</label>
                <textarea value={matB} onChange={(e) => setMatB(e.target.value)} rows={5} className="w-full rounded-xl border border-gray-300 p-3 font-mono text-sm" />
              </div>
            )}
          </div>
          {result.mat && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold uppercase text-gray-500">Output Matrix ({result.mat.dimensions})</span>
                <CopyButton text={result.mat.formatted} />
              </div>
              <pre className="font-mono text-sm text-indigo-900 overflow-x-auto">{result.mat.formatted}</pre>
            </div>
          )}
        </div>
      )}

      {toolId === "rectangle-area-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Width</label>
              <input type="number" step="any" value={rectW} onChange={(e) => setRectW(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Height / Length</label>
              <input type="number" step="any" value={rectH} onChange={(e) => setRectH(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
          </div>
          {result.rect && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Area (w × h)" value={result.rect.area} highlight />
              <StatCard label="Perimeter (2w + 2h)" value={result.rect.perimeter} />
              <StatCard label="Diagonal (√(w² + h²))" value={result.rect.diagonal} />
            </div>
          )}
        </div>
      )}

      {toolId === "binary-division-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Binary Dividend</label>
              <input value={binA} onChange={(e) => setBinA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Binary Divisor</label>
              <input value={binB} onChange={(e) => setBinB(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
          </div>
          {result.binDiv && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard label="Binary Quotient" value={result.binDiv.quotientBinary} sub={`Decimal: ${result.binDiv.quotientDecimal}`} highlight />
              <StatCard label="Binary Remainder" value={result.binDiv.remainderBinary} sub={`Decimal: ${result.binDiv.remainderDecimal}`} highlight />
            </div>
          )}
        </div>
      )}

      {toolId === "convolution-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Sequence a[n]</label>
              <input value={convA} onChange={(e) => setConvA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Sequence b[n]</label>
              <input value={convB} onChange={(e) => setConvB(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
          </div>
          {result.conv && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold uppercase text-gray-500">Discrete Convolution (a * b) — {result.conv.result.length} terms</span>
                <CopyButton text={result.conv.result.join(", ")} />
              </div>
              <div className="font-mono text-lg font-bold text-indigo-700">[{result.conv.result.join(", ")}]</div>
            </div>
          )}
        </div>
      )}

      {toolId === "modular-inverse-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Integer (a)</label>
              <input value={modA} onChange={(e) => setModA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Modulus (m &gt; 1)</label>
              <input value={modM} onChange={(e) => setModM(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
          </div>
          {result.modInv && (
            <StatCard label="Modular Multiplicative Inverse (a⁻¹ mod m)" value={result.modInv.inverse} sub={result.modInv.verification} highlight />
          )}
        </div>
      )}

      {toolId === "simpsons-rule-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Integrand f(x) (e.g. sin(x) + x^2)</label>
              <input value={simExpr} onChange={(e) => setSimExpr(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Lower Bound (a)</label>
              <input type="number" step="any" value={simA} onChange={(e) => setSimA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Upper Bound (b)</label>
              <input type="number" step="any" value={simB} onChange={(e) => setSimB(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm" />
            </div>
          </div>
          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Even Subintervals (n)</label>
            <input type="number" min={2} max={10000} step={2} value={simN} onChange={(e) => setSimN(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm" />
          </div>
          {result.sim && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Approximate Integral ∫ f(x) dx" value={result.sim.integral} highlight />
              <StatCard label="Step Width (h)" value={result.sim.stepSize} />
              <StatCard label="Subintervals (n)" value={result.sim.subintervals} />
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
