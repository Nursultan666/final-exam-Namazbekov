// logic.js - business rules of TazaAba (functions only, no page code)

// 4 districts of Osh (change the names here if you want other ones)
const DISTRICTS = ["Центр", "Ак-Буура", "Западный", "Восточный"];

const MIN_AQI = 0;
const MAX_AQI = 500;
const CITY_ALERT_LIMIT = 150; // special rule: banner when city average is above this

// Check the AQI value from the form. Returns { ok, error }.
function validateAqi(value) {
  if (value === "" || value === null || value === undefined || Number.isNaN(Number(value))) {
    return { ok: false, error: "Введите число AQI." };
  }
  const n = Number(value);
  if (!Number.isInteger(n)) {
    return { ok: false, error: "AQI должен быть целым числом." };
  }
  if (n < MIN_AQI || n > MAX_AQI) {
    return { ok: false, error: "AQI должен быть от 0 до 500." };
  }
  return { ok: true, error: "" };
}

// 0-50 Good, 51-100 Moderate, 101-150 Unhealthy for sensitive, 151+ Unhealthy
function getLevel(aqi) {
  if (aqi <= 50) return { key: "good", label: "Хорошо", color: "green" };
  if (aqi <= 100) return { key: "moderate", label: "Умеренно", color: "yellow" };
  if (aqi <= 150) return { key: "sensitive", label: "Вредно для чувствительных", color: "orange" };
  return { key: "unhealthy", label: "Вредно", color: "red" };
}

// Average AQI of one list of numbers (null if empty)
function average(numbers) {
  if (numbers.length === 0) return null;
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum / numbers.length;
}

// Average AQI per district. Returns [{ district, avg, count }]
function averageByDistrict(reports, districts) {
  return districts.map((district) => {
    const values = reports.filter((r) => r.district === district).map((r) => Number(r.aqi));
    return { district: district, avg: average(values), count: values.length };
  });
}

// District with the highest average (ignores districts without reports)
function worstDistrict(stats) {
  const withData = stats.filter((s) => s.avg !== null);
  if (withData.length === 0) return null;
  return withData.reduce((worst, s) => (s.avg > worst.avg ? s : worst)).district;
}

// Average AQI of the whole city (all reports)
function cityAverage(reports) {
  return average(reports.map((r) => Number(r.aqi)));
}

// Special rule: show banner when city average is ABOVE 150
function isCityAlert(avg) {
  return avg !== null && avg > CITY_ALERT_LIMIT;
}

if (typeof module !== "undefined") {
  module.exports = {
    DISTRICTS, validateAqi, getLevel, average, averageByDistrict,
    worstDistrict, cityAverage, isCityAlert,
  };
}
