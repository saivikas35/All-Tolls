"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { KeyRound, Plus, RefreshCw, ShieldCheck, Trash2, Upload } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  HTTP_STATUS_CODES,
  atbashCipher,
  buildHexDump,
  caesarShift,
  calculateIpv4Subnet,
  chmodFlagsToOutputs,
  computeHmacHexAndBase64,
  decodeJwt,
  decodeUlidTimestamp,
  generateBase32Secret,
  generateNanoId,
  generateTotpCode,
  generateUlid,
  identifyMagicSignature,
  jsonToToml,
  jsonToYaml,
  morseToText,
  octalToChmodFlags,
  runDataRecipe,
  textToMorse,
  tomlToJson,
  yamlToJson,
} from "@/lib/tools/itCyberTools";

const IT_META = {
  "jwt-decoder": { title: "JWT Decoder & Inspector", category: "Developer Tools", description: "Decode JSON Web Token headers, payloads, claims, and expiration timestamps locally in your browser." },
  "yaml-json-converter": { title: "YAML ↔ JSON Converter", category: "Developer Tools", description: "Convert bidirectionally between YAML and formatted JSON instantaneously." },
  "toml-json-converter": { title: "TOML ↔ JSON Converter", category: "Developer Tools", description: "Convert configuration files between TOML and JSON cleanly with syntax checks." },
  "url-parser": { title: "URL Parser & Query Builder", category: "Developer Tools", description: "Break down URL protocol, host, port, path, hash, and edit query parameters interactively." },
  "chmod-calculator": { title: "Chmod Permissions Calculator", category: "Developer Tools", description: "Calculate Unix file permissions interactively across Owner, Group, and Public (octal & symbolic)." },
  "http-status-codes": { title: "HTTP Status Codes Reference", category: "Developer Tools", description: "Search standard HTTP 1xx–5xx response status codes and meanings instantly." },
  "ulid-generator": { title: "ULID & NanoID Generator", category: "Developer Tools", description: "Generate sortable Crockford Base32 ULIDs, decode timestamps, and create secure NanoIDs." },
  "cidr-subnet-calculator": { title: "CIDR / IPv4 Subnet Calculator", category: "Networking Tools", description: "Compute network address, broadcast, netmask, wildcard, host range, and binary masks from CIDR notation." },
  "hmac-generator": { title: "HMAC Generator & Verifier", category: "Security & Cryptography", description: "Compute and compare cryptographic HMAC-SHA256, SHA-384, and SHA-512 digests locally." },
  "keypair-generator": { title: "RSA / ECDSA Key Pair Generator", category: "Security & Cryptography", description: "Generate PEM PKCS#8 Private & SPKI Public keys locally via browser Web Crypto API." },
  "totp-generator": { title: "TOTP / 2FA Authenticator Generator", category: "Security & Cryptography", description: "Generate RFC 6238 Base32 2FA secrets, scannable QR codes, and live 6-digit TOTP verification codes." },
  "data-recipe-workbench": { title: "Data Recipe Workbench", category: "Encoding & Decoding", description: "CyberChef-inspired multi-step pipeline to chain Base64, Hex, URL, ROT13, sorting, regex, and JSON operations." },
  "cipher-morse-converter": { title: "Cipher & Morse Code Converter", category: "Encoding & Decoding", description: "Encode and decode ROT13, variable Caesar Cipher shifts, Atbash, and International Morse Code." },
  "hex-dump-viewer": { title: "Hex Dump & Binary Inspector", category: "Encoding & Decoding", description: "View hex offsets, ASCII columns, and magic-byte file signatures for text or uploaded binary files." },
};

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwMSIsIm5hbWUiOiJBbGxUb29scyBEZXZlbG9wZXIiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NTAwMDAwMDAsImV4cCI6MTg5MzQ1NjAwMH0.demo_signature_token";

