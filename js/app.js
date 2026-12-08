const IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>';

const ESCENAS = {
  'asad-bourbon': { liquido: ['#3d1a05', '#7a3a0e', '#b0621c', '#d48a3a', '#4e2106'], velo: .62, acento: '#e0a35c', encuadre: '38% 60%' },
  'khamrah-qahwa': { liquido: ['#5a2a06', '#a65d14', '#d9932f', '#f0b459', '#7a3c08'], velo: .62, acento: '#d6a25a', encuadre: '62% 60%' },
  'odyssey-aqua': { liquido: ['#5e6b3c', '#a9b77a', '#dfe4b0', '#f3f2d2', '#748352'], velo: .5, acento: '#9cc7d6', encuadre: '30% 60%' },
  'one-million-elixir': { liquido: ['#5a1606', '#a3361a', '#d8702f', '#f0a25a', '#6e200a'], velo: .5, acento: '#e3b46a', encuadre: '35% 60%' },
  'liquid-brun': { liquido: ['#2e1606', '#5e3212', '#8a5526', '#b07a44', '#3a1c08'], velo: .7, acento: '#d9a66b', encuadre: '50% 60%' },
  'yara-elixir': { liquido: ['#7a2a45', '#c25a7d', '#e994ac', '#f7c3d0', '#8e3352'], velo: .62, acento: '#f0a9bd', encuadre: '45% 60%' }
};

const precio = n => '$' + n.toLocaleString('es-CL');
const fecha = iso => iso.split('-').reverse().join('-');
const html = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let svgBase = '';
let contadorSvg = 0;

function nuevoSvg() {
  contadorSvg++;
  return svgBase.replace(/dc-/g, `dc${contadorSvg}-`);
}

function ponerDecant(el, nombre) {
  el.insertAdjacentHTML('afterbegin', nuevoSvg());
  if (el.hasAttribute('data-reflejo')) {
    const r = document.createElement('div');
    r.className = 'reflejo';
    r.innerHTML = nuevoSvg();
    el.appendChild(r);
  }
  nombrar(el, nombre);
}

function nombrar(el, nombre) {
  $$('.decant-nombre', el).forEach(t => t.textContent = nombre);
}

function colorear(el, colores) {
  colores.forEach((c, i) => el.style.setProperty(`--l${i + 1}`, c));
}

function iconos() {
  $$('[data-ig]').forEach(el => el.insertAdjacentHTML('afterbegin', IG));
}

function particulas() {
  const caja = $('.particulas');
  if (!caja) return;
  const n = Number(caja.dataset.n || 16);
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    const a = (i * 9301 + 49297) % 233280 / 233280;
    const b = (i * 4721 + 1307) % 9973 / 9973;
    s.style.cssText = `--x:${(a * 100).toFixed(1)}%;--y:${(35 + b * 55).toFixed(1)}%;--t:${(2 + a * 4).toFixed(1)}px;--o:${(.35 + b * .5).toFixed(2)};--d:${(10 + b * 12).toFixed(1)}s;--r:${(-a * 20).toFixed(1)}s;--dx:${((b - .5) * 60).toFixed(0)}px`;
    caja.appendChild(s);
  }
}

function ajustar() {
  $$('[data-ajustar]').forEach(el => {
    if (!el.offsetParent) return;
    el.style.fontSize = '100px';
    const ancho = el.closest('.nombre').clientWidth;
    el.style.fontSize = (100 * ancho / el.scrollWidth) + 'px';
  });
}

function pintarPrecios(cat) {
  const base = cat.productos.filter(p => p.precios['5ml'] === 5000);
  const especiales = cat.productos.filter(p => p.precios['5ml'] !== 5000);
  const tamanos = ['5ml', '10ml'].map(t => {
    const ml = t.replace('ml', ' ml');
    const extra = especiales.map(p => `${p.nombre}: ${precio(p.precios[t])}`).join(' · ');
    return `<article class="tamano"><p class="ml">${ml}</p><p class="valor">${precio(base[0].precios[t])}</p><p class="detalle">${html(extra)}</p></article>`;
  }).join('');
  $('[data-tamanos]').innerHTML = tamanos;

  $('[data-packs]').innerHTML = cat.promociones.map(p =>
    `<article class="pack"><h4>${html(p.titulo)}</h4><p class="valor">${precio(p.precio)}</p><p>${html(p.condiciones)}.</p></article>`
  ).join('');

  const vigencia = cat.promociones[0]?.vigencia || '';
  $('[data-info]').textContent = `${cat.precios_info}. Packs ${vigencia.toLowerCase()}. ${cat.marca.envios}. Actualizado el ${fecha(cat.actualizado)}.`;
}

