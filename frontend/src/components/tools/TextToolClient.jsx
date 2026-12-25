"use client";

import React, { useMemo, useState } from "react";
import ToolWorkspace, {
  ClearButton,
  CopyButton,
  DownloadButton,
  StatCard,
} from "./ToolWorkspace";
import {
  analyzeCharacters,
  analyzeWords,
  asciiToText,
  binaryToText,
  convertCase,
  diffText,
  findTextPatterns,
  generateAsciiArt,
  generateRandomSentences,
  insertCommas,
  removeCharacters,
  removeDuplicateLines,
  removeDuplicateWords,
  removeEmptyLines,
  removeSpaces,
  repeatText,
  replaceCharacters,
  reverseText,
  reverseWords,
  sortTextLines,
  splitText,
  tabsToSpaces,
  textToAscii,
  textToBinary,
  trimText,
} from "@/lib/tools/textTools";

const TEXT_TOOL_META = {
  "word-counter": {
    title: "Word Counter",
    description: "Count words, unique words, characters, sentences, paragraphs, reading time, and top terms.",
    sample: "AllTools makes text analysis fast and private.\n\nEvery word, sentence, and paragraph is counted locally in your browser without sending data anywhere.",
  },
  "character-counter": {
    title: "Character Counter",
    description: "Count characters with and without spaces, letters, digits, punctuation, lines, and UTF-8 bytes.",
    sample: "Hello World! AllTools counts 123 characters & emojis 🚀 accurately in UTF-8.",
  },
  "case-converter": {
    title: "Case Converter",
    description: "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and more.",
    sample: "hello world from allTools platform\nconvert_this_variable_name",
  },
  "remove-empty-lines": {
    title: "Remove Empty Lines",
    description: "Clean up blank and whitespace-only lines from multi-line text.",
    sample: "First line\n\nSecond line\n   \nThird line\n\nFourth line",
  },
  "remove-duplicate-lines": {
    title: "Remove Duplicate Lines",
    description: "Filter out repeated lines while preserving the original order.",
    sample: "apple\nbanana\napple\nOrange\norange\nbanana\npear",
  },
  "reverse-text": {
    title: "Reverse Text",
    description: "Reverse characters across the entire text, per line, or reverse line order.",
    sample: "AllTools Text Utilities\nLine Two\nLine Three",
  },
  "text-diff-checker": {
    title: "Text Diff Checker",
    description: "Compare two blocks of text line-by-line and highlight additions and deletions.",
    sample: "const port = 3000;\nconst host = 'localhost';\nconsole.log('Starting server');",
    sampleRight: "const port = 4000;\nconst host = 'localhost';\nconst env = 'production';\nconsole.log('Starting server');",
  },
  "text-repeater": {
    title: "Text Repeater",
    description: "Repeat any text string up to 10,000 times with custom separators and optional numbering.",
    sample: "AllTools",
  },
  "text-sorter": {
    title: "Text Sorter",
    description: "Sort lines alphabetically, numerically, by length, in reverse, or randomly shuffled.",
    sample: "Item 10\nItem 2\nBanana\napple\nCherry\nItem 1",
  },
  "text-to-ascii": {
    title: "Text to ASCII",
    description: "Convert plain text into decimal, hexadecimal, or octal ASCII byte codes.",
    sample: "AllTools 2026!",
    related: [{ label: "ASCII to Text", href: "/tools/ascii-to-text" }],
  },
  "ascii-to-text": {
    title: "ASCII to Text",
    description: "Decode space, comma, or newline-separated ASCII decimal, hex, or octal codes into text.",
    sample: "65 108 108 84 111 111 108 115",
    related: [{ label: "Text to ASCII", href: "/tools/text-to-ascii" }],
  },
  "text-to-binary": {
    title: "Text to Binary",
    description: "Encode text into UTF-8 8-bit binary sequences.",
    sample: "Hi!",
    related: [{ label: "Binary to Text", href: "/tools/binary-to-text" }],
  },
  "binary-to-text": {
    title: "Binary to Text",
    description: "Convert 8-bit binary byte strings back into readable UTF-8 text.",
    sample: "01001000 01101001 00100001",
    related: [{ label: "Text to Binary", href: "/tools/text-to-binary" }],
  },
  "text-splitter": {
    title: "Text Splitter",
    description: "Split text by delimiter, line, word, regex, or fixed character chunk length.",
    sample: "red, green, blue, yellow, purple",
  },
  "character-remover": {
    title: "Character Remover",
    description: "Strip specific characters, digits, punctuation, symbols, whitespace, or non-ASCII characters.",
    sample: "Order #12345 — Price: $99.50! (Confirmed)",
  },
  "character-replacer": {
    title: "Character Replacer",
    description: "Find and replace characters or substrings with case-sensitivity and whole-word options.",
    sample: "foo_bar_baz\nfoo_test_foo",
  },
  "space-remover": {
    title: "Space Remover",
    description: "Collapse extra spaces, trim line indentation, or strip all spaces and whitespace.",
    sample: "   Too    many   spaces   here   \n   Indented    line   ",
  },
  "tabs-to-spaces": {
    title: "Tabs to Spaces",
    description: "Convert tab characters to spaces (or spaces back to tabs) with customizable width.",
    sample: "function hello() {\n\tconsole.log('Indented with tabs');\n\t\treturn true;\n}",
  },
  "duplicate-word-remover": {
    title: "Duplicate Word Remover",
    description: "Remove consecutive repeated words or deduplicate all words across your text.",
    sample: "This is is a test test sentence with with repeated words test.",
  },
  "text-trimmer": {
    title: "Text Trimmer",
    description: "Trim whitespace, strip custom leading/trailing characters, or truncate text length.",
    sample: "---Hello World---\n***AllTools***\n   padded text   ",
  },
  "reverse-words": {
    title: "Reverse Words",
    description: "Reverse the order of words in each line or reverse characters inside each word.",
    sample: "AllTools makes text editing effortless",
  },
  "comma-inserter": {
    title: "Comma Inserter",
    description: "Turn line-by-line or space-separated lists into clean comma-separated values with optional quotes.",
    sample: "apple\nbanana\ncherry\ndate",
  },
  "text-pattern-finder": {
    title: "Text Pattern Finder",
    description: "Search text with regular expressions or literal strings and inspect match positions and groups.",
    sample: "Contact support@example.com or sales@alltools.org.\nOrder IDs: #1024, #2048.",
  },
  "random-sentence-generator": {
    title: "Random Sentence Generator",
    description: "Generate clean placeholder sentences across General, Tech, Business, and Academic topics.",
    sample: "",
  },
  "ascii-art-generator": {
    title: "ASCII Art Generator",
    description: "Render text as bold multi-line 5x7 ASCII banner art in Block, Hash, Star, or Boxed styles.",
    sample: "ALLTOOLS",
  },
};

