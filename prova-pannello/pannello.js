/* Pannello di gestione: interfaccia per modificare testi e gallerie del sito. */
(() => {
'use strict';
const GALLERIE = {'fashion': 'Fashion', 'still-life': 'Still Life', 'beauty': 'Beauty'};
const LATO_MAX = 2000;
const VOCE = [{k: 'nome', label: 'Nome', largo: true}, {k: 'dettaglio', label: 'Dettaglio (in grigio)', largo: true},
  {k: 'link', label: 'Link a video o pagina (https://…) oppure carica un PDF', input: 'url', pdf: true}];
const MODULI = {
  bio: {titolo: 'Bio', campi: [
    {k: 'testo', tipo: 'testo', label: 'Biografia', aiuto: 'Lascia una riga vuota tra un paragrafo e l’altro.', righe: 16},
    {k: 'libri', tipo: 'lista', label: 'Libri fotografici', nuovo: 'Aggiungi un libro',
      campi: [{k: 'anno', label: 'Anno'}, {k: 'titolo', label: 'Titolo', largo: true}, {k: 'editore', label: 'Editore', largo: true}]},
    {k: 'testo_inglese', tipo: 'testo', label: 'Biografia in inglese', aiuto: 'Compare sotto “English”. Lasciala vuota per nasconderla.', righe: 12},
  ]},
  press: {titolo: 'Press', campi: [
    {k: 'interviste', tipo: 'lista', label: 'Interviste e talk', nuovo: 'Aggiungi un’intervista', campi: VOCE},
    {k: 'televisione', tipo: 'lista', label: 'Televisione', nuovo: 'Aggiungi una trasmissione', campi: VOCE},
  ]},
  contatti: {titolo: 'Contatti', campi: [
    {k: 'email', tipo: 'riga', label: 'Email', input: 'email'},
    {k: 'telefono', tipo: 'riga', label: 'Telefono', input: 'tel'},
    {k: 'agente', tipo: 'riga', label: 'Agente'},
    {k: 'gallerie', tipo: 'testo', label: 'Gallerie', aiuto: 'Una galleria per riga.', righe: 4},
    {k: 'stampe', tipo: 'testo', label: 'Stampe fine art', righe: 4},
    {k: 'social', tipo: 'oggetto', label: 'Social', aiuto: 'Indirizzo completo della pagina (https://…). Lascia vuoto per nascondere l’icona.',
      campi: ['instagram', 'facebook', 'linkedin', 'vimeo', 'youtube', 'pinterest'].map(k => ({k, label: k[0].toUpperCase() + k.slice(1), input: 'url'}))},
  ]},
};

const $ = (s, el = document) => el.querySelector(s);
const area = $('#area'), barra = $('#salva'), stato = $('#stato');
let salvati = {}, bozza = {}, sezione = null, occupato = false;

const copia = o => JSON.parse(JSON.stringify(o));
const sporco = () => sezione && sezione !== 'password' && JSON.stringify(bozza[sezione]) !== JSON.stringify(salvati[sezione]);
function el(tag, props = {}, ...figli) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list') n[k] = v;
    else n.setAttribute(k, v);
  }
  for (const f of figli.flat()) if (f != null) n.append(f);
  return n;
}
function avviso(testo, tipo = 'ok') {
  const a = $('#avviso');
  a.textContent = testo; a.className = 'avviso ' + tipo; a.hidden = false;
  clearTimeout(avviso.t); avviso.t = setTimeout(() => a.hidden = true, tipo === 'err' ? 7000 : 3000);
}
function aggiornaBarra() {
  barra.hidden = !sporco();
  stato.textContent = 'Modifiche non salvate in ' + titolo(sezione);
}
const titolo = s => GALLERIE[s] || (MODULI[s] && MODULI[s].titolo) || 'Password';

