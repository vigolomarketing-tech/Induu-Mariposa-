// Lógica de la web. El contenido vive en data.js (CONFIG).
(function () {
  const C = CONFIG, $ = (s) => document.querySelector(s);
  const money = (n) => "$ " + Number(n).toLocaleString("es-AR");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wa = (txt) => `https://wa.me/${C.contacto.whatsapp}?text=${encodeURIComponent(txt)}`;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  // colores desde CONFIG
  const r = document.documentElement.style, col = C.colores;
  r.setProperty("--p", col.primario); r.setProperty("--s", col.secundario); r.setProperty("--a", col.acento); r.setProperty("--bg", col.fondo); r.setProperty("--t", col.texto);

  let productos = store.get("indu_productos", null) || C.productos;
  let cart = store.get("indu_cart", []); // [{id, v, q}]
  let cat = "Todos", q = "";

  const find = (id) => productos.find((p) => p.id === id);

  // ---------- contacto ----------
  const k = C.contacto;
  ["heroWa", "dondeWa", "fabWa"].forEach((i) => ($("#" + i).href = wa(k.mensajeWhatsapp)));
  $("#dir").textContent = k.direccion; $("#mapa").src = k.mapsEmbed; $("#comoLlegar").href = k.mapsLink;
  $("#ig").href = k.instagram; $("#ig").textContent = `Seguinos en Instagram ${k.instagramUsuario} · ${k.seguidores} seguidores`;
  $("#fTel").href = "tel:" + k.telefono.replace(/[^+\d]/g, ""); $("#fTel").textContent = k.telefono;
  $("#fIg").href = k.instagram; $("#fIg").textContent = k.instagramUsuario;
  $("#anio").textContent = new Date().getFullYear();

  // ---------- menú ----------
  const nav = $("#nav"), burger = $("#burger");
  burger.onclick = () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
  nav.onclick = (e) => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } };

  // ---------- catálogo ----------
  const desde = (p) => Math.min(...p.variantes.map((v) => v.precio));
  function chips() {
    const cats = ["Todos", ...C.categorias.filter((c) => productos.some((p) => p.categoria === c))];
    $("#chips").innerHTML = cats.map((c) => `<button role="tab" class="${c === cat ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  }
  function grid() {
    const list = productos.filter((p) => (cat === "Todos" || p.categoria === cat) && (p.nombre + p.descripcion).toLowerCase().includes(q));
    $("#vacio").hidden = list.length > 0;
    $("#grid").innerHTML = list.map((p, i) => {
      const multi = p.variantes.length > 1;
      return `<article class="card ${p.agotado ? "agotado" : ""}" style="animation-delay:${Math.min(i, 8) * 50}ms" data-id="${esc(p.id)}">
        <img src="${esc(p.foto)}" width="900" height="1125" loading="lazy" alt="${esc(p.nombre)}">
        <div class="card-b"><h3>${esc(p.nombre)}</h3><p>${esc(p.descripcion)}</p>
        ${multi ? `<select aria-label="Elegí una opción">${p.variantes.map((v, j) => `<option value="${j}">${esc(v.nombre)} — ${money(v.precio)}</option>`).join("")}</select>` : ""}
        <div class="precio">${multi ? "Desde " : ""}${money(desde(p))}</div>
        <button class="btn btn-wa add" ${p.agotado ? "disabled" : ""}>${p.agotado ? "Sin stock" : "Agregar al pedido"}</button></div></article>`;
    }).join("");
  }
  function carousel() {
    $("#carousel").innerHTML = productos.filter((p) => p.destacado && !p.agotado).map((p) =>
      `<div class="slide" data-go="${esc(p.categoria)}"><img src="${esc(p.foto)}" width="900" height="1125" loading="lazy" alt="${esc(p.nombre)}"><div><b>${esc(p.nombre)}</b>${money(desde(p))}</div></div>`).join("");
  }
  $("#chips").onclick = (e) => { const b = e.target.closest("button"); if (b) { cat = b.dataset.c; chips(); grid(); } };
  $("#buscar").oninput = (e) => { q = e.target.value.trim().toLowerCase(); grid(); };
  $("#carousel").onclick = (e) => { const s = e.target.closest(".slide"); if (s) { cat = s.dataset.go; chips(); grid(); $("#catalogo").scrollIntoView(); } };
  const step = () => $("#carousel").clientWidth * 0.8;
  $("#prev").onclick = () => $("#carousel").scrollBy({ left: -step(), behavior: "smooth" });
  $("#next").onclick = () => $("#carousel").scrollBy({ left: step(), behavior: "smooth" });
  $("#grid").onclick = (e) => {
    if (!e.target.classList.contains("add")) return;
    const card = e.target.closest(".card"), sel = card.querySelector("select");
    add(card.dataset.id, sel ? +sel.value : 0);
  };

  // ---------- carrito ----------
  const save = () => store.set("indu_cart", cart);
  function add(id, v) {
    const it = cart.find((c) => c.id === id && c.v === v);
    it ? it.q++ : cart.push({ id, v, q: 1 });
    save(); renderCart();
    const f = $("#fabCart"); f.classList.remove("bump"); void f.offsetWidth; f.classList.add("bump");
  }
  const lines = () => cart.map((c) => { const p = find(c.id); return p && p.variantes[c.v] ? { c, p, v: p.variantes[c.v], q: c.q } : null; }).filter(Boolean);
  const total = () => lines().reduce((s, l) => s + l.v.precio * l.q, 0);

  function renderCart() {
    const L = lines(), n = L.reduce((s, l) => s + l.q, 0);
    $("#count").hidden = !n; $("#count").textContent = n;
    $("#checkout").hidden = !n;
    $("#items").innerHTML = n ? L.map((l, i) => `<div class="item"><img src="${esc(l.p.foto)}" alt="" width="64" height="64">
      <div><b>${esc(l.p.nombre)}</b><small>${l.p.variantes.length > 1 ? esc(l.v.nombre) + " · " : ""}${money(l.v.precio)}</small>
      <div class="qty"><button data-i="${i}" data-d="-1" aria-label="Quitar uno">−</button><b>${l.q}</b><button data-i="${i}" data-d="1" aria-label="Agregar uno">+</button></div></div>
      <b>${money(l.v.precio * l.q)}</b></div>`).join("") : `<p class="vacio-c">Todavía no agregaste nada. ¡Mirá el catálogo!</p>`;
    $("#total").textContent = money(total());
  }
  $("#items").onclick = (e) => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const it = lines()[+b.dataset.i].c;
    it.q += +b.dataset.d; if (it.q <= 0) cart.splice(cart.indexOf(it), 1);
    save(); renderCart();
  };

  const drawer = (el, open) => { el.classList.toggle("open", open); el.setAttribute("aria-hidden", !open); document.body.style.overflow = open ? "hidden" : ""; };
  document.querySelectorAll(".drawer").forEach((d) => d.addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) drawer(d, false); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".drawer.open").forEach((d) => drawer(d, false)); });
  $("#fabCart").onclick = () => drawer($("#drawer"), true);

  // entrega / pago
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

  // ---------- animaciones ----------
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  const tilt = $("#tilt"), arch = tilt.querySelector(".arch");
  const rot = (x, y) => (arch.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`);
  tilt.addEventListener("pointermove", (e) => { const b = tilt.getBoundingClientRect(); rot((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5); });
  tilt.addEventListener("pointerleave", () => rot(0, 0));
  window.addEventListener("deviceorientation", (e) => { if (e.gamma != null) rot(Math.max(-1, Math.min(1, e.gamma / 40)) / 2, 0); });

  // ---------- panel de administración ----------
  // Demo: guarda en este navegador (localStorage). Para uso real conectar Supabase.
  const A = $("#adminBody");
  const persist = () => { if (!store.set("indu_productos", productos)) alert("No hay espacio para guardar: usá fotos más livianas."); refresh(); };
  function refresh() { chips(); grid(); carousel(); renderCart(); }
  const resize = (file) => new Promise((ok) => {
    const rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 800 / im.width), c = document.createElement("canvas"); c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", 0.8)); }; im.src = rd.result; };
    rd.readAsDataURL(file);
  });
  function login() {
    A.innerHTML = `<form class="adm" id="lg"><p>Ingresá la clave para editar precios, fotos y stock.</p><input type="password" id="clave" placeholder="Clave" aria-label="Clave" autocomplete="current-password"><button class="btn btn-wa">Entrar</button></form>`;
    $("#lg").onsubmit = (e) => { e.preventDefault(); $("#clave").value === C.negocio.claveAdmin ? panel() : alert("Clave incorrecta"); };
  }
  function panel() {
    A.innerHTML = `<div class="adm"><p class="aviso">Los cambios se guardan en este dispositivo. Tocá una foto para cambiarla.</p>
      <div class="adm-row"><button class="btn btn-wa" id="nuevo">+ Nuevo producto</button><button class="btn btn-ghost" id="reset">Restablecer catálogo</button></div>
      ${productos.map((p, i) => `<div class="adm-p" data-i="${i}"><div class="adm-top">
        <label><img src="${esc(p.foto)}" alt="" width="80" height="100"><input type="file" accept="image/*" hidden data-f="foto"></label>
        <div><input data-f="nombre" value="${esc(p.nombre)}" aria-label="Nombre">
        <select data-f="categoria" aria-label="Categoría">${C.categorias.map((c) => `<option ${c === p.categoria ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div></div>
        ${p.variantes.map((v, j) => `<div class="adm-v"><input data-v="${j}" data-f="vn" value="${esc(v.nombre)}" aria-label="Opción"><input data-v="${j}" data-f="vp" type="number" min="0" value="${v.precio}" aria-label="Precio"></div>`).join("")}
        <div class="adm-row"><button class="btn btn-ghost" data-a="stock">${p.agotado ? "Marcar con stock" : "Marcar sin stock"}</button><button class="btn btn-ghost" data-a="dest">${p.destacado ? "Quitar de destacados" : "Destacar"}</button><button class="btn btn-ghost" data-a="del">Eliminar</button></div></div>`).join("")}</div>`;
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