const RECIPE_OPS = [
  { op: "base64_encode", label: "To Base64" },
  { op: "base64_decode", label: "From Base64" },
  { op: "url_encode", label: "URL Encode" },
  { op: "url_decode", label: "URL Decode" },
  { op: "hex_encode", label: "To Hex" },
  { op: "hex_decode", label: "From Hex" },
  { op: "rot13", label: "ROT13" },
  { op: "upper", label: "Uppercase" },
  { op: "lower", label: "Lowercase" },
  { op: "trim", label: "Trim Whitespace" },
  { op: "reverse", label: "Reverse String" },
  { op: "sort_lines", label: "Sort Lines" },
  { op: "unique_lines", label: "Unique Lines" },
  { op: "json_pretty", label: "JSON Pretty" },
  { op: "json_minify", label: "JSON Minify" },
  { op: "regex_replace", label: "Regex Replace" },
];

export default function ItCyberClient({ toolId }) {
  const meta = IT_META[toolId] || { title: toolId, category: "Developer Tools", description: "" };
  const [error, setError] = useState("");

  // Shared IO states
  const [textA, setTextA] = useState(toolId === "jwt-decoder" ? SAMPLE_JWT : "");
  const [textB, setTextB] = useState("");
  const [direction, setDirection] = useState("a2b");

  // URL parser state
  const [urlInput, setUrlInput] = useState("https://alltools.local:3000/all-tools?q=pdf&category=Organize+PDF#top");
  const [queryRows, setQueryRows] = useState([]);

  // Chmod state
  const [chmodFlags, setChmodFlags] = useState({
    owner: { r: true, w: true, x: true },
    group: { r: true, w: false, x: true },
    public: { r: true, w: false, x: true },
  });
  const [chmodOctalInput, setChmodOctalInput] = useState("755");

  // HTTP status search
  const [httpQuery, setHttpQuery] = useState("");

  // ULID / NanoID state
  const [ulids, setUlids] = useState([]);
  const [ulidToDecode, setUlidToDecode] = useState("");
  const [nanoLen, setNanoLen] = useState(21);
  const [nanoIds, setNanoIds] = useState([]);

  // CIDR state
  const [cidrInput, setCidrInput] = useState("192.168.10.25/24");

  // HMAC state
  const [hmacMsg, setHmacMsg] = useState("payload_to_authenticate");
  const [hmacSecret, setHmacSecret] = useState("super-secret-signing-key");
  const [hmacAlgo, setHmacAlgo] = useState("SHA-256");
  const [hmacResult, setHmacResult] = useState(null);

  // Keypair state
  const [keyAlgo, setKeyAlgo] = useState("RSA-2048");
  const [keyPairPem, setKeyPairPem] = useState(null);
  const [keyBusy, setKeyBusy] = useState(false);

  // TOTP state
  const [totpSecret, setTotpSecret] = useState("JBSWY3DPEHPK3PXP");
  const [totpIssuer, setTotpIssuer] = useState("AllTools");
  const [totpAccount, setTotpAccount] = useState("user@example.com");
  const [totpState, setTotpState] = useState({ code: "------", remainingSec: 30 });
  const [totpQr, setTotpQr] = useState("");

  // CyberChef recipe state
  const [recipeInput, setRecipeInput] = useState('{"hello": "AllTools & CyberChef"}');
  const [recipeSteps, setRecipeSteps] = useState([{ id: 1, op: "base64_encode", arg1: "", arg2: "" }]);
  const [newStepOp, setNewStepOp] = useState("url_encode");

  // Cipher / Morse state
  const [cipherMode, setCipherMode] = useState("caesar");
  const [caesarShiftVal, setCaesarShiftVal] = useState(13);

  // Hex dump state
  const [hexDumpBytes, setHexDumpBytes] = useState(() => new TextEncoder().encode("AllTools Binary & Hex Inspector!"));
  const [hexFileName, setHexFileName] = useState("sample.txt");
  const hexFileRef = useRef(null);

  // Initialize dynamic URL / ULID on mount
  useEffect(() => {
    if (toolId === "ulid-generator") {
      setUlids(Array.from({ length: 5 }, () => generateUlid()));
      setNanoIds(Array.from({ length: 5 }, () => generateNanoId(nanoLen)));
    }
    if (toolId === "yaml-json-converter" && !textA) {
      setTextA("name: AllTools\nversion: 2\ntags:\n  - yaml\n  - json\nactive: true");
    }
    if (toolId === "toml-json-converter" && !textA) {
      setTextA('title = "AllTools"\nport = 3000\n[database]\nenabled = true');
    }
  }, [toolId]);

  // Live JWT decode
  const jwtResult = useMemo(() => {
    if (toolId !== "jwt-decoder") return null;
    try {
      setError("");
      return decodeJwt(textA);
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, [toolId, textA]);

  // Live YAML / TOML conversion
  useEffect(() => {
    if (toolId !== "yaml-json-converter" && toolId !== "toml-json-converter") return;
    try {
      setError("");
      if (toolId === "yaml-json-converter") {
        setTextB(direction === "a2b" ? yamlToJson(textA) : jsonToYaml(textA));
      } else {
        setTextB(direction === "a2b" ? tomlToJson(textA) : jsonToToml(textA));
      }
    } catch (err) {
      setError(err.message);
    }
  }, [toolId, textA, direction]);

  // URL parser sync
  const parsedUrlObj = useMemo(() => {
    if (toolId !== "url-parser") return null;
    try {
      setError("");
      const u = new URL(urlInput);
      const params = Array.from(u.searchParams.entries()).map(([k, v], i) => ({ id: i, k, v }));
      setQueryRows(params);
      return {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || "(default)",
        origin: u.origin,
        pathname: u.pathname,
        hash: u.hash || "(none)",
      };
    } catch {
      setError("Enter a complete valid URL including https:// or http://");
      return null;
    }
  }, [toolId, urlInput]);

  // CIDR calc
  const cidrResult = useMemo(() => {
    if (toolId !== "cidr-subnet-calculator") return null;
    try {
      setError("");
      return calculateIpv4Subnet(cidrInput);
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, [toolId, cidrInput]);

  // HMAC live compute
  useEffect(() => {
    if (toolId !== "hmac-generator") return;
    computeHmacHexAndBase64(hmacMsg, hmacSecret, hmacAlgo)
      .then((res) => {
        setError("");
        setHmacResult(res);
      })
      .catch((err) => setError(err.message));
  }, [toolId, hmacMsg, hmacSecret, hmacAlgo]);

  // TOTP live ticker + QR
  useEffect(() => {
    if (toolId !== "totp-generator") return;
    let active = true;
    const refresh = async () => {
      try {
        const res = await generateTotpCode(totpSecret);
        if (active) {
          setError("");
          setTotpState(res);
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    };
    refresh();
    const id = setInterval(refresh, 1000);
    const otpUri = `otpauth://totp/${encodeURIComponent(totpIssuer)}:${encodeURIComponent(
      totpAccount
    )}?secret=${encodeURIComponent(totpSecret.trim().toUpperCase())}&issuer=${encodeURIComponent(totpIssuer)}`;
    QRCode.toDataURL(otpUri, { width: 160, margin: 1 })
      .then((url) => active && setTotpQr(url))
      .catch(() => {});
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [toolId, totpSecret, totpIssuer, totpAccount]);

  // Recipe runner
  const recipeOutput = useMemo(() => {
    if (toolId !== "data-recipe-workbench") return "";
    try {
      setError("");
      return runDataRecipe(recipeInput, recipeSteps);
    } catch (err) {
      setError(err.message);
      return "";
    }
  }, [toolId, recipeInput, recipeSteps]);

  // Keypair generator helper
  async function handleGenerateKeys() {
    setKeyBusy(true);
    setError("");
    try {
      const spkiToPem = (buf, label) => {
        const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
        const lines = b64.match(/.{1,64}/g)?.join("\n") || b64;
        return `-----BEGIN ${label}-----\n${lines}\n-----END ${label}-----`;
      };
      let kp;
      if (keyAlgo === "ECDSA-P256" || keyAlgo === "ECDSA-P384") {
        kp = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: keyAlgo === "ECDSA-P256" ? "P-256" : "P-384" },
          true,
          ["sign", "verify"]
        );
      } else {
        const bits = keyAlgo === "RSA-4096" ? 4096 : 2048;
        kp = await crypto.subtle.generateKey(
          { name: "RSA-OAEP", modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
          true,
          ["encrypt", "decrypt"]
        );
      }
      const pubBuf = await crypto.subtle.exportKey("spki", kp.publicKey);
      const privBuf = await crypto.subtle.exportKey("pkcs8", kp.privateKey);
      setKeyPairPem({
        publicPem: spkiToPem(pubBuf, "PUBLIC KEY"),
        privatePem: spkiToPem(privBuf, "PRIVATE KEY"),
      });
    } catch (err) {
      setError(err.message || "Key generation failed.");
    } finally {
      setKeyBusy(false);
    }
  }

  // Cipher output
  const cipherOut = useMemo(() => {
    if (toolId !== "cipher-morse-converter") return "";
    if (cipherMode === "rot13") return caesarShift(textA, 13);
    if (cipherMode === "caesar") return caesarShift(textA, caesarShiftVal);
    if (cipherMode === "atbash") return atbashCipher(textA);
    if (cipherMode === "to_morse") return textToMorse(textA);
    return morseToText(textA);
  }, [toolId, cipherMode, textA, caesarShiftVal]);

  const chmodOutputs = chmodFlagsToOutputs(chmodFlags);

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category={meta.category}
      error={error}
      headerActions={
        <ClearButton
          onClick={() => {
            setTextA("");
            setTextB("");
            setError("");
            setHexDumpBytes(new Uint8Array(0));
            setHexFileName("cleared");
          }}
        />
      }
    >
      {/* 1. JWT Decoder */}
      {toolId === "jwt-decoder" && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">JWT Token</label>
            <textarea
              rows={3}
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              placeholder="Paste eyJhbGciOi..."
              className="w-full p-3 font-mono text-xs border border-gray-300 rounded-xl bg-gray-50/70"
            />
          </div>
          {jwtResult && (
            <div className="space-y-4">
              {jwtResult.expired !== null && (
                <div className={`px-4 py-2 rounded-lg text-xs font-bold border ${jwtResult.expired ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"}`}>
                  {jwtResult.expired ? `Token Expired (${jwtResult.claims.exp})` : `Active / Not Expired (expires ${jwtResult.claims.exp})`}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase text-indigo-600">Header</span>
                    <CopyButton text={JSON.stringify(jwtResult.header, null, 2)} />
                  </div>
                  <pre className="p-3 bg-gray-50 border rounded-xl text-xs font-mono overflow-auto max-h-60">
                    {JSON.stringify(jwtResult.header, null, 2)}
                  </pre>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase text-indigo-600">Payload</span>
                    <CopyButton text={JSON.stringify(jwtResult.payload, null, 2)} />
                  </div>
                  <pre className="p-3 bg-gray-50 border rounded-xl text-xs font-mono overflow-auto max-h-60">
                    {JSON.stringify(jwtResult.payload, null, 2)}
                  </pre>
                </div>
              </div>
              {Object.keys(jwtResult.claims).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {Object.entries(jwtResult.claims).map(([k, iso]) => (
                    <StatCard key={k} label={`Claim: ${k}`} value={iso} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2 & 3. YAML / TOML <-> JSON */}
      {(toolId === "yaml-json-converter" || toolId === "toml-json-converter") && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setDirection("a2b"); if (textB) setTextA(textB); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${direction === "a2b" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700"}`}
            >
              {toolId === "yaml-json-converter" ? "YAML → JSON" : "TOML → JSON"}
            </button>
            <button
              type="button"
              onClick={() => { setDirection("b2a"); if (textB) setTextA(textB); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${direction === "b2a" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700"}`}
            >
              {toolId === "yaml-json-converter" ? "JSON → YAML" : "JSON → TOML"}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Input</label>
              <textarea rows={12} value={textA} onChange={(e) => setTextA(e.target.value)} className="w-full p-3 font-mono text-xs border rounded-xl bg-gray-50/60" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold uppercase text-gray-500">Output</label>
                <div className="flex gap-1.5">
                  <CopyButton text={textB} />
                  <DownloadButton content={textB} filename={`converted.${direction === "a2b" ? "json" : toolId.startsWith("yaml") ? "yaml" : "toml"}`} />
                </div>
              </div>
              <textarea rows={12} readOnly value={textB} className="w-full p-3 font-mono text-xs border rounded-xl bg-gray-50" />
            </div>
          </div>
        </div>
      )}

      {/* 4. URL Parser */}
      {toolId === "url-parser" && (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold uppercase text-gray-500">Full URL</label>
              <CopyButton text={urlInput} />
            </div>
            <input type="text" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} className="w-full px-3.5 py-2.5 font-mono text-xs border rounded-xl" />
          </div>
          {parsedUrlObj && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <StatCard label="Protocol" value={parsedUrlObj.protocol} />
                <StatCard label="Hostname" value={parsedUrlObj.hostname} />
                <StatCard label="Port" value={parsedUrlObj.port} />
                <StatCard label="Pathname" value={parsedUrlObj.pathname} />
                <StatCard label="Hash" value={parsedUrlObj.hash} />
                <StatCard label="Origin" value={parsedUrlObj.origin} />
              </div>
              <div className="border rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-gray-500">Query Parameters</span>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const u = new URL(urlInput);
                        u.searchParams.append(`param${queryRows.length + 1}`, "value");
                        setUrlInput(u.toString());
                      } catch {}
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Param
                  </button>
                </div>
                {queryRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      value={row.k}
                      onChange={(e) => {
                        const next = queryRows.map((r, i) => (i === idx ? { ...r, k: e.target.value } : r));
                        try {
                          const u = new URL(urlInput);
                          u.search = new URLSearchParams(next.filter((x) => x.k).map((x) => [x.k, x.v])).toString();
                          setUrlInput(u.toString());
                        } catch {}
                      }}
                      className="col-span-5 px-2.5 py-1.5 border rounded-lg text-xs font-mono"
                    />
                    <input
                      value={row.v}
                      onChange={(e) => {
                        const next = queryRows.map((r, i) => (i === idx ? { ...r, v: e.target.value } : r));
                        try {
                          const u = new URL(urlInput);
                          u.search = new URLSearchParams(next.filter((x) => x.k).map((x) => [x.k, x.v])).toString();
                          setUrlInput(u.toString());
                        } catch {}
                      }}
                      className="col-span-6 px-2.5 py-1.5 border rounded-lg text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = queryRows.filter((_, i) => i !== idx);
                        try {
                          const u = new URL(urlInput);
                          u.search = new URLSearchParams(next.filter((x) => x.k).map((x) => [x.k, x.v])).toString();
                          setUrlInput(u.toString());
                        } catch {}
                      }}
                      className="col-span-1 flex items-center justify-center text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 5. Chmod Calculator */}
      {toolId === "chmod-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {["owner", "group", "public"].map((role) => (
              <div key={role} className="border rounded-xl p-4 bg-gray-50/70 space-y-2">
                <div className="font-bold text-sm capitalize text-gray-800">{role}</div>
                {[
                  ["r", "Read (4)"],
                  ["w", "Write (2)"],
                  ["x", "Execute (1)"],
                ].map(([perm, label]) => (
                  <label key={perm} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chmodFlags[role][perm]}
                      onChange={(e) => {
                        const next = { ...chmodFlags, [role]: { ...chmodFlags[role], [perm]: e.target.checked } };
                        setChmodFlags(next);
                        setChmodOctalInput(chmodFlagsToOutputs(next).octal);
                      }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Octal Mode</label>
              <input
                type="text"
                maxLength={4}
                value={chmodOctalInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setChmodOctalInput(val);
                  try {
                    setError("");
                    setChmodFlags(octalToChmodFlags(val));
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="w-full px-3 py-2 border rounded-xl font-mono text-base font-bold"
              />
            </div>
            <StatCard label="Symbolic" value={chmodOutputs.symbolic} />
            <div className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-xl p-3">
              <code className="text-xs font-mono text-indigo-900 font-bold">{chmodOutputs.command}</code>
              <CopyButton text={chmodOutputs.command} />
            </div>
          </div>
        </div>
      )}

      {/* 6. HTTP Status Codes */}
      {toolId === "http-status-codes" && (
        <div className="space-y-4">
          <input
            type="text"
            value={httpQuery}
            onChange={(e) => setHttpQuery(e.target.value)}
            placeholder="Filter by code (404, 502) or keyword (redirect, rate limit, unauthorized)..."
            className="w-full px-3.5 py-2.5 border rounded-xl text-sm"
          />
          <div className="divide-y border rounded-xl overflow-hidden max-h-[460px] overflow-y-auto">
            {HTTP_STATUS_CODES.filter((item) => {
              const q = httpQuery.trim().toLowerCase();
              if (!q) return true;
              return `${item.code} ${item.text} ${item.desc} ${item.group}`.toLowerCase().includes(q);
            }).map((item) => (
              <div key={item.code} className="p-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 font-mono font-bold text-sm">{item.code}</span>
                  <div>
                    <div className="font-bold text-sm text-gray-900">{item.text}</div>
                    <div className="text-xs text-gray-500">{item.desc}</div>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-400">{item.group}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. ULID & NanoID */}
      {toolId === "ulid-generator" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-3 items-center">
            <button type="button" onClick={() => setUlids(Array.from({ length: 5 }, () => generateUlid()))} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl">
              <RefreshCw className="w-4 h-4" /> Regenerate ULIDs
            </button>
            <label className="flex items-center gap-2 text-xs font-semibold">
              NanoID Length
              <input type="number" min={6} max={64} value={nanoLen} onChange={(e) => setNanoLen(Number(e.target.value) || 21)} className="w-16 px-2 py-1 border rounded-lg" />
            </label>
            <button type="button" onClick={() => setNanoIds(Array.from({ length: 5 }, () => generateNanoId(nanoLen)))} className="px-4 py-2 bg-white border rounded-xl text-sm font-semibold hover:bg-gray-50">
              Regenerate NanoIDs
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center"><span className="text-xs font-bold uppercase text-gray-500">Generated ULIDs</span><CopyButton text={ulids.join("\n")} /></div>
              <pre className="font-mono text-xs bg-gray-50 p-3 rounded-lg">{ulids.join("\n")}</pre>
            </div>
            <div className="border rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center"><span className="text-xs font-bold uppercase text-gray-500">Generated NanoIDs</span><CopyButton text={nanoIds.join("\n")} /></div>
              <pre className="font-mono text-xs bg-gray-50 p-3 rounded-lg">{nanoIds.join("\n")}</pre>
            </div>
          </div>
          <div className="border rounded-xl p-4 space-y-2 bg-gray-50/70">
            <label className="block text-xs font-bold uppercase text-gray-500">Decode ULID Timestamp</label>
            <input type="text" value={ulidToDecode} onChange={(e) => setUlidToDecode(e.target.value)} placeholder="Paste 26-char ULID..." className="w-full px-3 py-2 border rounded-lg font-mono text-xs bg-white" />
            {ulidToDecode.trim() && (() => {
              try {
                const dec = decodeUlidTimestamp(ulidToDecode);
                return <div className="text-xs font-mono text-emerald-700 font-semibold">Timestamp: {dec.iso} ({dec.timestampMs} ms)</div>;
              } catch (e) {
                return <div className="text-xs text-red-600">{e.message}</div>;
              }
            })()}
          </div>
        </div>
      )}

      {/* 8. CIDR Subnet Calculator */}
      {toolId === "cidr-subnet-calculator" && (
        <div className="space-y-4">
          <input type="text" value={cidrInput} onChange={(e) => setCidrInput(e.target.value)} placeholder="192.168.1.0/24" className="w-full px-4 py-2.5 border rounded-xl font-mono text-base font-bold" />
          {cidrResult && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <StatCard label="CIDR Block" value={cidrResult.cidr} />
              <StatCard label="Network Address" value={cidrResult.networkAddress} />
              <StatCard label="Broadcast Address" value={cidrResult.broadcastAddress} />
              <StatCard label="Subnet Mask" value={cidrResult.subnetMask} />
              <StatCard label="Wildcard Mask" value={cidrResult.wildcardMask} />
              <StatCard label="Usable Host Range" value={`${cidrResult.firstUsableHost} — ${cidrResult.lastUsableHost}`} />
              <StatCard label="Usable Hosts" value={cidrResult.usableHosts.toLocaleString()} />
              <StatCard label="IP Class" value={cidrResult.ipClass} />
              <StatCard label="Binary IP" value={cidrResult.binaryIp} />
            </div>
          )}
        </div>
      )}

      {/* 9. HMAC Generator */}
      {toolId === "hmac-generator" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Secret Key</label>
              <input type="text" value={hmacSecret} onChange={(e) => setHmacSecret(e.target.value)} className="w-full px-3 py-2 border rounded-xl font-mono text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Algorithm</label>
              <select value={hmacAlgo} onChange={(e) => setHmacAlgo(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white">
                <option value="SHA-256">HMAC-SHA256</option>
                <option value="SHA-384">HMAC-SHA384</option>
                <option value="SHA-512">HMAC-SHA512</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Message / Payload</label>
            <textarea rows={4} value={hmacMsg} onChange={(e) => setHmacMsg(e.target.value)} className="w-full p-3 border rounded-xl font-mono text-xs" />
          </div>
          {hmacResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 border rounded-xl space-y-1">
                <div className="flex justify-between items-center"><span className="text-xs font-bold text-gray-500">Hex Digest</span><CopyButton text={hmacResult.hex} /></div>
                <div className="font-mono text-xs break-all text-gray-800">{hmacResult.hex}</div>
              </div>
              <div className="p-3 bg-gray-50 border rounded-xl space-y-1">
                <div className="flex justify-between items-center"><span className="text-xs font-bold text-gray-500">Base64 Digest</span><CopyButton text={hmacResult.base64} /></div>
                <div className="font-mono text-xs break-all text-gray-800">{hmacResult.base64}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 10. Key Pair Generator */}
      {toolId === "keypair-generator" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select value={keyAlgo} onChange={(e) => setKeyAlgo(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white">
              <option value="RSA-2048">RSA-2048 (OAEP SHA-256)</option>
              <option value="RSA-4096">RSA-4096 (OAEP SHA-256)</option>
              <option value="ECDSA-P256">ECDSA P-256</option>
              <option value="ECDSA-P384">ECDSA P-384</option>
            </select>
            <button type="button" onClick={handleGenerateKeys} disabled={keyBusy} className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50">
              <KeyRound className="w-4 h-4" />
              {keyBusy ? "Generating Keys..." : "Generate Key Pair"}
            </button>
          </div>
          {keyPairPem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold uppercase text-gray-500">Public Key (SPKI PEM)</span>
                  <div className="flex gap-1"><CopyButton text={keyPairPem.publicPem} /><DownloadButton content={keyPairPem.publicPem} filename="public_key.pem" /></div>
                </div>
                <textarea readOnly rows={10} value={keyPairPem.publicPem} className="w-full p-3 border rounded-xl font-mono text-xs bg-gray-50" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold uppercase text-red-600">Private Key (PKCS#8 PEM — Keep Secret)</span>
                  <div className="flex gap-1"><CopyButton text={keyPairPem.privatePem} /><DownloadButton content={keyPairPem.privatePem} filename="private_key.pem" /></div>
                </div>
                <textarea readOnly rows={10} value={keyPairPem.privatePem} className="w-full p-3 border rounded-xl font-mono text-xs bg-gray-50" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 11. TOTP Generator */}
      {toolId === "totp-generator" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-2 space-y-4">
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Base32 Secret Key</label>
                <input type="text" value={totpSecret} onChange={(e) => setTotpSecret(e.target.value)} className="w-full px-3 py-2 border rounded-xl font-mono text-sm uppercase" />
              </div>
              <button type="button" onClick={() => setTotpSecret(generateBase32Secret())} className="px-3.5 py-2 bg-indigo-50 text-indigo-700 font-semibold rounded-xl text-xs border border-indigo-200">
                New Secret
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Issuer</label>
                <input type="text" value={totpIssuer} onChange={(e) => setTotpIssuer(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Account</label>
                <input type="text" value={totpAccount} onChange={(e) => setTotpAccount(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
              </div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase text-indigo-500">Current 6-Digit TOTP Code</div>
                <div className="text-4xl font-mono font-extrabold tracking-widest text-indigo-900 mt-1">{totpState.code}</div>
                <div className="text-xs text-indigo-700 mt-1">Refreshes in {totpState.remainingSec}s</div>
              </div>
              <CopyButton text={totpState.code} />
            </div>
          </div>
          <div className="bg-gray-50 border rounded-2xl p-4 flex flex-col items-center text-center">
            {totpQr && <img src={totpQr} alt="TOTP QR" className="w-40 h-40 rounded-lg border bg-white p-1" />}
            <span className="text-xs text-gray-500 mt-2">Scan in Google Authenticator, Aegis, or 1Password</span>
          </div>
        </div>
      )}

      {/* 12. CyberChef Recipe Workbench */}
      {toolId === "data-recipe-workbench" && (
        <div className="space-y-4">
          <div className="bg-gray-50 border rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <select value={newStepOp} onChange={(e) => setNewStepOp(e.target.value)} className="px-3 py-1.5 border rounded-lg text-xs font-semibold bg-white">
                {RECIPE_OPS.map((o) => <option key={o.op} value={o.op}>{o.label}</option>)}
              </select>
              <button
                type="button"
                onClick={() => setRecipeSteps((s) => [...s, { id: Date.now(), op: newStepOp, arg1: "", arg2: "" }])}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Step
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recipeSteps.map((st, idx) => (
                <div key={st.id} className="inline-flex items-center gap-2 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg text-xs">
                  <span className="font-bold text-indigo-600">#{idx + 1}</span>
                  <span className="font-semibold text-gray-800">{RECIPE_OPS.find((x) => x.op === st.op)?.label || st.op}</span>
                  {st.op === "regex_replace" && (
                    <>
                      <input placeholder="pattern" value={st.arg1} onChange={(e) => setRecipeSteps((p) => p.map((x) => (x.id === st.id ? { ...x, arg1: e.target.value } : x)))} className="w-20 px-1.5 py-0.5 border rounded text-xs font-mono" />
                      <input placeholder="replace" value={st.arg2} onChange={(e) => setRecipeSteps((p) => p.map((x) => (x.id === st.id ? { ...x, arg2: e.target.value } : x)))} className="w-20 px-1.5 py-0.5 border rounded text-xs font-mono" />
                    </>
                  )}
                  <button type="button" onClick={() => setRecipeSteps((p) => p.filter((x) => x.id !== st.id))} className="text-red-500 font-bold">×</button>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Input</label>
              <textarea rows={9} value={recipeInput} onChange={(e) => setRecipeInput(e.target.value)} className="w-full p-3 font-mono text-xs border rounded-xl" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1"><label className="text-xs font-semibold uppercase text-gray-500">Baked Output</label><CopyButton text={recipeOutput} /></div>
              <textarea readOnly rows={9} value={recipeOutput} className="w-full p-3 font-mono text-xs border rounded-xl bg-gray-50" />
            </div>
          </div>
        </div>
      )}

      {/* 13. Cipher & Morse Converter */}
      {toolId === "cipher-morse-converter" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 items-center">
            {[
              ["caesar", "Caesar Cipher"],
              ["rot13", "ROT13"],
              ["atbash", "Atbash"],
              ["to_morse", "Text → Morse"],
              ["from_morse", "Morse → Text"],
            ].map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCipherMode(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${cipherMode === id ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-700"}`}
              >
                {lbl}
              </button>
            ))}
            {cipherMode === "caesar" && (
              <label className="flex items-center gap-1.5 text-xs font-semibold ml-2">
                Shift:
                <input type="number" min={-25} max={25} value={caesarShiftVal} onChange={(e) => setCaesarShiftVal(Number(e.target.value))} className="w-16 px-2 py-1 border rounded-lg" />
              </label>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea rows={8} value={textA} onChange={(e) => setTextA(e.target.value)} placeholder="Type text or Morse (e.g. .... . .-.. .-.. ---)..." className="w-full p-3 font-mono text-sm border rounded-xl" />
            <div className="space-y-1">
              <div className="flex justify-end"><CopyButton text={cipherOut} /></div>
              <textarea readOnly rows={8} value={cipherOut} className="w-full p-3 font-mono text-sm border rounded-xl bg-gray-50" />
            </div>
          </div>
        </div>
      )}

      {/* 14. Hex Dump Viewer */}
      {toolId === "hex-dump-viewer" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => hexFileRef.current?.click()} className="inline-flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-semibold bg-white hover:bg-gray-50">
              <Upload className="w-4 h-4 text-indigo-600" /> Inspect Any File ({hexFileName})
            </button>
            <input
              ref={hexFileRef}
              type="file"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setHexFileName(f.name);
                setHexDumpBytes(new Uint8Array(await f.slice(0, 8192).arrayBuffer()));
              }}
            />
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> {identifyMagicSignature(hexDumpBytes)}
            </span>
          </div>
          <pre className="p-4 bg-slate-900 text-emerald-300 font-mono text-xs rounded-xl overflow-auto max-h-[420px]">
            {buildHexDump(hexDumpBytes, 4096)}
          </pre>
        </div>
      )}
    </ToolWorkspace>
  );
}
