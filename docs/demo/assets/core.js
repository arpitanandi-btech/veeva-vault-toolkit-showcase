/* Vault toolkit - shared front-end helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const Kit = { session: null, onTab: {}, onConnect: [] };

async function api(path, body) {
  const opt = body === undefined ? {} : {method: "POST", body: JSON.stringify(body),
    headers: {"Content-Type": "application/json", "X-Requested-With": "kit"}};
  const r = await fetch(path, opt);
  let d; try { d = await r.json(); } catch { d = {error: `HTTP ${r.status}`}; }
  if (!r.ok || d.error) {
    if (r.status === 401) setConn(null);
    throw new Error(d.error || `HTTP ${r.status}`);
  }
  return d;
}

function toast(msg, err) {
  const d = document.createElement("div"); if (err) d.className = "err"; d.textContent = msg;
  $("#toast").appendChild(d); setTimeout(() => d.remove(), err ? 8000 : 3500);
}

async function guard(btn, fn) {
  const old = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = "Working…"; }
  try { return await fn(); } catch (e) { toast(e.message, true); console.error(e); }
  finally { if (btn) { btn.disabled = false; btn.textContent = old; } }
}

async function runJob(path, body, logEl) {
  const {job_id} = await api(path, body);
  if (logEl) { logEl.hidden = false; logEl.textContent = "Started…"; }
  for (;;) {
    await new Promise(r => setTimeout(r, 900));
    const j = await api(`/api/jobs/${job_id}`);
    if (logEl) { logEl.textContent = j.log.join("\n"); logEl.scrollTop = 1e9; }
    if (j.status === "done") return j.result;
    if (j.status === "error") throw new Error(j.error);
  }
}

function seg(el, onChange) {
  $$("button", el).forEach(b => b.onclick = () => {
    $$("button", el).forEach(x => x.classList.toggle("on", x === b)); onChange && onChange(b.dataset.v);
  });
  return () => $("button.on", el).dataset.v;
}

function pill(text, cls) { return `<span class="pill ${esc(cls || String(text).toLowerCase())}">${esc(text)}</span>`; }

/* table(el, columns, rows, {filter:true, html:[colIdx]}) rows = arrays */
function table(el, columns, rows, opt = {}) {
  el.innerHTML = "";
  const getRows = typeof rows === "function" ? rows : () => rows;
  if (!getRows().length) { el.innerHTML = `<p class="muted">${esc(opt.empty || "No entries.")}</p>`; return; }
  const htmlCols = new Set(opt.html || []);
  let sortCol = -1, asc = true, q = "";
  let f;
  if (opt.filter !== false) {
    f = document.createElement("input"); f.className = "tfilter"; f.placeholder = `Filter ${getRows().length} rows…`;
    el.appendChild(f);
  }
  const box = document.createElement("div"); box.className = "tbox"; el.appendChild(box);
  const draw = () => {
    let rs = getRows();
    if (q) rs = rs.filter(r => r.join(" ").replace(/<[^>]*>/g, " ").toLowerCase().includes(q));
    if (sortCol >= 0) rs = [...rs].sort((a, b) => {
      const x = a[sortCol] ?? "", y = b[sortCol] ?? "";
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * (asc ? 1 : -1);
    });
    box.innerHTML = `<table class="t"><thead><tr>${columns.map((c, i) =>
      `<th data-i="${i}">${opt.headerHtml && opt.headerHtml[i] !== undefined ? opt.headerHtml[i] : esc(c)}${i === sortCol ? (asc ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead><tbody>${
      rs.slice(0, 2000).map(r => `<tr>${r.map((v, i) => `<td>${htmlCols.has(i) ? (v ?? "") : esc(v).replace(/\n/g, "<br>")}</td>`).join("")}</tr>`).join("")
    }</tbody></table>${rs.length > 2000 ? `<p class="muted">Showing 2000 of ${rs.length}; export for all.</p>` : ""}`;
    $$("th", box).forEach(th => th.onclick = ev => { const i = +th.dataset.i; if ((opt.noSort || []).includes(i) || ev.target.tagName === "INPUT") return;
      asc = sortCol === i ? !asc : true; sortCol = i; draw(); });
    if (opt.afterDraw) opt.afterDraw(box, rs);
  };
  el.redraw = draw;
  if (f) f.oninput = () => { q = f.value.toLowerCase(); draw(); };
  draw();
}

function exportLinks(reportId, formats) {
  const fm = formats || (Kit.session && Kit.session.formats) || ["html", "csv"];
  const names = {html: "Open report (HTML / print to PDF)", csv: "CSV", xlsx: "Excel", docx: "Word"};
  return `<div class="exports">${fm.map(f => `<a href="/api/report/${reportId}?format=${f}${f === "html" ? "&view=1" : ""}" target="_blank">${names[f] || f}</a>`).join("")}</div>`;
}

function kpis(el, items) {
  el.innerHTML = `<div class="kpis">${items.map(([v, l, cls]) => `<div class="kpi"><div class="v" style="color:${cls === "bad" ? "var(--bad)" : cls === "warn" ? "var(--warn)" : cls === "ok" ? "var(--ok)" : "inherit"}">${esc(v)}</div><div class="l">${esc(l)}</div></div>`).join("")}</div>`;
}

/* Horizontal bar chart (SVG). data = [[label, value], ...] */
function barChart(el, data, title) {
  const w = 600, rowH = 24, pad = 220, h = data.length * rowH + 34;
  const max = Math.max(1, ...data.map(d => d[1]));
  el.innerHTML = `<div class="chart">${title ? `<b>${esc(title)}</b>` : ""}<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px">${
    data.map(([l, v], i) => { const y = 24 + i * rowH, bw = (w - pad - 50) * v / max;
      return `<text x="${pad - 8}" y="${y + 15}" text-anchor="end" font-size="12" fill="#3a4556">${esc(String(l).length > 34 ? String(l).slice(0, 33) + "…" : String(l))}</text>
      <rect x="${pad}" y="${y + 3}" width="${Math.max(2, bw)}" height="${rowH - 8}" rx="3" fill="var(--accent)"/>
      <text x="${pad + bw + 6}" y="${y + 15}" font-size="12" fill="#3a4556">${v}</text>`; }).join("")}</svg></div>`;
}

/* Vertical column chart (SVG) for time series. data = [[label, value], ...] */
function columnChart(el, data, title) {
  const w = 900, h = 200, padB = 28, padT = 18, n = Math.max(1, data.length), bw = (w - 40) / n;
  const max = Math.max(1, ...data.map(d => d[1]));
  el.innerHTML = `<div class="chart">${title ? `<b>${esc(title)}</b>` : ""}<svg viewBox="0 0 ${w} ${h}" width="100%">${
    data.map(([l, v], i) => { const bh = (h - padB - padT) * v / max, x = 30 + i * bw, y = h - padB - bh;
      return `<rect x="${x + 2}" y="${y}" width="${Math.max(2, bw - 4)}" height="${bh}" rx="2" fill="var(--accent)"><title>${esc(l)}: ${v}</title></rect>` +
        (n <= 16 || i % Math.ceil(n / 12) === 0 ? `<text x="${x + bw / 2}" y="${h - 10}" font-size="11" text-anchor="middle" fill="#647083">${esc(l)}</text>` : ""); }).join("")}
    <line x1="28" y1="${h - padB}" x2="${w - 8}" y2="${h - padB}" stroke="#dfe4ea"/><text x="26" y="${padT + 4}" font-size="11" text-anchor="end" fill="#647083">${max}</text></svg></div>`;
}

function filesToList(input) {
  return Promise.all([...input.files].map(f => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res({name: f.name, data: r.result.split(",")[1]}); r.onerror = rej; r.readAsDataURL(f);
  })));
}

function requireConn() { if (!Kit.session || !Kit.session.connected) { toast("Connect to a vault first.", true); showTab("connect"); return false; } return true; }

function fillSelect(sel, items, {value = x => x.value, label = x => x.label, placeholder} = {}) {
  sel.innerHTML = (placeholder ? `<option value="">${esc(placeholder)}</option>` : "") +
    items.map(x => `<option value="${esc(value(x))}">${esc(label(x))}</option>`).join("");
}

/* ---------------- tabs ---------------- */
function showTab(id) {
  $$("nav .tab").forEach(b => b.classList.toggle("on", b.dataset.tab === id));
  $$(".panel").forEach(p => p.classList.toggle("on", p.id === `tab-${id}`));
  if (Kit.onTab[id]) Kit.onTab[id]();
  history.replaceState(null, "", "#" + id);
}
$$("nav .tab").forEach(b => b.onclick = () => showTab(b.dataset.tab));

/* ---------------- connect ---------------- */
function setConn(v) {
  if (Kit.session) Kit.session.connected = !!v;
  if (Kit.session) Kit.session.vault = v;
  $("#connBadge").classList.toggle("ok", !!v);
  $("#connText").textContent = v ? `${v.vault_name || v.vault_url} · ${v.username}` : "Not connected";
  $("#c_out").hidden = !v;
  $("#c_info").innerHTML = v ? `Connected to <b>${esc(v.vault_name || "")}</b> (${esc(v.vault_url)}), vault ID ${esc(v.vault_id ?? "")}, API ${esc(v.api_version)}.` : "";
}
const connMode = seg($("#c_mode"), v => { $("#c_pw").hidden = v !== "password"; $("#c_tok").hidden = v !== "token"; });
$("#c_go").onclick = e => guard(e.target, async () => {
  const body = {vault_url: $("#c_url").value, api_version: $("#c_ver").value, insecure_tls: $("#c_insecure").checked};
  if (connMode() === "token") body.token = $("#c_token").value; else { body.username = $("#c_user").value; body.password = $("#c_pass").value; }
  const d = await api("/api/connect", body);
  $("#c_pass").value = ""; $("#c_token").value = "";
  localStorage.setItem("kit_last_url", body.vault_url); localStorage.setItem("kit_last_user", body.username || "");
  setConn(d.vault); toast("Connected.");
  if (d.api_versions && d.api_versions.length) $("#c_info").innerHTML += `<br><span class="muted">Vault supports API ${esc(d.api_versions.join(", "))}</span>`;
  Kit.onConnect.forEach(f => f(d.vault));
});
$("#c_out").onclick = e => guard(e.target, async () => { await api("/api/disconnect", {}); setConn(null); toast("Disconnected."); });
try { $("#c_url").value = localStorage.getItem("kit_last_url") || ""; $("#c_user").value = localStorage.getItem("kit_last_user") || ""; } catch {}

/* ---------------- training ---------------- */
const trainKind = seg($("#t_kind"), v => {
  $("#t_tech").hidden = v !== "technical"; $("#t_bus").hidden = v !== "business";
  $("#t_label").placeholder = v === "technical" ? "26R3" : "Business Release 2026-12";
});
async function loadTraining() {
  const d = await api("/api/knowledge");
  $("#t_help").textContent = d.help || "";
  const rows = d.releases.map(r => [r.label, pill(r.kind === "technical" ? "Technical" : "Business", r.kind === "technical" ? "info" : "ok"),
    r.created.slice(0, 16).replace("T", " "), r.created_by, r.item_count, r.has_snapshot ? "yes" : "—",
    r.active ? pill("active", "ok") : pill("inactive", ""),
    `<button class="small" data-view="${esc(r.id)}">View</button> <button class="small" data-act="${esc(r.id)}" data-on="${r.active ? 0 : 1}">${r.active ? "Deactivate" : "Activate"}</button>`]);
  table($("#t_list"), ["Release", "Kind", "Trained (UTC)", "By", "Items", "Snapshot", "Status", ""], rows,
    {html: [1, 6, 7], filter: false, empty: "No releases trained yet."});
  $$("[data-act]", $("#t_list")).forEach(b => b.onclick = () => guard(b, async () => {
    await api(`/api/knowledge/${b.dataset.act}/active`, {active: b.dataset.on === "1"}); loadTraining(); }));
  $$("[data-view]", $("#t_list")).forEach(b => b.onclick = () => guard(b, async () => {
    const r = await api(`/api/knowledge/${b.dataset.view}`);
    const el = $("#t_detail");
    el.innerHTML = `<h3 style="margin-top:16px">${esc(r.label)} — ${r.item_count} items</h3><p class="muted">Sources: ${r.sources.map(s => esc(s.name) + " (" + s.items + ")").join(", ") || "—"}<br>Learned: ${esc(JSON.stringify(r.artifact_summary || {}))}<br>Content hash: <code>${esc((r.content_hash || "").slice(0, 16))}</code></p><div></div>`;
    table($("div", el), ["ID", "Title", "Application", "Areas", "Enablement"],
      r.items.map(i => [i.id, i.title, i.application, (i.areas || []).join(", "), i.enablement]));
  }));
}
Kit.onTab.training = () => loadTraining().catch(e => toast(e.message, true));
$("#t_go").onclick = e => guard(e.target, async () => {
  const kind = trainKind();
  const body = {kind, label: $("#t_label").value, notes: $("#t_notes").value, snapshot: $("#t_snap").checked,
    object_scope: $("#t_scope").value, files: await filesToList($("#t_files"))};
  if (kind === "technical") { body.urls = $("#t_urls").value; body.text = $("#t_text").value; }
  else { body.window_start = $("#t_ws").value; body.window_end = $("#t_we").value; body.change_list = $("#t_changes").value; }
  if (body.snapshot && !requireConn()) return;
  const man = await runJob("/api/knowledge/train", body, $("#t_log"));
  toast(`Trained ${man.label}: ${man.item_count} items.`); loadTraining();
});

/* ---------------- audit log ---------------- */
Kit.onTab.auditlog = () => api("/api/audit-log").then(d => {
  $("#a_integrity").innerHTML = d.integrity.ok ? `<p>${pill("Integrity verified", "ok")} ${d.integrity.entries} entries, hash chain intact.</p>`
    : `<p>${pill("Integrity FAILED", "bad")} chain broken at ${esc(d.integrity.broken_at)}</p>`;
  table($("#a_table"), ["Timestamp (UTC)", "User", "Vault", "Action", "Details"],
    d.entries.map(e => [e.timestamp, e.user, e.vault || "", e.action, JSON.stringify(e.details)]));
}).catch(e => toast(e.message, true));

/* ---------------- settings ---------------- */
function provView() { const v = $("#s_provider").value; $("#s_vaultai").hidden = v !== "vaultai"; $("#s_ext").hidden = v === "vaultai" || v === "none"; }
$("#s_provider").onchange = provView;
Kit.onTab.settings = () => api("/api/settings").then(s => {
  $("#s_provider").value = s.llm_provider || "none"; $("#s_model").value = s.llm_model || "";
  $("#s_base").value = s.llm_base_url || ""; $("#s_key").value = s.llm_api_key || "";
  $("#s_va_agent").value = s.vaultai_agent || ""; $("#s_va_action").value = s.vaultai_action || "";
  $("#s_va_mode").value = s.vaultai_mode || "record"; $("#s_va_object").value = s.vaultai_object || "";
  provView();
});
if ($("#s_save")) $("#s_save").onclick = e => guard(e.target, async () => {
  await api("/api/settings", {llm_provider: $("#s_provider").value, llm_model: $("#s_model").value,
    llm_base_url: $("#s_base").value, llm_api_key: $("#s_key").value, vaultai_agent: $("#s_va_agent").value,
    vaultai_action: $("#s_va_action").value, vaultai_mode: $("#s_va_mode").value, vaultai_object: $("#s_va_object").value});
  toast("Settings saved.");
});
if ($("#s_check")) $("#s_check").onclick = e => guard(e.target, async () => {
  if ($("#s_provider").value === "vaultai" && !requireConn()) return;
  const r = await api("/api/llm/check");
  $("#s_checkout").innerHTML = `<p>${r.ready ? pill("ready", "ok") : pill("not ready", "bad")}</p>` +
    r.checks.map(c => `<p>${c.ok ? pill("ok", "ok") : pill("fix", "bad")} <b>${esc(c.check)}</b> — ${esc(c.detail)}</p>`).join("");
});

/* ---------------- boot ---------------- */
window.addEventListener("DOMContentLoaded", async () => {
  try { Kit.session = await api("/api/session"); setConn(Kit.session.vault); } catch (e) { toast(e.message, true); }
  const first = location.hash.slice(1) || (Kit.session && Kit.session.connected ? ($("nav .tab:nth-child(2)") || {}).dataset?.tab : "connect");
  showTab(first || "connect");
  if (Kit.session && Kit.session.connected) Kit.onConnect.forEach(f => f(Kit.session.vault));
});