/* VERSIONE DIMOSTRATIVA: nessun server, le modifiche restano solo in questa pagina */
const DEMO = {"fashion": {"foto": [{"immagine": "/img/editorials-01.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-02.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-03.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-04.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-05.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-06.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-07.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-08.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-09.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-10.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-11.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-12.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-13.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-14.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-15.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-16.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-17.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-18.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-21.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-23.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-24.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/editorials-25.jpg", "titolo": "", "descrizione": ""}]}, "still-life": {"foto": [{"immagine": "/img/jewels-01.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-02.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-03.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-04.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-05.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-06.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-07.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-08.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-09.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-10.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-11.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-12.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-13.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-14.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-15.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-16.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-17.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-18.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-19.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-20.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-21.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-22.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-23.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-24.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/jewels-25.jpg", "titolo": "", "descrizione": ""}]}, "beauty": {"foto": [{"immagine": "/img/beauty-01.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-02.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-03.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-04.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-05.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-06.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-07.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-08.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-09.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-10.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-11.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-12.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-13.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-14.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-15.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-16.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-17.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-18.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-19.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-20.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-21.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-22.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-23.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-24.jpg", "titolo": "", "descrizione": ""}, {"immagine": "/img/beauty-25.jpg", "titolo": "", "descrizione": ""}]}, "bio": {"testo": "Malena Mazza è una delle rare fotografe in grado di trasformare i moltissimi lavori redazionali e pubblicitari in opere d'arte, rendendole così indimenticabili, un notevole plus per i clienti.\n\nFrequenta la Scuola di Cinema ed è assistente di importanti registi in ambito cinematografico, come Michelangelo Antonioni, i fratelli Paolo e Vittorio Taviani ed Ermanno Olmi.\n\nSi avvicina poi alla fotografia, dimensione perfetta per mettere in pratica i suoi progetti sulla mutazione estetica e socioculturale del femminile negli ultimi decenni, guardandola come forma d'arte e prediligendo il colore. Esercita il suo punto di vista ironico e dissacrante, che mette l'accento sulla stridente dicotomia degli aspetti femminili: la donna che nella quotidianità si divide tra lavoro, famiglia, figli, spesa e pulizie, ma che deve anche essere sempre perfetta, glamour e sexy, come vuole la società, altrimenti diventa invisibile. Una donna tanto improbabile quanto reale, un'equilibrista della vita.\n\nPartecipa a tre edizioni dell'iconica Biennale di Venezia; le sue opere sono state esposte al Pérez Art Museum di Miami, al Museo della Scienza e della Tecnologia e alla Triennale di Milano, agli Hamptons e in molte altre importanti manifestazioni quali Art Basel, Arte Fiera Bologna e MIA Photo Fair, vincendo il premio Mediolanum nel 2023.\n\nLavora nel fashion, nel beauty e nel design, ha all'attivo più di cento mostre in tutto il mondo e collaborazioni con i principali magazine e brand. Non mancano le iniziative di crossover con altre arti, come l'esposizione delle sue opere sui billboard di Times Square a New York.", "libri": [{"anno": "2025", "titolo": "Malena's Eye", "editore": "Ed. Snap Collective"}, {"anno": "2022", "titolo": "WomanonWomen", "editore": "Ed. Oberon"}, {"anno": "2011", "titolo": "Storie di Brunch", "editore": "Ed. Rizzoli"}, {"anno": "2003", "titolo": "Quotidiano Femminile", "editore": "Ed. Peliti&Associati"}, {"anno": "2003", "titolo": "Autoportraits", "editore": "Pin-Up Editions"}, {"anno": "2001", "titolo": "Senza Babysitter", "editore": "Ed. Electa Mondadori"}], "testo_inglese": "Malena Mazza is among the rare photographers capable of transforming editorial and advertising commissions into enduring works of art, elevating commercial imagery into a distinctive artistic language.\n\nTrained in cinema in Italy, she worked as assistant to renowned directors including Michelangelo Antonioni, Paolo and Vittorio Taviani and Ermanno Olmi. This cinematic foundation shaped her visual grammar before she turned to photography, embracing colour as a primary expressive medium.\n\nHer work explores, with irony and intellectual sharpness, the aesthetic and socio-cultural transformation of women over recent decades: the woman balancing professional life, family and social expectations, while being required to embody an ideal of perfection and allure.\n\nMazza has participated in three editions of the Venice Biennale. Her works have been exhibited at the Pérez Art Museum Miami, the Museo Nazionale Scienza e Tecnologia Leonardo da Vinci, the Triennale di Milano, and at Art Basel, Arte Fiera Bologna and MIA Photo Fair, where she received the Mediolanum Prize in 2023. Active across fashion, beauty and design, she has realized over one hundred exhibitions worldwide, including the presentation of her works on the billboards of Times Square."}, "press": {"interviste": [{"nome": "Gazzetta di Milano", "dettaglio": "Conosciamo Malena Mazza, 2023", "link": ""}, {"nome": "Story Time", "dettaglio": "Radio Canale Italia, 2023", "link": ""}, {"nome": "Arte Padova 2023", "dettaglio": "Katia Noventa dialoga con Malena Mazza", "link": ""}, {"nome": "Convivium Talks", "dettaglio": "Il segreto è rimanere se stessi, 2022", "link": ""}, {"nome": "Radio News 24", "dettaglio": "intervista On Air, 2021", "link": ""}, {"nome": "Domanipress", "dettaglio": "Mattia Martinelli dialoga con Malena Mazza", "link": ""}, {"nome": "Nikon School", "dettaglio": "intervista a Malena Mazza", "link": ""}, {"nome": "Fotografica12", "dettaglio": "Canon Photo Week, incontro con Malena Mazza", "link": ""}, {"nome": "MIA Photo Fair", "dettaglio": "2016", "link": ""}, {"nome": "Malena Mazza sa scherzare", "dettaglio": "di Giovanna Calvenzi", "link": ""}, {"nome": "Le donne sono un elastico", "dettaglio": "di Manuela Giuliano", "link": ""}, {"nome": "Università La Sapienza e Radio Sapienza", "dettaglio": "Roma", "link": ""}], "televisione": [{"nome": "MIA Fair 2018", "dettaglio": "con Vittorio Sgarbi", "link": ""}, {"nome": "NC Awards", "dettaglio": "Malena Mazza per Pittarosso", "link": ""}, {"nome": "Foto per arredare", "dettaglio": "LA7", "link": ""}, {"nome": "XStyle", "dettaglio": "Canale 5", "link": ""}, {"nome": "Desperate Housewife", "dettaglio": "Class TV Moda", "link": ""}, {"nome": "Italia's Next Top Model", "dettaglio": "Sky Uno", "link": ""}, {"nome": "Come mi vorrei", "dettaglio": "Italia 1", "link": ""}]}};
const BLOB = {};
async function api(azione, opzioni = {}) {
  await new Promise(r => setTimeout(r, 250));
  if (azione === 'leggi') return {contenuti: copia(DEMO)};
  if (azione === 'salva') { const d = JSON.parse(opzioni.corpo); DEMO[opzioni.nome] = d; return {ok: true, dati: copia(d)}; }
  if (azione === 'carica') { const f = opzioni.corpo.get('foto'); const u = URL.createObjectURL(f); return {ok: true, immagine: u}; }
  if (azione === 'carica_pdf') { const f = opzioni.corpo.get('pdf'); const n = '/press/' + f.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-'); BLOB[n] = URL.createObjectURL(f); return {ok: true, link: n}; }
  if (azione === 'password') return {ok: true};
  throw new Error('Azione sconosciuta');
}
const src = p => p.startsWith('blob:') ? p : (BLOB[p] || '..' + p);

/* ---------- navigazione ---------- */
function vai(s) {
  if (s === sezione) return;
  if (sporco() && !confirm('Hai modifiche non salvate in ' + titolo(sezione) + '. Vuoi uscire senza salvarle?')) return;
  if (sezione && sezione !== 'password') bozza[sezione] = copia(salvati[sezione]);
  sezione = s;
  history.replaceState(null, '', '#' + s);
  document.querySelectorAll('#menu button').forEach(b => b.dataset.s === s ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  disegna();
  scrollTo(0, 0);
}
function disegna() {
  area.textContent = '';
  if (GALLERIE[sezione]) disegnaGalleria();
  else if (MODULI[sezione]) disegnaModulo();
  else disegnaPassword();
  aggiornaBarra();
}

/* ---------- gallerie ---------- */
function disegnaGalleria() {
  const lista = bozza[sezione].foto;
  const scelta = el('input', {type: 'file', accept: 'image/jpeg,image/png,image/webp,image/heic,image/heif', multiple: true, hidden: true,
    onchange: e => { carica([...e.target.files]); e.target.value = ''; }});
  const zona = el('div', {class: 'zona'}, 'Trascina qui le foto da aggiungere, oppure usa il pulsante “Aggiungi foto”.');
  ['dragenter', 'dragover'].forEach(t => zona.addEventListener(t, e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); zona.classList.add('sopra'); } }));
  ['dragleave', 'drop'].forEach(t => zona.addEventListener(t, () => zona.classList.remove('sopra')));
  zona.addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); carica([...e.dataTransfer.files]); } });

  area.append(
    el('div', {class: 'testa'}, el('h2', {}, titolo(sezione) + ' · ' + lista.length + ' foto'),
      el('button', {class: 'primario', onclick: () => scelta.click()}, 'Aggiungi foto'), scelta),
    el('p', {class: 'sezione-aiuto'}, 'Le foto compaiono sul sito in quest’ordine. Per spostarle trascinale oppure usa le frecce. Titolo e descrizione si vedono quando la foto viene ingrandita. Ricordati di premere “Salva modifiche”.'),
    zona);
  if (!lista.length) { area.append(el('p', {class: 'vuoto'}, 'Nessuna foto in questa galleria.')); return; }
  const griglia = el('div', {class: 'griglia'});
  lista.forEach((f, i) => griglia.append(scheda(f, i, lista)));
  area.append(griglia);
}
function scheda(f, i, lista) {
  const sposta = (da, a) => { if (a < 0 || a >= lista.length) return; lista.splice(a, 0, lista.splice(da, 1)[0]); disegna(); };
  const s = el('div', {class: 'scheda', draggable: true},
    el('div', {class: 'anteprima', title: 'Trascina per spostare'},
      el('img', {src: src(f.immagine), alt: '', loading: 'lazy'}), el('span', {class: 'num'}, String(i + 1))),
    el('label', {}, 'Titolo', el('input', {type: 'text', value: f.titolo, oninput: e => { f.titolo = e.target.value; aggiornaBarra(); }})),
    el('label', {}, 'Descrizione', el('textarea', {rows: 2, value: f.descrizione, oninput: e => { f.descrizione = e.target.value; aggiornaBarra(); }})),
    el('div', {class: 'comandi'},
      el('button', {class: 'piccolo', title: 'Sposta prima', 'aria-label': 'Sposta prima', disabled: i === 0, onclick: () => sposta(i, i - 1)}, '←'),
      el('button', {class: 'piccolo', title: 'Sposta dopo', 'aria-label': 'Sposta dopo', disabled: i === lista.length - 1, onclick: () => sposta(i, i + 1)}, '→'),
      el('button', {class: 'piccolo', title: 'Metti per prima', disabled: i === 0, onclick: () => sposta(i, 0)}, 'In cima'),
      el('button', {class: 'piccolo elimina', onclick: () => { if (confirm('Togliere questa foto dalla galleria?')) { lista.splice(i, 1); disegna(); } }}, 'Elimina')));
  s.addEventListener('dragstart', e => {
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && s.contains(document.activeElement)) { e.preventDefault(); return; }
    e.dataTransfer.setData('text/x-foto', String(i)); e.dataTransfer.effectAllowed = 'move'; s.classList.add('trascina');
  });
  s.addEventListener('dragend', () => s.classList.remove('trascina'));
  s.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/x-foto')) { e.preventDefault(); s.classList.add('meta'); } });
  s.addEventListener('dragleave', () => s.classList.remove('meta'));
  s.addEventListener('drop', e => {
    const da = e.dataTransfer.getData('text/x-foto'); s.classList.remove('meta');
    if (da === '') return; e.preventDefault(); e.stopPropagation(); sposta(+da, i);
  });
  return s;
}

