


(function () {
  var loops = Array.prototype.slice.call(document.querySelectorAll("video.loop"));
  var toggles = Array.prototype.slice.call(document.querySelectorAll("button.loop-toggle"));
  var byId = document.getElementById("loop-toggle");
  if (byId && toggles.indexOf(byId) < 0) toggles.push(byId);
  if (!loops.length) return;
  var KO = /^ko\b/i.test(document.documentElement.getAttribute("lang") || "");   
  var wanted = true;                                   // the user's choice (Pause all / Play all)
  var visible = new Set();
  function sync(v) {
    if (wanted && visible.has(v)) {
      if (!v.getAttribute("src")) { v.src = v.dataset.src; v.load(); }
      v.play().catch(function () {});
    } else if (!v.paused) { v.pause(); }
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); sync(e.target); });
    }, { rootMargin: "120px 0px", threshold: 0.1 });
    loops.forEach(function (v) { io.observe(v); });
  } else {
    loops.forEach(function (v) { visible.add(v); sync(v); });
  }
  toggles.forEach(function (toggle) {
    toggle.addEventListener("click", function () {
      wanted = !wanted;
      toggles.forEach(function (b) { b.setAttribute("aria-pressed", wanted ? "true" : "false"); b.textContent = wanted ? (KO ? "\uBAA8\uB450 \uBA48\uCDA4" : "Pause all") : (KO ? "\uBAA8\uB450 \uC7AC\uC0DD" : "Play all"); });
      loops.forEach(sync);
    });
  });
})();
