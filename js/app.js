/* Catálogo MDEP – lógica de la interfaz. Datos en js/products.js (generado). */
const CATS = MDEP.categories;
const HEX = {rojo:'#DD241D',blanco:'#F6F2EF',negro:'#25201F',dorad:'#C9A24B',plata:'#B9BDC3',caramelo:'#A8672B'};
const hex = n => { n=(n||'').toLowerCase(); for (const k in HEX) if (n.startsWith(k)) return HEX[k]; return '#C9A24B'; };
const P = MDEP.products.map(p => ({...p, size: p.size ? p.size.join(' × ') : null, x: p.extraLabel,
  v: p.variants.map(v => [v.code, v.color, v.tapa, v.liston, v.extra])}));
const S = 'rgba(0,0,0,.28)';
const $ = id => document.getElementById(id);

/* Ilustración SVG para las tarjetas (ligera; el modelo 3D real vive en el visor AR) */
function svg(p, v) {
  if (p.shape === 'gen') return `<svg viewBox="0 0 200 150" role="img" aria-label="${p.name}"><rect x="30" y="30" width="140" height="90" fill="none" stroke="currentColor" stroke-dasharray="5 5" opacity=".4"/><text x="100" y="80" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7" font-family="Inter,sans-serif">Foto próximamente</text></svg>`;
  const b = hex(v[1]), l = hex(v[2]), r = hex(v[3] || v[2]);
  if (p.shape === 'circ') return `<svg viewBox="0 0 200 150" role="img" aria-label="${p.name} ${v[1]}"><ellipse cx="100" cy="138" rx="66" ry="6" fill="#000" opacity=".08"/><path d="M30 70V112A70 18 0 0 0 170 112V70Z" fill="${b}" stroke="${S}"/><path d="M30 92A70 18 0 0 0 170 92V104A70 18 0 0 1 30 104Z" fill="${r}"/><path d="M26 48V72A74 20 0 0 0 174 72V48Z" fill="${l}" stroke="${S}"/><ellipse cx="100" cy="48" rx="74" ry="20" fill="${l}" stroke="${S}"/><ellipse cx="100" cy="48" rx="74" ry="20" fill="#fff" opacity=".18"/><path d="M95 30H105V130H95Z" fill="${r}" opacity=".95"/><ellipse cx="86" cy="26" rx="15" ry="8" transform="rotate(-25 86 26)" fill="${r}" stroke="${S}"/><ellipse cx="114" cy="26" rx="15" ry="8" transform="rotate(25 114 26)" fill="${r}" stroke="${S}"/><circle cx="100" cy="30" r="5" fill="${r}" stroke="${S}"/></svg>`;
  const tall = p.size === '30 × 30 × 30', h = tall ? 70 : 36, y = tall ? 10 : 34;
  return `<svg viewBox="0 0 200 160" role="img" aria-label="${p.name} ${v[1]}"><ellipse cx="100" cy="150" rx="78" ry="6" fill="#000" opacity=".08"/><g transform="translate(0 ${y})"><path d="M22 60L100 88V${88+h}L22 ${60+h}Z" fill="${b}" stroke="${S}"/><path d="M178 60L100 88V${88+h}L178 ${60+h}Z" fill="${b}" stroke="${S}"/><path d="M22 60L100 88V${88+h}L22 ${60+h}Z" fill="#000" opacity=".08"/><path d="M100 32L178 60L100 88L22 60Z" fill="${l}" stroke="${S}"/><path d="M100 32L178 60L100 88L22 60Z" fill="#fff" opacity=".15"/><path d="M56 48L70 43L142 69L128 74Z" fill="${r}"/><path d="M56 74L69 79V${79+h}L56 ${74+h}Z" fill="${r}"/><path d="M131 79L144 74V${74+h}L131 ${79+h}Z" fill="${r}"/><circle cx="100" cy="58" r="5" fill="${r}" stroke="${S}"/></g></svg>`;
}