function pintarMundos(cat) {
  const fondos = $('[data-fondos]');
  const lista = $('[data-mundos]');
  const total = cat.productos.length;

  fondos.innerHTML = cat.productos.map((p, i) => {
    const e = ESCENAS[p.id] || {};
    const carga = i < 2 ? 'eager' : 'lazy';
    return `<picture data-fondo="${p.id}"><source media="(max-width:900px)" srcset="img/escenas/${p.id}-vertical.webp"><img src="img/escenas/${p.id}-horizontal.webp" alt="" loading="${carga}" decoding="async" style="object-position:${e.encuadre || '50% 60%'}"></picture>`;
  }).join('');

  lista.innerHTML = cat.productos.map((p, i) => {
    const grupos = [['Salida', p.notas.salida], ['Corazón', p.notas.corazon], ['Fondo', p.notas.fondo]]
      .map(([t, ns]) => `<div class="nota-grupo"><dt>${t}</dt><dd>${ns.map(n => `<span>${html(n)}</span>`).join('')}</dd></div>`).join('');
    const etiqueta = p.etiqueta ? ` <i>· ${html(p.etiqueta)}</i>` : '';
    return `<article class="mundo" id="${p.id}" data-indice="${i}" aria-labelledby="t-${p.id}">
      <div class="contenedor">
        <div class="mundo-texto" data-aparece>
          <p class="mundo-casa">${html(p.casa)}${etiqueta}</p>
          <h3 id="t-${p.id}">${html(p.nombre)}</h3>
          <p class="mundo-perfil">${html(p.perfil)}</p>
          <p class="mundo-desc">${html(p.descripcion)}</p>
          <p class="mundo-precios"><span>5 ml<b>${precio(p.precios['5ml'])}</b></span><span>10 ml<b>${precio(p.precios['10ml'])}</b></span></p>
          <p class="mundo-ocasion">Para: ${html(p.ocasion.join(', ').toLowerCase())}</p>
        </div>
        <dl class="notas" data-aparece aria-label="Notas olfativas">${grupos}</dl>
      </div>
    </article>`;
  }).join('');

  const viajero = $('[data-viajero]');
  const escenario = $('.escenario');
  const contador = $('[data-contador]');
  let actual = -1;

  function activar(i) {
    if (i === actual) return;
    const p = cat.productos[i];
    const e = ESCENAS[p.id] || {};
    $$('picture', fondos).forEach((pic, j) => pic.classList.toggle('activo', j === i));
    escenario.style.setProperty('--velo', e.velo ?? .55);
    document.documentElement.style.setProperty('--acento-escena', e.acento || '#d6a25a');
    contador.textContent = `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const cambiar = () => {
      nombrar(viajero, p.nombre);
      if (e.liquido) colorear(viajero, e.liquido);
    };
    if (actual === -1) {
      cambiar();
    } else {
      viajero.classList.add('cambiando');
      setTimeout(() => { cambiar(); viajero.classList.remove('cambiando'); }, 380);
    }
    actual = i;
  }

  ponerDecant(viajero, cat.productos[0].nombre);
  activar(0);

  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        activar(Number(en.target.dataset.indice));
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('.mundo', lista).forEach(m => observador.observe(m));

  const vistos = new IntersectionObserver(entradas => {
    entradas.forEach(en => { if (en.isIntersecting) en.target.classList.add('visible'); });
  }, { threshold: .2 });
  $$('.mundo', lista).forEach(m => vistos.observe(m));
}

function pintarLista(cat) {
  $('[data-lista]').innerHTML = cat.productos.map(p =>
    `<li><a class="n" href="#${p.id}">${html(p.nombre)}</a><span class="c">${html(p.casa)} · ${html(p.perfil.toLowerCase())}</span><span class="p">5 ml <b>${precio(p.precios['5ml'])}</b><br>10 ml <b>${precio(p.precios['10ml'])}</b></span></li>`
  ).join('');
}

function flotante() {
  const boton = $('[data-flotante]');
  const portada = $('.portada');
  const final = $('.final');
  let fueraPortada = false;
  let enFinal = false;
  const actualizar = () => boton.classList.toggle('ver', fueraPortada && !enFinal);
  new IntersectionObserver(([en]) => { fueraPortada = !en.isIntersecting; actualizar(); }).observe(portada);
  new IntersectionObserver(([en]) => { enFinal = en.isIntersecting; actualizar(); }, { threshold: .25 }).observe(final);
}

async function iniciar() {
  iconos();
  particulas();
  flotante();
  const [svg, cat] = await Promise.all([
    fetch('img/decant.svg').then(r => r.text()),
    fetch('datos/catalogo.json').then(r => r.json())
  ]);
  svgBase = svg.replace(/<metadata>[\s\S]*?<\/metadata>/, '');
  $$('[data-decant]:not([data-viajero])').forEach(el => {
    ponerDecant(el, el.dataset.decant);
    const id = el.closest('.portada') ? 'khamrah-qahwa' : 'one-million-elixir';
    if (ESCENAS[id]) colorear(el, ESCENAS[id].liquido);
  });
  pintarPrecios(cat);
  pintarMundos(cat);
  pintarLista(cat);
  requestAnimationFrame(() => document.documentElement.classList.add('listo'));
}

iniciar().catch(() => document.documentElement.classList.add('listo'));
Promise.all(['300 100px Archivo'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(ajustar);
addEventListener('load', ajustar);
addEventListener('resize', ajustar);
