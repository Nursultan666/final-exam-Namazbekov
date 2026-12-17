// Run: node test.js
const L = require("./logic.js");
let failed = 0;
function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failed++;
  console.log((ok ? "OK   " : "FAIL ") + name, ok ? "" : `-> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
}

check("AQI 50 good", L.getLevel(50).color, "green");
check("AQI 51 moderate", L.getLevel(51).color, "yellow");
check("AQI 100 moderate", L.getLevel(100).color, "yellow");
check("AQI 101 orange", L.getLevel(101).color, "orange");
check("AQI 150 orange", L.getLevel(150).color, "orange");
check("AQI 151 red", L.getLevel(151).color, "red");

check("AQI -1 error", L.validateAqi(-1).ok, false);
check("AQI 501 error", L.validateAqi(501).ok, false);
check("AQI 0 ok", L.validateAqi(0).ok, true);
check("AQI 500 ok", L.validateAqi(500).ok, true);
check("AQI empty error", L.validateAqi("").ok, false);
check("AQI 12.5 error", L.validateAqi(12.5).ok, false);

const reports = [
  { district: "Центр", aqi: 100 },
  { district: "Центр", aqi: 200 },
  { district: "Ак-Буура", aqi: 80 },
];
const stats = L.averageByDistrict(reports, ["Центр", "Ак-Буура", "Западный"]);
check("avg Центр = 150", stats[0].avg, 150);
check("avg Западный = null", stats[2].avg, null);
check("worst district", L.worstDistrict(stats), "Центр");
check("city avg", Math.round(L.cityAverage(reports) * 100) / 100, 126.67);
check("alert at 150 = no", L.isCityAlert(150), false);
check("alert at 151 = yes", L.isCityAlert(151), true);
check("alert with no data = no", L.isCityAlert(null), false);

console.log(failed === 0 ? "\nAll tests passed" : `\n${failed} test(s) failed`);
process.exit(failed === 0 ? 0 : 1);
