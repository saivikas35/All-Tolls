"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ShieldCheck, Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  checkPasswordStrength,
  compareHashes,
  generateRandomStrings,
  generateRandomTokens,
  generateSecureNumbers,
  generateStrongPasswords,
  hashFileBytes,
  shaDigest,
} from "@/lib/tools/securityTools";

const SECURITY_META = {
  "password-generator": {
    title: "Strong Password Generator",
    description: "Generate cryptographically secure random passwords locally using Web Crypto. Nothing is ever stored or transmitted.",
  },
  "password-strength-checker": {
    title: "Password Strength Checker",
    description: "Check password entropy, character diversity, common patterns, and estimated crack resistance locally.",
  },
  "sha256-generator": {
    title: "SHA-256 Hash Generator",
    description: "Compute SHA-256 cryptographic hashes locally via Web Crypto API for integrity and verification.",
  },
  "sha512-generator": {
    title: "SHA-512 Hash Generator",
    description: "Compute 512-bit SHA-512 cryptographic digests locally via Web Crypto API.",
  },
  "random-token-generator": {
    title: "Random Token Generator",
    description: "Generate high-entropy API keys, session tokens, and secrets using crypto.getRandomValues().",
  },
  "random-string-generator": {
    title: "Random String Generator",
    description: "Generate secure random strings from standard or custom character sets.",
  },
  "secure-random-number": {
    title: "Secure Random Number Generator",
    description: "Generate unbiased cryptographically random integers or decimals within any range.",
  },
  "hash-comparison": {
    title: "Hash Comparison Tool",
    description: "Compare two hash digests safely and automatically detect algorithm bit length.",
  },
  "file-hash-checker": {
    title: "File Hash Checker",
    description: "Compute SHA-256, SHA-512, SHA-384, and legacy SHA-1 file checksums locally without uploading your file.",
  },
};