/* riduce le foto nel browser prima di caricarle: lato lungo massimo 2000 px */
async function riduci(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, {imageOrientation: 'from-image'}); } catch (e) { return file; }
  const k = Math.min(1, LATO_MAX / Math.max(bmp.width, bmp.height));
  const adatto = /^image\/(jpeg|png|webp)$/.test(file.type) && file.size < 3e6;
  if (k === 1 && adatto) { bmp.close && bmp.close(); return file; }
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close && bmp.close();
  const tipo = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return await new Promise(ok => c.toBlob(b => ok(b || file), tipo, 0.88));
}
async function carica(files) {
  if (occupato) return;
  const g = sezione, foto = files.filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
  if (!foto.length) { avviso('Nessuna foto tra i file scelti.', 'err'); return; }
  occupato = true;
  const nuove = [], errori = [];
  for (let n = 0; n < foto.length; n++) {
    avviso(`Carico la foto ${n + 1} di ${foto.length}…`);
    try {
      const fd = new FormData();
      fd.append('galleria', g); fd.append('nome', foto[n].name);
      fd.append('foto', await riduci(foto[n]), foto[n].name.replace(/\.(heic|heif)$/i, '.jpg'));
      const d = await api('carica', {corpo: fd});
      nuove.push({immagine: d.immagine, titolo: '', descrizione: ''});
    } catch (e) { errori.push(foto[n].name + ': ' + e.message); }
  }
  occupato = false;
  bozza[g].foto.unshift(...nuove);
  if (sezione === g) disegna();
  if (errori.length) avviso(errori.join(' · '), 'err');
  else avviso(nuove.length === 1 ? 'Foto aggiunta in cima. Premi “Salva modifiche” per pubblicarla.' : nuove.length + ' foto aggiunte in cima. Premi “Salva modifiche” per pubblicarle.');
}

