/* ==========================================================================
   STR Blox Fruits — robux.js
   Calculadora de Robux: contador personalizado, montos rápidos, tabla de
   precios y generación del pedido por WhatsApp #1 con numeración secuencial.
   ========================================================================== */
(function () {
  "use strict";

  var STR = window.STR;
  if (!STR) return;

  document.documentElement.classList.add("js");

  var RATE = STR.ROBUX_RATE;
  var MIN = STR.ROBUX_MIN;
  var MAX = STR.ROBUX_MAX;
  var STEP = 100;
  var DEFAULT_AMOUNT = 1000;
  var WA_BASE = "https://wa.me/" + STR.WHATSAPP[0];

  var state = { amount: DEFAULT_AMOUNT, pedido: null };

  var input, minus, plus, hint, quick, field, totalBox, sumTotal, sumBreak, sumAmount, sumRate, pedidoEl, wa, table;

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function priceOf(amount) { return STR.robuxPrice(amount); }
  function defaultHint() {
    return "Mínimo " + STR.formatNumber(MIN) + " y máximo " + STR.formatNumber(MAX) + " Robux.";
  }

  /* ========================================================================
     1. Mensaje y pedido
     ======================================================================== */
  function buildMessage(pedido, amount, price) {
    return [
      "Hola, quiero hacer un pedido de Robux en STR Blox Fruits.",
      "",
      "🧾 Pedido: " + pedido,
      "🎮 Producto: " + STR.formatRobux(amount),
      "💰 Precio: " + STR.formatCOP(price),
      "💳 Pago: Nequi",
      "",
      "Quedo atento, gracias."
    ].join("\n");
  }

  function orderUrl() {
    return WA_BASE + "?text=" + encodeURIComponent(buildMessage(state.pedido || "Por asignar", state.amount, priceOf(state.amount)));
  }

  // El número de pedido se asigna en el primer clic de WhatsApp y se reutiliza
  // mientras la cantidad no cambie.
  function ensureOrder() {
    if (state.pedido) return state.pedido;
    var amount = state.amount;
    var pedido = STR.nextOrderNumber();
    state.pedido = pedido;
    STR.saveLastOrder({
      pedido: pedido,
      id: "robux-" + amount,
      producto: STR.formatRobux(amount),
      precio: STR.formatCOP(priceOf(amount)),
      img: "",
      categoria: "Robux",
      ts: Date.now()
    });
    return pedido;
  }

  function resetOrder() { state.pedido = null; }

  /* ========================================================================
     2. Render dinámico (montos rápidos y tabla de precios)
     ======================================================================== */
  function renderQuick() {
    if (!quick) return;
    var html = "";
    STR.ROBUX_PRESETS.forEach(function (amount) {
      html += '<button type="button" class="rb-chip" data-amount="' + amount + '" aria-pressed="false">' +
        "<strong>" + STR.formatNumber(amount) + "</strong><em>Robux</em>" +
        "<small>" + STR.formatCOP(priceOf(amount)) + "</small></button>";
    });
    quick.innerHTML = html;
    quick.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest(".rb-chip") : null;
      if (!btn) return;
      setAmount(Number(btn.getAttribute("data-amount")));
    });
  }

  function renderTable() {
    if (!table) return;
    // Montos rápidos + dos referencias intermedias muy pedidas (1.500 y 2.500)
    var amounts = STR.ROBUX_PRESETS.slice();
    [1500, 2500].forEach(function (n) { if (amounts.indexOf(n) === -1) amounts.push(n); });
    amounts.sort(function (a, b) { return a - b; });

    var html = "";
    amounts.forEach(function (amount) {
      html += '<div class="rb-tr">' +
        '<span class="rb-td-amount"><i class="rb-dot" aria-hidden="true"></i>' + STR.formatRobux(amount) + "</span>" +
        '<span class="rb-td-calc">' + STR.formatNumber(amount) + " × " + RATE + " COP</span>" +
        '<span class="rb-td-price">' + STR.formatCOP(priceOf(amount)) + "</span>" +
        "</div>";
    });
    table.innerHTML = html;
  }

  /* ========================================================================
     3. Estado y pintado de la calculadora / resumen
     ======================================================================== */
  var prev = { ready: false, total: "", pedido: null };

  function pop(el) {
    if (!el) return;
    el.classList.remove("is-pop");
    void el.offsetWidth;
    el.classList.add("is-pop");
    setTimeout(function () { el.classList.remove("is-pop"); }, 400);
  }

  function setHint(text, isError) {
    if (hint) {
      hint.textContent = text;
      hint.classList.toggle("is-error", !!isError);
    }
    if (field) field.classList.toggle("is-error", !!isError);
  }

  function sync() {
    var valid = state.amount != null;

    if (totalBox) totalBox.classList.toggle("is-invalid", !valid);

    if (valid) {
      var price = priceOf(state.amount);
      sumTotal.textContent = STR.formatCOP(price);
      sumBreak.textContent = STR.formatRobux(state.amount) + " × " + RATE + " COP";
      sumAmount.textContent = STR.formatRobux(state.amount);
      sumRate.textContent = RATE + " COP";
    } else {
      sumTotal.textContent = "— COP";
      sumBreak.textContent = "Mínimo " + STR.formatRobux(MIN) + " por pedido";
      sumAmount.textContent = "—";
      sumRate.textContent = RATE + " COP";
    }

    if (minus) minus.disabled = !valid || state.amount <= MIN;
    if (plus) plus.disabled = !valid || state.amount >= MAX;

    if (quick) {
      $$(".rb-chip").forEach(function (chip) {
        var active = valid && Number(chip.getAttribute("data-amount")) === state.amount;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    pedidoEl.textContent = state.pedido || "Se asigna al pedir";
    pedidoEl.classList.toggle("is-pending", !state.pedido);

    if (wa) {
      if (valid) {
        wa.classList.remove("is-off");
        wa.removeAttribute("aria-disabled");
        wa.setAttribute("href", state.pedido ? orderUrl() : WA_BASE);
      } else {
        wa.classList.add("is-off");
        wa.setAttribute("aria-disabled", "true");
        wa.removeAttribute("href");
      }
    }

    if (prev.ready) {
      if (prev.total !== sumTotal.textContent) pop(sumTotal);
      if (prev.pedido !== state.pedido) pop(pedidoEl);
    }
    prev.ready = true;
    prev.total = sumTotal.textContent;
    prev.pedido = state.pedido;
  }

  function setAmount(n, opts) {
    opts = opts || {};
    n = Math.round(Number(n));
    if (!isFinite(n)) return;
    if (n > MAX) n = MAX;
    if (n < MIN) n = MIN;

    if (n !== state.amount) resetOrder();
    state.amount = n;
    if (opts.writeInput !== false && input) input.value = String(n);
    setHint(defaultHint(), false);
    sync();
  }

  /* ========================================================================
     4. Contador: botones −/+, campo personalizado y teclado
     ======================================================================== */
  function onStep(delta) {
    var base = state.amount == null ? DEFAULT_AMOUNT : state.amount;
    setAmount(base + delta);
  }

  function onInput() {
    var digits = input.value.replace(/\D/g, "");
    if (digits.length > 7) digits = digits.slice(0, 7);

    if (digits === "") {
      resetOrder();
      state.amount = null;
      setHint("Escribe una cantidad de Robux.", true);
      sync();
      return;
    }

    var n = parseInt(digits, 10);

    if (n > MAX) {
      if (state.amount !== MAX) resetOrder();
      state.amount = MAX;
      input.value = String(MAX);
      setHint("El máximo por pedido es " + STR.formatNumber(MAX) + " Robux. Ajustamos tu cantidad al máximo.", false);
      sync();
      return;
    }

    if (n < MIN) {
      resetOrder();
      state.amount = null;
      setHint("El mínimo por pedido es " + STR.formatNumber(MIN) + " Robux.", true);
      sync();
      return;
    }

    if (n !== state.amount) resetOrder();
    state.amount = n;
    setHint(defaultHint(), false);
    sync();
  }

  function onBlur() {
    var digits = input.value.replace(/\D/g, "");
    if (digits === "") {
      input.value = String(DEFAULT_AMOUNT);
      setAmount(DEFAULT_AMOUNT);
      return;
    }
    var n = parseInt(digits, 10);
    // Bajo el mínimo se mantiene el error visible: el botón de WhatsApp sigue apagado
    if (n < MIN) return;
    if (n > MAX) n = MAX;
    input.value = String(n);
    setHint(defaultHint(), false);
    if (state.amount !== n) {
      state.amount = n;
      resetOrder();
      sync();
    }
  }

  function onInputKeydown(e) {
    if (e.key === "Enter") { e.preventDefault(); input.blur(); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); onStep(STEP); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); onStep(-STEP); return; }
    if (e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault();
  }

  /* ========================================================================
     5. Pedido por WhatsApp #1
     ======================================================================== */
  function onOrder(e) {
    e.preventDefault();

    if (state.amount == null) {
      if (wa) {
        wa.classList.remove("is-shake");
        void wa.offsetWidth;
        wa.classList.add("is-shake");
        setTimeout(function () { wa.classList.remove("is-shake"); }, 560);
      }
      if (input) input.focus();
      return;
    }

    ensureOrder();
    sync();
    window.open(orderUrl(), "_blank", "noopener");
  }

  function onWaAux(e) {
    if (e.button === 1) onOrder(e);
  }

  /* ========================================================================
     6. Detalles visuales
     ======================================================================== */
  function seedCoins() {
    var bg = document.getElementById("rbBg");
    if (!bg) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 14; i++) {
      var bit = document.createElement("span");
      bit.className = "rb-bit" + (i % 3 === 0 ? " is-gold" : "");
      bit.style.setProperty("--x", (Math.random() * 100).toFixed(2) + "%");
      bit.style.setProperty("--s", Math.round(Math.random() * 26 + 16) + "px");
      bit.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
      bit.style.setProperty("--spin", (Math.random() * 220 - 110).toFixed(0) + "deg");
      bit.style.setProperty("--dur", (Math.random() * 16 + 22).toFixed(1) + "s");
      bit.style.setProperty("--delay", (-Math.random() * 38).toFixed(1) + "s");
      bit.style.setProperty("--o", (Math.random() * 0.12 + 0.1).toFixed(2));
      frag.appendChild(bit);
    }
    bg.appendChild(frag);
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
    input = document.getElementById("rbAmount");
    minus = document.getElementById("rbMinus");
    plus = document.getElementById("rbPlus");
    hint = document.getElementById("rbHint");
    quick = document.getElementById("rbQuick");
    field = input ? input.closest(".rb-field") : null;
    totalBox = $(".rb-total");
    sumTotal = document.getElementById("rbSumTotal");
    sumBreak = document.getElementById("rbSumBreak");
    sumAmount = document.getElementById("rbSumAmount");
    sumRate = document.getElementById("rbSumRate");
    pedidoEl = document.getElementById("rbPedido");
    wa = document.getElementById("rbWa");
    table = document.getElementById("rbTable");

    if (!input || !sumTotal || !sumBreak || !sumAmount || !pedidoEl || !wa) return;

    renderQuick();
    renderTable();

    input.value = String(state.amount);
    input.addEventListener("input", onInput);
    input.addEventListener("blur", onBlur);
    input.addEventListener("keydown", onInputKeydown);
    input.addEventListener("focus", function () {
      setTimeout(function () { try { input.select(); } catch (e) {} }, 0);
    });
    // Un clic sencillo selecciona todo el monto para reemplazarlo directo
    input.addEventListener("mouseup", function () {
      setTimeout(function () {
        try { if (input.selectionStart === input.selectionEnd) input.select(); } catch (e) {}
      }, 0);
    });

    if (minus) minus.addEventListener("click", function () { onStep(-STEP); });
    if (plus) plus.addEventListener("click", function () { onStep(STEP); });

    wa.addEventListener("click", onOrder);
    wa.addEventListener("auxclick", onWaAux);

    setHint(defaultHint(), false);
    sync();
    initReveal();
    seedCoins();
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