const formatDuration = (secs) => {
  if (!secs) return "0s";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

export default function TextToolClient({ toolId }) {
  const meta = TEXT_TOOL_META[toolId] || {
    title: toolId.replace(/-/g, " "),
    description: "Client-side text utility.",
    sample: "Sample text",
  };

  const [input, setInput] = useState(meta.sample || "");
  const [rightInput, setRightInput] = useState(meta.sampleRight || "");

  // Shared flexible option states
  const [caseMode, setCaseMode] = useState("upper");
  const [trimWsOnly, setTrimWsOnly] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimLines, setTrimLines] = useState(false);
  const [reverseMode, setReverseMode] = useState("chars");
  const [ignoreCaseDiff, setIgnoreCaseDiff] = useState(false);
  const [ignoreWsDiff, setIgnoreWsDiff] = useState(false);
  const [repeatCount, setRepeatCount] = useState(5);
  const [repeatSep, setRepeatSep] = useState("\\n");
  const [repeatNumbered, setRepeatNumbered] = useState(false);
  const [sortMode, setSortMode] = useState("asc");
  const [dedupeSort, setDedupeSort] = useState(false);
  const [skipEmpty, setSkipEmpty] = useState(true);
  const [asciiFormat, setAsciiFormat] = useState("dec");
  const [asciiBase, setAsciiBase] = useState("auto");
  const [sepChoice, setSepChoice] = useState(" ");
  const [splitMode, setSplitMode] = useState("delimiter");
  const [splitDelim, setSplitDelim] = useState(",");
  const [splitRegex, setSplitRegex] = useState("\\s+");
  const [chunkSize, setChunkSize] = useState(5);
  const [splitOutFmt, setSplitOutFmt] = useState("lines");
  const [removeMode, setRemoveMode] = useState("digits");
  const [removeChars, setRemoveChars] = useState("!@#$%");
  const [findStr, setFindStr] = useState("foo");
  const [replaceStr, setReplaceStr] = useState("bar");
  const [wholeWord, setWholeWord] = useState(false);
  const [spaceMode, setSpaceMode] = useState("collapse");
  const [tabSpaces, setTabSpaces] = useState(4);
  const [tabReverse, setTabReverse] = useState(false);
  const [dupWordMode, setDupWordMode] = useState("consecutive");
  const [trimMode, setTrimMode] = useState("custom-chars");
  const [stripChars, setStripChars] = useState("-* ");
  const [maxLen, setMaxLen] = useState(30);
  const [reverseWordMode, setReverseWordMode] = useState("order");
  const [commaSep, setCommaSep] = useState(", ");
  const [commaSplit, setCommaSplit] = useState("lines");
  const [commaQuote, setCommaQuote] = useState("none");
  const [pattern, setPattern] = useState("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-z]{2,}");
  const [patternIsRegex, setPatternIsRegex] = useState(true);
  const [sentenceCount, setSentenceCount] = useState(5);
  const [sentenceTopic, setSentenceTopic] = useState("general");
  const [generatedSentences, setGeneratedSentences] = useState(() =>
    toolId === "random-sentence-generator" ? generateRandomSentences({ count: 5, topic: "general" }) : ""
  );
  const [asciiStyle, setAsciiStyle] = useState("block");
  const [asciiFill, setAsciiFill] = useState("#");

  const computed = useMemo(() => {
    try {
      switch (toolId) {
        case "word-counter":
          return { stats: analyzeWords(input), output: "", error: "" };
        case "character-counter":
          return { stats: analyzeCharacters(input), output: "", error: "" };
        case "case-converter":
          return { output: convertCase(input, caseMode), error: "" };
        case "remove-empty-lines": {
          const r = removeEmptyLines(input, { trimWhitespaceOnly: trimWsOnly });
          return { output: r.output, meta: `Removed ${r.removedCount} empty line(s) · ${r.remainingCount} remaining`, error: "" };
        }
        case "remove-duplicate-lines": {
          const r = removeDuplicateLines(input, { caseSensitive, trimLines });
          return { output: r.output, meta: `Removed ${r.removedCount} duplicate(s) · ${r.uniqueCount} unique lines`, error: "" };
        }
        case "reverse-text":
          return { output: reverseText(input, reverseMode), error: "" };
        case "text-diff-checker": {
          const d = diffText(input, rightInput, { ignoreCase: ignoreCaseDiff, ignoreWhitespace: ignoreWsDiff });
          return { diff: d, output: d.rows.map((r) => `${r.type === "added" ? "+" : r.type === "removed" ? "-" : " "} ${r.text}`).join("\n"), error: d.error };
        }
        case "text-repeater": {
          const sep = repeatSep.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
          return { output: repeatText(input, repeatCount, sep, repeatNumbered), error: "" };
        }
        case "text-sorter":
          return { output: sortTextLines(input, sortMode, { caseSensitive, deduplicate: dedupeSort, skipEmpty }), error: "" };
        case "text-to-ascii":
          return { output: textToAscii(input, { format: asciiFormat, separator: sepChoice }), error: "" };
        case "ascii-to-text":
          return { output: asciiToText(input, { base: asciiBase }), error: "" };
        case "text-to-binary":
          return { output: textToBinary(input, { separator: sepChoice }), error: "" };
        case "binary-to-text":
          return { output: binaryToText(input), error: "" };
        case "text-splitter": {
          const r = splitText(input, {
            mode: splitMode,
            delimiter: splitDelim,
            regexPattern: splitRegex,
            chunkSize,
            trimItems: trimLines,
            skipEmpty,
            outputFormat: splitOutFmt,
          });
          return { output: r.output, meta: `${r.items.length} segment(s)`, error: "" };
        }
        case "character-remover":
          return { output: removeCharacters(input, { mode: removeMode, chars: removeChars, caseSensitive }), error: "" };
        case "character-replacer": {
          const r = replaceCharacters(input, { find: findStr, replaceWith: replaceStr, caseSensitive, wholeWord });
          return { output: r.output, meta: `${r.count} replacement(s) made`, error: "" };
        }
        case "space-remover":
          return { output: removeSpaces(input, spaceMode), error: "" };
        case "tabs-to-spaces":
          return { output: tabsToSpaces(input, { spaces: tabSpaces, reverse: tabReverse }), error: "" };
        case "duplicate-word-remover": {
          const r = removeDuplicateWords(input, { mode: dupWordMode, caseSensitive });
          return { output: r.output, meta: `Removed ${r.removedCount} duplicate word(s)`, error: "" };
        }
        case "text-trimmer":
          return { output: trimText(input, { mode: trimMode, stripChars, maxLength: maxLen }), error: "" };
        case "reverse-words":
          return { output: reverseWords(input, reverseWordMode), error: "" };
        case "comma-inserter":
          return { output: insertCommas(input, { separator: commaSep, splitBy: commaSplit, quote: commaQuote, skipEmpty }), error: "" };
        case "text-pattern-finder": {
          const r = findTextPatterns(input, { pattern, isRegex: patternIsRegex, caseSensitive });
          const out = r.matches.map((m, idx) => `#${idx + 1} [L${m.line}:C${m.column}] "${m.match}"`).join("\n");
          return { patternResult: r, output: out, error: r.error };
        }
        case "random-sentence-generator":
          return { output: generatedSentences, error: "" };
        case "ascii-art-generator":
          return { output: generateAsciiArt(input, { style: asciiStyle, fillChar: asciiFill }), error: "" };
        default:
          return { output: input, error: "" };
      }
    } catch (err) {
      return { output: "", error: err.message || "Processing failed." };
    }
  }, [
    toolId, input, rightInput, caseMode, trimWsOnly, caseSensitive, trimLines,
    reverseMode, ignoreCaseDiff, ignoreWsDiff, repeatCount, repeatSep, repeatNumbered,
    sortMode, dedupeSort, skipEmpty, asciiFormat, asciiBase, sepChoice,
    splitMode, splitDelim, splitRegex, chunkSize, splitOutFmt,
    removeMode, removeChars, findStr, replaceStr, wholeWord,
    spaceMode, tabSpaces, tabReverse, dupWordMode, trimMode, stripChars, maxLen,
    reverseWordMode, commaSep, commaSplit, commaQuote, pattern, patternIsRegex,
    generatedSentences, asciiStyle, asciiFill
  ]);

  const relatedLinks = [
    ...(meta.related || []),
  ].map((r) => ({ ...r, active: false }));

  const isAnalyzer = toolId === "word-counter" || toolId === "character-counter";
  const isDiff = toolId === "text-diff-checker";
  const isSentenceGen = toolId === "random-sentence-generator";
  const isPatternFinder = toolId === "text-pattern-finder";

  return (
    <ToolWorkspace
      title={meta.title}
      description={meta.description}
      category="Text Tools"
      relatedTools={relatedLinks}
      error={computed.error}
    >
      {/* ── Tool-Specific Controls ── */}
      {toolId === "case-converter" && (
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            ["upper", "UPPERCASE"],
            ["lower", "lowercase"],
            ["title", "Title Case"],
            ["sentence", "Sentence case"],
            ["camel", "camelCase"],
            ["pascal", "PascalCase"],
            ["snake", "snake_case"],
            ["kebab", "kebab-case"],
            ["constant", "CONSTANT_CASE"],
            ["alternating", "aLtErNaTiNg"],
            ["inverse", "iNVERSE"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCaseMode(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                caseMode === id
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {toolId === "remove-empty-lines" && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm text-gray-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={trimWsOnly} onChange={(e) => setTrimWsOnly(e.target.checked)} className="accent-indigo-600" />
            Treat whitespace-only lines as empty
          </label>
        </div>
      )}

      {toolId === "remove-duplicate-lines" && (
        <div className="mb-4 flex flex-wrap gap-5 items-center text-sm text-gray-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
            Case-sensitive
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="accent-indigo-600" />
            Trim whitespace around lines
          </label>
        </div>
      )}

      {toolId === "reverse-text" && (
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            ["chars", "Reverse All Characters"],
            ["lines", "Reverse Each Line"],
            ["line-order", "Reverse Line Order"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setReverseMode(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                reverseMode === id ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {toolId === "text-diff-checker" && (
        <div className="mb-4 flex flex-wrap gap-5 items-center text-sm text-gray-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={ignoreCaseDiff} onChange={(e) => setIgnoreCaseDiff(e.target.checked)} className="accent-indigo-600" />
            Ignore case
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={ignoreWsDiff} onChange={(e) => setIgnoreWsDiff(e.target.checked)} className="accent-indigo-600" />
            Ignore extra whitespace
          </label>
        </div>
      )}

      {toolId === "text-repeater" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Repeat Count (1–10,000)</label>
            <input
              type="number"
              min={1}
              max={10000}
              value={repeatCount}
              onChange={(e) => setRepeatCount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Separator (\n for newline, \t for tab)</label>
            <input
              type="text"
              value={repeatSep}
              onChange={(e) => setRepeatSep(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" checked={repeatNumbered} onChange={(e) => setRepeatNumbered(e.target.checked)} className="accent-indigo-600" />
              Add line numbers
            </label>
          </div>
        </div>
      )}

      {toolId === "text-sorter" && (
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              ["asc", "A → Z"],
              ["desc", "Z → A"],
              ["numeric-asc", "Natural 1 → 9"],
              ["numeric-desc", "Natural 9 → 1"],
              ["length-asc", "Shortest First"],
              ["length-desc", "Longest First"],
              ["reverse", "Reverse"],
              ["shuffle", "Shuffle"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSortMode(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  sortMode === id ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-gray-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
              Case-sensitive
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={dedupeSort} onChange={(e) => setDedupeSort(e.target.checked)} className="accent-indigo-600" />
              Remove duplicates
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={skipEmpty} onChange={(e) => setSkipEmpty(e.target.checked)} className="accent-indigo-600" />
              Skip empty lines
            </label>
          </div>
        </div>
      )}

      {(toolId === "text-to-ascii" || toolId === "text-to-binary") && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm">
          {toolId === "text-to-ascii" && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-600">Format:</span>
              <select value={asciiFormat} onChange={(e) => setAsciiFormat(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm bg-white">
                <option value="dec">Decimal (65 66)</option>
                <option value="hex">Hexadecimal (41 42)</option>
                <option value="oct">Octal (101 102)</option>
              </select>
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Separator:</span>
            <select value={sepChoice} onChange={(e) => setSepChoice(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm bg-white">
              <option value=" ">Space</option>
              <option value=", ">Comma + Space</option>
              <option value="\n">Newline</option>
              <option value="">None (compact)</option>
            </select>
          </div>
        </div>
      )}

      {toolId === "ascii-to-text" && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span className="font-medium text-gray-600">Input Base:</span>
          <select value={asciiBase} onChange={(e) => setAsciiBase(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm bg-white">
            <option value="auto">Auto (Decimal or 0x Hex)</option>
            <option value="dec">Decimal (0–255)</option>
            <option value="hex">Hexadecimal (00–FF)</option>
            <option value="oct">Octal (000–377)</option>
          </select>
        </div>
      )}

      {toolId === "text-splitter" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Split By</label>
            <select value={splitMode} onChange={(e) => setSplitMode(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
              <option value="delimiter">Delimiter</option>
              <option value="lines">Newlines</option>
              <option value="words">Whitespace / Words</option>
              <option value="regex">Regex Pattern</option>
              <option value="chunks">Fixed Chunk Length</option>
            </select>
          </div>
          {splitMode === "delimiter" && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Delimiter</label>
              <input value={splitDelim} onChange={(e) => setSplitDelim(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
          )}
          {splitMode === "regex" && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Regex</label>
              <input value={splitRegex} onChange={(e) => setSplitRegex(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
            </div>
          )}
          {splitMode === "chunks" && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Chunk Size</label>
              <input type="number" min={1} max={10000} value={chunkSize} onChange={(e) => setChunkSize(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Output Format</label>
            <select value={splitOutFmt} onChange={(e) => setSplitOutFmt(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
              <option value="lines">One per line</option>
              <option value="numbered">Numbered list</option>
              <option value="json">JSON array</option>
              <option value="csv">CSV row</option>
            </select>
          </div>
          <div className="flex items-end gap-4 pb-2">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="accent-indigo-600" />
              Trim
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={skipEmpty} onChange={(e) => setSkipEmpty(e.target.checked)} className="accent-indigo-600" />
              Skip empty
            </label>
          </div>
        </div>
      )}

      {toolId === "character-remover" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Removal Mode</label>
            <select value={removeMode} onChange={(e) => setRemoveMode(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
              <option value="digits">Remove Digits (0–9)</option>
              <option value="letters">Remove Letters</option>
              <option value="punctuation">Remove Punctuation</option>
              <option value="symbols">Remove Symbols & Punctuation</option>
              <option value="whitespace">Remove Whitespace</option>
              <option value="non-ascii">Remove Non-ASCII</option>
              <option value="vowels">Remove Vowels</option>
              <option value="custom">Custom Characters</option>
            </select>
          </div>
          {removeMode === "custom" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Characters to Strip</label>
                <input value={removeChars} onChange={(e) => setRemoveChars(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
                  Case-sensitive
                </label>
              </div>
            </>
          )}
        </div>
      )}

      {toolId === "character-replacer" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Find</label>
            <input value={findStr} onChange={(e) => setFindStr(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Replace With</label>
            <input value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
          </div>
          <div className="flex items-end gap-4 pb-2">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
              Match case
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={wholeWord} onChange={(e) => setWholeWord(e.target.checked)} className="accent-indigo-600" />
              Whole word
            </label>
          </div>
        </div>
      )}

      {toolId === "space-remover" && (
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            ["collapse", "Collapse Extra Spaces"],
            ["trim-lines", "Trim Line Edges"],
            ["leading", "Remove Leading Spaces"],
            ["trailing", "Remove Trailing Spaces"],
            ["all-spaces", "Remove All Spaces"],
            ["all-whitespace", "Remove All Whitespace"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSpaceMode(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                spaceMode === id ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {toolId === "tabs-to-spaces" && (
        <div className="mb-4 flex flex-wrap gap-5 items-center text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Spaces per Tab:</span>
            <input type="number" min={1} max={16} value={tabSpaces} onChange={(e) => setTabSpaces(e.target.value)} className="w-20 rounded-lg border border-gray-300 px-3 py-1.5" />
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
            <input type="checkbox" checked={tabReverse} onChange={(e) => setTabReverse(e.target.checked)} className="accent-indigo-600" />
            Reverse (Spaces → Tabs)
          </label>
        </div>
      )}

      {toolId === "duplicate-word-remover" && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm">
          <select value={dupWordMode} onChange={(e) => setDupWordMode(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
            <option value="consecutive">Remove consecutive duplicates (e.g. "is is")</option>
            <option value="all">Keep only first occurrence of every word</option>
          </select>
          <label className="inline-flex items-center gap-2 cursor-pointer text-gray-700">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
            Case-sensitive
          </label>
        </div>
      )}

      {toolId === "text-trimmer" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Trim Mode</label>
            <select value={trimMode} onChange={(e) => setTrimMode(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
              <option value="both-lines">Trim whitespace per line</option>
              <option value="both-global">Trim outer whitespace only</option>
              <option value="custom-chars">Strip custom edge characters</option>
              <option value="truncate">Truncate to max length</option>
            </select>
          </div>
          {trimMode === "custom-chars" && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Characters to Strip from Ends</label>
              <input value={stripChars} onChange={(e) => setStripChars(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
            </div>
          )}
          {trimMode === "truncate" && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Max Characters</label>
              <input type="number" min={0} max={100000} value={maxLen} onChange={(e) => setMaxLen(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" />
            </div>
          )}
        </div>
      )}

      {toolId === "reverse-words" && (
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            ["order", "Reverse Word Order"],
            ["each-word", "Reverse Characters Inside Each Word"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setReverseWordMode(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                reverseWordMode === id ? "bg-indigo-600 text-white border-indigo-600" : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {toolId === "comma-inserter" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Split Input By</label>
            <select value={commaSplit} onChange={(e) => setCommaSplit(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
              <option value="lines">Newlines</option>
              <option value="spaces">Spaces</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Separator</label>
            <input value={commaSep} onChange={(e) => setCommaSep(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Wrap Items</label>
            <select value={commaQuote} onChange={(e) => setCommaQuote(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white">
              <option value="none">No quotes</option>
              <option value="single">Single quotes ('...')</option>
              <option value="double">Double quotes ("...")</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={skipEmpty} onChange={(e) => setSkipEmpty(e.target.checked)} className="accent-indigo-600" />
              Skip empty items
            </label>
          </div>
        </div>
      )}

      {toolId === "text-pattern-finder" && (
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Search Pattern</label>
            <input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Enter regex or literal text..." className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono" />
          </div>
          <div className="flex items-end gap-4 pb-2">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={patternIsRegex} onChange={(e) => setPatternIsRegex(e.target.checked)} className="accent-indigo-600" />
              Regex
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-indigo-600" />
              Match case
            </label>
          </div>
        </div>
      )}

      {isSentenceGen && (
        <div className="mb-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Sentence Count (1–50)</label>
            <input
              type="number"
              min={1}
              max={50}
              value={sentenceCount}
              onChange={(e) => setSentenceCount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Topic / Style</label>
            <select value={sentenceTopic} onChange={(e) => setSentenceTopic(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white">
              <option value="general">General</option>
              <option value="tech">Technology & Software</option>
              <option value="business">Business & Product</option>
              <option value="academic">Academic & Research</option>
            </select>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setGeneratedSentences(generateRandomSentences({ count: sentenceCount, topic: sentenceTopic }))}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
            >
              Generate Sentences
            </button>
          </div>
        </div>
      )}

      {toolId === "ascii-art-generator" && (
        <div className="mb-4 flex flex-wrap gap-4 items-center text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-600">Style:</span>
            <select value={asciiStyle} onChange={(e) => setAsciiStyle(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white">
              <option value="block">Solid Block (█)</option>
              <option value="hash">Banner (#)</option>
              <option value="stars">Stars (*)</option>
              <option value="at">At (@)</option>
              <option value="boxed">Boxed Frame</option>
            </select>
          </div>
          {asciiStyle === "hash" && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-600">Fill Char:</span>
              <input value={asciiFill} maxLength={1} onChange={(e) => setAsciiFill(e.target.value || "#")} className="w-14 text-center rounded-lg border border-gray-300 px-2 py-1 font-mono" />
            </div>
          )}
        </div>
      )}

      {/* ── Main Content Panes ── */}
      {isAnalyzer && computed.stats && (
        <div className="space-y-6">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={8}
            placeholder="Paste or type your text here..."
            className="w-full rounded-xl border border-gray-300 p-4 text-sm text-gray-800 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
          />

          <div className="flex flex-wrap gap-2 justify-between items-center">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInput(meta.sample || "")}
                className="px-3.5 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                Load Sample
              </button>
              <ClearButton onClick={() => setInput("")} disabled={!input} />
            </div>
            <CopyButton text={input} label="Copy Text" />
          </div>

          {toolId === "word-counter" ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="Words" value={computed.stats.words} highlight />
                <StatCard label="Unique Words" value={computed.stats.uniqueWords} />
                <StatCard label="Characters" value={computed.stats.characters} sub={`${computed.stats.charactersNoSpaces} no spaces`} />
                <StatCard label="Sentences / Paragraphs" value={`${computed.stats.sentences} / ${computed.stats.paragraphs}`} sub={`${computed.stats.lines} lines`} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StatCard label="Reading Time (~200 wpm)" value={formatDuration(computed.stats.readingTimeSeconds)} />
                <StatCard label="Speaking Time (~130 wpm)" value={formatDuration(computed.stats.speakingTimeSeconds)} />
              </div>
              {computed.stats.topWords.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    Top Words
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {computed.stats.topWords.map((item) => (
                      <span
                        key={item.word}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100"
                      >
                        {item.word} <span className="text-indigo-400">×{item.count}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Total Characters" value={computed.stats.total} highlight />
              <StatCard label="Without Spaces" value={computed.stats.withoutSpaces} />
              <StatCard label="Letters / Digits" value={`${computed.stats.letters} / ${computed.stats.digits}`} />
              <StatCard label="UTF-8 Bytes" value={computed.stats.utf8Bytes} sub={`${computed.stats.lines} lines · ${computed.stats.punctuation} symbols`} />
            </div>
          )}
        </div>
      )}

      {isDiff && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Original Text</label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={8}
                placeholder="Paste original text..."
                className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs sm:text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Modified Text</label>
              <textarea
                value={rightInput}
                onChange={(e) => setRightInput(e.target.value)}
                rows={8}
                placeholder="Paste modified text..."
                className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs sm:text-sm focus:ring-2 focus:ring-indigo-400 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
                + {computed.diff?.stats.added || 0} added
              </span>
              <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                - {computed.diff?.stats.removed || 0} removed
              </span>
              <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                {computed.diff?.stats.unchanged || 0} unchanged
              </span>
            </div>
            <div className="flex gap-2">
              <ClearButton onClick={() => { setInput(""); setRightInput(""); }} />
              <CopyButton text={computed.output} label="Copy Unified Diff" />
              <DownloadButton content={computed.output} filename="diff.txt" label="Download" />
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 overflow-auto max-h-96 font-mono text-xs sm:text-sm">
            {(computed.diff?.rows || []).map((row, idx) => (
              <div
                key={idx}
                className={`flex gap-3 px-3 py-1 border-b border-gray-100 last:border-b-0 ${
                  row.type === "added"
                    ? "bg-green-50 text-green-900"
                    : row.type === "removed"
                    ? "bg-red-50 text-red-900"
                    : "bg-white text-gray-700"
                }`}
              >
                <span className="w-8 text-right text-gray-400 select-none shrink-0">{row.leftLine ?? ""}</span>
                <span className="w-8 text-right text-gray-400 select-none shrink-0">{row.rightLine ?? ""}</span>
                <span className="w-4 font-bold select-none shrink-0">
                  {row.type === "added" ? "+" : row.type === "removed" ? "-" : " "}
                </span>
                <span className="whitespace-pre-wrap break-all">{row.text || " "}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isSentenceGen && (
        <div className="space-y-4">
          <textarea
            readOnly
            value={computed.output}
            rows={7}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 outline-none"
          />
          <div className="flex flex-wrap gap-2 justify-end">
            <CopyButton text={computed.output} />
            <DownloadButton content={computed.output} filename="random-sentences.txt" />
          </div>
        </div>
      )}

      {!isAnalyzer && !isDiff && !isSentenceGen && (
        <div className="space-y-4">
          <div className={toolId === "ascii-art-generator" ? "space-y-4" : "grid grid-cols-1 lg:grid-cols-2 gap-4"}>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold uppercase text-gray-500">Input</label>
                {meta.sample && (
                  <button
                    type="button"
                    onClick={() => setInput(meta.sample)}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    Load sample
                  </button>
                )}
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={toolId === "ascii-art-generator" ? 2 : 10}
                placeholder="Paste or type input text..."
                className="w-full rounded-xl border border-gray-300 p-3.5 text-sm font-mono text-gray-800 focus:ring-2 focus:ring-indigo-400 outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold uppercase text-gray-500">
                  {isPatternFinder
                    ? `Matches (${computed.patternResult?.matches.length || 0}${computed.patternResult?.truncated ? "+" : ""})`
                    : "Output"}
                </label>
                {computed.meta && (
                  <span className="text-xs font-medium text-indigo-600">{computed.meta}</span>
                )}
              </div>
              <textarea
                readOnly
                value={computed.output}
                rows={toolId === "ascii-art-generator" ? 12 : 10}
                placeholder="Result appears here..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm font-mono text-gray-800 outline-none whitespace-pre"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
            <ClearButton onClick={() => setInput("")} disabled={!input} />
            <div className="flex flex-wrap gap-2">
              {!isPatternFinder && computed.output && (
                <button
                  type="button"
                  onClick={() => setInput(computed.output)}
                  className="px-3.5 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-700 hover:border-indigo-300 hover:text-indigo-600 transition"
                >
                  Use Output as Input
                </button>
              )}
              <CopyButton text={computed.output} />
              <DownloadButton content={computed.output} filename={`${toolId}.txt`} />
            </div>
          </div>
        </div>
      )}
    </ToolWorkspace>
  );
}
