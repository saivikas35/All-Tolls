"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import ToolWorkspace, { CopyButton, DownloadButton, StatCard } from "./ToolWorkspace";
import {
  addWorkingDays,
  buildMonthGrid,
  calculateAge,
  calculateDateDifference,
  calculateWorkingDays,
  COMMON_TIMEZONES,
  convertTimezoneDateTime,
  getSupportedTimezones,
  isLeapYear,
  listLeapYearsInRange,
  parseUnixTimestamp,
} from "@/lib/tools/timeDateTools";

const TIME_META = {
  "digital-clock": { title: "Digital Clock", description: "Live digital clock with 12/24-hour format, local date, and IANA timezone info." },
  "millisecond-clock": { title: "Millisecond Clock", description: "High-precision clock displaying live milliseconds, Epoch time, and ISO 8601." },
  "count-up-timer": { title: "Count Up Timer", description: "Track elapsed time from zero or count up since any past date and time." },
  "countdown-timer": { title: "Countdown Timer", description: "Customizable countdown timer with quick presets and optional completion tone." },
  "stopwatch": { title: "Stopwatch", description: "Millisecond-accurate stopwatch with lap splits and downloadable lap log." },
  "world-clock": { title: "World Clock", description: "Compare live current time and dates across global cities and IANA time zones." },
  "date-difference-calculator": { title: "Date Difference Calculator", description: "Calculate exact years, months, days, weeks, and hours between two dates." },
  "age-calculator": { title: "Age Calculator", description: "Calculate exact age in years, months, and days plus countdown to next birthday." },
  "days-between-dates": { title: "Days Between Dates", description: "Count exact calendar days, weekdays, and weekend days between any two dates." },
  "unix-timestamp-converter": { title: "Unix Timestamp Converter", description: "Convert Unix timestamps (seconds or milliseconds) to UTC, local, and ISO dates." },
  "unix-timestamp-generator": { title: "Unix Timestamp Generator", description: "Generate Unix timestamps from live clock or custom date and time inputs." },
  "time-zone-converter": { title: "Time Zone Converter", description: "Convert date and time accurately across DST-aware IANA time zones." },
  "leap-year-checker": { title: "Leap Year Checker", description: "Check if a year is a leap year with Gregorian rule explanation and range listing." },
  "calendar": { title: "Calendar", description: "Interactive monthly calendar with day-of-year and remaining-days inspection." },
  "working-days-calculator": { title: "Working Days Calculator", description: "Count business days excluding weekends and holidays, or add business days to a date." },
};

function fmtMsDuration(ms) {
  const safe = Math.max(0, Math.floor(ms));
  const hrs = Math.floor(safe / 3600000);
  const mins = Math.floor((safe % 3600000) / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const milli = safe % 1000;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(milli).padStart(3, "0")}`;
}

function fmtSecDuration(ms) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(safe / 86400);
  const hrs = Math.floor((safe % 86400) / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const hms = `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return days > 0 ? `${days}d ${hms}` : hms;
}

