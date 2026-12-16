/* Vault toolkit - online demo replay.
   Replaces the tool's back end with responses recorded from a simulated Vault (fictional data).
   No Vault connection, no product engine: every answer below comes from window.KIT_REC. */
(function () {
  const R = window.KIT_REC;
  let t = R.start;
  const realFetch = window.fetch.bind(window);
  const jsonRes = (data, status) => new Response(JSON.stringify(data), {status: status || 200, headers: {"Content-Type": "application/json"}});
  const same = (a, b) => JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});

  function pick(m, path, body) {
    const bare = path.split("?")[0];
    let c = R.entries.filter(e => e.m === m && e.path === path);
    if (!c.length) c = R.entries.filter(e => e.m === m && e.path.split("?")[0] === bare);
    if (!c.length) return null;
    if (m === "POST") {
      const e = c.find(x => x.seq > t && same(x.body, body)) || c.find(x => x.seq > t) || c[c.length - 1];
      t = Math.max(t, e.seq);
      return e;
    }
    return c.find(x => x.seq > t) || c[c.length - 1];
  }

  window.fetch = async (url, opt) => {
    const u = typeof url === "string" ? url : url.url;
    if (!u.startsWith("/api/")) return realFetch(url, opt);
    const m = (opt && opt.method) || "GET";
    let body = null;
    try { body = opt && opt.body ? JSON.parse(opt.body) : null; } catch (e) { body = null; }
    await new Promise(r => setTimeout(r, 120));
    const e = pick(m, u, body);
    if (!e) return jsonRes({error: "This action is not part of the online demo. Ask Arpita for a live walkthrough."}, 400);
    return jsonRes(e.data, e.status);
  };

  /* Report links point at recorded files instead of the tool's back end. */
  function fileFor(href) {
    let m = href.match(/^\/api\/report\/([^?]+)\?format=([a-z]+)/);
    if (m) {
      const want = `${m[1]}.${m[2]}`;
      if (R.files.includes(want)) return "files/" + want;
      const alt = R.files.find(f => f.endsWith("." + m[2]));
      return alt ? "files/" + alt : null;
    }
    m = href.match(/^\/api\/tg\/set\/([^/]+)\/steps\.csv/);
    if (m) {
      const f = R.files.find(x => x.endsWith("-steps.csv"));
      return f ? "files/" + f : null;
    }
    return null;
  }
  document.addEventListener("click", ev => {
    const a = ev.target.closest && ev.target.closest('a[href^="/api/"]');
    if (!a) return;
    const f = fileFor(a.getAttribute("href"));
    if (f) { a.setAttribute("href", f); a.setAttribute("target", "_blank"); }
    else { ev.preventDefault(); alert("This export is not part of the online demo."); }
  }, true);

  try {
    if (!localStorage.getItem("kit_last_url")) localStorage.setItem("kit_last_url", "https://qualitydocs-prod.demo.example");
    if (!localStorage.getItem("kit_last_user")) localStorage.setItem("kit_last_user", "anna.schmidt@pharma-demo.example");
  } catch (e) { /* storage blocked: fine */ }

  window.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("div");
    b.className = "demo-banner";
    b.innerHTML = `<b>Online demo</b> · fictional data from a simulated Vault · no real Vault is connected${R.note ? " · " + R.note : ""}` +
      ` · any password works for sign-off` + (window.self === window.top ? ` <a href="../../index.html">← all tools</a>` : "");
    document.querySelector("main").prepend(b);
  });
})();
