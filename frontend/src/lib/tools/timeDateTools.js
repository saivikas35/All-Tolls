/**
 * Pure JavaScript Time & Date utilities (Category J — 15 tools).
 * Uses native Date & Intl.DateTimeFormat (IANA timezones). Zero external APIs.
 */

export const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];

export function getSupportedTimezones() {
  if (typeof Intl !== "undefined" && typeof Intl.supportedValuesOf === "function") {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return COMMON_TIMEZONES;
    }
  }
  return COMMON_TIMEZONES;
}

/* ── Date Parsing Helpers (UTC calendar dates YYYY-MM-DD) ────────────────── */
export function parseYmdUtc(ymd = "") {
  const m = String(ymd).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error("Enter a valid date in YYYY-MM-DD format.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    throw new Error(`Invalid calendar date: ${ymd}`);
  }
  return dt;
}

/* ── 7 & 9. Date Difference & Days Between Dates ─────────────────────────── */
export function calculateDateDifference(startYmd, endYmd, { inclusive = false } = {}) {
  let d1 = parseYmdUtc(startYmd);
  let d2 = parseYmdUtc(endYmd);
  const inverted = d1 > d2;
  if (inverted) [d1, d2] = [d2, d1];

  const totalDays = Math.round((d2.getTime() - d1.getTime()) / 86400000) + (inclusive ? 1 : 0);

  let years = d2.getUTCFullYear() - d1.getUTCFullYear();
  let months = d2.getUTCMonth() - d1.getUTCMonth();
  let days = d2.getUTCDate() - d1.getUTCDate();

  if (days < 0) {
    months--;
    const prevMonthDays = new Date(Date.UTC(d2.getUTCFullYear(), d2.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  let weekdays = 0;
  let weekendDays = 0;
  const cursor = new Date(d1.getTime());
  const limit = inclusive ? totalDays : totalDays;
  for (let i = 0; i < limit; i++) {
    const dow = cursor.getUTCDay();
    if (dow === 0 || dow === 6) weekendDays++;
    else weekdays++;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return {
    inverted,
    years,
    months,
    days,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainingDaysAfterWeeks: totalDays % 7,
    hours: totalDays * 24,
    minutes: totalDays * 1440,
    weekdays,
    weekendDays,
  };
}

/* ── 8. Age Calculator ───────────────────────────────────────────────────── */
export function calculateAge(birthYmd, targetYmd = null) {
  const birth = parseYmdUtc(birthYmd);
  const now = new Date();
  const todayYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const target = parseYmdUtc(targetYmd || todayYmd);

  if (birth > target) throw new Error("Birth date cannot be in the future relative to target date.");

  const diff = calculateDateDifference(
    birth.toISOString().slice(0, 10),
    target.toISOString().slice(0, 10)
  );

  // Next birthday calculation
  let nextBdayYear = target.getUTCFullYear();
  let nextBday = new Date(Date.UTC(nextBdayYear, birth.getUTCMonth(), birth.getUTCDate()));
  // Handle Feb 29 birthdays on non-leap years -> Mar 1
  if (nextBday.getUTCMonth() !== birth.getUTCMonth()) {
    nextBday = new Date(Date.UTC(nextBdayYear, 2, 1));
  }
  if (nextBday <= target) {
    nextBdayYear++;
    nextBday = new Date(Date.UTC(nextBdayYear, birth.getUTCMonth(), birth.getUTCDate()));
    if (nextBday.getUTCMonth() !== birth.getUTCMonth()) {
      nextBday = new Date(Date.UTC(nextBdayYear, 2, 1));
    }
  }
  const daysUntilNextBirthday = Math.round((nextBday.getTime() - target.getTime()) / 86400000);

  return {
    years: diff.years,
    months: diff.months,
    days: diff.days,
    totalMonths: diff.years * 12 + diff.months,
    totalWeeks: diff.weeks,
    totalDays: diff.totalDays,
    daysUntilNextBirthday,
  };
}

/* ── 10 & 11. Unix Timestamp Converter & Generator ───────────────────────── */
export function parseUnixTimestamp(rawInput) {
  const s = String(rawInput).trim();
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) {
    throw new Error("Enter a valid numeric Unix timestamp.");
  }
  const num = Number(s);
  if (!Number.isFinite(num)) throw new Error("Timestamp out of numeric range.");
  // Auto-detect seconds vs milliseconds (1e11 ms ~ year 1973; >= 1e11 treated as ms)
  const isMs = Math.abs(num) >= 1e11;
  const ms = isMs ? Math.round(num) : Math.round(num * 1000);
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) throw new Error("Timestamp exceeds valid JS Date range.");

  return {
    unitDetected: isMs ? "milliseconds" : "seconds",
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
    iso: date.toISOString(),
    utcString: date.toUTCString(),
    localString: date.toLocaleString(),
  };
}

/* ── 12. Time Zone Converter ─────────────────────────────────────────────── */
function getTzOffsetMinutes(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
  return Math.round((asUtc - date.getTime()) / 60000);
}

export function convertTimezoneDateTime(dateTimeLocalStr, fromTz, toTz) {
  const m = String(dateTimeLocalStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) throw new Error("Enter a valid date and time (YYYY-MM-DD HH:MM).");

  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]), hh = Number(m[4]), mm = Number(m[5]), ss = Number(m[6] || 0);
  const naiveUtc = Date.UTC(y, mo - 1, d, hh, mm, ss);
  // Two-pass offset lookup handles DST boundaries cleanly
  const guess = new Date(naiveUtc);
  const off1 = getTzOffsetMinutes(guess, fromTz);
  const adjusted = new Date(naiveUtc - off1 * 60000);
  const off2 = getTzOffsetMinutes(adjusted, fromTz);
  const exactInstant = new Date(naiveUtc - off2 * 60000);

  const fmt = (tz) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).format(exactInstant);

  return {
    isoUtc: exactInstant.toISOString(),
    sourceFormatted: fmt(fromTz),
    targetFormatted: fmt(toTz),
    fromOffsetHours: off2 / 60,
    toOffsetHours: getTzOffsetMinutes(exactInstant, toTz) / 60,
  };
}

