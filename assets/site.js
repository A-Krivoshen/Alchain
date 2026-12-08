(function () {
  var PHONE = "306940198738";
  var copy = {
    el: {
      contact: "Η Αλάνα απαντά για αυτά τα κομμάτια",
      lede: "Πέντε ζευγάρια από ατσάλι. Τιμή και διαθεσιμότητα από την Αλάνα.",
      wa: "Γράψτε",
      ask: "Ρωτήστε",
      askPiece: "Αυτό το ζευγάρι",
      footer: "Πατήστε τη φωτογραφία για να τη δείτε μεγάλη.",
      local: "Η γλώσσα και το φίλτρο μένουν μόνο σε αυτόν τον browser.",
      skip: "Στα κομμάτια",
      empty: "Σε αυτή την ομάδα δεν υπάρχουν ακόμα κομμάτια.",
      model: "Μοντέλο",
      size: "Μέγεθος",
      material: "Υλικό",
      steel: "Ατσάλι",
      description: "Περιγραφή",
      tagline: "Λιγότερος θόρυβος.\nΠερισσότερη παρουσία.\nMoonlinked.",
      close: "Κλείσιμο",
      prev: "Προηγούμενο",
      next: "Επόμενο",
      open: "Άνοιγμα μεγάλο: ",
      frame: "Καρέ ",
      filters: "Τύπος κοσμήματος",
      language: "Γλώσσα",
      all: "Όλα",
      earrings: "Σκουλαρίκια",
      pendant: "Μενταγιόν",
      chain: "Αλυσίδα",
      intro: "Γεια σας, Αλάνα. Γράφω από το Alchain online gallery.",
      piece: function (title) {
        return "Γεια σας, Αλάνα. Με ενδιαφέρει το «" + title + "» από το Alchain online gallery.";
      }
    },
    en: {
      contact: "Alana answers about these pieces",
      lede: "Five pairs in steel. Price and availability from Alana.",
      wa: "Write",
      ask: "Ask",
      askPiece: "This pair",
      footer: "Tap a photo to open it large.",
      local: "Language and filter stay in this browser only.",
      skip: "Skip to the pieces",
      empty: "Nothing in this group yet.",
      model: "Model",
      size: "Size",
      material: "Material",
      steel: "Steel",
      description: "Description",
      tagline: "Less noise.\nMore presence.\nMoonlinked.",
      close: "Close",
      prev: "Previous",
      next: "Next",
      open: "Open large: ",
      frame: "Frame ",
      filters: "Jewellery type",
      language: "Language",
      all: "All",
      earrings: "Earrings",
      pendant: "Pendant",
      chain: "Chain",
      intro: "Hello, Alana. I'm writing from the Alchain online gallery.",
      piece: function (title) {
        return "Hello, Alana. I'm interested in “" + title + "” from the Alchain online gallery.";
      }
    }
  };

  var figures = Array.prototype.slice.call(document.querySelectorAll(".grid figure"));
  var filters = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var langs = Array.prototype.slice.call(document.querySelectorAll("[data-lang]"));
  var empty = document.querySelector(".empty");
  var lb = document.getElementById("lb");
  var img = document.getElementById("lb-img");
  var title = document.getElementById("lb-title");
  var count = document.getElementById("lb-count");
  var ask = document.getElementById("lb-ask");
  var dots = document.getElementById("lb-dots");
  var closeBtn = lb.querySelector(".lb-close");
  var lang = document.documentElement.lang === "el" ? "el" : "en";
  var kind = localStorage.getItem("alchain-kind") || "all";
  if (["all", "earrings", "pendant", "chain"].indexOf(kind) === -1) kind = "all";
  var index = 0;
  var lastFocus = null;
  var startX = 0;
  var startY = 0;
  var tracking = false;

  function text(key) { return copy[lang][key]; }

  function wa(message) {
    return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message);
  }

  function visible() {
    return figures.filter(function (fig) { return !fig.hidden; });
  }

  function titleOf(fig) {
    return fig.getAttribute("data-title-" + lang) || "";
  }

  function applyCopy() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (node) {
      node.textContent = text(node.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (node) {
      node.setAttribute("aria-label", text(node.getAttribute("data-i18n-aria")));
    });
    document.getElementById("wa-main").href = wa(text("intro"));
    figures.forEach(function (fig) {
      var name = titleOf(fig);
      fig.querySelector("h2").textContent = name;
      var note = fig.querySelector(".note");
      if (note) note.textContent = fig.getAttribute("data-desc-" + lang) || fig.getAttribute("data-alt-" + lang) || name;
      fig.querySelector(".shot img").alt = fig.getAttribute("data-alt-" + lang) || name;
      fig.querySelector(".shot").setAttribute("aria-label", text("open") + name);
      fig.querySelector("figcaption a").href = wa(copy[lang].piece(name));
    });
    closeBtn.setAttribute("aria-label", text("close"));
    lb.querySelector(".lb-prev").setAttribute("aria-label", text("prev"));
    lb.querySelector(".lb-next").setAttribute("aria-label", text("next"));
    ask.textContent = text("askPiece");
    langs.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-lang") === lang ? "true" : "false");
    });
    if (!lb.hidden) show(index);
    else labelDots();
  }

  function counts() {
    var tally = { all: figures.length, earrings: 0, pendant: 0, chain: 0 };
    figures.forEach(function (fig) {
      var type = fig.getAttribute("data-kind");
      if (tally[type] !== undefined) tally[type] += 1;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-n]"), function (node) {
      var n = tally[node.getAttribute("data-n")] || 0;
      node.textContent = n ? String(n) : "";
    });
  }

  function applyFilter() {
    var shown = 0;
    figures.forEach(function (fig) {
      fig.hidden = kind !== "all" && fig.getAttribute("data-kind") !== kind;
      fig.classList.remove("offset");
      if (!fig.hidden) {
        if (shown % 2 === 1) fig.classList.add("offset");
        shown += 1;
      }
    });
    empty.hidden = visible().length > 0;
    filters.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-filter") === kind ? "true" : "false");
    });
    buildDots();
  }

  function buildDots() {
    dots.innerHTML = "";
    visible().forEach(function (_, i) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.addEventListener("click", function () { show(i); });
      item.appendChild(button);
      dots.appendChild(item);
    });
    labelDots();
  }

  function labelDots() {
    Array.prototype.forEach.call(dots.querySelectorAll("button"), function (button, i) {
      button.setAttribute("aria-label", text("frame") + (i + 1));
      if (i === index && !lb.hidden) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function show(i) {
    var items = visible();
    if (!items.length) return;
    index = (i + items.length) % items.length;
    var fig = items[index];
    var picture = fig.querySelector(".shot img");
    var name = titleOf(fig);
    img.src = picture.getAttribute("src");
    img.alt = picture.alt;
    title.textContent = name;
    count.textContent = pad(index + 1) + " / " + pad(items.length);
    ask.href = fig.querySelector("figcaption a").getAttribute("href");
    labelDots();
    var next = items[(index + 1) % items.length].querySelector(".shot img").getAttribute("src");
    var prev = items[(index - 1 + items.length) % items.length].querySelector(".shot img").getAttribute("src");
    var preloadNext = new Image();
    preloadNext.src = next;
    var preloadPrev = new Image();
    preloadPrev.src = prev;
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
    labelDots();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  figures.forEach(function (fig) {
    fig.querySelector(".shot").addEventListener("click", function () {
      var items = visible();
      open(items.indexOf(fig));
    });
  });

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      kind = button.getAttribute("data-filter");
      localStorage.setItem("alchain-kind", kind);
      if (!lb.hidden) close();
      applyFilter();
    });
  });

  langs.forEach(function (button) {
    button.addEventListener("click", function () {
      lang = button.getAttribute("data-lang");
      localStorage.setItem("alchain-lang", lang);
      applyCopy();
    });
  });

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
    var focusable = Array.prototype.slice.call(lb.querySelectorAll("button, a")).filter(function (node) {
      return !node.disabled;
    });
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

  counts();
  applyFilter();
  applyCopy();
})();
