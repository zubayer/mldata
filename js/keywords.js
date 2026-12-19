/* V4 keyword explanations. Any glossary term (or alias) in lesson text becomes a small button: hover, focus or tap
   opens a card with the definition, what it helps you find and decide, and links to the lesson and model page.
   Only the first mention of each term inside a block is marked, so text stays calm. Code, editors, buttons, links
   and form controls are never touched. Can be turned off (stored in localStorage "mldata-kw"). */
"use strict";
(function () {
  const D = window.MLDATA, h = (...a) => D.h(...a);
  const SKIP = new Set(["A", "BUTTON", "CODE", "PRE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "LABEL", "H1", "H2", "H3", "SCRIPT", "STYLE", "CANVAS", "SVG", "SUMMARY", "OUTPUT", "TH"]);
  const SKIP_CLS = ["kw", "ed", "ws", "console", "out", "tests", "kw-pop", "nokw", "dots", "ordlist", "matchgrid", "opts", "chip", "search-pop", "pv", "t", "ct", "kw-t"];
  const BLOCK = ".sec, .step, .panel, .item, .fb, li, .card, main";
  let index = null, re = null, on = true;
  try { on = localStorage.getItem("mldata-kw") !== "off"; } catch (e) {}
  D.kwEnabled = () => on;
  D.kwToggle = v => { on = v; try { localStorage.setItem("mldata-kw", v ? "on" : "off"); } catch (e) {} D.render(); };

  function build() {
    index = new Map();
    const add = (form, g, exact) => { form = form.trim(); if (form.length < 2) return; const k = form.toLowerCase(); if (!index.has(k)) index.set(k, { g, exact: exact ? form : null }); };
    const needsCase = f => /[A-Z]/.test(f.slice(1)) || f.length <= 3;
    D.gloss.forEach(g => { const base = g[0].replace(/\s*\([^)]*\)/g, ""); base.split(" / ").forEach(f => add(f, g, needsCase(f))); });
    const byName = new Map(D.gloss.map(g => [g[0], g]));
    Object.keys(D.glossAlias || {}).forEach(t => { const g = byName.get(t); if (g) D.glossAlias[t].forEach(f => add(f, g, needsCase(f))); });
    const forms = [...index.keys()].sort((a, b) => b.length - a.length).map(f => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    re = new RegExp("(?<![\\w-])(" + forms.join("|") + ")(?![\\w-])", "gi");
  }
  const skipEl = el => { for (let e = el; e && e.id !== "main"; e = e.parentElement) { if (SKIP.has(e.tagName.toUpperCase())) return true; if (e.classList && SKIP_CLS.some(c => e.classList.contains(c))) return true; } return false; };
  const scanned = new WeakSet(); let budget = 0;
  function mark(root) {
    if (!on || !root) return; if (!index) build();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (scanned.has(n) || !n.nodeValue.trim() || skipEl(n.parentElement)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; let n; while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(node => {
      scanned.add(node); if (budget > 400) return;
      const text = node.nodeValue, block = node.parentElement.closest(BLOCK) || root; block._kw = block._kw || new Set();
      re.lastIndex = 0; let m, last = 0; const frag = document.createDocumentFragment(); let changed = false;
      while ((m = re.exec(text))) {
        const hit = index.get(m[0].toLowerCase()); if (!hit) continue; if (hit.exact && hit.exact !== m[0]) continue;
        const term = hit.g[0]; if (block._kw.has(term)) continue; block._kw.add(term);
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const b = h("button", { type: "button", class: "kw", "data-term": term, "aria-haspopup": "dialog", "aria-expanded": "false", text: m[0] });
        b.setAttribute("aria-label", m[0] + ": show explanation"); frag.appendChild(b); last = m.index + m[0].length; changed = true; budget++;
      }
      if (!changed) return; if (last < text.length) { const t = document.createTextNode(text.slice(last)); scanned.add(t); frag.appendChild(t); }
      node.parentNode.replaceChild(frag, node);
    });
  }
  D.kwMark = mark;

  /* ---------- the explanation card ---------- */
  let pop = null, cur = null, hoverT = null, hideT = null, quiet = false;
  const modelFor = term => { const t = term.toLowerCase().replace(/\s*\(.*\)/, ""); return D.models.find(m => m.n.toLowerCase() === t || m.n.toLowerCase().startsWith(t + " ") || m.n.toLowerCase().startsWith(t + " (")); };
  const conceptFor = (g) => D.concepts.find(c => c.m === g[2] && (c.t + " " + (c.idea || "")).toLowerCase().includes(g[0].toLowerCase().replace(/\s*\(.*\)/, "").split(" / ")[0]));
  function card(term) {
    const g = D.gloss.find(x => x[0] === term); if (!g) return null;
    const L = D.lessons.find(l => l.id === g[2]), M = modelFor(term), C = conceptFor(g), use = (D.glossUse || {})[term];
    return h("div", { class: "stack" }, [
      h("div", { class: "row between" }, [h("b", { class: "kw-t", text: term }), h("button", { type: "button", class: "kw-x", "aria-label": "Close explanation", text: "×", onclick: () => hide(true) })]),
      h("p", { text: g[1] }),
      use ? h("p", { class: "kw-use" }, [h("span", { class: "kw-lbl", text: "Use it to decide · " }), use]) : null,
      h("p", { class: "small kw-links" }, [C ? D.link("k-" + C.id, "Step-by-step lesson: " + C.t) : null, C && L ? " · " : null, L ? D.link("l-" + L.id, "Module: " + L.t) : null, M ? " · " : null, M ? D.link("m-" + M.id, "Model page") : null, " · ", D.link("glossary", "Glossary")])
    ]);
  }
  function place(btn) {
    const r = btn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    if (vw < 600) { pop.classList.add("sheet"); pop.style.left = pop.style.top = ""; return; }
    pop.classList.remove("sheet"); const w = Math.min(360, vw - 16); pop.style.width = w + "px";
    let left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8); pop.style.left = (left + window.scrollX) + "px";
    const ph = pop.offsetHeight, below = r.bottom + 8 + ph < vh || r.top < ph + 8; pop.style.top = (below ? r.bottom + 8 + window.scrollY : r.top - ph - 8 + window.scrollY) + "px";
  }
  function show(btn, sticky) {
    clearTimeout(hideT); if (cur === btn) { if (sticky) pop.dataset.sticky = "1"; return; }
    hide(true); const c = card(btn.dataset.term); if (!c) return;
    pop.textContent = ""; pop.appendChild(c); pop.hidden = false; pop.dataset.sticky = sticky ? "1" : ""; cur = btn; btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", "kw-pop"); place(btn);
  }
  function hide(force) { if (!pop || pop.hidden) return; if (!force && pop.dataset.sticky) return; pop.hidden = true; if (cur) cur.setAttribute("aria-expanded", "false"); cur = null; }
  D.kwHide = () => hide(true);
  function wire() {
    pop = h("div", { id: "kw-pop", class: "kw-pop", role: "dialog", "aria-label": "Keyword explanation", hidden: true });
    document.body.appendChild(pop);
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button.kw"); if (b) { e.preventDefault(); if (cur === b && pop.dataset.sticky) { hide(true); b.focus(); } else show(b, true); return; } if (!pop.contains(e.target)) hide(true); });
    document.addEventListener("mouseover", e => { const b = e.target.closest && e.target.closest("button.kw"); if (b) { clearTimeout(hideT); clearTimeout(hoverT); hoverT = setTimeout(() => show(b, false), 220); } else if (pop.contains(e.target)) clearTimeout(hideT); });
    document.addEventListener("mouseout", e => { const b = e.target.closest && e.target.closest("button.kw"); if (b || pop.contains(e.target)) { clearTimeout(hoverT); hideT = setTimeout(() => hide(false), 300); } });
    document.addEventListener("focusin", e => { if (quiet) { quiet = false; return; } if (e.target.matches && e.target.matches("button.kw")) show(e.target, false); else if (!pop.contains(e.target)) hide(true); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && pop && !pop.hidden) { const b = cur; hide(true); if (b) { quiet = true; b.focus(); quiet = false; } } });
    window.addEventListener("hashchange", () => { hide(true); budget = 0; });
    const main = document.getElementById("main"); let t = null;
    const obs = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { obs.disconnect(); mark(main); obs.observe(main, { childList: true, subtree: true }); }, 40); });
    obs.observe(main, { childList: true, subtree: true }); mark(main);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
})();
