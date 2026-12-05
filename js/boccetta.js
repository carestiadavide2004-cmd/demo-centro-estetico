/* ==========================================================================
   VELIA · boccetta.js — la boccetta di smalto in 3D (Three.js 0.169, in locale).
   Si carica solo quando la sezione si avvicina (vedi main.js).
   Stessa tecnica della demo Nova Pod: forme costruite nel codice,
   rotazione legata allo scorrimento con un inseguimento morbido.
   Niente scroll-jacking: la pagina scorre normale, la boccetta la segue.
   ========================================================================== */
import * as THREE from './vendor/three-0.169/three.module.min.js';
import { RoomEnvironment } from './vendor/three-0.169/RoomEnvironment.js';

// Fasi dello scorrimento (0 = la sezione arriva in cima, 1 = finisce)
const ENTRA = 0.14;   // la boccetta entra da sinistra
const GIRA = 0.80;    // poi fa un giro intero in questo tratto
const FINE = 0.93;    // da qui compare "Prenota le unghie"

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function avvia(sez) {
  const palco = sez.querySelector('[data-palco]');
  const tela = sez.querySelector('[data-tela]');
  const linee = sez.querySelector('[data-linee]');
  const passi = [...sez.querySelectorAll('[data-passo]')];
  const strati = [...sez.querySelectorAll('[data-strato]')];
  const riempi = sez.querySelector('[data-avanza]');
  const conta = sez.querySelector('[data-conta-passo]');
  const testa = sez.querySelector('[data-testa]');
  const fine = sez.querySelector('[data-fine]');
  const N = passi.length;
  const telefono = matchMedia('(max-width: 759px), (pointer: coarse)').matches;

  /* ---------- Motore ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // Sul telefono meno pixel da calcolare: resta nitido e gira fluido
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, telefono ? 1.6 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scena.environmentIntensity = 0.95;
  // Per il vetro uno studio scuro con tre pannelli di luce: riflessi netti e morbidi, niente velo bianco
  const studio = (() => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0e0b0a, side: THREE.BackSide })));
    const pannello = (w, h, x, y, z, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * 0.97, i * 0.94), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    pannello(3.2, 10, -7, 1, 3.5, 1.35); // striscia alta a sinistra, larga e morbida
    pannello(1.4, 10, 7, 1, 1.5, 1.2);   // striscia sottile a destra
    pannello(9, 2.5, 0, 8, 1, 0.8);      // dall'alto
    return pmrem.fromScene(s, 0.015).texture;
  })();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);

  // Luce morbida da studio: principale calda, riempimento rosato, controluce per i bordi del vetro
  const luce = new THREE.DirectionalLight(0xfff3e8, 1.5); luce.position.set(3.5, 6, 5); scena.add(luce);
  const riemp = new THREE.DirectionalLight(0xffe4dc, 0.55); riemp.position.set(-5, 2, 3); scena.add(riemp);
  const contro = new THREE.DirectionalLight(0xffffff, 1.3); contro.position.set(-1, 4, -6); scena.add(contro);

  /* ---------- Materiali ---------- */
  const vetro = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.09,
    transmission: 1, thickness: 0.6, ior: 1.46,
    attenuationColor: new THREE.Color('#efe4e6'), attenuationDistance: 5,
    envMap: studio, envMapIntensity: 1.0, specularIntensity: 0.9
  });
  const smalto = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(passi[0] ? passi[0].dataset.smalto : '#D9A6A0'),
    roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.2, sheenColor: 0xffffff
  });
  // Oro satinato: metallo pieno, poco lucido, con riflessi lunghi e morbidi
  const oro = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#e2c48e'), metalness: 1, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 1.15 });

  /* ---------- Forme ---------- */
  const SEG = telefono ? 6 : 10;
  // Blocco a pianta quadrata con angoli e spigoli arrotondati, alto h (da y=0 a y=h).
  // Griglia liscia: ogni anello è il contorno del quadrato, rientrato verso l'interno sugli spigoli.
  function blocco(lato, h, raggio, smusso) {
    const sa = telefono ? 6 : 10, sb = telefono ? 6 : 9, a = lato / 2 - raggio;
    const P = [], Nn = [];
    [[a, a, 0], [-a, a, 0.5], [-a, -a, 1], [a, -a, 1.5]].forEach(([cx, cz, a0]) => {
      for (let k = 0; k <= sa; k++) {
        const t = (a0 + k / sa * 0.5) * Math.PI, nx = Math.cos(t), nz = Math.sin(t);
        P.push([cx + raggio * nx, cz + raggio * nz]); Nn.push([nx, nz]);
      }
    });
    const anelli = [];
    for (let i = 0; i <= sb; i++) { const f = i / sb * Math.PI / 2; anelli.push([smusso - smusso * Math.sin(f), smusso - smusso * Math.cos(f)]); }
    for (let i = 0; i <= sb; i++) { const f = i / sb * Math.PI / 2; anelli.push([smusso - smusso * Math.cos(f), h - smusso + smusso * Math.sin(f)]); }
    const M = P.length, pos = [], idx = [];
    anelli.forEach(([d, y]) => P.forEach((q, j) => pos.push(q[0] - Nn[j][0] * d, y, q[1] - Nn[j][1] * d)));
    for (let r = 0; r < anelli.length - 1; r++) for (let j = 0; j < M; j++) {
      const A = r * M + j, B = r * M + (j + 1) % M, C = (r + 1) * M + j, D = (r + 1) * M + (j + 1) % M;
      idx.push(A, C, B, B, C, D);
    }
    // Fondo e coperchio piatti (vertici doppi, così lo spigolo resta pulito)
    const tappa = (y, giu) => {
      const base = pos.length / 3, d = smusso;
      P.forEach((q, j) => pos.push(q[0] - Nn[j][0] * d, y, q[1] - Nn[j][1] * d));
      pos.push(0, y, 0);
      const c = base + M;
      for (let j = 0; j < M; j++) { const A = base + j, B = base + (j + 1) % M; if (giu) idx.push(c, A, B); else idx.push(c, B, A); }
    };
    tappa(0, true); tappa(h, false);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // Le facce devono guardare fuori: se il primo lato guarda dentro, si gira tutto
    const n = g.attributes.normal, x0 = pos[(sb + 2) * M * 3], z0 = pos[(sb + 2) * M * 3 + 2];
    if (n.getX((sb + 2) * M) * x0 + n.getZ((sb + 2) * M) * z0 < 0) { for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    return g;
  }

  const L = 1.5, H = 1.7;            // vetro: lato e altezza
  const perno = new THREE.Group();   // segue l'entrata e l'inclinazione
  const giro = new THREE.Group();    // ruota su se stesso
  const boccetta = new THREE.Group();
  perno.add(giro); giro.add(boccetta); scena.add(perno);

  // Smalto dentro: vetro spesso sui lati (0,16) e sul fondo (0,28)
  const liquido = new THREE.Mesh(blocco(L - 0.32, 1.12, 0.24, 0.07), smalto);
  liquido.position.y = 0.28;
  boccetta.add(liquido);
  const corpo = new THREE.Mesh(blocco(L, H, 0.36, 0.15), vetro);
  boccetta.add(corpo);
  // Collo di vetro, anello e tappo alto
  const collo = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.14, 48), vetro);
  collo.position.y = H + 0.07;
  boccetta.add(collo);
  const anello = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.05, 64), oro);
  anello.position.y = H + 0.155;
  boccetta.add(anello);
  const profilo = [[0, 0], [0.355, 0], [0.36, 0.02], [0.36, 1.18], [0.352, 1.215], [0.33, 1.236], [0.3, 1.245], [0, 1.245]].map(([x, y]) => new THREE.Vector2(x, y));
  const tappo = new THREE.Mesh(new THREE.LatheGeometry(profilo, telefono ? 48 : 96), oro);
  tappo.position.y = H + 0.18;
  boccetta.add(tappo);

  // Il marchio sul davanti: si vede girare, e sparisce dietro
  function marchio() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#c9a15f'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '300 italic 190px Newsreader, Georgia, serif';
    x.fillText('Velia', 512, 210);
    x.font = '600 46px "Albert Sans", system-ui, sans-serif';
    if ('letterSpacing' in x) x.letterSpacing = '16px';
    x.fillText('BEAUTY CENTER', 520, 360);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const etichetta = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.46),
    new THREE.MeshStandardMaterial({ map: marchio(), transparent: true, metalness: 0.7, roughness: 0.35, depthWrite: false })
  );
  etichetta.position.set(0, 0.86, L / 2 + 0.003);
  boccetta.add(etichetta);

  // Centra la boccetta sul suo perno (altezza totale circa 3,1)
  boccetta.position.y = -1.5;

  // Ombra morbida sotto
  function ombraTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(70,40,34,.34)'); g.addColorStop(.45, 'rgba(70,40,34,.12)'); g.addColorStop(1, 'rgba(70,40,34,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const ombra = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: ombraTex(), transparent: true, depthWrite: false }));
  ombra.rotation.x = -Math.PI / 2; ombra.scale.y = 0.42; ombra.position.y = -1.52;
  perno.add(ombra);

  // Punti a cui si agganciano le linee delle didascalie (non girano con la boccetta)
  const ganci = [
    { y: -0.55, r: 0.95 }, // smalto in basso
    { y: 0.45, r: 0.62 },  // collo
    { y: -0.05, r: 0.98 }, // spalla del vetro
    { y: 1.05, r: 0.45 }   // tappo
  ];

  /* ---------- Misure ---------- */
  let sporco = true;
  let W = 1, Hc = 1, larghezzaPrima = 0, mezzoVisibile = 3;
  const TAN = Math.tan(THREE.MathUtils.degToRad(12));
  function misura() {
    W = tela.clientWidth || 1; Hc = tela.clientHeight || 1;
    renderer.setSize(W, Hc, false);
    camera.aspect = W / Hc;
    // Sul telefono la tela è già solo la parte centrale; sul computer è tutto lo schermo: più margine
    const largo = W >= 760;
    const zH = (largo ? 4.7 : 4.0) / (2 * TAN);
    const zW = 2.7 / (2 * TAN * camera.aspect);    // la larghezza mentre gira
    const z = Math.max(zH, zW);
    camera.position.set(0, 1.25, z);
    camera.lookAt(0, largo ? 0.12 : -0.05, 0); // sul computer un po' più in basso, sotto il titolo
    camera.updateProjectionMatrix();
    mezzoVisibile = TAN * z * camera.aspect;
    linee.setAttribute('viewBox', `0 0 ${palco.clientWidth} ${palco.clientHeight}`);
    sporco = true;
  }
  const osserva = new ResizeObserver(() => {
    // Su telefono cambia solo l'altezza quando compaiono le barre: non serve rifare niente
    if (tela.clientWidth === larghezzaPrima && Math.abs(tela.clientHeight - Hc) < 2) return;
    larghezzaPrima = tela.clientWidth; misura();
  });
  osserva.observe(tela);
  misura();

  /* ---------- Didascalie e linee ---------- */
  const SVG = 'http://www.w3.org/2000/svg';
  const segni = passi.map(() => {
    const l = document.createElementNS(SVG, 'line'); linee.appendChild(l);
    const c = document.createElementNS(SVG, 'circle'); c.setAttribute('r', '3.5'); linee.appendChild(c);
    return { l, c };
  });

  /* ---------- Scorrimento ---------- */
  // Una sola lettura della posizione per fotogramma: quanto è avanti e se si vede
  let visibile = false;
  function progresso() {
    const r = sez.getBoundingClientRect();
    const ora = r.bottom > -80 && r.top < innerHeight + 80;
    if (ora && !visibile) sporco = true;
    visibile = ora;
    const tratto = r.height - palco.clientHeight;
    return tratto > 0 ? clamp01(-r.top / tratto) : 0;
  }

  let attuale = progresso(), prima = performance.now(), attivo = -2, finito = null;
  const v = new THREE.Vector3(), colA = new THREE.Color(), colB = new THREE.Color();
  const colori = passi.map((p) => new THREE.Color(p.dataset.smalto));
  // Dietro il vetro: il colore dello sfondo della sezione (vedi la nota in three.module.min.js)
  const sfondi = passi.map((p) => new THREE.Color(p.dataset.sfondo || '#FBF1EE'));
  renderer.coloreTrasmissione = sfondi[0].clone();

  function fotogramma(ora) {
    requestAnimationFrame(fotogramma);
    const dt = Math.min(0.05, (ora - prima) / 1000); prima = ora;
    const obiettivo = progresso();
    if (!visibile) return;
    const delta = obiettivo - attuale;
    if (Math.abs(delta) < 1e-4 && !sporco) return;
    attuale = Math.abs(delta) < 1e-4 ? obiettivo : attuale + delta * (1 - Math.exp(-dt * 11));
    sporco = false;
    disegna(attuale);
  }

  function disegna(p) {
    // 1. Entrata da sinistra, rotolando appena
    const e = smooth(0, ENTRA, p);
    const q = clamp01((p - ENTRA) / GIRA);          // giro: da 0 a 1
    perno.position.x = -(mezzoVisibile + 1.6) * (1 - e);
    giro.rotation.y = -0.55 - (1 - e) * 1.4 + q * Math.PI * 2;
    perno.rotation.x = 0.05 + Math.sin(q * Math.PI * 2) * 0.06;
    perno.rotation.z = (1 - e) * 0.12 + Math.sin(q * Math.PI * 4) * 0.025;

    // 2. Colore: 4 passi, cambia vicino alla fine di ognuno
    const f = q * N, i = Math.min(N - 1, Math.floor(f)), t = i < N - 1 ? smooth(0.78, 1, f - i) : 0;
    colA.copy(colori[i]); colB.copy(colori[Math.min(N - 1, i + 1)]);
    smalto.color.copy(colA).lerp(colB, t);
    renderer.coloreTrasmissione.copy(sfondi[i]).lerp(sfondi[Math.min(N - 1, i + 1)], t);

    // 3. Sfondo: strati sovrapposti che sfumano solo con l'opacità
    strati.forEach((s, k) => { s.style.opacity = k <= i ? 1 : (k === i + 1 ? t.toFixed(3) : 0); });

    // 4. Didascalia del passo (compare dopo l'entrata)
    const nuovo = e > 0.85 && p < 0.995 ? i : -1;
    if (nuovo !== attivo) {
      attivo = nuovo;
      passi.forEach((el, k) => el.classList.toggle('on', k === attivo));
      segni.forEach((s, k) => { s.l.classList.toggle('on', k === attivo); s.c.classList.toggle('on', k === attivo); });
      if (conta) conta.textContent = (Math.max(0, i) + 1) + ' / ' + N + ' · ' + passi[Math.max(0, i)].dataset.colore;
    }
    if (riempi) riempi.style.transform = 'scaleX(' + q.toFixed(4) + ')';
    if (testa) testa.classList.toggle('via', p > 0.06);
    const fatto = p >= FINE;
    if (fatto !== finito) { finito = fatto; fine.classList.toggle('on', fatto); }

    renderer.render(scena, camera);

    // 5. Linea sottile dalla boccetta alla didascalia attiva
    if (attivo >= 0) {
      const el = passi[attivo], g = ganci[attivo % ganci.length], s = segni[attivo];
      const stretto = palco.clientWidth < 760;
      const sinistra = !stretto && el.dataset.lato === 'sx';
      // Sul telefono la linea parte dalla base della boccetta: corta, fino alla didascalia sotto
      if (stretto) v.set(0.62, -1.38, 0.62); else v.set(sinistra ? -g.r : g.r, g.y, 0);
      perno.localToWorld(v); v.project(camera);
      const ox = tela.offsetLeft, oy = tela.offsetTop;
      const x = ox + (v.x * 0.5 + 0.5) * W, y = oy + (-v.y * 0.5 + 0.5) * Hc;
      const pr = palco.getBoundingClientRect(), er = el.getBoundingClientRect();
      const top = er.top - pr.top, left = er.left - pr.left;
      let x2, y2;
      if (stretto) { x2 = x; y2 = top - 12; }
      else { x2 = sinistra ? left + er.width + 18 : left - 18; y2 = top + 9; }
      s.l.setAttribute('x1', x.toFixed(1)); s.l.setAttribute('y1', y.toFixed(1));
      s.l.setAttribute('x2', x2.toFixed(1)); s.l.setAttribute('y2', y2.toFixed(1));
      s.c.setAttribute('cx', x.toFixed(1)); s.c.setAttribute('cy', y.toFixed(1));
    }
  }

  // Primo disegno subito, poi segue lo scorrimento
  disegna(attuale);
  requestAnimationFrame(fotogramma);
  // Per le prove: disegna un punto preciso dello scorrimento
  return { disegna: (p) => { attuale = p; disegna(p); }, osserva };
}
