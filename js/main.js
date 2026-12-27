/* ==========================================================================
   STR Blox Fruits — main.js
   Portada: renderizado del catálogo, búsqueda, compra, navegación y avisos.
   ========================================================================== */
(function () {
  "use strict";

  var STR = window.STR;
  if (!STR) return;

  document.documentElement.classList.add("js");

  var PRODUCTS = STR.PRODUCTS;
  var CATEGORIES = STR.CATEGORIES;
  var PLACEHOLDER = "img/placeholder.svg";
  var SECTION_IDS = ["fisicas", "permanentes", "skins", "gamepass"];

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /** "T-Rex" / "t rex" / "trex" → "trex" */
  function normalize(value) {
    return String(value)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");
  }

  var ICON = {
    cart: '<svg class="ic" aria-hidden="true"><use href="#i-cart"></use></svg>',
    search: '<svg class="ic" aria-hidden="true"><use href="#i-search"></use></svg>',
    lock: '<svg class="ic" aria-hidden="true"><use href="#i-lock"></use></svg>',
    close: '<svg class="ic" aria-hidden="true"><use href="#i-x"></use></svg>'
  };

  /* ========================================================================
     1. Tarjetas de producto
     ======================================================================== */
  function priceHtml(product) {
    if (product.price == null) {
      return '<p class="card-price is-na">No disponible</p>';
    }
    var full = STR.formatCOP(product.price);          // "95.000 COP"
    var amount = full.replace(/\s*COP$/, "");
    return '<p class="card-price"><span class="amount">' + amount + '</span><span class="cur">COP</span></p>';
  }

  function cardTemplate(product, index) {
    var cat = product.cat;
    var out = product.available === false;
    var classes = "card";
    var extra = "";
    var stageExtra = "";
    var tagLeft = "";
    var tagRight = "";

    if (cat === "fisicas") {
      classes += out ? " card-fisica is-out" : " card-fisica";
      tagLeft = '<span class="tag tag-type">Física</span>';
      tagRight = out
        ? '<span class="tag tag-status is-off">Agotado</span>'
        : '<span class="tag tag-status is-on"><i></i>Disponible</span>';
    } else if (cat === "permanentes") {
      classes += " card-premium";
      tagLeft = '<span class="tag tag-type">Permanente</span>';
      tagRight = '<span class="tag tag-extra">★ Premium</span>';
    } else if (cat === "skins") {
      var rarity = STR.skinRarity(product.price);
      classes += out ? " card-skin is-out" : " card-skin";
      stageExtra = '<span class="stage-ring" aria-hidden="true"></span>';
      tagLeft = '<span class="tag tag-rarity t-' + rarity.tier + '">✦ ' + rarity.label + '</span>';
      tagRight = out
        ? '<span class="tag tag-status is-off">Agotado</span>'
        : '<span class="tag tag-exclusive">Exclusiva</span>';
    } else {
      classes += " card-pass";
      tagLeft = '<span class="tag tag-type">Gamepass</span>';
    }

    var fullName = STR.orderName(product);
    var buyBtn = out
      ? '<button type="button" class="btn-buy" disabled>' + ICON.cart + " Agotado</button>"
      : '<button type="button" class="btn-buy" data-buy="' + product.id + '" aria-label="Comprar ' + esc(fullName) + '">' + ICON.cart + " Comprar</button>";

    var img = product.img || PLACEHOLDER;
    var noteHtml = product.note ? '<p class="card-note">' + esc(product.note) + "</p>" : "";
    var searchKey = normalize(product.name + " " + (product.kw || "") + " " + fullName);

    return (
      '<article class="' + classes + '" data-id="' + product.id + '" data-search="' + esc(searchKey) + '" style="--i:' + index + '">' +
        '<div class="card-stage">' +
          tagLeft + tagRight + stageExtra +
          '<img src="' + img + '" alt="' + esc(fullName) + '" loading="lazy" decoding="async" width="220" height="220" ' +
            'onerror="this.onerror=null;this.src=\'' + PLACEHOLDER + '\';this.classList.add(\'img-missing\');">' +
        "</div>" +
        '<div class="card-body">' +
          '<h3 class="card-name">' + esc(product.name) + "</h3>" +
          priceHtml(product) +
          noteHtml +
          buyBtn +
        "</div>" +
      "</article>"
    );
  }

  /* ========================================================================
     2. Renderizado de secciones + búsqueda
     ======================================================================== */
  var state = {};

  function renderCategory(catId) {
    var grid = document.getElementById("grid-" + catId);
    if (!grid) return;

    var items = PRODUCTS.filter(function (p) { return p.cat === catId; });
    grid.innerHTML = items.map(cardTemplate).join("");

    var empty = document.createElement("div");
    empty.className = "grid-empty";
    empty.hidden = true;
    empty.innerHTML =
      '<div class="grid-empty-icon">' + ICON.search + "</div>" +
      "<p>No encontramos resultados para <strong></strong>.</p>" +
      "<span>Prueba con otro nombre o revisa la ortografía.</span>";
    grid.insertAdjacentElement("afterend", empty);

    state[catId] = {
      total: items.length,
      noun: CATEGORIES[catId].noun,
      grid: grid,
      cards: $$(".card", grid),
      empty: empty,
      countEl: document.querySelector('[data-count-for="' + catId + '"]')
    };

    updateCount(catId, items.length, "");
  }

  function updateCount(catId, shown, query) {
    var st = state[catId];
    if (!st || !st.countEl) return;
    st.countEl.textContent = query
      ? "Mostrando " + shown + " de " + st.total + " " + st.noun
      : st.total + " " + st.noun;
  }

  function filterCategory(catId, rawQuery) {
    var st = state[catId];
    if (!st) return;
    var q = normalize(rawQuery);
    var shown = 0;

    st.cards.forEach(function (card) {
      var match = !q || (card.getAttribute("data-search") || "").indexOf(q) !== -1;
      card.hidden = !match;
      if (match) shown++;
    });

    if (shown === 0) {
      st.empty.hidden = false;
      st.empty.querySelector("strong").textContent = "“" + rawQuery.trim() + "”";
    } else {
      st.empty.hidden = true;
    }
    updateCount(catId, shown, q);
  }

  function initCatalog() {
    SECTION_IDS.forEach(renderCategory);

    $$("[data-search]").forEach(function (input) {
      input.addEventListener("input", function () {
        filterCategory(input.getAttribute("data-search"), input.value);
      });
    });

    // Contadores dinámicos (tira de categorías y hero)
    $$("[data-tile-count]").forEach(function (el) {
      var cat = el.getAttribute("data-tile-count");
      var n = PRODUCTS.filter(function (p) { return p.cat === cat; }).length;
      el.textContent = n + " productos";
    });
    $$('[data-stat="total"]').forEach(function (el) { el.textContent = PRODUCTS.length; });
    $$('[data-stat="categories"]').forEach(function (el) { el.textContent = SECTION_IDS.length; });
  }

  /* ========================================================================
     3. Compra → confirmar.html
     ======================================================================== */
  function comprar(id) {
    var product = STR.byId(id);
    if (!product || product.available === false || product.price == null) return;

    var pedido = STR.nextOrderNumber();          // STR-00001, STR-00002, ...
    var producto = STR.orderName(product);       // nombre exacto
    var precio = STR.formatCOP(product.price);   // precio exacto
    var categoria = CATEGORIES[product.cat].title;

    // Respaldo por si la página de confirmación se abre sin parámetros
    STR.saveLastOrder({
      pedido: pedido,
      id: product.id,
      producto: producto,
      precio: precio,
      img: product.img,
      categoria: categoria,
      ts: Date.now()
    });

    var params = new URLSearchParams({
      pedido: pedido,
      id: product.id,
      producto: producto,
      precio: precio
    });
    window.location.href = "confirmar.html?" + params.toString();
  }

  /* ========================================================================
     4. Navegación
     ======================================================================== */
  function initNav() {
    var nav = document.getElementById("nav");
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    var topBtn = document.getElementById("backTop");

    function setMenu(open) {
      if (!menu || !toggle) return;
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    }

    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (nav) nav.classList.toggle("is-scrolled", y > 8);
      if (topBtn) topBtn.classList.toggle("is-visible", y > 620);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && menu) {
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        setMenu(!menu.classList.contains("is-open"));
      });
      menu.addEventListener("click", function (e) {
        if (e.target.closest("a, button")) setMenu(false);
      });
      document.addEventListener("click", function (e) {
        if (menu.classList.contains("is-open") && !e.target.closest("#nav")) setMenu(false);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setMenu(false);
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 1100) setMenu(false);
      });
    }

    if (topBtn) {
      topBtn.addEventListener("click", function () {
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      });
    }

    // Enlace activo según la sección visible
    var links = $$(".nav-link[data-nav]");
    var sections = SECTION_IDS.map(function (id) { return document.getElementById(id); }).filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          links.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
          });
        });
      }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
      sections.forEach(function (section) { observer.observe(section); });
    }
  }

  /* ========================================================================
     5. Secciones "Cuentas" y "Robux" — próximamente
     ======================================================================== */
  var toastTimer = null;

  function showToast(opts) {
    var region = document.getElementById("toastRegion");
    if (!region) return;
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }

    var ms = opts.ms || 4800;
    region.innerHTML =
      '<div class="toast" role="alert" style="--toast-ms:' + ms + 'ms">' +
        '<span class="toast-icon">' + ICON.lock + "</span>" +
        '<div class="toast-body"><strong>' + esc(opts.title) + "</strong><p>" + esc(opts.text) + "</p></div>" +
        '<button type="button" class="toast-close" aria-label="Cerrar notificación">' + ICON.close + "</button>" +
        '<span class="toast-bar" aria-hidden="true"></span>' +
      "</div>";

    var toast = region.firstElementChild;

    function dismiss() {
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      if (!toast.isConnected || toast.classList.contains("is-leaving")) return;
      toast.classList.add("is-leaving");
      setTimeout(function () { toast.remove(); }, 320);
    }

    toast.querySelector(".toast-close").addEventListener("click", dismiss);
    toastTimer = setTimeout(dismiss, ms);
  }

  function seccionProximamente(nombre) {
    $$(".js-cuentas").forEach(function (btn) {
      if ((btn.getAttribute("data-soon") || "Cuentas") !== nombre) return;
      btn.classList.remove("is-denied");
      void btn.offsetWidth; // reinicia la animación
      btn.classList.add("is-denied");
      setTimeout(function () { btn.classList.remove("is-denied"); }, 800);
    });

    showToast({
      title: "Coming Soon",
      text: "La sección de " + nombre + " aún no está disponible. Estamos preparándola para muy pronto.",
      ms: 4800
    });
  }

  /* ========================================================================
     6. Detalles visuales: estrellas, revelado, año
     ======================================================================== */
  function seedStars(container, count) {
    if (!container) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var star = document.createElement("span");
      var size = (Math.random() * 1.7 + 0.8).toFixed(2);
      star.className = "star";
      star.style.left = (Math.random() * 100).toFixed(2) + "%";
      star.style.top = (Math.random() * 86).toFixed(2) + "%";
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.setProperty("--tw", (Math.random() * 4 + 2.6).toFixed(2) + "s");
      star.style.animationDelay = (-Math.random() * 6).toFixed(2) + "s";
      frag.appendChild(star);
    }
    container.appendChild(frag);
  }

  function initReveal() {
    var items = $$("[data-reveal]");
    if (!items.length) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        obs.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ========================================================================
     7. Arranque
     ======================================================================== */
  function init() {
    initCatalog();
    initNav();
    initReveal();
    seedStars(document.getElementById("heroStars"), 84);

    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    // Delegación: botones "Comprar"
    document.addEventListener("click", function (e) {
      var buyBtn = e.target.closest("[data-buy]");
      if (buyBtn) {
        e.preventDefault();
        comprar(buyBtn.getAttribute("data-buy"));
        return;
      }
      var soonBtn = e.target.closest(".js-cuentas");
      if (soonBtn) {
        e.preventDefault();
        seccionProximamente(soonBtn.getAttribute("data-soon") || "Cuentas");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
