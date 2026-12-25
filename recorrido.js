// Un pasillo en 3D hecho con CSS. El desplazamiento de la página mueve la cámara.
// Paradas: 0 = la entrada, 1..N = las fotos, N+1 = el árbol.

const $ = (id) => document.getElementById(id);
const escena = $("escena"), mundo = $("mundo"), plano = $("plano");
const N = MUSEO.obras.length, FIN = N + 1;
const nombre = (o, i) => o.titulo || `Foto ${i + 1}`;
const quieto = matchMedia("(prefers-reduced-motion: reduce)");

const crear = (clase, padre = mundo, etiqueta = "div") => {
  const el = document.createElement(etiqueta);
  el.className = clase;
  padre.append(el);
  return el;
};
const texto = (el, t) => { el.textContent = t; return el; };
const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const azar = (a, b) => a + Math.random() * (b - a);

/* ---------- Dibujos ---------- */
function dibujar(w, h, pintar) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  pintar(c.getContext("2d"), w, h);
  return c;
}
const url = (c) => `url(${c.toDataURL()})`;

function ramita(g, x, y, dx, dy, largo, claro) {
  g.strokeStyle = `hsl(${azar(146, 160)} ${azar(30, 48)}% ${claro}%)`;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + dx * largo, y + dy * largo);
  g.stroke();
}

function foco(g, x, y, r, color = "255,214,130") {
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, "#fffbe8");
  d.addColorStop(.18, `rgba(${color},.95)`);
  d.addColorStop(.4, `rgba(${color},.28)`);
  d.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = d;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

const nieve = url(dibujar(400, 400, (g) => {
  g.fillStyle = "#fff";
  for (let i = 0; i < 46; i++) {
    g.globalAlpha = azar(.4, .95);
    g.beginPath();
    g.arc(azar(5, 395), azar(5, 395), azar(1, 3.4), 0, 7);
    g.fill();
  }
}));

const parquet = url(dibujar(240, 240, (g) => {
  // Espiga: tablas de 80x20 en escalera, repetidas fuera del borde para que el mosaico cierre.
  const tabla = (x, y, w, h, t) => {
    g.fillStyle = `hsl(22 ${46 + t}% ${29 + t}%)`; g.fillRect(x, y, w, h);
    g.strokeStyle = "#2a120955"; g.strokeRect(x, y, w, h);
  };
  for (let f = -5; f < 14; f++) for (let c = -3; c < 4; c++) {
    const t = ((f % 12 + 12) * 7) % 5, x = f * 20 + c * 160 , y = f * 20;
    tabla(x, y, 80, 20, t);
    tabla(x + 80, y, 20, 80, (t + 3) % 6);
  }
}));

const guirnalda = url(dibujar(700, 180, (g, w) => {
  g.lineWidth = 2;
  const curva = (x) => 24 + 92 * (1 - (2 * x / w - 1) ** 2);
  for (let i = 0; i < 5200; i++) {
    const x = azar(0, w), a = azar(0, 7);
    ramita(g, x, curva(x) + azar(-13, 13), Math.cos(a), Math.sin(a), azar(9, 21), azar(13, 34));
  }
  for (let x = 20; x < w; x += 44) foco(g, x, curva(x) + azar(-9, 9), 26);
}));

const corona = dibujar(300, 300, (g) => {
  g.lineWidth = 2.2;
  for (let i = 0; i < 5200; i++) {
    const a = azar(0, 7), r = azar(84, 122), b = a + azar(-1, 2);
    ramita(g, 150 + Math.cos(a) * r, 150 + Math.sin(a) * r, Math.cos(b), Math.sin(b), azar(9, 22), azar(20, 44));
  }
  for (let i = 0; i < 16; i++) {
    const a = i * .3927 + azar(-.1, .1), r = azar(90, 116);
    g.fillStyle = "#c22f40";
    g.beginPath(); g.arc(150 + Math.cos(a) * r, 150 + Math.sin(a) * r, 8, 0, 7); g.fill();
  }
});

