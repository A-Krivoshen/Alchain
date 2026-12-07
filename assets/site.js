(function () {
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var lb = document.getElementById("lb");
  var img = document.getElementById("lb-img");
  var title = document.getElementById("lb-title");
  var count = document.getElementById("lb-count");
  var ask = document.getElementById("lb-ask");
  var dots = document.getElementById("lb-dots");
  var closeBtn = lb.querySelector(".lb-close");
  var index = 0;
  var lastFocus = null;
  var startX = 0;
  var startY = 0;
  var tracking = false;

  shots.forEach(function (btn, i) {
    var dot = document.createElement("li");
    var dotBtn = document.createElement("button");
    dotBtn.type = "button";
    dotBtn.setAttribute("aria-label", "Кадр " + (i + 1));
    dotBtn.addEventListener("click", function () { show(i); });
    dot.appendChild(dotBtn);
    dots.appendChild(dot);

    btn.addEventListener("click", function () { open(i); });
  });

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function item(i) {
    var button = shots[i];
    var picture = button.querySelector("img");
    var figure = button.closest("figure");
    return {
      src: picture.getAttribute("src"),
      alt: picture.getAttribute("alt") || "",
      title: figure.querySelector("h2").textContent,
      ask: figure.querySelector("a").getAttribute("href")
    };
  }

  function show(i) {
    index = (i + shots.length) % shots.length;
    var current = item(index);
    img.src = current.src;
    img.alt = current.alt;
    title.textContent = current.title;
    count.textContent = pad(index + 1) + " / " + pad(shots.length);
    ask.href = current.ask;
    Array.prototype.forEach.call(dots.querySelectorAll("button"), function (dot, n) {
      if (n === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    var next = item((index + 1) % shots.length);
    var prev = item((index - 1 + shots.length) % shots.length);
    var preload = new Image();
    preload.src = next.src;
    var preloadPrev = new Image();
    preloadPrev.src = prev.src;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.classList.add("lb-open");
    closeBtn.focus();
  }

  function close() {
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    img.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  lb.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
  closeBtn.addEventListener("click", close);

  lb.addEventListener("click", function (event) {
    if (event.target === lb || event.target.classList.contains("lb-stage")) close();
  });

  document.addEventListener("keydown", function (event) {
    if (lb.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") show(index + 1);
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key !== "Tab") return;
    var focusable = Array.prototype.slice.call(
      lb.querySelectorAll("button, a")
    ).filter(function (node) { return !node.disabled; });
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  lb.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button, a")) return;
    tracking = true;
    startX = event.clientX;
    startY = event.clientY;
  });

  lb.addEventListener("pointerup", function (event) {
    if (!tracking) return;
    tracking = false;
    var dx = event.clientX - startX;
    var dy = event.clientY - startY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    show(dx < 0 ? index + 1 : index - 1);
  });

  lb.addEventListener("pointercancel", function () { tracking = false; });
})();