/* ---------- testi ---------- */
function disegnaModulo() {
  const m = MODULI[sezione], dati = bozza[sezione];
  const box = el('div', {class: 'stretta'}, el('div', {class: 'testa'}, el('h2', {}, m.titolo)),
    el('p', {class: 'sezione-aiuto'}, 'Modifica i testi e premi “Salva modifiche”: il sito si aggiorna subito.'));
  for (const c of m.campi) box.append(campo(c, dati));
  area.append(box);
}
function input(def, obj, k) {
  const attr = {value: obj[k] ?? '', oninput: e => { obj[k] = e.target.value; aggiornaBarra(); }};
  return def.tipo === 'testo' ? el('textarea', Object.assign({rows: def.righe || 4}, attr)) : el('input', Object.assign({type: def.input || 'text'}, attr));
}
function campo(c, dati) {
  if (c.tipo === 'riga' || c.tipo === 'testo') {
    return el('div', {class: 'campo'}, el('label', {}, el('span', {class: 'etichetta'}, c.label), c.aiuto ? el('p', {class: 'aiuto'}, c.aiuto) : null, input(c, dati, c.k)));
  }
  if (c.tipo === 'oggetto') {
    dati[c.k] = dati[c.k] || {};
    return el('div', {class: 'campo'}, el('span', {class: 'etichetta'}, c.label), c.aiuto ? el('p', {class: 'aiuto'}, c.aiuto) : null,
      c.campi.map(s => el('label', {}, s.label, input(s, dati[c.k], s.k))));
  }
  const lista = dati[c.k] = dati[c.k] || [];
  const sopra = c.campi.filter(s => !s.pdf);
  const colonne = sopra.map(s => s.largo ? 'minmax(0,1fr)' : '90px').join(' ') + ' auto';
  const box = el('div', {class: 'lista'});
  lista.forEach((voce, i) => {
    const sposta = a => { if (a < 0 || a >= lista.length) return; lista.splice(a, 0, lista.splice(i, 1)[0]); disegna(); };
    box.append(el('div', {class: 'riga', style: 'grid-template-columns:' + colonne},
      sopra.map(s => { const x = input(s, voce, s.k); x.placeholder = s.label; x.setAttribute('aria-label', s.label); return x; }),
      el('div', {class: 'comandi'},
        el('button', {class: 'piccolo', 'aria-label': 'Sposta su', title: 'Sposta su', disabled: i === 0, onclick: () => sposta(i - 1)}, '↑'),
        el('button', {class: 'piccolo', 'aria-label': 'Sposta giù', title: 'Sposta giù', disabled: i === lista.length - 1, onclick: () => sposta(i + 1)}, '↓'),
        el('button', {class: 'piccolo elimina', 'aria-label': 'Elimina', title: 'Elimina', onclick: () => { lista.splice(i, 1); disegna(); }}, '✕')),
      c.campi.filter(s => s.pdf).map(s => campoLink(s, voce))));
  });
  return el('div', {class: 'campo'}, el('span', {class: 'etichetta'}, c.label), box,
    el('button', {class: 'piccolo', onclick: () => { lista.push(Object.fromEntries(c.campi.map(s => [s.k, '']))); disegna(); }}, '+ ' + c.nuovo));
}