/* ---------- Estado y filtros ---------- */
const st = {cat:0, fam:null, colors:new Set(), size:null, q:'', sel:{}, Q:[]};
const chip = (label, on, attr, dot) => `<button class="chip" aria-pressed="${on}" ${attr}>${dot?`<i class="sw" style="background:${dot}"></i>`:''}${label}</button>`;
const sizes = () => [...new Set(P.filter(p => p.cat === st.cat && p.size).map(p => p.size))];
function side() {
  $('fShape').innerHTML = [...new Set(P.filter(p => p.cat === st.cat).map(p => p.fam))].map(k => chip(k, st.fam === k, `data-fam="${k}"`)).join('') || '<span class="dim">—</span>';
  $('fColor').innerHTML = ['Rojo','Blanco','Negro'].map(c => chip(c, st.colors.has(c), `data-color="${c}"`, hex(c))).join('');
  $('fSize').innerHTML = sizes().map(s => chip(s + ' cm', st.size === s, `data-size="${s}"`)).join('') || '<span class="dim">—</span>';
}
function list() {
  const q = st.q.toLowerCase();
  return P.filter(p => p.cat === st.cat && (!st.fam || p.fam === st.fam) && (!st.size || p.size === st.size) &&
    (!st.colors.size || p.v.some(v => st.colors.has(v[1]))) &&
    (!q || p.name.toLowerCase().includes(q) || p.v.some(v => v[0].toLowerCase().includes(q))));
}
function render() {
  $('cats').innerHTML = CATS.map((c,i) => `<button role="tab" aria-selected="${i===st.cat}" data-cat="${i}">${c}</button>`).join('');
  $('title').textContent = CATS[st.cat]; side();
  if (st.cat === CATS.length - 1) {
    $('count').textContent = '';
    $('grid').innerHTML = '<div class="empty" style="grid-column:1/-1">Diseñamos empaques a la medida de tu marca. Agrega tu diseño a la cotización y cuéntanos tu idea.<br><br><button class="add" data-custom>+ Cotizar diseño personalizado</button></div>';
    return;
  }
  const L = list();
  $('count').textContent = L.length + (L.length === 1 ? ' modelo' : ' modelos');
  $('grid').innerHTML = L.length ? L.map(p => {
    const fv = st.colors.size ? p.v.findIndex(v => st.colors.has(v[1])) : -1;
    const k = st.sel[p.id] != null ? Math.min(st.sel[p.id], Math.max(p.v.length-1,0)) : Math.max(fv, 0);
    return `<article class="card"><button class="pv" data-open="${p.id}" data-v="${k}" aria-label="Ver detalle de ${p.name}">${svg(p, p.v[k])}</button><div class="meta"><h3>${p.name}</h3><p class="dim">${p.size ? p.size+' cm · '+p.v.length+' variantes' : 'Medidas por confirmar'}</p><div class="dots">${p.v.map((v,j) => `<button class="dot" data-p="${p.id}" data-j="${j}" aria-pressed="${j===k}" aria-label="${v[1]}"><i style="background:${hex(v[1])}"></i></button>`).join('')}</div></div></article>`;
  }).join('') : '<div class="empty" style="grid-column:1/-1">Sin resultados. Prueba quitar algún filtro.</div>';
}

/* ---------- Detalle ---------- */
function detail(id, j) {
  const p = P.find(x => x.id === id); st.sel[id] = j; const v = p.v[j];
  if (p.shape === 'gen') {
    $('panel').innerHTML = `<button class="close" data-close aria-label="Cerrar">×</button><div class="det"><div class="big">${svg(p)}</div><div><div class="tg">${CATS[p.cat]}</div><h2>${p.name}</h2><p class="dim">La ficha técnica (medidas, colores y códigos) se cargará pronto. Puedes solicitar cotización desde ahora.</p><p style="margin-top:18px"><button class="add" data-addg="${p.id}">+ Cotizar</button></p></div></div>`;
  } else {
    $('panel').innerHTML = `<button class="close" data-close aria-label="Cerrar">×</button><div class="det"><div class="big">${svg(p, v)}</div><div><div class="tg">${p.fam}</div><h2>${p.name}</h2><p class="dim">Medidas: ${p.size} cm · Elige una variante para previsualizarla.</p><div class="tw"><table><thead><tr><th>Código</th><th>Color</th><th>Tapa</th><th>Listón</th>${p.x?`<th>${p.x}</th>`:''}<th></th></tr></thead><tbody>${p.v.map((r,i) => `<tr class="${i===j?'sel':''}" data-row="${i}"><td>${r[0]}</td><td><i class="sw" style="background:${hex(r[1])}"></i> ${r[1]}</td><td>${r[2]}</td><td>${r[3]||'—'}</td>${p.x?`<td>${r[4]||'—'}</td>`:''}<td><button class="add" data-add="${i}">+ Cotizar</button></td></tr>`).join('')}</tbody></table></div><p style="margin-top:18px"><button class="add alt" data-ar="${p.id}">Ver en 3D / AR</button></p></div></div>`;
  }
  $('panel').dataset.id = id; $('ov').classList.add('on');
}

