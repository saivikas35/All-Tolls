/**
 * Pure JavaScript unit conversion engine (Category F — 16 tools).
 * Uses exact SI / NIST conversion constants and configurable decimal precision.
 */

export const CONVERTER_DEFINITIONS = {
  "length-converter": {
    title: "Length Converter",
    description: "Convert between meters, kilometers, miles, feet, inches, yards, and nautical miles.",
    defaultFrom: "m",
    defaultTo: "ft",
    units: {
      m: { name: "Meter (m)", factor: 1 },
      km: { name: "Kilometer (km)", factor: 1000 },
      cm: { name: "Centimeter (cm)", factor: 0.01 },
      mm: { name: "Millimeter (mm)", factor: 0.001 },
      um: { name: "Micrometer (µm)", factor: 1e-6 },
      nm: { name: "Nanometer (nm)", factor: 1e-9 },
      mi: { name: "Mile (mi)", factor: 1609.344 },
      yd: { name: "Yard (yd)", factor: 0.9144 },
      ft: { name: "Foot (ft)", factor: 0.3048 },
      in: { name: "Inch (in)", factor: 0.0254 },
      nmi: { name: "Nautical Mile (nmi)", factor: 1852 },
    },
  },
  "weight-mass-converter": {
    title: "Weight and Mass Converter",
    description: "Convert between kilograms, grams, pounds, ounces, stones, and metric/US tons.",
    defaultFrom: "kg",
    defaultTo: "lb",
    units: {
      kg: { name: "Kilogram (kg)", factor: 1 },
      g: { name: "Gram (g)", factor: 0.001 },
      mg: { name: "Milligram (mg)", factor: 1e-6 },
      ug: { name: "Microgram (µg)", factor: 1e-9 },
      t: { name: "Metric Ton (t)", factor: 1000 },
      lb: { name: "Pound (lb)", factor: 0.45359237 },
      oz: { name: "Ounce (oz)", factor: 0.028349523125 },
      st: { name: "Stone (st)", factor: 6.35029318 },
      ton_us: { name: "US Short Ton", factor: 907.18474 },
    },
  },
  "temperature-converter": {
    title: "Temperature Converter",
    description: "Convert accurately between Celsius, Fahrenheit, Kelvin, and Rankine.",
    defaultFrom: "C",
    defaultTo: "F",
    custom: true,
    units: {
      C: { name: "Celsius (°C)" },
      F: { name: "Fahrenheit (°F)" },
      K: { name: "Kelvin (K)" },
      R: { name: "Rankine (°R)" },
    },
  },
  "data-storage-converter": {
    title: "Data Storage Converter",
    description: "Convert bits, bytes, decimal SI units (KB/MB/GB/TB) and binary IEC units (KiB/MiB/GiB/TiB).",
    defaultFrom: "GB",
    defaultTo: "MB",
    units: {
      bit: { name: "Bit (b)", factor: 0.125 },
      B: { name: "Byte (B)", factor: 1 },
      KB: { name: "Kilobyte (KB, 10³)", factor: 1e3 },
      MB: { name: "Megabyte (MB, 10⁶)", factor: 1e6 },
      GB: { name: "Gigabyte (GB, 10⁹)", factor: 1e9 },
      TB: { name: "Terabyte (TB, 10¹²)", factor: 1e12 },
      PB: { name: "Petabyte (PB, 10¹⁵)", factor: 1e15 },
      KiB: { name: "Kibibyte (KiB, 2¹⁰)", factor: 1024 },
      MiB: { name: "Mebibyte (MiB, 2²⁰)", factor: 1024 ** 2 },
      GiB: { name: "Gibibyte (GiB, 2³⁰)", factor: 1024 ** 3 },
      TiB: { name: "Tebibyte (TiB, 2⁴⁰)", factor: 1024 ** 4 },
    },
  },
  "speed-converter": {
    title: "Speed Converter",
    description: "Convert m/s, km/h, mph, knots, ft/s, and Mach (standard sea level).",
    defaultFrom: "kmh",
    defaultTo: "mph",
    units: {
      ms: { name: "Meters / second (m/s)", factor: 1 },
      kmh: { name: "Kilometers / hour (km/h)", factor: 1 / 3.6 },
      mph: { name: "Miles / hour (mph)", factor: 0.44704 },
      fts: { name: "Feet / second (ft/s)", factor: 0.3048 },
      knot: { name: "Knot (kn)", factor: 1852 / 3600 },
      mach: { name: "Mach (sea level)", factor: 340.29 },
    },
  },
  "area-converter": {
    title: "Area Converter",
    description: "Convert square meters, hectares, acres, square feet, square miles, and more.",
    defaultFrom: "sqm",
    defaultTo: "sqft",
    units: {
      sqm: { name: "Square Meter (m²)", factor: 1 },
      sqkm: { name: "Square Kilometer (km²)", factor: 1e6 },
      sqcm: { name: "Square Centimeter (cm²)", factor: 1e-4 },
      sqmm: { name: "Square Millimeter (mm²)", factor: 1e-6 },
      ha: { name: "Hectare (ha)", factor: 10000 },
      acre: { name: "Acre", factor: 4046.8564224 },
      sqmi: { name: "Square Mile (mi²)", factor: 2589988.110336 },
      sqyd: { name: "Square Yard (yd²)", factor: 0.83612736 },
      sqft: { name: "Square Foot (ft²)", factor: 0.09290304 },
      sqin: { name: "Square Inch (in²)", factor: 0.00064516 },
    },
  },
  "volume-converter": {
    title: "Volume Converter",
    description: "Convert liters, milliliters, cubic meters, US/Imperial gallons, cups, and fluid ounces.",
    defaultFrom: "L",
    defaultTo: "gal_us",
    units: {
      L: { name: "Liter (L)", factor: 1 },
      mL: { name: "Milliliter (mL)", factor: 0.001 },
      m3: { name: "Cubic Meter (m³)", factor: 1000 },
      cm3: { name: "Cubic Centimeter (cm³)", factor: 0.001 },
      gal_us: { name: "US Gallon", factor: 3.785411784 },
      qt_us: { name: "US Quart", factor: 0.946352946 },
      pt_us: { name: "US Pint", factor: 0.473176473 },
      cup_us: { name: "US Cup", factor: 0.2365882365 },
      floz_us: { name: "US Fluid Ounce", factor: 0.0295735295625 },
      gal_imp: { name: "Imperial Gallon", factor: 4.54609 },
    },
  },
  "energy-converter": {
    title: "Energy Converter",
    description: "Convert joules, kilojoules, calories, kilocalories, watt-hours, kWh, eV, and BTU.",
    defaultFrom: "kWh",
    defaultTo: "J",
    units: {
      J: { name: "Joule (J)", factor: 1 },
      kJ: { name: "Kilojoule (kJ)", factor: 1000 },
      MJ: { name: "Megajoule (MJ)", factor: 1e6 },
      cal: { name: "Calorie (cal)", factor: 4.184 },
      kcal: { name: "Kilocalorie (kcal)", factor: 4184 },
      Wh: { name: "Watt-hour (Wh)", factor: 3600 },
      kWh: { name: "Kilowatt-hour (kWh)", factor: 3.6e6 },
      eV: { name: "Electronvolt (eV)", factor: 1.602176634e-19 },
      BTU: { name: "BTU (ISO)", factor: 1055.05585262 },
      ftlbf: { name: "Foot-pound (ft·lbf)", factor: 1.3558179483314 },
    },
  },
  "pressure-converter": {
    title: "Pressure Converter",
    description: "Convert Pascals, kilopascals, bar, atmospheres, PSI, and mmHg (Torr).",
    defaultFrom: "psi",
    defaultTo: "kPa",
    units: {
      Pa: { name: "Pascal (Pa)", factor: 1 },
      kPa: { name: "Kilopascal (kPa)", factor: 1000 },
      MPa: { name: "Megapascal (MPa)", factor: 1e6 },
      bar: { name: "Bar", factor: 1e5 },
      mbar: { name: "Millibar (mbar)", factor: 100 },
      atm: { name: "Standard Atmosphere (atm)", factor: 101325 },
      psi: { name: "PSI (lbf/in²)", factor: 6894.757293168 },
      mmHg: { name: "mmHg / Torr", factor: 133.322387415 },
    },
  },
  "time-converter": {
    title: "Time Converter",
    description: "Convert nanoseconds, milliseconds, seconds, minutes, hours, days, weeks, and years.",
    defaultFrom: "hr",
    defaultTo: "s",
    units: {
      ns: { name: "Nanosecond (ns)", factor: 1e-9 },
      us: { name: "Microsecond (µs)", factor: 1e-6 },
      ms: { name: "Millisecond (ms)", factor: 0.001 },
      s: { name: "Second (s)", factor: 1 },
      min: { name: "Minute (min)", factor: 60 },
      hr: { name: "Hour (hr)", factor: 3600 },
      day: { name: "Day (24h)", factor: 86400 },
      week: { name: "Week (7d)", factor: 604800 },
      month: { name: "Average Month (30.4375d)", factor: 2629800 },
      year: { name: "Julian Year (365.25d)", factor: 31557600 },
    },
  },
  "angle-converter": {
    title: "Angle Converter",
    description: "Convert degrees, radians, gradians, arcminutes, arcseconds, and full turns.",
    defaultFrom: "deg",
    defaultTo: "rad",
    units: {
      deg: { name: "Degree (°)", factor: Math.PI / 180 },
      rad: { name: "Radian (rad)", factor: 1 },
      grad: { name: "Gradian (gon)", factor: Math.PI / 200 },
      arcmin: { name: "Arcminute (′)", factor: Math.PI / 10800 },
      arcsec: { name: "Arcsecond (″)", factor: Math.PI / 648000 },
      turn: { name: "Turn / Revolution", factor: 2 * Math.PI },
    },
  },
  "radians-converter": {
    title: "Radians Converter",
    description: "Convert between radians and degrees, gradians, turns, arcminutes, and arcseconds.",
    defaultFrom: "rad",
    defaultTo: "deg",
    units: {
      rad: { name: "Radian (rad)", factor: 1 },
      deg: { name: "Degree (°)", factor: Math.PI / 180 },
      grad: { name: "Gradian (gon)", factor: Math.PI / 200 },
      arcmin: { name: "Arcminute (′)", factor: Math.PI / 10800 },
      arcsec: { name: "Arcsecond (″)", factor: Math.PI / 648000 },
      turn: { name: "Turn / Revolution", factor: 2 * Math.PI },
    },
  },
  "frequency-converter": {
    title: "Frequency Converter",
    description: "Convert Hz, kHz, MHz, GHz, THz, RPM, and radians per second.",
    defaultFrom: "MHz",
    defaultTo: "GHz",
    units: {
      Hz: { name: "Hertz (Hz)", factor: 1 },
      kHz: { name: "Kilohertz (kHz)", factor: 1e3 },
      MHz: { name: "Megahertz (MHz)", factor: 1e6 },
      GHz: { name: "Gigahertz (GHz)", factor: 1e9 },
      THz: { name: "Terahertz (THz)", factor: 1e12 },
      RPM: { name: "Revolutions / min (RPM)", factor: 1 / 60 },
      rad_s: { name: "Radians / sec (rad/s)", factor: 1 / (2 * Math.PI) },
    },
  },
  "power-converter": {
    title: "Power Converter",
    description: "Convert Watts, kilowatts, megawatts, mechanical/metric horsepower, and BTU/hour.",
    defaultFrom: "kW",
    defaultTo: "hp",
    units: {
      W: { name: "Watt (W)", factor: 1 },
      mW: { name: "Milliwatt (mW)", factor: 0.001 },
      kW: { name: "Kilowatt (kW)", factor: 1000 },
      MW: { name: "Megawatt (MW)", factor: 1e6 },
      GW: { name: "Gigawatt (GW)", factor: 1e9 },
      hp: { name: "Mechanical Horsepower (hp)", factor: 745.6998715822702 },
      hp_metric: { name: "Metric Horsepower (PS)", factor: 735.49875 },
      BTUh: { name: "BTU / hour", factor: 0.2930710701722222 },
    },
  },
  "electrical-unit-converter": {
    title: "Electrical Unit Converter",
    description: "Convert electrical Current, Voltage, Resistance, Capacitance, and Charge units.",
    multiGroup: true,
    defaultGroup: "current",
    groups: {
      current: {
        label: "Electric Current",
        defaultFrom: "A",
        defaultTo: "mA",
        units: {
          A: { name: "Ampere (A)", factor: 1 },
          mA: { name: "Milliampere (mA)", factor: 1e-3 },
          uA: { name: "Microampere (µA)", factor: 1e-6 },
          kA: { name: "Kiloampere (kA)", factor: 1e3 },
        },
      },
      voltage: {
        label: "Electric Potential (Voltage)",
        defaultFrom: "V",
        defaultTo: "mV",
        units: {
          V: { name: "Volt (V)", factor: 1 },
          mV: { name: "Millivolt (mV)", factor: 1e-3 },
          uV: { name: "Microvolt (µV)", factor: 1e-6 },
          kV: { name: "Kilovolt (kV)", factor: 1e3 },
          MV: { name: "Megavolt (MV)", factor: 1e6 },
        },
      },
      resistance: {
        label: "Resistance",
        defaultFrom: "kOhm",
        defaultTo: "Ohm",
        units: {
          Ohm: { name: "Ohm (Ω)", factor: 1 },
          mOhm: { name: "Milliohm (mΩ)", factor: 1e-3 },
          kOhm: { name: "Kilohm (kΩ)", factor: 1e3 },
          MOhm: { name: "Megohm (MΩ)", factor: 1e6 },
        },
      },
      capacitance: {
        label: "Capacitance",
        defaultFrom: "uF",
        defaultTo: "nF",
        units: {
          F: { name: "Farad (F)", factor: 1 },
          mF: { name: "Millifarad (mF)", factor: 1e-3 },
          uF: { name: "Microfarad (µF)", factor: 1e-6 },
          nF: { name: "Nanofarad (nF)", factor: 1e-9 },
          pF: { name: "Picofarad (pF)", factor: 1e-12 },
        },
      },
      charge: {
        label: "Electric Charge",
        defaultFrom: "mAh",
        defaultTo: "C",
        units: {
          C: { name: "Coulomb (C)", factor: 1 },
          mC: { name: "Millicoulomb (mC)", factor: 1e-3 },
          uC: { name: "Microcoulomb (µC)", factor: 1e-6 },
          Ah: { name: "Ampere-hour (Ah)", factor: 3600 },
          mAh: { name: "Milliampere-hour (mAh)", factor: 3.6 },
        },
      },
    },
  },
  "engineering-unit-converter": {
    title: "Engineering Unit Converter",
    description: "Convert Force, Torque, Density, and Volumetric Flow Rate engineering units.",
    multiGroup: true,
    defaultGroup: "force",
    groups: {
      force: {
        label: "Force",
        defaultFrom: "N",
        defaultTo: "lbf",
        units: {
          N: { name: "Newton (N)", factor: 1 },
          kN: { name: "Kilonewton (kN)", factor: 1000 },
          MN: { name: "Meganewton (MN)", factor: 1e6 },
          lbf: { name: "Pound-force (lbf)", factor: 4.4482216152605 },
          kgf: { name: "Kilogram-force (kgf)", factor: 9.80665 },
          dyn: { name: "Dyne (dyn)", factor: 1e-5 },
        },
      },
      torque: {
        label: "Torque",
        defaultFrom: "Nm",
        defaultTo: "lbfft",
        units: {
          Nm: { name: "Newton-meter (N·m)", factor: 1 },
          kNm: { name: "Kilonewton-meter (kN·m)", factor: 1000 },
          lbfft: { name: "Pound-foot (lbf·ft)", factor: 1.3558179483314 },
          lbfin: { name: "Pound-inch (lbf·in)", factor: 0.1129848290276 },
        },
      },
      density: {
        label: "Density",
        defaultFrom: "kgm3",
        defaultTo: "gcm3",
        units: {
          kgm3: { name: "kg/m³", factor: 1 },
          gcm3: { name: "g/cm³", factor: 1000 },
          lbft3: { name: "lb/ft³", factor: 16.01846337396 },
        },
      },
      flow: {
        label: "Volumetric Flow Rate",
        defaultFrom: "Lmin",
        defaultTo: "GPM",
        units: {
          m3s: { name: "m³/s", factor: 1 },
          Ls: { name: "L/s", factor: 0.001 },
          Lmin: { name: "L/min", factor: 0.001 / 60 },
          GPM: { name: "US Gallons / min (GPM)", factor: 3.785411784e-3 / 60 },
        },
      },
    },
  },
};