const ESTRELLA = `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#f7cf6d" d="M50 2l12 34 36 1-29 22 11 35-30-21-30 21 11-35L2 37l36-1z"/><path fill="#c98f2e" d="M50 2v54L38 36zM98 37L50 56l12-20zM80 94L50 56l19 3zM20 94l30-38v17zM2 37l48 19-19 3z"/></svg>`;

const BANDAS = 4;
function hacerArbol(padre) {
  const w = 760, h = 1000, luces = [];
  padre.append(dibujar(w, h, (g) => {
    g.fillStyle = "#3b2114"; g.fillRect(w / 2 - 24, h * .84, 48, h * .1);
    g.fillStyle = "#7a1a28"; g.fillRect(w / 2 - 88, h * .9, 176, h * .1);
    g.fillStyle = "#c79a4b"; g.fillRect(w / 2 - 88, h * .915, 176, 7); g.fillRect(w / 2 - 88, h * .982, 176, 7);
    g.lineWidth = 2.2;
    // De abajo hacia arriba, para que cada piso de ramas cubra al anterior.
    for (let piso = 0; piso < 46; piso++) {
      const v = 1 - piso / 46, y0 = h * (.05 + v * .76), medio = 14 + (w / 2 - 34) * v ** .92;
      for (let i = 0; i < 9 + v * 24; i++) {
        const fin = azar(-1, 1) * medio * azar(.82, 1.04), caida = h * .045 + Math.abs(fin) * .1;
        for (let k = 0; k < 1; k += .035) {
          const x = w / 2 + fin * k, y = y0 + caida * k * k, lado = Math.sign(fin);
          const luz = 11 + 21 * k + azar(-5, 6);
          ramita(g, x, y, lado * azar(k * 2 - 1, 1), azar(.1, 1), azar(8, 19), luz);
          ramita(g, x, y, lado * azar(.2, 1), azar(-.7, .1), azar(6, 14), luz + 4);
        }
        if (Math.random() < .13) luces.push([w / 2 + fin * .93, y0 + caida * .86, v]);
      }
    }
  }));
  for (let b = 0; b < BANDAS; b++) {
    const capa = dibujar(w, h, (g) => {
      for (const [x, y, v] of luces) {
        if (Math.min(BANDAS - 1, Math.floor((1 - v) * BANDAS)) === b) foco(g, x, y, azar(20, 34));
      }
    });
    capa.className = "luces";
    capa.style.setProperty("--n", b);
    padre.append(capa);
  }
  crear("estrella", padre).innerHTML = ESTRELLA;
}

/* ---------- Construcción ---------- */
const piezas = []; // cada pieza sabe colocarse a partir de las medidas actuales
const pieza = (clase, medir, padre) => {
  const el = crear(clase, padre);
  piezas.push([el, medir]);
  return el;
};
const nevar = (el) => { for (let i = 0; i < 2; i++) crear("nieve", el).style.backgroundImage = nieve; };

document.title = MUSEO.titulo;