export default function TimeDateToolClient({ toolId }) {
  const meta = TIME_META[toolId] || { title: toolId, description: "" };
  const DEFAULT_TODAY = "2026-01-15";

  // SSR-safe live clock states (hydrated in useEffect to prevent React #418)
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(null);
  const [use24h, setUse24h] = useState(true);

  // Stopwatch & Count Up & Countdown
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startPerfRef = useRef(0);
  const [laps, setLaps] = useState([]);
  const [countUpSince, setCountUpSince] = useState("");

  // Countdown
  const [cdHours, setCdHours] = useState(0);
  const [cdMins, setCdMins] = useState(5);
  const [cdSecs, setCdSecs] = useState(0);
  const [cdRemainingMs, setCdRemainingMs] = useState(300000);
  const [cdRunning, setCdRunning] = useState(false);
  const [cdDone, setCdDone] = useState(false);
  const cdTargetRef = useRef(0);

  // World clock
  const [worldZones, setWorldZones] = useState([
    "UTC", "America/New_York", "Europe/London", "Asia/Dubai", "Asia/Kolkata", "Asia/Tokyo",
  ]);
  const [addZone, setAddZone] = useState("Australia/Sydney");
  const allZones = useMemo(() => getSupportedTimezones(), []);

  // Date diff / Age / Days / Working days
  const [dateA, setDateA] = useState("2026-01-01");
  const [dateB, setDateB] = useState(DEFAULT_TODAY);
  const [inclusive, setInclusive] = useState(false);
  const [birthDate, setBirthDate] = useState("1998-06-15");
  const [ageTargetDate, setAgeTargetDate] = useState(DEFAULT_TODAY);
  const [holidaysText, setHolidaysText] = useState("2026-01-01\n2026-12-25");
  const [bizDaysOffset, setBizDaysOffset] = useState(10);

  // Unix timestamp
  const [unixInput, setUnixInput] = useState("1700000000");
  const [unixDateInput, setUnixDateInput] = useState("2026-01-15T12:00");

  // Timezone converter
  const [tzDateTime, setTzDateTime] = useState("2026-01-15T12:00");
  const [fromTz, setFromTz] = useState("UTC");
  const [toTz, setToTz] = useState("America/New_York");

  // Leap year
  const [leapYearInput, setLeapYearInput] = useState("2026");
  const [leapStart, setLeapStart] = useState("2000");
  const [leapEnd, setLeapEnd] = useState("2050");

  // Calendar
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(1);
  const [selectedDay, setSelectedDay] = useState(15);

  // Populate live client date/clock on mount safely (zero hydration mismatch)
  useEffect(() => {
    const cur = new Date();
    const ymd = cur.toISOString().slice(0, 10);
    const ymHm = cur.toISOString().slice(0, 16);
    setMounted(true);
    setNow(cur);
    setDateB(ymd);
    setAgeTargetDate(ymd);
    setUnixInput(String(Math.floor(cur.getTime() / 1000)));
    setUnixDateInput(ymHm);
    setTzDateTime(ymHm);
    setLeapYearInput(String(cur.getFullYear()));
    setCalYear(cur.getFullYear());
    setCalMonth(cur.getMonth() + 1);
    setSelectedDay(cur.getDate());
  }, []);

  // Live clock interval / rAF
  useEffect(() => {
    if (toolId === "millisecond-clock") {
      let raf;
      const tick = () => {
        setNow(new Date());
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    if (["digital-clock", "world-clock", "unix-timestamp-generator"].includes(toolId)) {
      const id = setInterval(() => setNow(new Date()), 1000);
      return () => clearInterval(id);
    }
  }, [toolId]);

  // Stopwatch / CountUp rAF
  useEffect(() => {
    if (!running || (toolId !== "stopwatch" && toolId !== "count-up-timer")) return;
    startPerfRef.current = performance.now() - elapsedMs;
    let raf;
    const step = () => {
      setElapsedMs(performance.now() - startPerfRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, toolId]);

  // Countdown rAF
  useEffect(() => {
    if (!cdRunning || toolId !== "countdown-timer") return;
    cdTargetRef.current = performance.now() + cdRemainingMs;
    let raf;
    const step = () => {
      const rem = cdTargetRef.current - performance.now();
      if (rem <= 0) {
        setCdRemainingMs(0);
        setCdRunning(false);
        setCdDone(true);
        return;
      }
      setCdRemainingMs(rem);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [cdRunning, toolId]);

  const computed = useMemo(() => {
    try {
      switch (toolId) {
        case "date-difference-calculator":
        case "days-between-dates":
          return { diff: calculateDateDifference(dateA, dateB, { inclusive }), error: "" };
        case "age-calculator":
          return { age: calculateAge(birthDate, ageTargetDate), error: "" };
        case "unix-timestamp-converter":
          return { unix: parseUnixTimestamp(unixInput), error: "" };
        case "unix-timestamp-generator": {
          const d = new Date(unixDateInput);
          const customValid = !Number.isNaN(d.getTime());
          return {
            customSec: customValid ? Math.floor(d.getTime() / 1000) : null,
            customMs: customValid ? d.getTime() : null,
            customIso: customValid ? d.toISOString() : null,
            error: "",
          };
        }
        case "time-zone-converter":
          return { tz: convertTimezoneDateTime(tzDateTime, fromTz, toTz), error: "" };
        case "leap-year-checker":
          return {
            leap: isLeapYear(leapYearInput),
            rangeLeaps: leapStart && leapEnd ? listLeapYearsInRange(leapStart, leapEnd) : [],
            error: "",
          };
        case "working-days-calculator": {
          const holidays = holidaysText.split(/\r?\n/);
          return {
            work: calculateWorkingDays(dateA, dateB, { holidays, inclusive: true }),
            addedDate: addWorkingDays(dateA, bizDaysOffset, { holidays }),
            error: "",
          };
        }
        default:
          return { error: "" };
      }
    } catch (err) {
      return { error: err.message || "Calculation error." };
    }
  }, [
    toolId, dateA, dateB, inclusive, birthDate, ageTargetDate,
    unixInput, unixDateInput, tzDateTime, fromTz, toTz,
    leapYearInput, leapStart, leapEnd, holidaysText, bizDaysOffset
  ]);

  const localTz = useMemo(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return "Local"; }
  }, []);

  return (
    <ToolWorkspace title={meta.title} description={meta.description} category="Time & Date Tools" error={computed.error}>
      {/* 1. Digital Clock */}
      {toolId === "digital-clock" && (
        <div className="text-center space-y-5 py-4">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setUse24h((v) => !v)}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"
            >
              Switch to {use24h ? "12-Hour (AM/PM)" : "24-Hour"}
            </button>
          </div>
          <div className="text-5xl sm:text-7xl font-extrabold font-mono text-gray-900 tracking-tight">
            {now ? now.toLocaleTimeString("en-US", { hour12: !use24h }) : "--:--:--"}
          </div>
          <div className="text-lg text-gray-600 font-medium">
            {now ? now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : "Loading date..."}
          </div>
          <div className="inline-block px-4 py-1.5 rounded-lg bg-gray-100 text-xs font-mono text-gray-600">
            Timezone: {mounted ? `${localTz} (UTC${now && now.getTimezoneOffset() <= 0 ? "+" : "-"}${now ? Math.floor(Math.abs(now.getTimezoneOffset()) / 60) : 0}:${now ? String(Math.abs(now.getTimezoneOffset()) % 60).padStart(2, "0") : "00"})` : "Detecting..."}
          </div>
        </div>
      )}

      {/* 2. Millisecond Clock */}
      {toolId === "millisecond-clock" && (
        <div className="text-center space-y-5 py-4">
          <div className="text-4xl sm:text-6xl font-extrabold font-mono text-indigo-700 tracking-tight">
            {now ? String(now.getHours()).padStart(2, "0") : "--"}:
            {now ? String(now.getMinutes()).padStart(2, "0") : "--"}:
            {now ? String(now.getSeconds()).padStart(2, "0") : "--"}.
            <span className="text-violet-600">{now ? String(now.getMilliseconds()).padStart(3, "0") : "000"}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto text-left">
            <StatCard label="Epoch Milliseconds" value={now ? String(now.getTime()) : "—"} highlight />
            <StatCard label="ISO 8601 UTC" value={now ? now.toISOString() : "—"} />
          </div>
          <div className="flex justify-center gap-2">
            <CopyButton text={now ? now.toISOString() : ""} label="Copy ISO Timestamp" />
            <CopyButton text={now ? String(now.getTime()) : ""} label="Copy Epoch ms" />
          </div>
        </div>
      )}

      {/* 3. Count Up Timer */}
      {toolId === "count-up-timer" && (
        <div className="space-y-6">
          <div className="text-center py-4">
            <div className="text-5xl sm:text-6xl font-extrabold font-mono text-gray-900">
              {countUpSince ? fmtSecDuration(Math.max(0, Date.now() - new Date(countUpSince).getTime())) : fmtSecDuration(elapsedMs)}
            </div>
            <div className="text-xs text-gray-500 mt-2">
              {countUpSince ? `Counting up since ${new Date(countUpSince).toLocaleString()}` : "Manual count-up timer"}
            </div>
          </div>

          <div className="flex justify-center gap-3">
            {!countUpSince && (
              <>
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700"
                >
                  {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
                </button>
                <button
                  type="button"
                  onClick={() => { setRunning(false); setElapsedMs(0); }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50"
                >
                  <RotateCcw className="w-4 h-4" /> Reset
                </button>
              </>
            )}
          </div>

          <div className="border-t border-gray-200 pt-4 max-w-md mx-auto">
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Or Count Up From Past Date/Time</label>
            <div className="flex gap-2">
              <input type="datetime-local" value={countUpSince} onChange={(e) => { setCountUpSince(e.target.value); setRunning(false); }} className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm" />
              {countUpSince && <button type="button" onClick={() => setCountUpSince("")} className="px-3 py-2 rounded-xl border text-xs font-semibold">Clear</button>}
            </div>
          </div>
        </div>
      )}

      {/* 4. Countdown Timer */}
      {toolId === "countdown-timer" && (
        <div className="space-y-6 text-center">
          <div className={`text-5xl sm:text-7xl font-extrabold font-mono ${cdDone ? "text-green-600" : "text-gray-900"}`}>
            {fmtSecDuration(cdRemainingMs)}
          </div>
          {cdDone && <div className="text-sm font-bold text-green-700 bg-green-50 border border-green-200 rounded-xl py-2 px-4 inline-block">⏰ Time&apos;s Up!</div>}

          <div className="flex flex-wrap justify-center gap-2">
            {[[1, "1m"], [5, "5m"], [10, "10m"], [25, "25m (Pomodoro)"], [60, "1h"]].map(([m, lbl]) => (
              <button
                key={lbl}
                type="button"
                onClick={() => { setCdRunning(false); setCdDone(false); setCdHours(Math.floor(m / 60)); setCdMins(m % 60); setCdSecs(0); setCdRemainingMs(m * 60000); }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-gray-50 hover:border-indigo-300"
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto text-left">
            {[["Hours", cdHours, setCdHours], ["Minutes", cdMins, setCdMins], ["Seconds", cdSecs, setCdSecs]].map(([lbl, val, setter]) => (
              <div key={lbl}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{lbl}</label>
                <input
                  type="number"
                  min={0}
                  max={lbl === "Hours" ? 99 : 59}
                  disabled={cdRunning}
                  value={val}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value) || 0);
                    setter(v);
                    const nh = lbl === "Hours" ? v : cdHours;
                    const nm = lbl === "Minutes" ? v : cdMins;
                    const ns = lbl === "Seconds" ? v : cdSecs;
                    setCdRemainingMs((nh * 3600 + nm * 60 + ns) * 1000);
                    setCdDone(false);
                  }}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => { setCdDone(false); if (cdRemainingMs > 0) setCdRunning((r) => !r); }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700"
            >
              {cdRunning ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
            </button>
            <button
              type="button"
              onClick={() => { setCdRunning(false); setCdDone(false); setCdRemainingMs((cdHours * 3600 + cdMins * 60 + cdSecs) * 1000); }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>
      )}

      {/* 5. Stopwatch */}
      {toolId === "stopwatch" && (
        <div className="space-y-6">
          <div className="text-center text-4xl sm:text-6xl font-extrabold font-mono text-gray-900 py-4">
            {fmtMsDuration(elapsedMs)}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700"
            >
              {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
            </button>
            <button
              type="button"
              disabled={!running}
              onClick={() => setLaps((prev) => [{ num: prev.length + 1, total: elapsedMs, split: prev.length ? elapsedMs - prev[0].total : elapsedMs }, ...prev])}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 font-semibold text-sm disabled:opacity-40"
            >
              <Flag className="w-4 h-4" /> Lap
            </button>
            <button
              type="button"
              onClick={() => { setRunning(false); setElapsedMs(0); setLaps([]); }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>

          {laps.length > 0 && (
            <div className="space-y-2 max-w-lg mx-auto">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase text-gray-500">Recorded Laps ({laps.length})</span>
                <DownloadButton
                  content={["Lap,Split,Total", ...laps.map((l) => `${l.num},${fmtMsDuration(l.split)},${fmtMsDuration(l.total)}`)].join("\n")}
                  filename="stopwatch-laps.csv"
                  label="Export CSV"
                />
              </div>
              <div className="border border-gray-200 rounded-xl divide-y divide-gray-100 max-h-60 overflow-auto">
                {laps.map((l) => (
                  <div key={l.num} className="px-4 py-2 flex justify-between font-mono text-sm">
                    <span className="text-gray-500">Lap #{l.num}</span>
                    <span className="text-indigo-700">+{fmtMsDuration(l.split)}</span>
                    <span className="font-bold text-gray-900">{fmtMsDuration(l.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. World Clock */}
      {toolId === "world-clock" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 items-center">
            <select value={addZone} onChange={(e) => setAddZone(e.target.value)} className="flex-1 min-w-[200px] rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white">
              {allZones.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
            </select>
            <button
              type="button"
              onClick={() => { if (!worldZones.includes(addZone)) setWorldZones((z) => [...z, addZone]); }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700"
            >
              + Add Timezone
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {worldZones.map((tz) => (
              <div key={tz} className="rounded-xl border border-gray-200 bg-gray-50 p-4 flex flex-col justify-between">
                <div className="flex justify-between items-start gap-2">
                  <div className="text-xs font-semibold text-indigo-700 break-all">{tz}</div>
                  {worldZones.length > 1 && (
                    <button type="button" onClick={() => setWorldZones((z) => z.filter((x) => x !== tz))} className="text-xs text-gray-400 hover:text-red-600">✕</button>
                  )}
                </div>
                <div className="text-2xl font-bold font-mono text-gray-900 mt-2">
                  {now ? new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: !use24h }).format(now) : "--:--:--"}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {now ? new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(now) : "—"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7 & 9. Date Difference / Days Between Dates */}
      {(toolId === "date-difference-calculator" || toolId === "days-between-dates") && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Start Date</label>
              <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">End Date</label>
              <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 pb-2 cursor-pointer">
              <input type="checkbox" checked={inclusive} onChange={(e) => setInclusive(e.target.checked)} className="accent-indigo-600" />
              Include end date (+1 day)
            </label>
          </div>
          {computed.diff && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Exact Breakdown" value={`${computed.diff.years}y ${computed.diff.months}m ${computed.diff.days}d`} highlight />
              <StatCard label="Total Days" value={computed.diff.totalDays.toLocaleString()} />
              <StatCard label="Weeks + Days" value={`${computed.diff.weeks}w ${computed.diff.remainingDaysAfterWeeks}d`} />
              <StatCard label="Weekdays / Weekends" value={`${computed.diff.weekdays} / ${computed.diff.weekendDays}`} sub={`${computed.diff.hours.toLocaleString()} hours`} />
            </div>
          )}
        </div>
      )}

      {/* 8. Age Calculator */}
      {toolId === "age-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Date of Birth</label>
              <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">As of Date</label>
              <input type="date" value={ageTargetDate} onChange={(e) => setAgeTargetDate(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
          </div>
          {computed.age && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Age" value={`${computed.age.years} yrs, ${computed.age.months} mos, ${computed.age.days} days`} highlight />
              <StatCard label="Total Months" value={computed.age.totalMonths.toLocaleString()} />
              <StatCard label="Total Days Lived" value={computed.age.totalDays.toLocaleString()} sub={`${computed.age.totalWeeks.toLocaleString()} weeks`} />
              <StatCard label="Next Birthday In" value={`${computed.age.daysUntilNextBirthday} days`} />
            </div>
          )}
        </div>
      )}

      {/* 10. Unix Timestamp Converter */}
      {toolId === "unix-timestamp-converter" && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Unix Timestamp (seconds or milliseconds)</label>
              <input value={unixInput} onChange={(e) => setUnixInput(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
            </div>
            <button type="button" onClick={() => setUnixInput(String(Math.floor(Date.now() / 1000)))} className="px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold">
              Use Now
            </button>
          </div>
          {computed.unix && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <StatCard label="Detected Unit" value={computed.unix.unitDetected} highlight />
              <StatCard label="ISO 8601 (UTC)" value={computed.unix.iso} />
              <StatCard label="UTC String" value={computed.unix.utcString} />
              <StatCard label="Local Time" value={mounted ? computed.unix.localString : computed.unix.utcString} />
              <StatCard label="Seconds" value={String(computed.unix.seconds)} />
              <StatCard label="Milliseconds" value={String(computed.unix.milliseconds)} />
            </div>
          )}

          <div className="border-t border-gray-200 pt-4 space-y-3">
            <label className="block text-xs font-semibold uppercase text-gray-500">Reverse: Convert Human Date/Time → Unix Timestamp</label>
            <input type="datetime-local" value={unixDateInput} onChange={(e) => setUnixDateInput(e.target.value)} className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm" />
            {(() => {
              const dt = new Date(unixDateInput);
              if (Number.isNaN(dt.getTime())) return null;
              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <StatCard label="Unix Seconds" value={String(Math.floor(dt.getTime() / 1000))} highlight />
                  <StatCard label="Unix Milliseconds" value={String(dt.getTime())} />
                  <StatCard label="ISO 8601 (UTC)" value={dt.toISOString()} />
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 11. Unix Timestamp Generator */}
      {toolId === "unix-timestamp-generator" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <StatCard label="Live Epoch Seconds" value={now ? String(Math.floor(now.getTime() / 1000)) : "—"} highlight />
            <StatCard label="Live Epoch Milliseconds" value={now ? String(now.getTime()) : "—"} highlight />
          </div>
          <div className="border-t border-gray-200 pt-4 space-y-3">
            <label className="block text-xs font-semibold uppercase text-gray-500">Generate Timestamp From Custom Date/Time</label>
            <input type="datetime-local" value={unixDateInput} onChange={(e) => setUnixDateInput(e.target.value)} className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm" />
            {computed.customSec !== null && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCard label="Seconds" value={String(computed.customSec)} />
                <StatCard label="Milliseconds" value={String(computed.customMs)} />
                <StatCard label="ISO 8601" value={computed.customIso} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 12. Time Zone Converter */}
      {toolId === "time-zone-converter" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Date &amp; Time</label>
              <input type="datetime-local" value={tzDateTime} onChange={(e) => setTzDateTime(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">From Time Zone</label>
              <select value={fromTz} onChange={(e) => setFromTz(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white">
                {COMMON_TIMEZONES.concat(allZones.filter((z) => !COMMON_TIMEZONES.includes(z))).map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">To Time Zone</label>
              <select value={toTz} onChange={(e) => setToTz(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white">
                {COMMON_TIMEZONES.concat(allZones.filter((z) => !COMMON_TIMEZONES.includes(z))).map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
          </div>
          {computed.tz && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard label={`Source (${fromTz})`} value={computed.tz.sourceFormatted} sub={`UTC${computed.tz.fromOffsetHours >= 0 ? "+" : ""}${computed.tz.fromOffsetHours}`} />
              <StatCard label={`Converted (${toTz})`} value={computed.tz.targetFormatted} sub={`UTC${computed.tz.toOffsetHours >= 0 ? "+" : ""}${computed.tz.toOffsetHours}`} highlight />
            </div>
          )}
        </div>
      )}

      {/* 13. Leap Year Checker */}
      {toolId === "leap-year-checker" && (
        <div className="space-y-6">
          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-gray-600 mb-1">Check Year</label>
            <input type="number" value={leapYearInput} onChange={(e) => setLeapYearInput(e.target.value)} className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-mono text-sm" />
          </div>
          {computed.leap && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label={`Is ${computed.leap.year} a Leap Year?`} value={computed.leap.isLeap ? "Yes — Leap Year (366 days)" : "No — Common Year (365 days)"} sub={computed.leap.reason} highlight />
              <StatCard label="Previous Leap Year" value={computed.leap.prevLeapYear ?? "None"} />
              <StatCard label="Next Leap Year" value={computed.leap.nextLeapYear} />
            </div>
          )}
          <div className="border-t border-gray-200 pt-4 space-y-3">
            <div className="text-xs font-semibold uppercase text-gray-500">Leap Years in Range</div>
            <div className="flex gap-3 max-w-sm">
              <input type="number" value={leapStart} onChange={(e) => setLeapStart(e.target.value)} className="w-1/2 rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
              <input type="number" value={leapEnd} onChange={(e) => setLeapEnd(e.target.value)} className="w-1/2 rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
            </div>
            <div className="font-mono text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-800">
              {(computed.rangeLeaps || []).join(", ")}
            </div>
          </div>
        </div>
      )}

      {/* 14. Calendar */}
      {toolId === "calendar" && (() => {
        const grid = buildMonthGrid(calYear, calMonth);
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const safeDay = Math.max(1, Math.min(selectedDay, grid.daysInMonth));
        const selectedDateStr = `${String(calYear).padStart(4, "0")}-${String(calMonth).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;
        const clickedDate = new Date(Date.UTC(calYear, calMonth - 1, safeDay));
        const startOfYear = new Date(Date.UTC(calYear, 0, 1));
        const dayOfYear = Math.floor((clickedDate - startOfYear) / 86400000) + 1;
        const totalInYear = isLeapYear(calYear).isLeap ? 366 : 365;
        const stepMonth = (delta) => {
          let m = calMonth + delta;
          let y = calYear;
          if (m < 1) { m = 12; y = Math.max(1, y - 1); }
          else if (m > 12) { m = 1; y += 1; }
          setCalYear(y);
          setCalMonth(m);
        };
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => stepMonth(-1)} className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-sm font-semibold hover:bg-gray-50">
                  ← Prev
                </button>
                <select value={calMonth} onChange={(e) => setCalMonth(Number(e.target.value))} className="rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white font-semibold">
                  {monthNames.map((m, idx) => <option key={m} value={idx + 1}>{m}</option>)}
                </select>
                <input type="number" min={1} max={9999} value={calYear} onChange={(e) => setCalYear(Math.max(1, Number(e.target.value) || 2026))} className="w-24 rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold" />
                <button type="button" onClick={() => stepMonth(1)} className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-sm font-semibold hover:bg-gray-50">
                  Next →
                </button>
              </div>
              <button
                type="button"
                onClick={() => { const t = new Date(); setCalYear(t.getFullYear()); setCalMonth(t.getMonth() + 1); setSelectedDay(t.getDate()); }}
                className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100"
              >
                Jump to Today
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-gray-500">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {grid.cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-11 rounded-lg bg-gray-50/50" />;
                const isSelected = day === safeDay;
                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`h-11 rounded-lg font-semibold text-sm border transition ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-white text-gray-800 border-gray-200 hover:border-indigo-300"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Selected Date" value={selectedDateStr} highlight />
              <StatCard label="Day of Year" value={`Day ${dayOfYear} of ${totalInYear}`} />
              <StatCard label="Days Remaining in Year" value={totalInYear - dayOfYear} />
            </div>
          </div>
        );
      })()}

      {/* 15. Working Days Calculator */}
      {toolId === "working-days-calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Start Date</label>
              <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">End Date</label>
              <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Add/Subtract Business Days to Start</label>
              <input type="number" value={bizDaysOffset} onChange={(e) => setBizDaysOffset(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Public Holidays to Exclude (YYYY-MM-DD, one per line)</label>
            <textarea value={holidaysText} onChange={(e) => setHolidaysText(e.target.value)} rows={3} className="w-full rounded-xl border border-gray-300 p-3 font-mono text-xs" />
          </div>
          {computed.work && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Working Days" value={computed.work.workingDays} highlight />
              <StatCard label="Weekends Excluded" value={computed.work.weekendsCount} />
              <StatCard label="Holidays Excluded" value={computed.work.holidaysMatched} />
              <StatCard label={`${dateA} + ${bizDaysOffset} biz days`} value={computed.addedDate} highlight />
            </div>
          )}
        </div>
      )}
    </ToolWorkspace>
  );
}