export default function SecurityToolClient({ toolId }) {
  const meta = SECURITY_META[toolId] || { title: toolId, description: "" };
  const [error, setError] = useState("");

  // Password generator
  const [pwLen, setPwLen] = useState(16);
  const [pwCount, setPwCount] = useState(5);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwDigits, setPwDigits] = useState(true);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [pwNoAmbig, setPwNoAmbig] = useState(true);
  const [pwOut, setPwOut] = useState({ passwords: [], entropyBits: 0 });

  // Strength checker
  const [testPw, setTestPw] = useState("");
  const [showPw, setShowPw] = useState(false);

  // SHA-256 / SHA-512
  const [hashInput, setHashInput] = useState("AllTools Security");
  const [hashUpper, setHashUpper] = useState(false);
  const [hashOut, setHashOut] = useState({ hex: "", base64: "", bits: 256 });

  // Random Token
  const [tokBytes, setTokBytes] = useState(32);
  const [tokFmt, setTokFmt] = useState("hex");
  const [tokCount, setTokCount] = useState(5);
  const [tokens, setTokens] = useState([]);

  // Random String
  const [strLen, setStrLen] = useState(16);
  const [strCharset, setStrCharset] = useState("alphanumeric");
  const [strCustom, setStrCustom] = useState("ABCDEF0123456789");
  const [strPrefix, setStrPrefix] = useState("");
  const [strSuffix, setStrSuffix] = useState("");
  const [strCount, setStrCount] = useState(10);
  const [randStrings, setRandStrings] = useState([]);

  // Secure Random Number
  const [numMin, setNumMin] = useState(1);
  const [numMax, setNumMax] = useState(100);
  const [numCount, setNumCount] = useState(10);
  const [numUnique, setNumUnique] = useState(true);
  const [numFloat, setNumFloat] = useState(false);
  const [numDecimals, setNumDecimals] = useState(2);
  const [randNums, setRandNums] = useState([]);

  // Hash comparison
  const [hashA, setHashA] = useState("");
  const [hashB, setHashB] = useState("");

  // File hash checker
  const [fileInfo, setFileInfo] = useState(null);
  const [fileHashes, setFileHashes] = useState(null);
  const [expectedHash, setExpectedHash] = useState("");
  const [hashingFile, setHashingFile] = useState(false);
  const fileRef = useRef(null);

  // Sync generators safely on client mount / option changes
  useEffect(() => {
    setError("");
    try {
      if (toolId === "password-generator") {
        setPwOut(generateStrongPasswords({
          length: pwLen, count: pwCount, upper: pwUpper, lower: pwLower,
          digits: pwDigits, symbols: pwSymbols, excludeAmbiguous: pwNoAmbig,
        }));
      } else if (toolId === "random-token-generator") {
        setTokens(generateRandomTokens({ byteLength: tokBytes, format: tokFmt, count: tokCount }));
      } else if (toolId === "random-string-generator") {
        setRandStrings(generateRandomStrings({
          length: strLen, charset: strCharset, customCharset: strCustom,
          prefix: strPrefix, suffix: strSuffix, count: strCount,
        }));
      } else if (toolId === "secure-random-number") {
        setRandNums(generateSecureNumbers({
          min: numMin, max: numMax, count: numCount, unique: numUnique,
          isFloat: numFloat, decimals: numDecimals,
        }));
      }
    } catch (err) {
      setError(err.message || "Generation failed.");
    }
  }, [
    toolId, pwLen, pwCount, pwUpper, pwLower, pwDigits, pwSymbols, pwNoAmbig,
    tokBytes, tokFmt, tokCount, strLen, strCharset, strCustom, strPrefix, strSuffix, strCount,
    numMin, numMax, numCount, numUnique, numFloat, numDecimals
  ]);

  useEffect(() => {
    if (toolId !== "sha256-generator" && toolId !== "sha512-generator") return;
    const alg = toolId === "sha512-generator" ? "SHA-512" : "SHA-256";
    let active = true;
    shaDigest(alg, hashInput, { uppercase: hashUpper })
      .then((res) => { if (active) { setHashOut(res); setError(""); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [toolId, hashInput, hashUpper]);

  const strength = useMemo(
    () => (toolId === "password-strength-checker" ? checkPasswordStrength(testPw) : null),
    [toolId, testPw]
  );

  const cmp = useMemo(
    () => (toolId === "hash-comparison" ? compareHashes(hashA, hashB) : null),
    [toolId, hashA, hashB]
  );

  async function handleFileSelect(file) {
    if (!file) return;
    setError("");
    setHashingFile(true);
    try {
      const buf = await file.arrayBuffer();
      const res = await hashFileBytes(buf, ["SHA-256", "SHA-512", "SHA-384", "SHA-1"], hashUpper);
      setFileInfo({ name: file.name, size: file.size });
      setFileHashes(res);
    } catch (err) {
      setError(err.message || "Failed to hash file.");
    } finally {
      setHashingFile(false);
    }
  }

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category="Security & Cryptography"
      relatedTools={[
        { label: "UUID Generator", href: "/tools/uuid-generator" },
        { label: "Password Generator", href: "/tools/password-generator", active: toolId === "password-generator" },
        { label: "Hash Comparison", href: "/tools/hash-comparison", active: toolId === "hash-comparison" },
      ]}
      error={error}
    >
      {toolId === "password-generator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1">
                <span>Password Length</span>
                <span className="text-indigo-600">{pwLen} chars</span>
              </div>
              <input type="range" min={6} max={64} value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} className="w-full accent-indigo-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Quantity (1–100)</label>
              <input type="number" min={1} max={100} value={pwCount} onChange={(e) => setPwCount(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-gray-700">
            {[
              [pwUpper, setPwUpper, "Uppercase (A–Z)"],
              [pwLower, setPwLower, "Lowercase (a–z)"],
              [pwDigits, setPwDigits, "Digits (0–9)"],
              [pwSymbols, setPwSymbols, "Symbols (!@#$)"],
              [pwNoAmbig, setPwNoAmbig, "Exclude Ambiguous (0O1lI)"],
            ].map(([val, setter, label]) => (
              <label key={label} className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={val} onChange={(e) => setter(e.target.checked)} className="accent-indigo-600" />
                {label}
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-green-50 text-green-700 border border-green-200">
              <ShieldCheck className="w-4 h-4" />
              Estimated Entropy: ~{pwOut.entropyBits} bits · Generated locally &amp; never stored
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPwOut(generateStrongPasswords({ length: pwLen, count: pwCount, upper: pwUpper, lower: pwLower, digits: pwDigits, symbols: pwSymbols, excludeAmbiguous: pwNoAmbig }))}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Regenerate
              </button>
              <CopyButton text={pwOut.passwords.join("\n")} label="Copy All" />
            </div>
          </div>

          <textarea readOnly value={pwOut.passwords.join("\n")} rows={Math.min(10, Math.max(4, pwOut.passwords.length))} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm text-gray-900" />
        </div>
      )}

      {toolId === "password-strength-checker" && strength && (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Enter Password to Evaluate Locally</label>
            <div className="flex gap-2">
              <input
                type={showPw ? "text" : "password"}
                value={testPw}
                onChange={(e) => setTestPw(e.target.value)}
                placeholder="Type a password to test..."
                autoComplete="off"
                className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
              />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="px-3.5 py-2 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
                {showPw ? "Hide" : "Show"}
              </button>
              <ClearButton onClick={() => setTestPw("")} disabled={!testPw} />
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                strength.score >= 80 ? "bg-green-600" : strength.score >= 60 ? "bg-indigo-600" : strength.score >= 40 ? "bg-amber-500" : "bg-red-500"
              }`}
              style={{ width: `${strength.score}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatCard label="Strength Rating" value={`${strength.label} (${strength.score}/100)`} highlight />
            <StatCard label="Estimated Entropy" value={`${strength.entropyBits} bits`} />
            <StatCard label="Offline Brute-Force Est." value={strength.crackTimeEstimate} sub="At 10¹⁰ guesses/sec" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm">
            {[
              [strength.checks.length12, "12+ characters"],
              [strength.checks.upper, "Uppercase letters"],
              [strength.checks.lower, "Lowercase letters"],
              [strength.checks.digits, "Numbers"],
              [strength.checks.symbols, "Special symbols"],
              [strength.checks.noCommonPattern, "No common sequences"],
            ].map(([ok, label]) => (
              <div key={label} className={`px-3 py-2 rounded-lg border text-xs font-medium ${ok ? "bg-green-50 border-green-200 text-green-800" : "bg-gray-50 border-gray-200 text-gray-500"}`}>
                {ok ? "✓" : "○"} {label}
              </div>
            ))}
          </div>

          {strength.suggestions.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              <div className="font-semibold mb-1">Recommendations:</div>
              <ul className="list-disc pl-5 space-y-0.5 text-xs">
                {strength.suggestions.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {(toolId === "sha256-generator" || toolId === "sha512-generator") && (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
              <input type="checkbox" checked={hashUpper} onChange={(e) => setHashUpper(e.target.checked)} className="accent-indigo-600" />
              Uppercase Hex Output
            </label>
            <span className="text-xs text-gray-500">Use Argon2id / bcrypt / PBKDF2 with salt for password storage — raw SHA digests are for integrity checks.</span>
          </div>

          <textarea
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            rows={6}
            placeholder="Enter text to hash..."
            className="w-full rounded-xl border border-gray-300 p-3.5 font-mono text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
          />

          <div className="space-y-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-semibold uppercase text-gray-500">Hex Digest ({hashOut.bits}-bit)</span>
                <CopyButton text={hashOut.hex} />
              </div>
              <div className="font-mono text-xs sm:text-sm break-all text-gray-900">{hashOut.hex}</div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-semibold uppercase text-gray-500">Base64 Digest</span>
                <CopyButton text={hashOut.base64} />
              </div>
              <div className="font-mono text-xs sm:text-sm break-all text-gray-900">{hashOut.base64}</div>
            </div>
          </div>

          <div className="flex justify-between">
            <ClearButton onClick={() => setHashInput("")} disabled={!hashInput} />
            <DownloadButton content={hashOut.hex} filename={`${toolId}.txt`} />
          </div>
        </div>
      )}

      {toolId === "random-token-generator" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Byte Length (8–256)</label>
              <input type="number" min={8} max={256} value={tokBytes} onChange={(e) => setTokBytes(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Format</label>
              <select value={tokFmt} onChange={(e) => setTokFmt(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white">
                <option value="hex">Hexadecimal</option>
                <option value="base64url">URL-Safe Base64</option>
                <option value="base64">Standard Base64</option>
                <option value="alphanumeric">Alphanumeric</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Quantity (1–100)</label>
              <input type="number" min={1} max={100} value={tokCount} onChange={(e) => setTokCount(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setTokens(generateRandomTokens({ byteLength: tokBytes, format: tokFmt, count: tokCount }))} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
              Regenerate Tokens
            </button>
            <CopyButton text={tokens.join("\n")} label="Copy All" />
            <DownloadButton content={tokens.join("\n")} filename="tokens.txt" />
          </div>
          <textarea readOnly value={tokens.join("\n")} rows={8} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs sm:text-sm" />
        </div>
      )}

      {toolId === "random-string-generator" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Length (1–256)</label>
              <input type="number" min={1} max={256} value={strLen} onChange={(e) => setStrLen(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Character Set</label>
              <select value={strCharset} onChange={(e) => setStrCharset(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
                <option value="alphanumeric">Alphanumeric (A-Z, a-z, 0-9)</option>
                <option value="alpha">Letters Only (A-Z, a-z)</option>
                <option value="lower">Lowercase Only</option>
                <option value="upper">Uppercase Only</option>
                <option value="numeric">Digits Only</option>
                <option value="hex">Hexadecimal</option>
                <option value="custom">Custom Characters</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Prefix / Suffix</label>
              <div className="flex gap-1.5">
                <input value={strPrefix} onChange={(e) => setStrPrefix(e.target.value)} placeholder="pre_" className="w-1/2 rounded-lg border border-gray-300 px-2.5 py-2 font-mono text-xs" />
                <input value={strSuffix} onChange={(e) => setStrSuffix(e.target.value)} placeholder="_suf" className="w-1/2 rounded-lg border border-gray-300 px-2.5 py-2 font-mono text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Count (1–200)</label>
              <input type="number" min={1} max={200} value={strCount} onChange={(e) => setStrCount(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
          </div>
          {strCharset === "custom" && (
            <input value={strCustom} onChange={(e) => setStrCustom(e.target.value)} placeholder="Custom pool characters..." className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm" />
          )}
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setRandStrings(generateRandomStrings({ length: strLen, charset: strCharset, customCharset: strCustom, prefix: strPrefix, suffix: strSuffix, count: strCount }))} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
              Regenerate
            </button>
            <CopyButton text={randStrings.join("\n")} label="Copy All" />
            <DownloadButton content={randStrings.join("\n")} filename="random-strings.txt" />
          </div>
          <textarea readOnly value={randStrings.join("\n")} rows={8} className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm" />
        </div>
      )}

      {toolId === "secure-random-number" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Min</label>
              <input type="number" value={numMin} onChange={(e) => setNumMin(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Max</label>
              <input type="number" value={numMax} onChange={(e) => setNumMax(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Count (1–500)</label>
              <input type="number" min={1} max={500} value={numCount} onChange={(e) => setNumCount(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
            <div className="flex flex-col justify-end gap-1.5 pb-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={numFloat} onChange={(e) => setNumFloat(e.target.checked)} className="accent-indigo-600" />
                Decimals ({numDecimals} places)
              </label>
              {!numFloat && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={numUnique} onChange={(e) => setNumUnique(e.target.checked)} className="accent-indigo-600" />
                  Unique numbers only
                </label>
              )}
            </div>
          </div>
          {numFloat && (
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Decimal Places</label>
              <input type="number" min={1} max={10} value={numDecimals} onChange={(e) => setNumDecimals(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setRandNums(generateSecureNumbers({ min: numMin, max: numMax, count: numCount, unique: numUnique, isFloat: numFloat, decimals: numDecimals }))} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700">
              Generate
            </button>
            <CopyButton text={randNums.join(", ")} />
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm flex flex-wrap gap-2">
            {randNums.map((n, i) => (
              <span key={i} className="px-3 py-1 rounded-lg bg-white border border-gray-200 font-semibold text-indigo-700">
                {n}
              </span>
            ))}
          </div>
        </div>
      )}

      {toolId === "hash-comparison" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Hash A</label>
              <textarea value={hashA} onChange={(e) => setHashA(e.target.value)} rows={4} placeholder="Paste first hash..." className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs sm:text-sm" />
              {cmp?.ready && <div className="text-xs text-gray-500 mt-1">{cmp.detectedA} · {cmp.lengthA} chars</div>}
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Hash B</label>
              <textarea value={hashB} onChange={(e) => setHashB(e.target.value)} rows={4} placeholder="Paste second hash..." className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs sm:text-sm" />
              {cmp?.ready && <div className="text-xs text-gray-500 mt-1">{cmp.detectedB} · {cmp.lengthB} chars</div>}
            </div>
          </div>

          {cmp?.ready && (
            <div className={`rounded-xl border p-4 font-semibold ${cmp.match ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}>
              {cmp.match
                ? "✅ Hashes match identically (case-insensitive normalized)."
                : `❌ Hashes do NOT match${cmp.firstDiffIndex >= 0 ? ` (first difference at character ${cmp.firstDiffIndex + 1})` : ""}.`}
            </div>
          )}

          <div className="flex justify-end">
            <ClearButton onClick={() => { setHashA(""); setHashB(""); }} />
          </div>
        </div>
      )}

      {toolId === "file-hash-checker" && (
        <div className="space-y-5">
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/40 rounded-2xl p-8 text-center cursor-pointer transition"
          >
            <Upload className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
            <div className="font-semibold text-gray-800">
              {hashingFile ? "Computing local hashes..." : "Click to choose a file"}
            </div>
            <div className="text-xs text-gray-500 mt-1">Processed 100% locally in your browser — never uploaded</div>
            <input ref={fileRef} type="file" onChange={(e) => handleFileSelect(e.target.files?.[0])} className="hidden" />
          </div>

          {fileInfo && fileHashes && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-700 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200">
                <span><strong>File:</strong> {fileInfo.name}</span>
                <span><strong>Size:</strong> {(fileInfo.size / 1024).toFixed(2)} KB</span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Optional: Verify Against Expected Checksum</label>
                <input
                  value={expectedHash}
                  onChange={(e) => setExpectedHash(e.target.value)}
                  placeholder="Paste expected SHA-256 or SHA-512 hash..."
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2 font-mono text-xs sm:text-sm"
                />
                {expectedHash.trim() && (
                  <div className="mt-2 text-xs font-semibold">
                    {Object.entries(fileHashes).some(([, v]) => v.hex.toLowerCase() === expectedHash.trim().toLowerCase()) ? (
                      <span className="text-green-700">✅ Expected checksum matches!</span>
                    ) : (
                      <span className="text-red-700">❌ Expected checksum does not match any computed digest.</span>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {["SHA-256", "SHA-512", "SHA-384", "SHA-1"].map((alg) => (
                  <div key={alg} className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-gray-600">
                        {alg} {alg === "SHA-1" && <span className="text-amber-600">(Legacy checksum only — not collision-resistant)</span>}
                      </span>
                      <CopyButton text={fileHashes[alg]?.hex} />
                    </div>
                    <div className="font-mono text-xs break-all text-gray-900">{fileHashes[alg]?.hex}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