const fachada = pieza("fachada", (m) => {
  const w = m.W * 3 + m.puertaW, h = m.H * 2.4, x = (w - m.puertaW) / 2, y = h / 2 + m.piso - m.puertaH, x2 = x + m.puertaW, y2 = h / 2 + m.piso;
  fachada.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x}px ${y}px, ${x2}px ${y}px, ${x2}px ${y2}px, ${x}px ${y2}px, ${x}px ${y}px)`;
  Object.assign(rotulo.style, { top: `${h / 2 - m.H / 2}px`, height: `${m.H / 2 + m.piso - m.puertaH - 26}px` });
  Object.assign(portal.style, { left: `${x - 18}px`, top: `${y - 18}px`, width: `${m.puertaW + 36}px`, height: `${m.puertaH + 18}px` });
  faroles.forEach((f, i) => Object.assign(f.style, { left: `${i ? x2 + 48 : x - 70}px`, top: `${y + m.puertaH * .3}px` }));
  return { w, h, z: 0 };
});
const portal = crear("portal", fachada);
const faroles = [crear("farol", fachada), crear("farol", fachada)];
const rotulo = crear("rotulo", fachada);
texto(crear("", rotulo, "h1"), MUSEO.titulo);
texto(crear("", rotulo, "p"), MUSEO.subtitulo);

const puertas = [-1, 1].map((lado) => {
  const p = pieza("puerta", (m) => {
    p.style.transformOrigin = lado < 0 ? "0 50%" : "100% 50%";
    return { w: m.puertaW / 2, h: m.puertaH, x: lado * m.puertaW / 4, y: m.piso - m.puertaH / 2, z: -1 };
  });
  const c = dibujar(300, 300, (g) => g.drawImage(corona, 0, 0));
  c.className = "corona";
  p.append(c);
  crear("pomo", p).style[lado < 0 ? "right" : "left"] = "7%";
  return p;
});
const sueloNieve = pieza("suelo-nieve", (m) => ({ w: m.W * 3, h: m.P * .95, y: m.piso, z: m.P * .475, giro: "rotateX(90deg)" }));

const muros = []; // muros[i] es la pared con la foto i+1
const tramos = [];
for (let i = 0; i <= N; i++) { // el último tramo es la sala del árbol
  const largo = (m) => (i < N ? m.S : m.sala) + 3; // 3px de traslape para que no se vea la unión
  const z = (m) => -(i * m.S + largo(m) / 2);
  const alto = (m) => m.piso - m.techo;
  const partes = [-1, 1].map((lado) => {
    const muro = pieza("muro", (m) => ({ w: largo(m), h: alto(m), x: lado * m.P, y: (m.piso + m.techo) / 2, z: z(m), giro: `rotateY(${-lado * 90}deg)` }));
    crear("zocalo", muro); crear("cornisa", muro);
    crear("guirnalda", muro).style.backgroundImage = guirnalda;
    return muro;
  });
  const piso = pieza("piso", (m) => ({ w: m.P * 2, h: largo(m), y: m.piso, z: z(m), giro: "rotateX(90deg)" }));
  piso.style.backgroundImage = parquet;
  const techo = pieza("techo", (m) => ({ w: m.P * 2, h: largo(m), y: m.techo, z: z(m), giro: "rotateX(-90deg)" }));
  nevar(crear("vidrio", techo));
  tramos.push([...partes, piso, techo]);
  if (i < N) colgar(MUSEO.obras[i], i, partes[i % 2]);
}

// El pasillo lejano: cuatro planos lisos y estirados. Las salas con detalle solo se dibujan cerca,
// porque dibujarlas todas a la vez agotaría la memoria de un celular.
const lejos = [
  ...[-1, 1].map((lado) => [pieza("muro", (m) => ({ w: 100, h: m.piso - m.techo, x: lado * (m.P + 3), y: (m.piso + m.techo) / 2, z: 0 })), `rotateY(${-lado * 90}deg) scaleX`]),
  [pieza("piso", (m) => ({ w: m.P * 2, h: 100, y: m.piso + 3, z: 0 })), "rotateX(90deg) scaleY"],
  [pieza("techo lejano", (m) => ({ w: m.P * 2, h: 100, y: m.techo - 3, z: 0 })), "rotateX(-90deg) scaleY"],
];
for (const [el] of lejos) {
  if (el.classList.contains("muro")) { crear("zocalo", el); crear("cornisa", el); }
  if (el.classList.contains("techo")) crear("vidrio", el);
}

function colgar(datos, i, muro) {
  const obra = crear(`obra ${["", "nogal", "fino"][i % 3]}`, muro, "article");
  piezas.push([obra, (m) => { obra.style.top = `${-m.H / 2 - m.techo}px`; }]);
  const marco = crear("marco", obra);
  crear("lampara", marco);
  const lienzo = crear("lienzo", marco);
  const proporcion = (r) => marco.style.setProperty("--r", r);
  proporcion([.8, 1.4, 1][i % 3]);

  const img = new Image();
  img.alt = nombre(datos, i);
  img.onload = () => { proporcion(img.naturalWidth / img.naturalHeight); ajustarTexto(obra); };
  img.onerror = () => img.replaceWith(texto(Object.assign(document.createElement("div"), { className: "hueco" }), `Guarda aquí tu foto: fotos/${datos.foto}`));
  lienzo.append(img);
  img.src = `fotos/${encodeURIComponent(datos.foto)}`;

  const placa = crear("placa", obra);
  placa.hidden = !(datos.titulo || datos.fecha || datos.texto);
  if (datos.titulo) texto(crear("", placa, "h2"), datos.titulo);
  if (datos.fecha) texto(crear("fecha", placa, "p"), datos.fecha);
  if (datos.texto) texto(crear("texto", placa, "p"), datos.texto);
  muros.push(muro);
}

// Una dedicatoria larga reduce su letra hasta caber en la pared; si ni así cabe, se desplaza por dentro.
function ajustarTexto(caja) {
  const placa = caja.querySelector(".placa") || caja;
  Object.assign(placa.style, { fontSize: "", maxHeight: "", overflowY: "" });
  const base = parseFloat(getComputedStyle(placa).fontSize);
  const estilo = getComputedStyle(caja);
  const libre = caja.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
  const enColumna = estilo.flexDirection === "column" && placa !== caja;
  const alto = enColumna ? libre - caja.firstElementChild.offsetHeight - parseFloat(estilo.rowGap) : libre;
  const cabe = () => placa.scrollHeight <= alto + 1;
  for (let t = base - .5; t >= 15 && !cabe(); t -= .5) placa.style.fontSize = `${t}px`;
  // En vertical, una carta larga puede bajar sobre la punta del árbol antes de tener que desplazarse.
  const tope = placa === caja && m.vertical ? m.H * .82 : alto;
  if (!cabe()) Object.assign(placa.style, { height: "auto", maxHeight: `${tope}px`, overflowY: "auto" });
}

const fondo = pieza("fondo", (m) => {
  const w = m.P * 1.3, h = (m.piso - m.techo) * .8;
  Object.assign(ventanal.style, { width: `${w}px`, height: `${h}px`, top: `${(m.piso - m.techo) * .1}px` });
  return { w: m.P * 2, h: m.piso - m.techo, y: (m.piso + m.techo) / 2, z: -(N * m.S + m.sala) };
});
const ventanal = crear("ventanal", fondo);
nevar(ventanal);

const arbol = pieza("arbol", (m) => ({ w: m.arbolH * .76, h: m.arbolH, y: m.piso - m.arbolH / 2 + m.H * .012, z: m.zArbol }));
hacerArbol(arbol);
// Cada foto cuelga del árbol como una esfera; al tocarla se vuelve a su cuadro.
// Las filas crecen hacia abajo (1, 2, 3...) y las esferas que sobran van a las filas más anchas.
const filas = Math.floor((Math.sqrt(8 * N + 1) - 1) / 2), sobran = N - filas * (filas + 1) / 2;
const lugares = [];
for (let f = 0; f < filas; f++) {
  const cuantas = f + 1 + (f >= filas - sobran ? 1 : 0);
  for (let c = 0; c < cuantas; c++) lugares.push([c - (cuantas - 1) / 2, .2 + .6 * (f + .5) / filas]);
}
MUSEO.obras.forEach((o, i) => {
  const [columna, v] = lugares[i];
  const e = crear("esfera", arbol, "button");
  e.type = "button";
  e.setAttribute("aria-label", `Volver a ver: ${nombre(o, i)}`);
  const ancho = Math.min(15, 52 / filas);
  Object.assign(e.style, { width: `${ancho}%`, top: `${v * 100}%`, left: `${50 + columna * ancho * 1.1}%` });
  const img = new Image();
  // Una miniatura, para no tener todas las fotos completas en memoria a la vez.
  img.onload = () => e.append(dibujar(120, 120, (g) => {
    const lado = Math.min(img.naturalWidth, img.naturalHeight);
    g.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, 120, 120);
  }));
  img.src = `fotos/${encodeURIComponent(o.foto)}`;
  e.onclick = () => ir(i + 1);
});

const carta = pieza("carta", (m) => m.vertical
  ? { w: m.W * .86, h: m.H * .44, y: -m.H * .265, z: m.zArbol + 2 }
  : { w: Math.min(m.W * .36, 560), h: m.H * .8, x: m.W * .44, y: -m.H * .05, z: m.zArbol + 2 });
const papel = crear("papel", carta);
texto(crear("", papel, "h2"), MUSEO.final.titulo);
texto(crear("texto", papel, "p"), MUSEO.final.texto);
if (MUSEO.final.firma) texto(crear("firma", papel, "p"), MUSEO.final.firma);

const nevada = crear("", escena);
nevada.id = "nevada";
nevar(nevada);

const nombres = ["La entrada", ...MUSEO.obras.map(nombre), "El árbol"];
for (let i = 1; i <= FIN; i++) {
  const b = crear("", plano, "button");
  b.type = "button";
  b.setAttribute("aria-label", nombres[i]);
  b.title = nombres[i];
  b.onclick = () => ir(i);
}

/* ---------- Medidas y cámara ---------- */
let m;
function medir() {
  const W = escena.clientWidth, H = escena.clientHeight, vertical = W <= H;
  const P = Math.max(W * .6, H * .5); // perspectiva y mitad del ancho del pasillo: por eso el muro queda 1:1
  const S = Math.max(W, P * 1.3);
  const puertaH = H * (vertical ? .54 : .56);
  m = { W, H, P, S, vertical, piso: H * .42, techo: -H * .6, puertaH, puertaW: Math.min(puertaH * .72, W * .7), arbolH: H * (vertical ? .44 : .84) };
  m.zArbol = -(N * S + P * .75);
  m.sala = P * 1.35;
  m.paso = H * .9;
  escena.style.perspective = `${P}px`;
  for (const [el, colocar] of piezas) {
    const c = colocar(m);
    if (!c) continue;
    el.style.width = `${c.w}px`;
    el.style.height = `${c.h}px`;
    el.dataset.base = `translate3d(${(c.x || 0) - c.w / 2}px, ${(c.y || 0) - c.h / 2}px, ${c.z}px)`;
    el.style.transform = `${el.dataset.base} ${c.giro || ""}`;
  }
  document.querySelectorAll(".obra").forEach(ajustarTexto);
  ajustarTexto(carta);
  document.body.style.height = `${m.paso * FIN + innerHeight}px`;
}

function parada(i) {
  if (i === 0) return { x: 0, z: m.P, giro: 0 };
  if (i === FIN) return { x: m.vertical ? 0 : m.W * .2, z: m.zArbol + m.P, giro: 0 };
  return { x: 0, z: -(i - .5) * m.S, giro: i % 2 ? -90 : 90 };
}

// Entre dos paradas: quedarse, girar hacia el pasillo, caminar y girar hacia el siguiente cuadro.
function camara(p) {
  const i = Math.min(N, Math.floor(p)), a = parada(i), b = parada(i + 1);
  const t = Math.min(1, Math.max(0, (p - i - .1) / .8));
  const avance = suave((t - .08) / .84);
  return {
    x: a.x + (b.x - a.x) * avance,
    z: a.z + (b.z - a.z) * avance,
    giro: a.giro * (1 - suave(t / .42)) + b.giro * suave((t - .58) / .42),
    y: Math.abs(Math.sin(avance * Math.PI * 3)) * -m.H * .006,
  };
}

let actual = -1;
function pintar(p) {
  const c = camara(p);
  mundo.style.transform = `translateZ(${m.P}px) rotateY(${c.giro}deg) translate3d(${-c.x}px, ${-c.y}px, ${-c.z}px)`;
  const abertura = suave(p / .42) * 104;
  puertas.forEach((el, i) => { el.style.transform = `${el.dataset.base} rotateY(${i ? -abertura : abertura}deg)`; });
  nevada.style.opacity = 1 - suave((p - .25) / .3);

  const afuera = c.z > -m.S * .4;
  for (const el of [fachada, sueloNieve, ...puertas]) el.hidden = !afuera;
  nevada.hidden = p > .6;
  tramos.forEach((partes, i) => {
    const distancia = i + .5 + c.z / m.S; // en salas; negativa si ya quedó atrás
    const opacidad = distancia < -1.1 ? 0 : 1 - suave(distancia - 3.2);
    partes.forEach((el) => { el.hidden = !opacidad; el.style.opacity = opacidad; });
  });
  const inicio = Math.min(0, c.z) - 3 * m.S, largo = inicio + N * m.S + m.sala;
  for (const [el, giro] of lejos) {
    el.hidden = largo <= 0;
    el.style.transform = `translateZ(${inicio - largo / 2}px) ${el.dataset.base} ${giro}(${largo / 100})`;
  }

  muros.forEach((el, i) => el.classList.toggle("encendida", p > i + .45));
  const llegada = p > FIN - .3;
  arbol.classList.toggle("encendida", llegada);
  carta.classList.toggle("encendida", llegada);

  const cerca = Math.round(p);
  if (cerca === actual) return;
  actual = cerca;
  $("entrar").classList.toggle("oculto", cerca !== 0);
  $("recorrido").classList.toggle("oculto", cerca === 0);
  $("siguiente").disabled = cerca === FIN;
  $("aviso").textContent = nombres[cerca];
  arbol.inert = cerca !== FIN;
  [...plano.children].forEach((b, i) => (i + 1 === cerca ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
}

/* ---------- Movimiento ---------- */
let p = 0, viaje = null, antes = 0;
const limitar = (v) => Math.min(FIN, Math.max(0, v));

function ir(i) {
  i = limitar(i);
  if (quieto.matches) { scrollTo(0, i * m.paso); return; }
  const desde = scrollY / m.paso;
  viaje = { desde, hasta: i, inicio: performance.now(), dura: 2400 + 900 * Math.min(5, Math.abs(i - desde)) };
}
const soltar = () => { viaje = null; };
addEventListener("wheel", soltar, { passive: true });
addEventListener("touchmove", soltar, { passive: true });

function cuadro(ahora) {
  const dt = Math.min(.05, (ahora - antes) / 1000);
  antes = ahora;
  if (viaje) {
    const t = Math.min(1, (ahora - viaje.inicio) / viaje.dura);
    scrollTo(0, (viaje.desde + (viaje.hasta - viaje.desde) * (.5 - Math.cos(t * Math.PI) / 2)) * m.paso);
    if (t === 1) viaje = null;
  }
  const meta = limitar(scrollY / m.paso);
  const nuevo = quieto.matches ? Math.round(meta) : p + (meta - p) * (1 - Math.exp(-dt * 8));
  if (Math.abs(nuevo - p) > 1e-5) pintar(p = nuevo);
  requestAnimationFrame(cuadro);
}

const destino = () => (viaje ? viaje.hasta : Math.round(p));
$("entrar").onclick = () => ir(1);
$("siguiente").onclick = () => ir(destino() + 1);
$("anterior").onclick = () => ir(destino() - 1);
addEventListener("keydown", (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  ir(destino() + d);
});

history.scrollRestoration = "manual";
medir();
scrollTo(0, 0);
pintar(0);
document.fonts.ready.then(() => { medir(); pintar(p); });
new ResizeObserver(() => {
  if (escena.clientWidth === m.W && escena.clientHeight === m.H) return;
  viaje = null;
  medir();
  scrollTo(0, p * m.paso);
  pintar(p);
}).observe(escena);
requestAnimationFrame(cuadro);

// Comprobación: en cada parada la cámara debe quedar exactamente frente a su cuadro.
for (let i = 0; i <= FIN; i++) {
  const c = camara(i), q = parada(i);
  console.assert(Math.abs(c.z - q.z) < .01 && Math.abs(c.giro - q.giro) < .01, "Cámara mal ubicada en la parada", i);
}
