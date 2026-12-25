"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import ToolWorkspace, { ClearButton, CopyButton, DownloadButton } from "./ToolWorkspace";
import {
  asciiToHex,
  binaryToHex,
  decimalToHex,
  decodeBase64,
  decodeHtmlEntities,
  decodeUrl,
  encodeBase64,
  encodeHtmlEntities,
  encodeUrl,
  hexToAscii,
  hexToBinary,
  hexToDecimal,
  textToUnicode,
  unicodeToText,
} from "@/lib/tools/encodingTools";

const ENCODING_SPECS = {
  base64: {
    title: "Base64 Encoder / Decoder",
    description: "Encode text to Base64 or decode Base64 strings back to UTF-8 text.",
    encodeLabel: "Encode to Base64",
    decodeLabel: "Decode Base64",
    encodeSample: "Hello AllTools! UTF-8 ready 🚀",
    decodeSample: "SGVsbG8gQWxsVG9vbHMhIFVURi04IHJlYWR5IPCfmIA=",
    encodeHref: "/tools/base64-encoder",
    decodeHref: "/tools/base64-decoder",
  },
  url: {
    title: "URL Encoder / Decoder",
    description: "Percent-encode URL parameters and paths or safely decode encoded URLs.",
    encodeLabel: "Encode URL",
    decodeLabel: "Decode URL",
    encodeSample: "https://alltools.org/search?q=hello world&tag=a+b",
    decodeSample: "https%3A%2F%2Falltools.org%2Fsearch%3Fq%3Dhello%20world%26tag%3Da%2Bb",
    encodeHref: "/tools/url-encoder",
    decodeHref: "/tools/url-decoder",
  },
  html: {
    title: "HTML Entities Encoder / Decoder",
    description: "Escape special characters into HTML entities or decode named and numeric HTML entities.",
    encodeLabel: "Encode HTML Entities",
    decodeLabel: "Decode HTML Entities",
    encodeSample: `<div class="card">5 > 3 & "AllTools" © 2026</div>`,
    decodeSample: `&lt;div class=&quot;card&quot;&gt;5 &gt; 3 &amp; &quot;AllTools&quot; &copy; 2026&lt;/div&gt;`,
    encodeHref: "/tools/html-encoder",
    decodeHref: "/tools/html-decoder",
  },
  "hex-binary": {
    title: "Hexadecimal ↔ Binary Converter",
    description: "Convert between hexadecimal values and binary bit strings with arbitrary precision.",
    encodeLabel: "Hex → Binary",
    decodeLabel: "Binary → Hex",
    encodeSample: "FF 0A 2B C4",
    decodeSample: "11111111 00001010 00101011 11000100",
    encodeHref: "/tools/hex-to-binary",
    decodeHref: "/tools/binary-to-hex",
  },
  "ascii-hex": {
    title: "ASCII ↔ Hexadecimal Converter",
    description: "Convert ASCII/UTF-8 text into hex bytes and decode hex byte sequences back into text.",
    encodeLabel: "ASCII → Hex",
    decodeLabel: "Hex → ASCII",
    encodeSample: "AllTools",
    decodeSample: "41 6C 6C 54 6F 6F 6C 73",
    encodeHref: "/tools/ascii-to-hex",
    decodeHref: "/tools/hex-to-ascii",
  },
  unicode: {
    title: "Text ↔ Unicode Escape Converter",
    description: "Convert text to Unicode escape sequences (\\uXXXX / U+XXXX) and back.",
    encodeLabel: "Text → Unicode",
    decodeLabel: "Unicode → Text",
    encodeSample: "AllTools 🚀 Café",
    decodeSample: "\\u0041\\u006C\\u006C\\u0054\\u006F\\u006F\\u006C\\u0073 \\u0020\\u{1F680}",
    encodeHref: "/tools/text-to-unicode",
    decodeHref: "/tools/unicode-to-text",
  },
  "decimal-hex": {
    title: "Decimal ↔ Hexadecimal Converter",
    description: "Convert integers between base-10 decimal and base-16 hexadecimal (BigInt supported).",
    encodeLabel: "Decimal → Hex",
    decodeLabel: "Hex → Decimal",
    encodeSample: "255\n4096\n16777215",
    decodeSample: "FF\n1000\nFFFFFF",
    encodeHref: "/tools/decimal-to-hex",
    decodeHref: "/tools/hex-to-decimal",
  },
};