/* ---------- Cotización ---------- */
function quote() {
  $('qb').textContent = `Cotización (${st.Q.reduce((a,b) => a+b.n, 0)})`;
  $('items').innerHTML = st.Q.length ? st.Q.map((x,i) => `<div class="it"><div><b>${x.code}</b>${x.name}${x.size?' · '+x.size+' cm · '+x.color:''}</div><div class="qty"><button data-m="${i}" aria-label="Menos">−</button><span style="min-width:28px;text-align:center">${x.n}</span><button data-pl="${i}" aria-label="Más">+</button></div></div>`).join('') : '<p class="dim">Aún no agregas productos. Abre un modelo y elige “+ Cotizar”.</p>';
  const t = 'Hola MDEP, quisiera cotizar:\n' + st.Q.map(x => `• ${x.n} × ${x.code} (${x.name}${x.size?', '+x.size+' cm, '+x.color:''})`).join('\n');
  const num = (MDEP.config.whatsapp || '').replace(/\D/g, '');
  $('wa').href = `https://wa.me/${num}?text=` + encodeURIComponent(t);
  $('wa').style.display = st.Q.length ? 'block' : 'none';
}
function addQuote(code, name, size, color) {
  const f = st.Q.find(x => x.code === code && x.name === name);
  f ? f.n++ : st.Q.push({code, name, size, color, n:1});
  quote(); $('dr').classList.add('on');
}

/* ---------- Visor 3D / AR (model-viewer + GLB generados en /models) ---------- */
const AP = P.filter(p => p.size && p.v.length), mv = $('mv');
const ar = {p: AP[0], j: 0};
const fillV = () => { $('arV').innerHTML = ar.p.v.map((v,i) => `<option value="${i}">${v[1]} · ${v[0]}</option>`).join(''); $('arV').value = ar.j; };
function arSet() {
  const v = ar.p.v[ar.j];
  mv.src = `models/${v[0]}.glb`; mv.alt = `${ar.p.name}, color ${v[1]}`;
  $('arInfo').textContent = `${ar.p.size} cm · ${v[0]}`;
}
function openAR(id) {
  ar.p = P.find(x => x.id === id); ar.j = st.sel[id] || 0;
  $('arP').value = id; fillV(); arSet();
  $('ov').classList.remove('on'); $('ar').scrollIntoView({behavior:'smooth'});
}
$('arP').innerHTML = AP.map(p => `<option value="${p.id}">${p.name} · ${p.size} cm</option>`).join('');
$('arP').onchange = e => { ar.p = P.find(x => x.id === e.target.value); ar.j = 0; fillV(); arSet(); };
$('arV').onchange = e => { ar.j = +e.target.value; arSet(); };
$('arQ').onclick = () => { const v = ar.p.v[ar.j]; addQuote(v[0], ar.p.name, ar.p.size, v[1]); };
mv.addEventListener('progress', e => { const i = mv.querySelector('.mvbar i'); if (i) i.style.width = (e.detail.totalProgress * 100) + '%'; });
mv.addEventListener('load', () => setTimeout(() => { $('arMsg').textContent = mv.canActivateAR ? '' : ''; }, 800));
mv.addEventListener('error', () => { $('arMsg').textContent = 'No se pudo cargar el modelo 3D. Ejecuta tools/generate.py para crearlo.'; });
mv.addEventListener('ar-status', e => { if (e.detail.status === 'failed') $('arMsg').textContent = 'No se pudo iniciar AR en este dispositivo.'; });

/* ---------- Eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,tr[data-row]'); if (!t) return; const d = t.dataset;
  if (d.cat != null) { st.cat = +d.cat; st.fam = st.size = null; render(); }
  else if (d.fam) { st.fam = st.fam === d.fam ? null : d.fam; render(); }
  else if (d.color) { st.colors.has(d.color) ? st.colors.delete(d.color) : st.colors.add(d.color); render(); }
  else if (d.size) { st.size = st.size === d.size ? null : d.size; render(); }
  else if (t.id === 'clr') { st.fam = st.size = null; st.colors.clear(); st.q = ''; $('q').value = ''; render(); }
  else if (d.p) { st.sel[d.p] = +d.j; render(); }
  else if (d.open) detail(d.open, +d.v);
  else if (d.close != null) $('ov').classList.remove('on');
  else if (d.add != null) { const p = P.find(x => x.id === $('panel').dataset.id), r = p.v[+d.add]; addQuote(r[0], p.name, p.size, r[1]); }
  else if (d.row != null) detail($('panel').dataset.id, +d.row);
  else if (d.ar) openAR(d.ar);
  else if (d.custom != null || d.addg) addQuote('—', d.addg ? P.find(x => x.id === d.addg).name : 'Diseño personalizado', '', '');
  else if (d.m != null) { const x = st.Q[+d.m]; x.n--; if (!x.n) st.Q.splice(+d.m, 1); quote(); }
  else if (d.pl != null) { st.Q[+d.pl].n++; quote(); }
  else if (t.id === 'qb') $('dr').classList.add('on');
  else if (t.id === 'drx') $('dr').classList.remove('on');
});
$('ov').addEventListener('click', e => { if (e.target.id === 'ov') $('ov').classList.remove('on'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('ov').classList.remove('on'); $('dr').classList.remove('on'); } });
$('q').addEventListener('input', e => { st.q = e.target.value; render(); });

fillV(); arSet(); render(); quote();