/* link della voce Press: indirizzo di un video/pagina oppure un PDF caricato */
function campoLink(s, voce) {
  const box = el('div', {class: 'link-voce'});
  const disegnaLink = () => {
    box.textContent = '';
    const v = voce[s.k] || '';
    if (v.startsWith('/press/')) {
      box.append(el('span', {class: 'pdf'}, 'PDF: ', el('a', {href: src(v), target: '_blank', rel: 'noopener'}, v.split('/').pop())),
        el('button', {class: 'piccolo', onclick: () => { voce[s.k] = ''; disegnaLink(); aggiornaBarra(); }}, 'Togli PDF'));
      return;
    }
    const x = input(s, voce, s.k); x.placeholder = s.label; x.setAttribute('aria-label', s.label);
    const scelta = el('input', {type: 'file', accept: 'application/pdf,.pdf', hidden: true, onchange: async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f || occupato) return;
      if (f.size > 20 * 1024 * 1024) return avviso('Il PDF è troppo pesante (massimo 20 MB).', 'err');
      occupato = true; avviso('Carico il PDF…');
      try {
        const fd = new FormData(); fd.append('pdf', f, f.name);
        const d = await api('carica_pdf', {corpo: fd});
        voce[s.k] = d.link; disegnaLink(); aggiornaBarra();
        avviso('PDF caricato. Premi “Salva modifiche” per pubblicarlo.');
      } catch (err) { avviso(err.message, 'err'); }
      occupato = false;
    }});
    box.append(x, el('button', {class: 'piccolo', onclick: () => scelta.click()}, 'Carica PDF'), scelta);
  };
  disegnaLink();
  return box;
}