export default function EncodingToolClient({
  toolGroup = "base64",
  initialMode = "encode",
  category = "Encoding & Decoding",
  customTitle = null,
}) {
  const spec = ENCODING_SPECS[toolGroup] || ENCODING_SPECS.base64;
  const [mode, setMode] = useState(initialMode);
  const [input, setInput] = useState(
    initialMode === "encode" ? spec.encodeSample : spec.decodeSample
  );

  // Group-specific options
  const [urlSafeB64, setUrlSafeB64] = useState(false);
  const [urlMode, setUrlMode] = useState("component");
  const [plusSpace, setPlusSpace] = useState(false);
  const [htmlAllNonAscii, setHtmlAllNonAscii] = useState(false);
  const [hexPrefix, setHexPrefix] = useState(false);
  const [hexUpper, setHexUpper] = useState(true);
  const [groupBits, setGroupBits] = useState(true);
  const [unicodeFmt, setUnicodeFmt] = useState("js");

  const result = useMemo(() => {
    try {
      let output = "";
      if (toolGroup === "base64") {
        output = mode === "encode"
          ? encodeBase64(input, { urlSafe: urlSafeB64 })
          : decodeBase64(input, { urlSafe: urlSafeB64 });
      } else if (toolGroup === "url") {
        output = mode === "encode"
          ? encodeUrl(input, { mode: urlMode, spaceAsPlus: plusSpace })
          : decodeUrl(input, { mode: urlMode, plusAsSpace: true });
      } else if (toolGroup === "html") {
        output = mode === "encode"
          ? encodeHtmlEntities(input, { encodeAllNonAscii: htmlAllNonAscii })
          : decodeHtmlEntities(input);
      } else if (toolGroup === "hex-binary") {
        output = mode === "encode"
          ? hexToBinary(input, { groupBytes: groupBits })
          : binaryToHex(input, { prefix: hexPrefix, uppercase: hexUpper });
      } else if (toolGroup === "ascii-hex") {
        output = mode === "encode"
          ? asciiToHex(input, { prefix: hexPrefix, uppercase: hexUpper })
          : hexToAscii(input);
      } else if (toolGroup === "unicode") {
        output = mode === "encode"
          ? textToUnicode(input, { format: unicodeFmt })
          : unicodeToText(input);
      } else if (toolGroup === "decimal-hex") {
        output = mode === "encode"
          ? decimalToHex(input, { prefix: hexPrefix, uppercase: hexUpper })
          : hexToDecimal(input);
      }
      return { output, error: "" };
    } catch (err) {
      return { output: "", error: err.message || "Conversion failed." };
    }
  }, [
    toolGroup, mode, input, urlSafeB64, urlMode, plusSpace,
    htmlAllNonAscii, hexPrefix, hexUpper, groupBits, unicodeFmt
  ]);

  function handleSwap() {
    const nextMode = mode === "encode" ? "decode" : "encode";
    setMode(nextMode);
    if (result.output && !result.error) {
      setInput(result.output);
    }
  }

  return (
    <ToolWorkspace
      title={customTitle || spec.title}
      description={spec.description}
      category={category}
      relatedTools={[
        { label: spec.encodeLabel, href: spec.encodeHref, active: mode === "encode" },
        { label: spec.decodeLabel, href: spec.decodeHref, active: mode === "decode" },
      ]}
      error={result.error}
    >
      {/* Mode Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => setMode("encode")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              mode === "encode"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {spec.encodeLabel}
          </button>
          <button
            type="button"
            onClick={() => setMode("decode")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              mode === "decode"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {spec.decodeLabel}
          </button>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-700 hover:border-indigo-300 hover:text-indigo-600 transition"
        >
          <ArrowLeftRight className="w-4 h-4" />
          Swap Input / Output
        </button>
      </div>

      {/* Options Bar */}
      <div className="mb-4 flex flex-wrap gap-4 items-center text-sm text-gray-700">
        {toolGroup === "base64" && (
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={urlSafeB64} onChange={(e) => setUrlSafeB64(e.target.checked)} className="accent-indigo-600" />
            URL-safe Base64 (- and _)
          </label>
        )}

        {toolGroup === "url" && mode === "encode" && (
          <>
            <select value={urlMode} onChange={(e) => setUrlMode(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
              <option value="component">encodeURIComponent (Full parameter encoding)</option>
              <option value="uri">encodeURI (Preserve URL delimiters : / ? &amp;)</option>
            </select>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={plusSpace} onChange={(e) => setPlusSpace(e.target.checked)} className="accent-indigo-600" />
              Encode spaces as +
            </label>
          </>
        )}

        {toolGroup === "html" && mode === "encode" && (
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={htmlAllNonAscii} onChange={(e) => setHtmlAllNonAscii(e.target.checked)} className="accent-indigo-600" />
            Also encode non-ASCII characters as numeric entities
          </label>
        )}

        {toolGroup === "hex-binary" && mode === "encode" && (
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={groupBits} onChange={(e) => setGroupBits(e.target.checked)} className="accent-indigo-600" />
            Group into 4-bit nibbles
          </label>
        )}

        {(toolGroup === "hex-binary" && mode === "decode" ||
          (toolGroup === "ascii-hex" && mode === "encode") ||
          (toolGroup === "decimal-hex" && mode === "encode")) && (
          <>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={hexPrefix} onChange={(e) => setHexPrefix(e.target.checked)} className="accent-indigo-600" />
              Include 0x prefix
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={hexUpper} onChange={(e) => setHexUpper(e.target.checked)} className="accent-indigo-600" />
              Uppercase Hex
            </label>
          </>
        )}

        {toolGroup === "unicode" && mode === "encode" && (
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Escape Style:</span>
            <select value={unicodeFmt} onChange={(e) => setUnicodeFmt(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
              <option value="js">JS / JSON (\uXXXX)</option>
              <option value="uplus">Code Points (U+XXXX)</option>
              <option value="html">HTML Hex (&#xXXXX;)</option>
            </select>
          </div>
        )}
      </div>

      {/* Input / Output Panes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold uppercase text-gray-500">Input</label>
            <button
              type="button"
              onClick={() => setInput(mode === "encode" ? spec.encodeSample : spec.decodeSample)}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Load sample
            </button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={9}
            placeholder="Paste input..."
            className="w-full rounded-xl border border-gray-300 p-3.5 text-sm font-mono text-gray-800 focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold uppercase text-gray-500">Output</label>
            <span className="text-xs text-gray-400">{result.output.length} chars</span>
          </div>
          <textarea
            readOnly
            value={result.output}
            rows={9}
            placeholder="Converted output..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm font-mono text-gray-800 outline-none"
          />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <ClearButton onClick={() => setInput("")} disabled={!input} />
        <div className="flex gap-2">
          <CopyButton text={result.output} />
          <DownloadButton content={result.output} filename={`${toolGroup}-${mode}.txt`} />
        </div>
      </div>
    </ToolWorkspace>
  );
}