/* ── 13. Leap Year Checker ───────────────────────────────────────────────── */
export function isLeapYear(yearIn) {
  const y = Number(yearIn);
  if (!Number.isInteger(y) || y < 1 || y > 999999) {
    throw new Error("Enter a valid positive integer year.");
  }
  const div4 = y % 4 === 0;
  const div100 = y % 100 === 0;
  const div400 = y % 400 === 0;
  const leap = (div4 && !div100) || div400;

  let reason = `${y} is not divisible by 4.`;
  if (div400) reason = `${y} is divisible by 400.`;
  else if (div100) reason = `${y} is divisible by 100 but not 400.`;
  else if (div4) reason = `${y} is divisible by 4 and not 100.`;

  let next = y + 1;
  while (!((next % 4 === 0 && next % 100 !== 0) || next % 400 === 0)) next++;
  let prev = y - 1;
  while (prev >= 1 && !((prev % 4 === 0 && prev % 100 !== 0) || prev % 400 === 0)) prev--;

  return { year: y, isLeap: leap, reason, nextLeapYear: next, prevLeapYear: prev >= 1 ? prev : null };
}

export function listLeapYearsInRange(startYear, endYear) {
  const s = Number(startYear), e = Number(endYear);
  if (!Number.isInteger(s) || !Number.isInteger(e) || s < 1 || s > e || e - s > 2000) {
    throw new Error("Enter a valid year range (span ≤ 2,000 years).");
  }
  const years = [];
  for (let y = s; y <= e; y++) {
    if ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) years.push(y);
  }
  return years;
}

/* ── 14. Calendar Builder ────────────────────────────────────────────────── */
export function buildMonthGrid(year, month1Indexed) {
  const firstDay = new Date(Date.UTC(year, month1Indexed - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month1Indexed, 0)).getUTCDate();
  const startDow = firstDay.getUTCDay(); // 0=Sun
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return { year, month: month1Indexed, daysInMonth, cells };
}

/* ── 15. Working Days Calculator ─────────────────────────────────────────── */
export function calculateWorkingDays(
  startYmd,
  endYmd,
  { weekendDays = [0, 6], holidays = [], inclusive = true } = {}
) {
  let d1 = parseYmdUtc(startYmd);
  let d2 = parseYmdUtc(endYmd);
  if (d1 > d2) [d1, d2] = [d2, d1];

  const weekendSet = new Set(weekendDays);
  const holidaySet = new Set(holidays.map((h) => h.trim()).filter(Boolean));

  const totalCalendarDays = Math.round((d2.getTime() - d1.getTime()) / 86400000) + (inclusive ? 1 : 0);
  if (totalCalendarDays > 36600) throw new Error("Date span cannot exceed 100 years.");

  let workingDays = 0;
  let weekendsCount = 0;
  let holidaysMatched = 0;

  const cursor = new Date(d1.getTime());
  for (let i = 0; i < totalCalendarDays; i++) {
    const dow = cursor.getUTCDay();
    const ymd = cursor.toISOString().slice(0, 10);
    if (weekendSet.has(dow)) {
      weekendsCount++;
    } else if (holidaySet.has(ymd)) {
      holidaysMatched++;
    } else {
      workingDays++;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return { totalCalendarDays, workingDays, weekendsCount, holidaysMatched };
}

export function addWorkingDays(startYmd, businessDaysToAdd, { weekendDays = [0, 6], holidays = [] } = {}) {
  const start = parseYmdUtc(startYmd);
  const n = Number(businessDaysToAdd);
  if (!Number.isInteger(n) || Math.abs(n) > 10000) {
    throw new Error("Business days offset must be an integer between -10,000 and 10,000.");
  }
  const weekendSet = new Set(weekendDays);
  const holidaySet = new Set(holidays.map((h) => h.trim()).filter(Boolean));
  const step = n >= 0 ? 1 : -1;
  let remaining = Math.abs(n);
  const cursor = new Date(start.getTime());

  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() + step);
    const dow = cursor.getUTCDay();
    const ymd = cursor.toISOString().slice(0, 10);
    if (!weekendSet.has(dow) && !holidaySet.has(ymd)) {
      remaining--;
    }
  }
  return cursor.toISOString().slice(0, 10);
}
