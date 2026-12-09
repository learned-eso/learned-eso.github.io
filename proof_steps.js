
(function () {
  "use strict";
  var root = document.getElementById("proof-steps");
  if (!root) return;
  var panels = Array.prototype.slice.call(root.querySelectorAll(".ps-step"));
  if (!panels.length) return;
  var links = Array.prototype.slice.call(root.querySelectorAll(".ps-links a"));
  var bar = root.querySelector(".ps-bar");
  var status = root.querySelector(".ps-status");
  var buttons = Array.prototype.slice.call(root.querySelectorAll(".ps-btn"));
  var scroller = root.querySelector(".proof-map-scroll");
  var img = scroller ? scroller.querySelector("img") : null;
  var svg = null;
  var current = -1;
  
  var KO = /^ko\b/i.test(document.documentElement.getAttribute("lang") || "");
  var NAMES = KO ? { L: "\uBCF4\uC870\uC815\uB9AC", D: "\uC815\uC758", T: "\uC815\uB9AC", P: "\uBA85\uC81C", C: "\uB530\uB984\uC815\uB9AC", R: "\uBE44\uACE0" }
                 : { L: "Lemma", D: "Definition", T: "Theorem", P: "Proposition", C: "Corollary", R: "Remark" };
  var KEEP_ID = /^(box|boxtext|arrow|arrowlabel)-/;

  function words(el, name) { return (el.getAttribute(name) || "").split(/\s+/).filter(Boolean); }
  function boxName(key) { return (NAMES[key.charAt(0)] || key.charAt(0)) + " " + key.slice(1); }
  function indexOfHash(hash) {
    for (var i = 0; i < panels.length; i++) { if ("#" + panels[i].id === hash) return i; }
    return -1;
  }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function byId(id) { return svg ? svg.querySelector('[id="' + id + '"]') : null; }

  
  function markMap() {
    if (!svg || current < 0) return;
    Array.prototype.forEach.call(svg.querySelectorAll(".ps-main, .ps-rel, .ps-on"), function (el) {
      el.classList.remove("ps-main", "ps-rel", "ps-on");
      el.removeAttribute("aria-current");
    });
    var p = panels[current], first = null;
    words(p, "data-boxes").forEach(function (k) {
      var g = byId("box-" + k);
      if (g) { g.classList.add("ps-main"); g.setAttribute("aria-current", "true"); first = first || g; }
    });
    words(p, "data-related").forEach(function (k) {
      var g = byId("box-" + k);
      if (g) g.classList.add("ps-rel");
    });
    words(p, "data-arrows").forEach(function (k) {
      [byId("arrow-" + k), byId("arrowlabel-" + k)].forEach(function (g) { if (g) g.classList.add("ps-on"); });
    });
    
    if (first && scroller && scroller.scrollWidth > scroller.clientWidth + 1 && first.getBoundingClientRect) {
      var b = first.getBoundingClientRect(), s = scroller.getBoundingClientRect();
      if (b.left < s.left || b.right > s.right) {
        var left = scroller.scrollLeft + (b.left + b.right) / 2 - (s.left + s.right) / 2;
        if (scroller.scrollTo) scroller.scrollTo({ left: Math.max(0, left), behavior: reducedMotion() ? "auto" : "smooth" });
        else scroller.scrollLeft = Math.max(0, left);
      }
    }
  }

  function statusText(i) {
    var p = panels[i];
    var main = words(p, "data-boxes").map(boxName), rel = words(p, "data-related").map(boxName);
    if (KO) {
      var k = (i + 1) + "/" + panels.length + "\uB2E8\uACC4: " + (p.getAttribute("data-title") || "") + ".";
      if (main.length) k += " \uC9C0\uB3C4\uC5D0\uC11C \uCC44\uC6CC \uD45C\uC2DC: " + main.join(", ") + ".";
      if (rel.length) k += " \uD14C\uB450\uB9AC\uB85C \uD45C\uC2DC: " + rel.join(", ") + ".";
      return k;
    }
    var t = "Step " + (i + 1) + " of " + panels.length + ": " + (p.getAttribute("data-title") || "") + ".";
    if (main.length) t += " Filled in the map: " + main.join(", ") + ".";
    if (rel.length) t += " Outlined: " + rel.join(", ") + ".";
    return t;
  }

  
  function go(i, opts) {
    opts = opts || {};
    if (i < 0 || i >= panels.length) return false;
    var changed = i !== current;
    panels.forEach(function (p, j) {
      var on = j === i;
      if (on) p.removeAttribute("hidden"); else p.setAttribute("hidden", "");
      if (!on) Array.prototype.forEach.call(p.querySelectorAll("video"), function (v) { if (v.pause) v.pause(); });
    });
    
    Array.prototype.forEach.call(panels[i].querySelectorAll("video[data-src]"), function (v) {
      if (!v.getAttribute("src")) v.setAttribute("src", v.getAttribute("data-src"));
    });
    links.forEach(function (a) {
      if (a.getAttribute("href") === "#" + panels[i].id) a.setAttribute("aria-current", "step");
      else a.removeAttribute("aria-current");
    });
    buttons.forEach(function (b) {
      var d = parseInt(b.getAttribute("data-ps-move"), 10);
      var end = (d < 0 && i === 0) || (d > 0 && i === panels.length - 1);
      if (end) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled");
    });
    current = i;
    markMap();
    if (status && changed && opts.announce !== false) status.textContent = statusText(i);
    if (opts.focus) {
      var h = panels[i].querySelector(".ps-title");
      if (h && h.focus) h.focus();
    }
    return changed;
  }

  function linkIndex(a) { return indexOfHash(a.getAttribute("href") || ""); }

  
  root.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== root && !(t.classList && (t.classList.contains("ps-btn") || t.tagName === "A"))) t = t.parentNode;
    if (!t || t === root) return;
    if (t.classList.contains("ps-btn")) {
      if (t.getAttribute("aria-disabled") === "true") return;
      go(current + parseInt(t.getAttribute("data-ps-move"), 10));
      return;
    }
    var i = linkIndex(t);
    if (i < 0) return;
    e.preventDefault();
    go(i, { focus: true });
    if (window.history && history.replaceState) {
      try { history.replaceState(null, "", "#" + panels[i].id); } catch (err) { }
    }
  });

  
  root.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target;
    var onLink = links.indexOf(t) >= 0, onButton = buttons.indexOf(t) >= 0;
    if (!onLink && !onButton) return;
    var i = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: panels.length - 1 }[e.key];
    if (i === undefined) return;
    e.preventDefault();
    if (i < 0 || i >= panels.length) return;
    go(i);
    if (onLink) {
      var a = links.filter(function (x) { return linkIndex(x) === i; })[0];
      if (a && a.focus) a.focus();
    }
  });

  
  window.addEventListener("hashchange", function () {
    var i = indexOfHash(window.location.hash);
    if (i >= 0) go(i, { focus: true });
  });

  
  function inlineMap(text) {
    if (!window.DOMParser || !scroller || !img) return;
    var doc = new DOMParser().parseFromString(text, "image/svg+xml");
    var el = doc.documentElement;
    if (!el || el.nodeName.toLowerCase() !== "svg" || doc.getElementsByTagName("parsererror").length) return;
    Array.prototype.forEach.call(el.querySelectorAll("style, metadata"), function (n) { n.parentNode.removeChild(n); });
    var renamed = {};
    Array.prototype.forEach.call(el.querySelectorAll("[id]"), function (n) {
      var id = n.getAttribute("id");
      if (!KEEP_ID.test(id)) { renamed[id] = "pm-" + id; n.setAttribute("id", "pm-" + id); }
    });
    var XLINK = "http://www.w3.org/1999/xlink";
    Array.prototype.forEach.call(el.querySelectorAll("*"), function (n) {
      var h = n.getAttributeNS ? n.getAttributeNS(XLINK, "href") : null;
      if (h && h.charAt(0) === "#" && renamed[h.slice(1)]) n.setAttributeNS(XLINK, "xlink:href", "#" + renamed[h.slice(1)]);
      var h2 = n.getAttribute("href");
      if (h2 && h2.charAt(0) === "#" && renamed[h2.slice(1)]) n.setAttribute("href", "#" + renamed[h2.slice(1)]);
      var c = n.getAttribute("clip-path");
      var m = c && /^url\(#([^)]+)\)$/.exec(c);
      if (m && renamed[m[1]]) n.setAttribute("clip-path", "url(#" + renamed[m[1]] + ")");
    });
    el.removeAttribute("width");
    el.removeAttribute("height");
    el.setAttribute("class", "ps-map-svg");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", img.getAttribute("alt") || "Proof map");
    el.setAttribute("focusable", "false");
    var node = document.importNode ? document.importNode(el, true) : el;
    scroller.insertBefore(node, img);
    img.setAttribute("hidden", "");
    svg = node;
    root.classList.add("ps-map-live");
    markMap();
  }

  
  var start = indexOfHash(window.location.hash);
  go(start >= 0 ? start : 0, { announce: start > 0 });
  root.classList.add("ps-js");
  if (bar) bar.removeAttribute("hidden");
  if (start >= 0 && panels[start].scrollIntoView) panels[start].scrollIntoView();

  if (img && window.fetch) {
    var src = img.getAttribute("src");
    window.fetch(src).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(inlineMap).catch(function () { });
  }
})();