/* ---------- password ---------- */
function disegnaPassword() {
  const a = el('input', {type: 'password', autocomplete: 'current-password'});
  const n = el('input', {type: 'password', autocomplete: 'new-password', minLength: 8});
  const r = el('input', {type: 'password', autocomplete: 'new-password', minLength: 8});
  const f = el('form', {class: 'stretta', onsubmit: async e => {
    e.preventDefault();
    if (n.value.length < 8) return avviso('La nuova password deve avere almeno 8 caratteri.', 'err');
    if (n.value !== r.value) return avviso('Le due nuove password non coincidono.', 'err');
    try { await api('password', {corpo: JSON.stringify({attuale: a.value, nuova: n.value}), json: true}); f.reset(); avviso('Password cambiata.'); }
    catch (err) { avviso(err.message, 'err'); }
  }},
    el('div', {class: 'testa'}, el('h2', {}, 'Cambia password')),
    el('p', {class: 'sezione-aiuto'}, 'Almeno 8 caratteri.'),
    el('label', {}, 'Password attuale', a), el('label', {}, 'Nuova password', n), el('label', {}, 'Ripeti la nuova password', r),
    el('button', {class: 'primario'}, 'Cambia password'));
  area.append(f);
}

/* ---------- salvataggio ---------- */
async function salva() {
  if (occupato || !sporco()) return;
  occupato = true; $('#conferma').disabled = true; stato.textContent = 'Salvataggio…';
  try {
    const d = await api('salva', {nome: sezione, corpo: JSON.stringify(bozza[sezione]), json: true});
    salvati[sezione] = d.dati; bozza[sezione] = copia(d.dati);
    disegna(); avviso('Prova: in questa versione dimostrativa non viene salvato niente.');
  } catch (e) { avviso('Non salvato: ' + e.message, 'err'); stato.textContent = 'Modifiche non salvate'; }
  occupato = false; $('#conferma').disabled = false; aggiornaBarra();
}
$('#conferma').onclick = salva;
$('#annulla').onclick = () => { if (confirm('Annullare le modifiche non salvate?')) { bozza[sezione] = copia(salvati[sezione]); disegna(); } };
document.querySelectorAll('#menu button').forEach(b => b.onclick = () => vai(b.dataset.s));
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (GALLERIE[h] || MODULI[h] || h === 'password') vai(h); });
addEventListener('beforeunload', e => { if (sporco()) { e.preventDefault(); e.returnValue = ''; } });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); salva(); } });

api('leggi').then(d => {
  salvati = d.contenuti; bozza = copia(salvati);
  const h = location.hash.slice(1);
  vai(GALLERIE[h] || MODULI[h] || h === 'password' ? h : 'fashion');
}).catch(e => { area.textContent = ''; area.append(el('p', {class: 'errore'}, 'Impossibile leggere i contenuti: ' + e.message)); });
})();
