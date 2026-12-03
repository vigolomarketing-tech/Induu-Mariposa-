// Lógica de la web. El contenido vive en data.js (CONFIG).
(function () {
  const C = CONFIG, $ = (s) => document.querySelector(s);
  const money = (n) => "$ " + Number(n).toLocaleString("es-AR");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wa = (txt) => `https://wa.me/${C.contacto.whatsapp}?text=${encodeURIComponent(txt)}`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  let productos = store.get("indu_productos", null) || C.productos;
  let cart = store.get("indu_cart", []); // [{id, v, q}]
  let cat = "Todos", q = "";
  const find = (id) => productos.find((p) => p.id === id);
  const desde = (p) => Math.min(...p.variantes.map((v) => v.precio));

  // ---------- loader ----------
  const hideLoader = () => $("#loader").classList.add("off");
  addEventListener("load", () => setTimeout(hideLoader, 700));
  setTimeout(hideLoader, 2500);

  // ---------- contacto ----------
  const k = C.contacto;
  ["heroWa", "dondeWa", "fabWa"].forEach((i) => ($("#" + i).href = wa(k.mensajeWhatsapp)));
  $("#dir").textContent = k.direccion; $("#mapa").src = k.mapsEmbed; $("#comoLlegar").href = k.mapsLink;
  $("#ig").href = k.instagram; $("#ig").textContent = k.instagramUsuario; $("#seg").textContent = k.seguidores;
  $("#fTel").href = "tel:" + k.telefono.replace(/[^+\d]/g, ""); $("#fTel").textContent = k.telefono;
  $("#fIg").href = k.instagram; $("#fIg").textContent = k.instagramUsuario;
  $("#anio").textContent = new Date().getFullYear();

  // cinta
  const frases = ["Envío gratis en la zona", "Entregas con Didi en estaciones", "Bodys con puntilla", "Cosmética Amodil", "Pedidos por WhatsApp"];
  const tira = frases.map((f) => `<span>${f}<svg><use href="#mariposa"/></svg></span>`).join("");
  $("#marq").innerHTML = tira + tira + tira + tira;

  // ---------- menú ----------
  const nav = $("#nav"), burger = $("#burger");
  burger.onclick = () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
  nav.onclick = (e) => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } };

  // ---------- categorías (mosaico) ----------
  function bento() {
    $("#bento").innerHTML = C.categorias.map((c) => {
      const ps = productos.filter((p) => p.categoria === c); if (!ps.length) return "";
      return `<button class="tile" data-c="${esc(c)}"><img src="${esc(ps[0].foto)}" width="900" height="1125" loading="lazy" alt=""><span>${esc(c)}<small>${ps.length} ${ps.length === 1 ? "producto" : "productos"}</small></span></button>`;
    }).join("");
  }
  const irCat = (c) => { cat = c; chips(); grid(); $("#catalogo").scrollIntoView(); };
  $("#bento").onclick = (e) => { const t = e.target.closest(".tile"); if (t) irCat(t.dataset.c); };

  // ---------- catálogo ----------
  function chips() {
    const cats = ["Todos", ...C.categorias.filter((c) => productos.some((p) => p.categoria === c))];
    $("#chips").innerHTML = cats.map((c) => `<button role="tab" aria-selected="${c === cat}" class="${c === cat ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  }
  function grid() {
    const list = productos.filter((p) => (cat === "Todos" || p.categoria === cat) && (p.nombre + p.descripcion).toLowerCase().includes(q));
    $("#vacio").hidden = list.length > 0;
    $("#grid").innerHTML = list.map((p) => {
      const multi = p.variantes.length > 1;
      return `<div class="card ${p.agotado ? "agotado" : ""}" data-id="${esc(p.id)}"><div class="ph">
        <img src="${esc(p.foto)}" width="900" height="1125" loading="lazy" alt="${esc(p.nombre)}">
        ${p.agotado ? "" : `<button class="mas" data-add aria-label="${multi ? "Elegir opción de " : "Agregar "}${esc(p.nombre)}">+</button>`}</div>
        <h3>${esc(p.nombre)}</h3><p class="pr">${p.agotado ? "Sin stock" : (multi ? "Desde " : "") + money(desde(p))}</p></div>`;
    }).join("");
  }
  $("#chips").onclick = (e) => { const b = e.target.closest("button"); if (b) { cat = b.dataset.c; chips(); grid(); } };
  $("#buscar").oninput = (e) => { q = e.target.value.trim().toLowerCase(); grid(); };
  $("#grid").onclick = (e) => {
    const c = e.target.closest(".card"); if (!c) return;
    const p = find(c.dataset.id);
    if (e.target.closest("[data-add]") && p.variantes.length === 1) add(p.id, 0); else if (!p.agotado) openQV(p.id);
  };

  // ---------- carrusel 3D ----------
  const cf = $("#cf");
  function carousel() {
    cf.innerHTML = productos.filter((p) => p.destacado && !p.agotado).map((p) =>
      `<button class="cf-i" data-id="${esc(p.id)}"><img src="${esc(p.foto)}" width="900" height="1125" loading="lazy" alt="${esc(p.nombre)}"><b>${esc(p.nombre)}</b><span>${p.variantes.length > 1 ? "Desde " : ""}${money(desde(p))}</span></button>`).join("");
    const its = cf.querySelectorAll(".cf-i"), mid = its[Math.floor(its.length / 2)];
    if (mid) cf.scrollLeft = mid.getBoundingClientRect().left - cf.getBoundingClientRect().left + cf.scrollLeft - (cf.clientWidth - mid.offsetWidth) / 2;
    tiltCF();
  }
  let raf = 0;
  function tiltCF() {
    const mid = cf.getBoundingClientRect().left + cf.clientWidth / 2;
    cf.querySelectorAll(".cf-i").forEach((el) => {
      const b = el.getBoundingClientRect(), o = (b.left + b.width / 2 - mid) / b.width, a = Math.min(Math.abs(o), 2.2);
      el.style.transform = reduce ? "" : `translateZ(${-a * 70}px) rotateY(${Math.max(-60, Math.min(60, -o * 32))}deg) scale(${1 - a * 0.07})`;
      el.style.opacity = 1 - Math.min(a, 2) * 0.28;
    });
  }
  cf.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tiltCF); }, { passive: true });
  addEventListener("resize", tiltCF);
  const cfStep = () => (cf.querySelector(".cf-i")?.offsetWidth || 260);
  $("#prev").onclick = () => cf.scrollBy({ left: -cfStep(), behavior: "smooth" });
  $("#next").onclick = () => cf.scrollBy({ left: cfStep(), behavior: "smooth" });
  cf.onclick = (e) => { const i = e.target.closest(".cf-i"); if (i) openQV(i.dataset.id); };

  // ---------- mosaico instagram ----------
  $("#mosaic").innerHTML = [...productos, ...productos].slice(0, 6).map((p) =>
    `<a href="${esc(k.instagram)}" target="_blank" rel="noopener" aria-label="Ver ${esc(p.nombre)} en Instagram"><img src="${esc(p.foto)}" width="900" height="1125" loading="lazy" alt=""></a>`).join("");

  // ---------- paneles ----------
  const drawer = (el, open) => { el.classList.toggle("open", open); el.setAttribute("aria-hidden", !open); document.body.style.overflow = open ? "hidden" : ""; };
  document.querySelectorAll(".drawer").forEach((d) => d.addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) drawer(d, false); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".drawer.open").forEach((d) => drawer(d, false)); });
  $("#cartBtn").onclick = () => drawer($("#drawer"), true);

  // vista rápida
  let qvId = null, qvV = 0;
  function openQV(id) {
    const p = find(id); qvId = id; qvV = 0;
    $("#qvImg").src = p.foto; $("#qvImg").alt = p.nombre; $("#qvName").textContent = p.nombre; $("#qvDesc").textContent = p.descripcion;
    drawQV(); drawer($("#qv"), true);
  }
  function drawQV() {
    const p = find(qvId);
    $("#qvVars").innerHTML = p.variantes.length > 1 ? p.variantes.map((v, j) => `<button role="radio" aria-checked="${j === qvV}" class="${j === qvV ? "on" : ""}" data-j="${j}"><span>${esc(v.nombre)}</span><b>${money(v.precio)}</b></button>`).join("") : "";
    $("#qvPrecio").textContent = money(p.variantes[qvV].precio);
  }
  $("#qvVars").onclick = (e) => { const b = e.target.closest("button"); if (b) { qvV = +b.dataset.j; drawQV(); } };
  $("#qvAdd").onclick = () => { add(qvId, qvV); drawer($("#qv"), false); };

  // ---------- carrito ----------
  const save = () => store.set("indu_cart", cart);
  let tt;
  const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); };
  function add(id, v) {
    const it = cart.find((c) => c.id === id && c.v === v);
    it ? it.q++ : cart.push({ id, v, q: 1 });
    save(); renderCart(); toast("Agregado a tu pedido: " + find(id).nombre);
    const f = $("#cartBtn"); f.classList.remove("bump"); void f.offsetWidth; f.classList.add("bump");
  }
  const lines = () => cart.map((c) => { const p = find(c.id); return p && p.variantes[c.v] ? { c, p, v: p.variantes[c.v], q: c.q } : null; }).filter(Boolean);
  const total = () => lines().reduce((s, l) => s + l.v.precio * l.q, 0);
  function renderCart() {
    const L = lines(), n = L.reduce((s, l) => s + l.q, 0);
    $("#count").hidden = !n; $("#count").textContent = n;
    $("#checkout").hidden = !n;
    $("#items").innerHTML = n ? L.map((l, i) => `<div class="item"><img src="${esc(l.p.foto)}" alt="" width="70" height="70">
      <div><b>${esc(l.p.nombre)}</b><small>${l.p.variantes.length > 1 ? esc(l.v.nombre) + " · " : ""}${money(l.v.precio)}</small>
      <div class="qty"><button data-i="${i}" data-d="-1" aria-label="Quitar uno">−</button><b>${l.q}</b><button data-i="${i}" data-d="1" aria-label="Agregar uno">+</button></div></div>
      <b>${money(l.v.precio * l.q)}</b></div>`).join("") : `<p class="vacio-c">Tu pedido está vacío. Elegí algo del catálogo y se suma acá.</p>`;
    $("#total").textContent = money(total());
  }
  $("#items").onclick = (e) => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const it = lines()[+b.dataset.i].c;
    it.q += +b.dataset.d; if (it.q <= 0) cart.splice(cart.indexOf(it), 1);
    save(); renderCart();
  };

  $("#entrega").innerHTML = C.pedidos.entregas.map((e) => `<option value="${e.id}">${esc(e.nombre)}</option>`).join("");
  $("#pago").innerHTML = C.pedidos.formasDePago.map((p) => `<option>${esc(p)}</option>`).join("");
  const syncEntrega = () => {
    const e = C.pedidos.entregas.find((x) => x.id === $("#entrega").value);
    $("#lDir").hidden = !e.pideDireccion; $("#lEst").hidden = !e.pideEstacion;
    $("#lDir input").required = !!e.pideDireccion; $("#lEst input").required = !!e.pideEstacion;
  };
  $("#entrega").onchange = syncEntrega; syncEntrega();

  $("#checkout").onsubmit = (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target), e = C.pedidos.entregas.find((x) => x.id === f.get("entrega"));
    let m = "¡Hola! Quiero hacer este pedido:\n" + lines().map((l) =>
      `• ${l.q}x ${l.p.nombre}${l.p.variantes.length > 1 ? " (" + l.v.nombre + ")" : ""} — ${money(l.v.precio * l.q)}`).join("\n");
    m += `\nTotal: ${money(total())}\nEntrega: ${e.nombre}`;
    if (e.pideDireccion) m += `\nDirección: ${f.get("direccion")}`;
    if (e.pideEstacion) m += `\nEstación: ${f.get("estacion")}`;
    m += `\nPago: ${f.get("pago")}\nNombre: ${f.get("nombre")}`;
    if (f.get("notas")) m += `\nAclaraciones: ${f.get("notas")}`;
    window.open(wa(m), "_blank", "noopener");
  };

  // ---------- mariposa 3D del hero ----------
  const tilt = $("#tilt"), wings = tilt.querySelector(".wings");
  const rot = (x, y) => (wings.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`);
  if (!reduce) {
    tilt.addEventListener("pointermove", (e) => { const b = tilt.getBoundingClientRect(); rot((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5); });
    tilt.addEventListener("pointerleave", () => rot(0, 0));
    addEventListener("deviceorientation", (e) => { if (e.gamma != null) rot(Math.max(-1, Math.min(1, e.gamma / 40)) / 2, 0); });
  }

  // ---------- panel de administración ----------
  // Demo: guarda en este navegador (localStorage). Para uso real conectar Supabase.
  const A = $("#adminBody");
  function refresh() { bento(); chips(); grid(); carousel(); renderCart(); }
  const persist = () => { if (!store.set("indu_productos", productos)) alert("No hay espacio para guardar: usá fotos más livianas."); refresh(); };
  const resize = (file) => new Promise((ok) => {
    const rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 800 / im.width), c = document.createElement("canvas"); c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.8)); }; im.src = rd.result; };
    rd.readAsDataURL(file);
  });
  function login() {
    A.innerHTML = `<form class="adm" id="lg"><p>Ingresá la clave para editar precios, fotos y stock.</p><input type="password" id="clave" placeholder="Clave" aria-label="Clave" autocomplete="current-password"><button class="btn btn-main">Entrar</button></form>`;
    $("#lg").onsubmit = (e) => { e.preventDefault(); $("#clave").value === C.negocio.claveAdmin ? panel() : alert("Clave incorrecta"); };
  }
  function panel() {
    A.innerHTML = `<div class="adm"><p class="aviso">Los cambios se guardan en este dispositivo. Tocá una foto para cambiarla.</p>
      <div class="adm-row"><button class="btn btn-main" id="nuevo">Agregar producto</button><button class="btn btn-soft" id="reset">Restablecer catálogo</button></div>
      ${productos.map((p, i) => `<div class="adm-p" data-i="${i}"><div class="adm-top">
        <label><img src="${esc(p.foto)}" alt="Cambiar foto de ${esc(p.nombre)}" width="80" height="100"><input type="file" accept="image/*" hidden data-f="foto"></label>
        <div><input data-f="nombre" value="${esc(p.nombre)}" aria-label="Nombre">
        <select data-f="categoria" aria-label="Categoría">${C.categorias.map((c) => `<option ${c === p.categoria ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div></div>
        ${p.variantes.map((v, j) => `<div class="adm-v"><input data-v="${j}" data-f="vn" value="${esc(v.nombre)}" aria-label="Opción"><input data-v="${j}" data-f="vp" type="number" min="0" value="${v.precio}" aria-label="Precio"></div>`).join("")}
        <div class="adm-row"><button class="btn btn-soft" data-a="stock">${p.agotado ? "Marcar con stock" : "Marcar sin stock"}</button><button class="btn btn-soft" data-a="dest">${p.destacado ? "Quitar de destacados" : "Destacar"}</button><button class="btn btn-soft" data-a="del">Eliminar</button></div></div>`).join("")}</div>`;
  }
  A.onchange = async (e) => {
    const box = e.target.closest(".adm-p"); if (!box) return;
    const p = productos[+box.dataset.i], f = e.target.dataset.f;
    if (f === "foto") p.foto = await resize(e.target.files[0]);
    else if (f === "nombre") p.nombre = e.target.value;
    else if (f === "categoria") p.categoria = e.target.value;
    else if (f === "vn") p.variantes[+e.target.dataset.v].nombre = e.target.value;
    else if (f === "vp") p.variantes[+e.target.dataset.v].precio = Math.max(0, +e.target.value || 0);
    persist(); if (f === "foto") panel();
  };
  A.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "nuevo") { productos.unshift({ id: "p" + Date.now(), categoria: C.categorias[0], nombre: "Producto nuevo", descripcion: "", foto: "img/body-crema.webp", variantes: [{ nombre: "Único", precio: 0 }] }); persist(); panel(); return; }
    if (b.id === "reset") { if (confirm("¿Volver al catálogo original?")) { store.del("indu_productos"); productos = C.productos; refresh(); panel(); } return; }
    const box = b.closest(".adm-p"); if (!box) return;
    const i = +box.dataset.i, p = productos[i];
    if (b.dataset.a === "stock") p.agotado = !p.agotado;
    if (b.dataset.a === "dest") p.destacado = !p.destacado;
    if (b.dataset.a === "del") { if (!confirm("¿Eliminar este producto?")) return; productos.splice(i, 1); }
    persist(); panel();
  };
  $("#abrirAdmin").onclick = () => { login(); drawer($("#admin"), true); };
  if (location.hash === "#admin") $("#abrirAdmin").click();

  refresh();
})();
