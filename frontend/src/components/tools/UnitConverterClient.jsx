"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import ToolWorkspace, { CopyButton } from "./ToolWorkspace";
import { CONVERTER_DEFINITIONS, convertUnit } from "@/lib/tools/unitConverters";

export default function UnitConverterClient({ toolId }) {
  const def = CONVERTER_DEFINITIONS[toolId] || CONVERTER_DEFINITIONS["length-converter"];
  const [group, setGroup] = useState(def.defaultGroup || null);

  const activeUnits = def.multiGroup ? def.groups[group]?.units : def.units;
  const initialFrom = def.multiGroup ? def.groups[group]?.defaultFrom : def.defaultFrom;
  const initialTo = def.multiGroup ? def.groups[group]?.defaultTo : def.defaultTo;

  const [fromUnit, setFromUnit] = useState(initialFrom);
  const [toUnit, setToUnit] = useState(initialTo);
  const [value, setValue] = useState("1");
  const [precision, setPrecision] = useState(6);

  function handleGroupChange(nextGroup) {
    setGroup(nextGroup);
    const grp = def.groups[nextGroup];
    setFromUnit(grp.defaultFrom);
    setToUnit(grp.defaultTo);
  }

  function handleSwap() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  }

  const result = useMemo(() => {
    if (value === "" || value === "-") return { formatted: "", all: [], error: "" };
    try {
      const res = convertUnit(toolId, value, fromUnit, toUnit, { precision, group });
      return { ...res, error: "" };
    } catch (err) {
      return { formatted: "", all: [], error: err.message || "Invalid input." };
    }
  }, [toolId, value, fromUnit, toUnit, precision, group]);

  return (
    <ToolWorkspace
      title={def.title}
      description={def.description}
      category="Unit Converters"
      error={result.error}
    >
      {def.multiGroup && (
        <div className="mb-5 flex flex-wrap gap-2">
          {Object.entries(def.groups).map(([gKey, gDef]) => (
            <button
              key={gKey}
              type="button"
              onClick={() => handleGroupChange(gKey)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                group === gKey
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:border-indigo-300"
              }`}
            >
              {gDef.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end mb-5">
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase text-gray-500">From</label>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm bg-white"
          >
            {Object.entries(activeUnits).map(([key, u]) => (
              <option key={key} value={key}>{u.name}</option>
            ))}
          </select>
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter value..."
            className="w-full rounded-xl border border-gray-300 px-4 py-3 font-mono text-lg font-semibold focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap units"
            className="p-3 rounded-full border border-gray-200 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-300 text-indigo-600 transition"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase text-gray-500">To</label>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm bg-white"
          >
            {Object.entries(activeUnits).map(([key, u]) => (
              <option key={key} value={key}>{u.name}</option>
            ))}
          </select>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3">
            <span className="font-mono text-lg font-bold text-indigo-900 break-all">
              {result.formatted || "—"}
            </span>
            <CopyButton text={result.formatted} />
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 text-sm">
        <label className="font-medium text-gray-600">Decimal Precision:</label>
        <select
          value={precision}
          onChange={(e) => setPrecision(Number(e.target.value))}
          className="rounded-lg border border-gray-300 px-3 py-1.5 bg-white"
        >
          {[2, 4, 6, 8, 10, 12].map((p) => (
            <option key={p} value={p}>{p} decimal places</option>
          ))}
        </select>
      </div>

      {result.all.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
            All Equivalent Values
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {result.all.map((row) => (
              <div
                key={row.unit}
                className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                  row.unit === toUnit
                    ? "bg-indigo-50/70 border-indigo-200"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs text-gray-500 truncate">{row.name}</div>
                  <div className="font-mono text-sm font-bold text-gray-900 truncate">{row.formatted}</div>
                </div>
                <CopyButton text={row.formatted} label="Copy" />
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolWorkspace>
  );
}
