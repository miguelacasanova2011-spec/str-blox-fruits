/* ==========================================================================
   STR Blox Fruits — confirmar.js
   Resuelve el pedido recibido por URL, pinta el resumen, arma el mensaje
   de WhatsApp, gestiona la copia y los enlaces de los dos números.
   ========================================================================== */
(function () {
  "use strict";

  var STR = window.STR;
  if (!STR) return;

  document.documentElement.classList.add("js");

  var PLACEHOLDER = "img/placeholder.svg";

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function param(params, key) {
    var value = params.get(key);
    return value == null ? "" : value.trim();
  }

  /* ========================================================================
     1. Resolver el pedido
     Prioridad:
       a) id del catálogo (datos oficiales: nombre, precio, imagen)
       b) parámetros antiguos (?producto=...&precio=...) tal cual se reciben
       c) último pedido guardado en este navegador (si se abrió sin parámetros)
     ======================================================================== */
  function resolveOrder() {
    var params = new URLSearchParams(window.location.search);
    var id = param(params, "id");
    var rawName = param(params, "producto");
    var rawPrice = param(params, "precio");
    var rawOrder = param(params, "pedido");
    var stored = STR.readLastOrder();

    var product = id ? STR.byId(id) : null;

    // Enlaces externos/antiguos: se busca el producto por su nombre de pedido
    if (!product && rawName) {
      var wanted = rawName.toLowerCase();
      for (var i = 0; i < STR.PRODUCTS.length; i++) {
        if (STR.orderName(STR.PRODUCTS[i]).toLowerCase() === wanted) {
          product = STR.PRODUCTS[i];
          break;
        }
      }
    }

    // Un producto marcado como agotado no se puede procesar como pedido
    if (product && product.available === false) return null;

    var nombre = "";
    var precio = "";
    var categoria = "";
    var img = "";

    if (product && product.price != null) {
      nombre = STR.orderName(product);
      precio = STR.formatCOP(product.price);
      categoria = STR.CATEGORIES[product.cat].title;
      img = product.img || "";
    } else if (rawName) {
      nombre = rawName;
      precio = rawPrice;
      if (id && stored && stored.id === id) {
        categoria = stored.categoria || "";
        img = stored.img || "";
      }
    } else if (!id && stored && stored.producto) {
      var savedProduct = stored.id ? STR.byId(stored.id) : null;
      if (savedProduct && savedProduct.price != null && savedProduct.available !== false) {
        product = savedProduct;
        nombre = STR.orderName(savedProduct);
        precio = STR.formatCOP(savedProduct.price);
        categoria = STR.CATEGORIES[savedProduct.cat].title;
        img = savedProduct.img || "";
      } else {
        nombre = stored.producto;
        precio = stored.precio || "";
        categoria = stored.categoria || "";
        img = stored.img || "";
      }
    }

    if (!nombre) return null;

    // Número de pedido: siempre secuencial (STR-00001, STR-00002, ...)
    var seq = parseInt(rawOrder.replace(/\D/g, ""), 10);
    var pedido;

    if (isFinite(seq) && seq > 0) {
      STR.syncCounter(seq);
      pedido = STR.formatOrder(seq);
    } else if (stored && stored.pedido && stored.producto === nombre && stored.precio === precio) {
      pedido = stored.pedido;
    } else {
      pedido = STR.nextOrderNumber();
    }

    return {
      pedido: pedido,
      producto: nombre,
      precio: precio,
      categoria: categoria,
      img: img
    };
  }

  /* ========================================================================
     2. Mensaje de WhatsApp
     ======================================================================== */
  function buildMessage(pedido, producto, precio) {
    return [
      "Hola, quiero hacer un pedido en STR Blox Fruits.",
      "",
      "🧾 Pedido: " + pedido,
      "🎮 Producto: " + producto,
      "💰 Precio: " + (precio || "Por confirmar"),
      "💳 Pago: Nequi",
      "",
      "Quedo atento, gracias."
    ].join("\n");
  }

  /* ========================================================================
     3. Pintar la página
     ======================================================================== */
  function render(order) {
    var content = document.getElementById("orderContent");
    var empty = document.getElementById("emptyState");

    if (!order) {
      if (content) content.hidden = true;
      if (empty) empty.hidden = false;
      document.title = "Pedido no encontrado | STR Blox Fruits";
      return null;
    }

    if (content) content.hidden = false;
    if (empty) empty.hidden = true;

    var precio = order.precio || "Por confirmar";

    var pedidoEl = document.getElementById("pedidoID");
    if (pedidoEl) pedidoEl.textContent = order.pedido;

    var nombreEl = document.getElementById("prodName");
    if (nombreEl) nombreEl.textContent = order.producto;

    var productoEl = document.getElementById("producto");
    if (productoEl) productoEl.textContent = order.producto;

    var precioEl = document.getElementById("precio");
    if (precioEl) precioEl.textContent = precio;

    var catEl = document.getElementById("prodCategoria");
    if (catEl) {
      catEl.textContent = order.categoria || "";
      catEl.hidden = !order.categoria;
    }

    var thumb = document.getElementById("prodThumb");
    if (thumb) {
      thumb.alt = order.producto;
      thumb.onerror = function () {
        this.onerror = null;
        this.src = PLACEHOLDER;
        this.classList.add("img-missing");
      };
      if (order.img) {
        thumb.classList.remove("img-missing");
        thumb.src = order.img;
      } else {
        thumb.classList.add("img-missing");
        thumb.src = PLACEHOLDER;
      }
    }

    var texto = buildMessage(order.pedido, order.producto, order.precio);
    var box = document.getElementById("mensaje");
    if (box) box.value = texto;

    var encoded = encodeURIComponent(texto);
    var wa1 = document.getElementById("wa1");
    var wa2 = document.getElementById("wa2");
    if (wa1) wa1.href = "https://wa.me/" + STR.WHATSAPP[0] + "?text=" + encoded;
    if (wa2) wa2.href = "https://wa.me/" + STR.WHATSAPP[1] + "?text=" + encoded;

    document.title = "Pedido " + order.pedido + " | STR Blox Fruits";
    return texto;
  }

  /* ========================================================================
     4. Copiar mensaje
     ======================================================================== */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function initCopy(texto) {
    var btn = document.getElementById("btnCopy");
    var box = document.getElementById("mensaje");
    if (!btn) return;

    var label = $(".btn-label", btn);
    var icon = $("use", btn);
    var timer = null;

    function setState(state, text, iconId) {
      btn.classList.toggle("is-done", state === "done");
      btn.classList.toggle("is-error", state === "error");
      if (label) label.textContent = text;
      if (icon) icon.setAttribute("href", "#" + iconId);
    }

    btn.addEventListener("click", function () {
      if (timer) { clearTimeout(timer); timer = null; }

      function finish(ok) {
        setState(
          ok ? "done" : "error",
          ok ? "¡Mensaje copiado!" : "Selecciona y copia el mensaje",
          ok ? "i-check" : "i-x"
        );
        btn.setAttribute("aria-live", "polite");
        if (!ok && box) {
          box.focus();
          box.select();
          box.setSelectionRange(0, box.value.length);
        }
        timer = setTimeout(function () {
          setState("idle", "Copiar mensaje", "i-copy");
          timer = null;
        }, 2600);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(texto).then(
          function () { finish(true); },
          function () { finish(legacyCopy(texto)); }
        );
      } else {
        finish(legacyCopy(texto));
      }
    });
  }

  /* ========================================================================
     5. WhatsApp #2: funciona una sola vez; después el botón queda inhabilitado
     ======================================================================== */
  function readWa2Uses() {
    try {
      var n = parseInt(window.localStorage.getItem(STR.WA2_USES_KEY), 10);
      return isFinite(n) && n > 0 ? n : 0;
    } catch (e) { return 0; }
  }

  function writeWa2Uses(n) {
    try { window.localStorage.setItem(STR.WA2_USES_KEY, String(n)); } catch (e) {}
  }

  function initWa2Limit() {
    var wa2 = document.getElementById("wa2");
    if (!wa2) return;
    var note = document.getElementById("wa2Note");
    var limit = STR.WA2_LIMIT;
    var uses = readWa2Uses();

    function markBroken() {
      wa2.removeAttribute("href");
      wa2.removeAttribute("target");
      wa2.removeAttribute("rel");
      wa2.setAttribute("role", "link");
      wa2.setAttribute("tabindex", "0");
      wa2.setAttribute("aria-disabled", "true");
      wa2.classList.add("is-broken");
      var small = $(".wa-txt small", wa2);
      if (small) small.textContent = "No disponible";
      if (note) note.hidden = false;
    }

    function blocked() {
      wa2.classList.remove("is-shake");
      void wa2.offsetWidth; // reinicia la animación
      wa2.classList.add("is-shake");
      setTimeout(function () { wa2.classList.remove("is-shake"); }, 600);
      if (note) {
        note.classList.remove("is-flash");
        void note.offsetWidth;
        note.classList.add("is-flash");
        setTimeout(function () { note.classList.remove("is-flash"); }, 900);
      }
    }

    function useOnce() {
      uses += 1;
      writeWa2Uses(uses);
      // El único clic permitido todavía abre WhatsApp; el botón se rompe justo después
      if (uses >= limit) setTimeout(markBroken, 150);
    }

    if (uses >= limit) markBroken();

    wa2.addEventListener("click", function (e) {
      if (uses >= limit) {
        e.preventDefault();
        blocked();
        return;
      }
      useOnce();
    });

    // Clic con la rueda del ratón: también cuenta como uso
    wa2.addEventListener("auxclick", function (e) {
      if (e.button !== 1) return;
      if (uses >= limit) {
        e.preventDefault();
        blocked();
        return;
      }
      useOnce();
    });

    wa2.addEventListener("keydown", function (e) {
      if (uses < limit) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        blocked();
      }
    });
  }

  /* ========================================================================
     6. Detalles visuales
     ======================================================================== */
  function seedStars(container, count) {
    if (!container) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var star = document.createElement("span");
      var size = (Math.random() * 1.7 + 0.8).toFixed(2);
      star.className = "star";
      star.style.left = (Math.random() * 100).toFixed(2) + "%";
      star.style.top = (Math.random() * 100).toFixed(2) + "%";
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
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.05 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ========================================================================
     7. Arranque
     ======================================================================== */
  function init() {
    var order = resolveOrder();
    var texto = render(order);

    if (texto != null) {
      initCopy(texto);
      initWa2Limit();
    }

    initReveal();
    seedStars(document.getElementById("bgStars"), 70);
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