function convertTemperature(value, from, to) {
  let celsius;
  if (from === "C") celsius = value;
  else if (from === "F") celsius = (value - 32) * (5 / 9);
  else if (from === "K") celsius = value - 273.15;
  else if (from === "R") celsius = (value - 491.67) * (5 / 9);
  else throw new Error(`Unknown temperature unit "${from}"`);

  if (to === "C") return celsius;
  if (to === "F") return celsius * (9 / 5) + 32;
  if (to === "K") return celsius + 273.15;
  if (to === "R") return (celsius + 273.15) * (9 / 5);
  throw new Error(`Unknown temperature unit "${to}"`);
}

export function formatConvertedNumber(num, precision = 6) {
  if (!Number.isFinite(num)) return "NaN";
  if (num === 0) return "0";
  const p = Math.max(0, Math.min(12, Number(precision) || 6));
  const abs = Math.abs(num);
  if (abs >= 1e12 || abs < 1e-8) {
    return num.toExponential(Math.min(8, p));
  }
  return String(Number(num.toFixed(p)));
}

export function convertUnit(toolId, valueIn, fromUnit, toUnit, { precision = 6, group = null } = {}) {
  const num = Number(valueIn);
  if (!Number.isFinite(num)) {
    throw new Error("Enter a valid numeric value.");
  }

  const def = CONVERTER_DEFINITIONS[toolId];
  if (!def) throw new Error(`Unknown converter: ${toolId}`);

  if (def.custom && toolId === "temperature-converter") {
    const outVal = convertTemperature(num, fromUnit, toUnit);
    const all = Object.entries(def.units).map(([key, meta]) => ({
      unit: key,
      name: meta.name,
      formatted: formatConvertedNumber(convertTemperature(num, fromUnit, key), precision),
    }));
    return {
      value: outVal,
      formatted: formatConvertedNumber(outVal, precision),
      all,
    };
  }

  const unitMap = def.multiGroup ? def.groups[group || def.defaultGroup]?.units : def.units;
  if (!unitMap || !unitMap[fromUnit] || !unitMap[toUnit]) {
    throw new Error("Selected unit is invalid.");
  }

  const baseVal = num * unitMap[fromUnit].factor;
  const targetVal = baseVal / unitMap[toUnit].factor;
  const all = Object.entries(unitMap).map(([key, meta]) => ({
    unit: key,
    name: meta.name,
    formatted: formatConvertedNumber(baseVal / meta.factor, precision),
  }));

  return {
    value: targetVal,
    formatted: formatConvertedNumber(targetVal, precision),
    all,
  };
}
