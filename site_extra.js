
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".frame-slider"), function (box) {
    var img = box.querySelector("img");
    var input = box.querySelector("input[type=range]");
    var out = box.querySelector("output");
    var pattern = box.dataset.frames;
    var count = parseInt(box.dataset.count, 10);
    var values = box.dataset.values ? JSON.parse(box.dataset.values) : [];
    var ver = box.dataset.version ? "?v=" + box.dataset.version : "";
    var alt = box.dataset.alt || "";
    var cache = {};
    function url(i) { return pattern.replace("{i}", i) + ver; }
    function warm(i) { if (i >= 0 && i < count && !cache[i]) { cache[i] = new Image(); cache[i].src = url(i); } }
    function show(i) {
      var v = values.length ? values[i] : String(i);
      img.src = url(i);
      if (alt) img.alt = alt.replace("{v}", v);
      if (out) out.textContent = v;
      input.setAttribute("aria-valuetext", v);
      warm(i - 1); warm(i + 1);
    }
    input.addEventListener("input", function () { show(parseInt(input.value, 10)); });
    show(parseInt(input.value, 10));
  });
})();
