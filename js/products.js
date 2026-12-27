/* ==========================================================================
   STR Blox Fruits — Catálogo oficial
   Fuente única de productos, precios, categorías, tarifa de Robux y
   numeración de pedidos. Se usa en index.html, confirmar.html y robux.html.
   ========================================================================== */
(function () {
  "use strict";

  var WHATSAPP = ["573004807548", "573502361530"];

  var WA2_USES_KEY = "str_wa2_usos";     // usos acumulados del botón de WhatsApp #2
  var WA2_LIMIT = 1;                     // el botón de WhatsApp #2 funciona 1 sola vez; después se daña

  var ROBUX_RATE = 36;                   // COP por cada Robux (1.000 Robux = 36.000 COP)
  var ROBUX_MIN = 100;                   // cantidad mínima por pedido
  var ROBUX_MAX = 100000;                // cantidad máxima por pedido
  var ROBUX_PRESETS = [100, 200, 500, 1000, 2000, 3000, 5000, 10000]; // montos rápidos del panel

  var ORDER_KEY = "str_pedido";          // contador secuencial (STR-00001, STR-00002, ...)
  var LAST_ORDER_KEY = "str_ultimo_pedido"; // último pedido generado

  var CATEGORIES = {
    fisicas: { id: "fisicas", title: "Frutas Físicas", noun: "frutas", suffix: " Física" },
    permanentes: { id: "permanentes", title: "Frutas Permanentes", noun: "frutas", suffix: " Permanente" },
    skins: { id: "skins", title: "Skins", noun: "skins", suffix: "" },
    gamepass: { id: "gamepass", title: "Gamepasses", noun: "gamepasses", suffix: "" }
  };

  /* ------------------------------------------------------------------------
     Catálogo
     cat      → categoría (fisicas | permanentes | skins | gamepass)
     price    → precio en COP (null = no disponible)
     img      → ruta dentro de /img (se conservan los nombres originales)
     kw       → palabras clave extra para el buscador
     ------------------------------------------------------------------------ */
  var PRODUCTS = [
    /* ===================== 1. FRUTAS FÍSICAS (26) ===================== */
    { id: "fisica-dragon", cat: "fisicas", name: "Dragon East", price: 80000, img: "img/dragon.png" },
    { id: "fisica-dragon-west", cat: "fisicas", name: "Dragon West", price: 85000, img: "img/dragon_west.png" },
    { id: "fisica-control", cat: "fisicas", name: "Control", price: 12000, img: "img/control.png" },
    { id: "fisica-kitsune", cat: "fisicas", name: "Kitsune", price: 22000, img: "img/kitsune.png" },
    { id: "fisica-yeti", cat: "fisicas", name: "Yeti", price: 13000, img: "img/yeti.png" },
    { id: "fisica-tiger", cat: "fisicas", name: "Tiger", price: 13000, img: "img/tiger.png" },
    { id: "fisica-spirit", cat: "fisicas", name: "Spirit", price: 6000, img: "img/spirit.png" },
    { id: "fisica-gas", cat: "fisicas", name: "Gas", price: 12000, img: "img/gas.png" },
    { id: "fisica-venom", cat: "fisicas", name: "Venom", price: 13000, img: "img/venom.png" },
    { id: "fisica-magnet", cat: "fisicas", name: "Magnet", price: 18000, img: "img/magnet.png" },
    { id: "fisica-shadow", cat: "fisicas", name: "Shadow", price: 6000, img: "img/shadow.png" },
    { id: "fisica-dough", cat: "fisicas", name: "Dough", price: 8000, img: "img/dough.png" },
    { id: "fisica-trex", cat: "fisicas", name: "T-Rex", price: 6000, img: "img/trex.png", kw: "trex rex dinosaurio" },
    { id: "fisica-mammoth", cat: "fisicas", name: "Mammoth", price: 6000, img: "img/mammoth.png" },
    { id: "fisica-gravity", cat: "fisicas", name: "Gravity", price: 7000, img: "img/gravity.png" },
    { id: "fisica-blizzard", cat: "fisicas", name: "Blizzard", price: 7000, img: "img/blizzard.png" },
    { id: "fisica-pain", cat: "fisicas", name: "Pain", price: 6000, img: "img/pain.png" },
    { id: "fisica-lightning", cat: "fisicas", name: "Rumble", price: 10000, img: "img/lightning.png", kw: "lightning rayo electricidad" },
    { id: "fisica-portal", cat: "fisicas", name: "Portal", price: 6000, img: "img/portal.png" },
    { id: "fisica-phoenix", cat: "fisicas", name: "Phoenix", price: 4000, img: "img/phoenix.png" },
    { id: "fisica-sound", cat: "fisicas", name: "Sound", price: 4000, img: "img/sound.png" },
    { id: "fisica-spider", cat: "fisicas", name: "Spider", price: 3000, img: "img/spider.png" },
    { id: "fisica-creation", cat: "fisicas", name: "Creation", price: 3000, img: "img/creation.png" },
    { id: "fisica-love", cat: "fisicas", name: "Love", price: 3000, img: "img/love.png" },
    { id: "fisica-buddha", cat: "fisicas", name: "Buddha", price: 6000, img: "img/buddha.png" },
    { id: "fisica-quake", cat: "fisicas", name: "Quake", price: 3000, img: "img/quake.png" },

    /* ===================== 2. FRUTAS PERMANENTES (41) ===================== */
    { id: "permanente-dragon", cat: "permanentes", name: "Dragon", price: 130000, img: "img/dragon.png" },
    { id: "permanente-control", cat: "permanentes", name: "Control", price: 110000, img: "img/control.png" },
    { id: "permanente-kitsune", cat: "permanentes", name: "Kitsune", price: 110000, img: "img/kitsune.png" },
    { id: "permanente-venom", cat: "permanentes", name: "Venom", price: 100000, img: "img/venom.png" },
    { id: "permanente-magnet", cat: "permanentes", name: "Magnet", price: 95000, img: "img/magnet.png" },
    { id: "permanente-yeti", cat: "permanentes", name: "Yeti", price: 85000, img: "img/yeti.png" },
    { id: "permanente-tiger", cat: "permanentes", name: "Tiger", price: 85000, img: "img/tiger.png" },
    { id: "permanente-spirit", cat: "permanentes", name: "Spirit", price: 75000, img: "img/spirit.png" },
    { id: "permanente-gas", cat: "permanentes", name: "Gas", price: 75000, img: "img/gas.png" },
    { id: "permanente-shadow", cat: "permanentes", name: "Shadow", price: 70000, img: "img/shadow.png" },
    { id: "permanente-dough", cat: "permanentes", name: "Dough", price: 70000, img: "img/dough.png" },
    { id: "permanente-trex", cat: "permanentes", name: "T-Rex", price: 70000, img: "img/trex.png", kw: "trex rex dinosaurio" },
    { id: "permanente-mammoth", cat: "permanentes", name: "Mammoth", price: 68000, img: "img/mammoth.png" },
    { id: "permanente-gravity", cat: "permanentes", name: "Gravity", price: 68000, img: "img/gravity.png" },
    { id: "permanente-blizzard", cat: "permanentes", name: "Blizzard", price: 68000, img: "img/blizzard.png" },
    { id: "permanente-pain", cat: "permanentes", name: "Pain", price: 68000, img: "img/pain.png" },
    { id: "permanente-lightning", cat: "permanentes", name: "Rumble", price: 65000, img: "img/lightning.png", kw: "lightning rayo electricidad" },
    { id: "permanente-phoenix", cat: "permanentes", name: "Phoenix", price: 65000, img: "img/phoenix.png" },
    { id: "permanente-sound", cat: "permanentes", name: "Sound", price: 63000, img: "img/sound.png" },
    { id: "permanente-portal", cat: "permanentes", name: "Portal", price: 60000, img: "img/portal.png" },
    { id: "permanente-spider", cat: "permanentes", name: "Spider", price: 60000, img: "img/spider.png" },
    { id: "permanente-creation", cat: "permanentes", name: "Creation", price: 55000, img: "img/creation.png" },
    { id: "permanente-love", cat: "permanentes", name: "Love", price: 53000, img: "img/love.png" },
    { id: "permanente-buddha", cat: "permanentes", name: "Buddha", price: 50000, img: "img/buddha.png" },
    { id: "permanente-quake", cat: "permanentes", name: "Quake", price: 48000, img: "img/quake.png" },
    { id: "permanente-magma", cat: "permanentes", name: "Magma", price: 45000, img: "img/magma.png" },
    { id: "permanente-ghost", cat: "permanentes", name: "Ghost", price: 43000, img: "img/ghost.png" },
    { id: "permanente-rubber", cat: "permanentes", name: "Rubber", price: 42000, img: "img/rubber.png" },
    { id: "permanente-light", cat: "permanentes", name: "Light", price: 38000, img: "img/light.png" },
    { id: "permanente-diamond", cat: "permanentes", name: "Diamond", price: 36000, img: "img/diamond.png" },
    { id: "permanente-eagle", cat: "permanentes", name: "Eagle", price: 35000, img: "img/eagle.png" },
    { id: "permanente-dark", cat: "permanentes", name: "Dark", price: 35000, img: "img/dark.png" },
    { id: "permanente-sand", cat: "permanentes", name: "Sand", price: 32000, img: "img/sand.png" },
    { id: "permanente-flame", cat: "permanentes", name: "Flame", price: 28000, img: "img/flame.png" },
    { id: "permanente-spike", cat: "permanentes", name: "Spike", price: 25000, img: "img/spike.png" },
    { id: "permanente-smoke", cat: "permanentes", name: "Smoke", price: 20000, img: "img/smoke.png" },
    { id: "permanente-bomb", cat: "permanentes", name: "Bomb", price: 18000, img: "img/bomb.png" },
    { id: "permanente-spring", cat: "permanentes", name: "Spring", price: 16000, img: "img/spring.png" },
    { id: "permanente-blade", cat: "permanentes", name: "Blade", price: 14000, img: "img/blade.png" },
    { id: "permanente-spin", cat: "permanentes", name: "Spin", price: 12000, img: "img/spin.png" },
    { id: "permanente-rocket", cat: "permanentes", name: "Rocket", price: 7000, img: "img/rocket.png" },

    /* ===================== 3. SKINS (40) ===================== */
    { id: "skin-eclipse", cat: "skins", name: "Eclipse", price: 4500000, img: "img/Eclipse.png", available: false, note: "Por encargo: se puede conseguir en 15 días (no asegurado)" },
    { id: "skin-galaxy-kitsune", cat: "skins", name: "Galaxy Kitsune", price: 350000, img: "img/galaxy_kitsune.png" },
    { id: "skin-frostbound", cat: "skins", name: "Frostbound", price: 300000, img: "img/Frostbound_North_Dragon.png" },
    { id: "skin-crimson-kitsune", cat: "skins", name: "Crimson Kitsune", price: 280000, img: "img/crimson_kitsune.png" },
    { id: "skin-parrot-eagle", cat: "skins", name: "Parrot Eagle", price: 280000, img: "img/Parrot_Eagle.png" },
    { id: "skin-ember-dragon", cat: "skins", name: "Ember Dragon", price: 215000, img: "img/ember_dragon.png" },
    { id: "skin-purple-lightning", cat: "skins", name: "Purple Lightning", price: 170000, img: "img/purple_lightning.png", kw: "rayo" },
    { id: "skin-ravenous-venom", cat: "skins", name: "Ravenous Venom", price: 130000, img: "img/Ravenous_Venom.png" },
    { id: "skin-red-lightning", cat: "skins", name: "Red Lightning", price: 110000, img: "img/red_lightning.png", kw: "rayo" },
    { id: "skin-arcsteel-magnet", cat: "skins", name: "Arcsteel Magnet", price: 90000, img: "img/Arcsteel_Magnet.png" },
    { id: "skin-runic-fiend", cat: "skins", name: "Runic Fiend", price: 85000, img: "img/Runic_Fiend.png" },
    { id: "skin-super-spirit-pain", cat: "skins", name: "Super Spirit Pain", price: 85000, img: "img/Super_Spiritl_Pain.png" },
    { id: "skin-divine-portal", cat: "skins", name: "Divine Portal", price: 80000, img: "img/divine_portal.png" },
    { id: "skin-snow-leopard", cat: "skins", name: "Snow Leopard", price: 63000, img: "img/Snow_Leopard.png" },
    { id: "skin-yellow-lightning", cat: "skins", name: "Yellow Lightning", price: 45000, img: "img/yellow_lightning.png", kw: "rayo" },
    { id: "skin-fiend", cat: "skins", name: "Fiend", price: 45000, img: "img/Fiend.png" },
    { id: "skin-sadness-pain", cat: "skins", name: "Sadness Pain", price: 45000, img: "img/sadness_pain.png" },
    { id: "skin-werewolf", cat: "skins", name: "Werewolf", price: 43000, img: "img/werewolf.png", kw: "hombre lobo" },
    { id: "skin-azura-bomb", cat: "skins", name: "Azura Bomb", price: 38000, img: "img/Azura_Bomb.png" },
    { id: "skin-matrix-eagle", cat: "skins", name: "Matrix Eagle", price: 35000, img: "img/Matrix_Eagle.png" },
    { id: "skin-celestial-pain", cat: "skins", name: "Celestial Pain", price: 35000, img: "img/celestial_pain.png" },
    { id: "skin-frustration-pain", cat: "skins", name: "Frustration Pain", price: 35000, img: "img/frustration_pain.png" },
    { id: "skin-nuclear-bomb", cat: "skins", name: "Nuclear Bomb", price: 30000, img: "img/Nuclear_Bomb.png" },
    { id: "skin-portal-daydream", cat: "skins", name: "Portal Daydream", price: 30000, img: "img/Portal_Daydream.png" },
    { id: "skin-green-lightning", cat: "skins", name: "Green Lightning", price: 28000, img: "img/green_lightning.png", kw: "rayo" },
    { id: "skin-thermite-bomb", cat: "skins", name: "Thermite Bomb", price: 28000, img: "img/Thermite_bomb.png" },
    { id: "skin-rose-quartz-diamond", cat: "skins", name: "Rose Quartz Diamond", price: 25000, img: "img/Rose_Quartz_Diamond.png" },
    { id: "skin-emerald-diamond", cat: "skins", name: "Emerald Diamond", price: 23000, img: "img/Emerald_Diamond.png" },
    { id: "skin-starlight-gravity", cat: "skins", name: "Starlight Gravity", price: 23000, img: "img/Starlight_Gravity.png" },
    { id: "skin-moonstone-ice", cat: "skins", name: "Moonstone Ice", price: 18000, img: "img/Moonstone_Ice.png" },
    { id: "skin-ruby-diamond", cat: "skins", name: "Ruby Diamond", price: 18000, img: "img/Ruby_diamond.png" },
    { id: "skin-torment-pain", cat: "skins", name: "Torment Pain", price: 18000, img: "img/torment_pain.png" },
    { id: "skin-requiem-eagle", cat: "skins", name: "Requiem Eagle", price: 15000, img: "img/Requiem_Eagle.png" },
    { id: "skin-scarlet-ghost", cat: "skins", name: "Scarlet Ghost", price: 15000, img: "img/Scarlet_Ghost.png" },
    { id: "skin-sundown-dark", cat: "skins", name: "Sundown Dark", price: 15000, img: "img/Sundown_Dark.png" },
    { id: "skin-bluesteel-rocket", cat: "skins", name: "Bluesteel Rocket", price: 13000, img: "img/Bluesteel_Rocket.png" },
    { id: "skin-topaz-diamond", cat: "skins", name: "Topaz Diamond", price: 12000, img: "img/Topaz diamond.png" },
    { id: "skin-glacier-eagle", cat: "skins", name: "Glacier Eagle", price: 10000, img: "img/Glacier_Eagle.png" },
    { id: "skin-lime-blade", cat: "skins", name: "Lime Blade", price: 8000, img: "img/Lime_Blade.png" },
    { id: "skin-celebration-bomb", cat: "skins", name: "Celebration Bomb", price: 6000, img: "img/Celebration_Bomb.png" },

    /* ===================== 4. GAMEPASSES (7) ===================== */
    { id: "gamepass-x2-money", cat: "gamepass", name: "x2 Money", price: 16000, img: "img/2xmoney.png", kw: "2x dinero doble double" },
    { id: "gamepass-x2-mastery", cat: "gamepass", name: "x2 Mastery", price: 16000, img: "img/2xmastery.png", kw: "2x maestria doble double" },
    { id: "gamepass-fruit-storage", cat: "gamepass", name: "Fruit Storage", price: 15000, img: "img/fruitstorage.png", kw: "almacenamiento" },
    { id: "gamepass-x2-drops", cat: "gamepass", name: "x2 Drops", price: 13000, img: "img/2xdrops.png", kw: "2x drops drops doble double" },
    { id: "gamepass-fast-boats", cat: "gamepass", name: "Fast Boats", price: 13000, img: "img/fastboats.png", kw: "barcos rapidos" },
    { id: "gamepass-dark-blade", cat: "gamepass", name: "Dark Blade", price: 36000, img: "img/darkblade.png", kw: "espada" },
    { id: "gamepass-fruit-notifier", cat: "gamepass", name: "Fruit Notifier", price: 76000, img: "img/fruitnotifier.png", kw: "notificador" }
  ];

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */

  /** 95000 → "95.000 COP" */
  function formatCOP(value) {
    return formatNumber(value) + " COP";
  }

  /** 1500 → "1.500" (separador de miles colombiano) */
  function formatNumber(value) {
    return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  /** 1000 → "1.000 Robux" */
  function formatRobux(amount) {
    return formatNumber(amount) + " Robux";
  }

  /** Precio en COP de una cantidad de Robux: 1500 → 54000 */
  function robuxPrice(amount) {
    return Math.round(Number(amount) || 0) * ROBUX_RATE;
  }

  /** Nombre exacto del producto que viaja al pedido (ej: "Dragon Física"). */
  function orderName(product) {
    var cat = CATEGORIES[product.cat];
    return product.name + (cat && cat.suffix ? cat.suffix : "");
  }

  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  /** Rango visual de las skins según su precio (solo presentación). */
  function skinRarity(price) {
    if (price >= 100000) return { tier: "mitica", label: "Mítica" };
    if (price >= 45000) return { tier: "legendaria", label: "Legendaria" };
    if (price >= 28000) return { tier: "epica", label: "Épica" };
    return { tier: "rara", label: "Rara" };
  }

  /* ------------------------------------------------------------------------
     Numeración secuencial de pedidos: STR-00001, STR-00002, ...
     ------------------------------------------------------------------------ */
  var memoryCounter = 0;

  function readCounter() {
    var stored = 0;
    try {
      var raw = window.localStorage.getItem(ORDER_KEY);
      var n = parseInt(String(raw == null ? "" : raw).replace(/\D/g, ""), 10);
      if (isFinite(n) && n > 0) stored = n;
    } catch (e) { /* localStorage no disponible */ }
    return Math.max(stored, memoryCounter);
  }

  function formatOrder(n) {
    return "STR-" + String(n).padStart(5, "0");
  }

  function nextOrderNumber() {
    var n = readCounter() + 1;
    memoryCounter = n;
    try { window.localStorage.setItem(ORDER_KEY, String(n)); } catch (e) {}
    return formatOrder(n);
  }

  /** Mantiene el contador al día si llega un pedido con número mayor. */
  function syncCounter(n) {
    if (isFinite(n) && n > readCounter()) {
      memoryCounter = n;
      try { window.localStorage.setItem(ORDER_KEY, String(n)); } catch (e) {}
    }
  }

  function readLastOrder() {
    try {
      var raw = window.localStorage.getItem(LAST_ORDER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveLastOrder(order) {
    try { window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order)); } catch (e) {}
  }

  window.STR = {
    WHATSAPP: WHATSAPP,
    WA2_USES_KEY: WA2_USES_KEY,
    WA2_LIMIT: WA2_LIMIT,
    ROBUX_RATE: ROBUX_RATE,
    ROBUX_MIN: ROBUX_MIN,
    ROBUX_MAX: ROBUX_MAX,
    ROBUX_PRESETS: ROBUX_PRESETS,
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    ORDER_KEY: ORDER_KEY,
    LAST_ORDER_KEY: LAST_ORDER_KEY,
    DISCORD_URL: "https://discord.gg/JBsH2Ke46Y",
    formatCOP: formatCOP,
    formatNumber: formatNumber,
    formatRobux: formatRobux,
    robuxPrice: robuxPrice,
    orderName: orderName,
    byId: byId,
    skinRarity: skinRarity,
    formatOrder: formatOrder,
    nextOrderNumber: nextOrderNumber,
    syncCounter: syncCounter,
    readLastOrder: readLastOrder,
    saveLastOrder: saveLastOrder
  };
})();
