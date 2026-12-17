// app.js - page code: talks to Supabase and draws the page.
// Business rules live in logic.js.

// Only the PUBLIC (anon / publishable) key here. Never the service_role key!
const SUPABASE_URL = "sb_publishable_k0-5ahbGzS81xm4GoNbV8w_DBBEktcC";
const SUPABASE_KEY = "sb_publishable_k0-5ahbGzS81xm4GoNbV8w_DBBEktcC";

const API = SUPABASE_URL + "/rest/v1/reports";
const HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: "Bearer " + SUPABASE_KEY,
  "Content-Type": "application/json",
};

const els = {
  form: document.getElementById("reportForm"),
  district: document.getElementById("district"),
  aqi: document.getElementById("aqi"),
  comment: document.getElementById("comment"),
  submitBtn: document.getElementById("submitBtn"),
  formMessage: document.getElementById("formMessage"),
  stats: document.getElementById("stats"),
  cityAvg: document.getElementById("cityAvg"),
  reports: document.getElementById("reports"),
  banner: document.getElementById("cityBanner"),
};

function fillDistricts() {
  DISTRICTS.forEach((d) => {
    const option = document.createElement("option");
    option.value = d;
    option.textContent = d;
    els.district.appendChild(option);
  });
}

function showFormMessage(text, type) {
  els.formMessage.textContent = text;
  els.formMessage.className = "message " + type;
}

function stateBox(text) {
  const div = document.createElement("div");
  div.className = "state";
  div.textContent = text;
  return div;
}

function badge(level) {
  const span = document.createElement("span");
  span.className = "badge " + level.color;
  span.textContent = level.label;
  return span;
}

async function loadReports() {
  els.stats.replaceChildren(stateBox("Загрузка..."));
  els.reports.replaceChildren(stateBox("Загрузка..."));
  try {
    const res = await fetch(API + "?select=*&order=created_at.desc", { headers: HEADERS });
    if (!res.ok) throw new Error("Ошибка сервера: " + res.status);
    const reports = await res.json();
    render(reports);
  } catch (err) {
    els.stats.replaceChildren(stateBox("Не удалось загрузить данные. " + err.message));
    els.reports.replaceChildren(stateBox("Не удалось загрузить данные."));
    els.banner.classList.add("hidden");
  }
}

function render(reports) {
  renderBanner(reports);
  renderStats(reports);
  renderReports(reports);
}

function renderBanner(reports) {
  const avg = cityAverage(reports);
  if (isCityAlert(avg)) {
    els.banner.textContent = "Внимание! Средний AQI по Ошу " + Math.round(avg) + " — воздух вредный. Оставайтесь дома.";
    els.banner.classList.remove("hidden");
  } else {
    els.banner.classList.add("hidden");
  }
}

function renderStats(reports) {
  const avg = cityAverage(reports);
  els.cityAvg.textContent = avg === null ? "" : "Среднее по городу: " + Math.round(avg);

  if (reports.length === 0) {
    els.stats.replaceChildren(stateBox("Пока нет данных."));
    return;
  }
  const stats = averageByDistrict(reports, DISTRICTS);
  const worst = worstDistrict(stats);
  const ul = document.createElement("ul");

  stats.forEach((s) => {
    const li = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = s.district;
    li.appendChild(name);

    if (s.avg === null) {
      const none = document.createElement("span");
      none.textContent = "нет отчётов";
      li.appendChild(none);
    } else {
      const value = document.createElement("span");
      value.textContent = "AQI " + Math.round(s.avg) + " (" + s.count + " отч.)";
      li.appendChild(value);
      li.appendChild(badge(getLevel(s.avg)));
      if (s.district === worst) {
        const mark = document.createElement("span");
        mark.className = "worst";
        mark.textContent = "▲ худший район";
        li.appendChild(mark);
      }
    }
    ul.appendChild(li);
  });
  els.stats.replaceChildren(ul);
}

function renderReports(reports) {
  if (reports.length === 0) {
    els.reports.replaceChildren(stateBox("Отчётов пока нет. Добавьте первый!"));
    return;
  }
  const ul = document.createElement("ul");
  reports.forEach((r) => {
    const li = document.createElement("li");
    const name = document.createElement("strong");
    name.textContent = r.district;
    li.appendChild(name);

    const value = document.createElement("span");
    value.textContent = "AQI " + r.aqi;
    li.appendChild(value);
    li.appendChild(badge(getLevel(r.aqi)));

    const meta = document.createElement("div");
    meta.className = "meta";
    const date = new Date(r.created_at).toLocaleString("ru-RU");
    meta.textContent = date + (r.comment ? " — " + r.comment : "");
    li.appendChild(meta);
    ul.appendChild(li);
  });
  els.reports.replaceChildren(ul);
}

els.form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const check = validateAqi(els.aqi.value);
  if (!check.ok) {
    showFormMessage(check.error, "error"); // not saved
    return;
  }

  els.submitBtn.disabled = true;
  els.submitBtn.textContent = "Отправка...";
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { ...HEADERS, Prefer: "return=minimal" },
      body: JSON.stringify({
        district: els.district.value,
        aqi: Number(els.aqi.value),
        comment: els.comment.value.trim() || null,
      }),
    });
    if (!res.ok) throw new Error("Ошибка сервера: " + res.status);
    showFormMessage("Спасибо! Отчёт сохранён.", "success");
    els.form.reset();
    loadReports();
  } catch (err) {
    showFormMessage("Не удалось сохранить. " + err.message, "error");
  } finally {
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = "Отправить";
  }
});

fillDistricts();
loadReports();
