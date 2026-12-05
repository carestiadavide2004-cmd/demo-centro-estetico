/* ==========================================================================
   VELIA · vetrina.js — gli oggetti 3D in cima al listino (Three.js 0.169, in locale).
   Si carica solo quando il listino si avvicina (vedi main.js).
   Stessa tecnica della demo Nova Pod: forme costruite nel codice, vetro con
   trasmissione vera, oro satinato, luce da studio. Un solo 3D alla volta,
   in una sola tela. Non dipende dallo scorrimento: entra da solo, poi gira piano.
   Si ferma quando la vetrina esce dallo schermo o la scheda del browser è nascosta.
   ========================================================================== */
import * as THREE from './vendor/three-0.169/three.module.min.js';
import { RoomEnvironment } from './vendor/three-0.169/RoomEnvironment.js';

const ENTRATA = 1.3;   // secondi per arrivare dal lato
const USCITA = 0.7;   // secondi per uscire dall'altro lato
const GIRO = 0.32;     // giro lento da fermo (radianti al secondo)
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const fuoriMorbido = (x) => 1 - Math.pow(1 - clamp01(x), 4);   // rallenta all'arrivo
const dentroMorbido = (x) => { x = clamp01(x); return x * x * x; };
const liscio = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * tela: il canvas. colori: { smalti: [{ smalto: '#hex' }, ...] }.
 * aColore(k): chiamata quando la boccetta davanti cambia colore (per la tinta dello sfondo).
 */
export function avvia(tela, colori, aColore) {
  const telefono = matchMedia('(max-width: 759px), (pointer: coarse)').matches;

  /* ---------- Motore ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  // Dietro il vetro la tinta della vetrina (modifica locale di Three.js, vedi credits.md)
  renderer.coloreTrasmissione = new THREE.Color('#F4E6E2');

  const scena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scena.environmentIntensity = 0.95;
  // Per vetro e lacca uno studio scuro con tre pannelli di luce: riflessi lunghi e morbidi
  const studio = (() => {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0e0b0a, side: THREE.BackSide })));
    const pannello = (w, h, x, y, z, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * 0.97, i * 0.94), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    pannello(3.2, 10, -7, 1, 3.5, 1.35);
    pannello(1.4, 10, 7, 1, 1.5, 1.2);
    pannello(9, 2.5, 0, 8, 1, 0.8);
    return pmrem.fromScene(s, 0.015).texture;
  })();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
  camera.position.set(0, 1.35, 10);
  camera.lookAt(0, 0.05, 0);

  const luce = new THREE.DirectionalLight(0xfff3e8, 1.5); luce.position.set(3.5, 6, 5); scena.add(luce);
  const riemp = new THREE.DirectionalLight(0xffe4dc, 0.55); riemp.position.set(-5, 2, 3); scena.add(riemp);
  const contro = new THREE.DirectionalLight(0xffffff, 1.3); contro.position.set(-1, 4, -6); scena.add(contro);

  /* ---------- Materiali ---------- */
  const vetro = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.09, transmission: 1, thickness: 0.6, ior: 1.46,
    attenuationColor: new THREE.Color('#efe4e6'), attenuationDistance: 5,
    envMap: studio, envMapIntensity: 1, specularIntensity: 0.9
  });
  // Vetro satinato del vasetto: luce che passa, ma diffusa
  const satinato = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fbfaf7'), metalness: 0, roughness: 0.34, transmission: 1, thickness: 1.2, ior: 1.5,
    attenuationColor: new THREE.Color('#e6e3dc'), attenuationDistance: 2.6,
    clearcoat: 0.6, clearcoatRoughness: 0.2,
    envMap: studio, envMapIntensity: 1.1, specularIntensity: 0.8
  });
  const oro = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#e2c48e'), metalness: 1, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 1.15 });
  const oroLucido = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#ecd3a0'), metalness: 1, roughness: 0.12, envMapIntensity: 1.3 });
  const oroScuro = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#b8955c'), metalness: 1, roughness: 0.42, envMapIntensity: 1 });
  // Lacca nera prugna, molto lucida
  const lacca = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#1c1216'), metalness: 0, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04, envMap: studio, envMapIntensity: 1.3 });
  const crema = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#fbf5ef'), roughness: 0.55, sheen: 0.6, sheenColor: 0xffffff });
  const rossettoMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#8f1d2c'), roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25, sheen: 0.3, sheenColor: 0xffd6d6 });

  const SEG = telefono ? 36 : 72; // oggetti piccoli: bastano meno segmenti
  const tornio = (punti, mat, seg) => new THREE.Mesh(new THREE.LatheGeometry(punti.map(([x, y]) => new THREE.Vector2(x, y)), seg || SEG), mat);
  // Profilo di un cilindro con spigoli arrotondati (r raggio, h altezza, b smusso), chiuso sopra e sotto
  function cilindro(r, h, b, sotto = true, sopra = true) {
    const p = [];
    const n = telefono ? 4 : 7;
    if (sotto) { p.push([0, 0]); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; p.push([r - b + b * Math.cos(a), b + b * Math.sin(a)]); } }
    else p.push([r, 0]);
    if (sopra) { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([r - b + b * Math.cos(a), h - b + b * Math.sin(a)]); } p.push([0, h]); }
    else p.push([r, h]);
    return p;
  }

  // Blocco a pianta quadrata con angoli e spigoli arrotondati (vetro delle boccette)
  function blocco(lato, h, raggio, smusso) {
    const sa = telefono ? 5 : 9, sb = telefono ? 5 : 8, a = lato / 2 - raggio;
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
    const n = g.attributes.normal, x0 = pos[(sb + 2) * M * 3], z0 = pos[(sb + 2) * M * 3 + 2];
    if (n.getX((sb + 2) * M) * x0 + n.getZ((sb + 2) * M) * z0 < 0) { for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    return g;
  }

  // Scritte in oro, disegnate su una texture
  function scritta(testo, sotto, w, h, verticale) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    if (verticale) { x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.translate(-h / 2, -w / 2); }
    const L = verticale ? h : w, A = verticale ? w : h;
    x.fillStyle = '#c9a15f'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `300 italic ${Math.round(A * (sotto ? 0.37 : 0.62))}px Newsreader, Georgia, serif`;
    x.fillText(testo, L / 2, A * (sotto ? 0.41 : 0.52));
    if (sotto) {
      x.font = `600 ${Math.round(A * 0.09)}px "Albert Sans", system-ui, sans-serif`;
      if ('letterSpacing' in x) x.letterSpacing = Math.round(A * 0.03) + 'px';
      x.fillText(sotto, L / 2 + A * 0.015, A * 0.7);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const marchioTex = scritta('Velia', 'BEAUTY CENTER', 1024, 512);
  const marchioMat = new THREE.MeshStandardMaterial({ map: marchioTex, transparent: true, metalness: 0.7, roughness: 0.35, depthWrite: false });

  // Ombra morbida sotto ogni oggetto
  const ombraMat = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(70,40,34,.36)'); g.addColorStop(.45, 'rgba(70,40,34,.13)'); g.addColorStop(1, 'rgba(70,40,34,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
  })();
  const ombra = (w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ombraMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.005; return m; };

  /* ---------- Gli oggetti ----------
     Ognuno: pezzi (gruppi che entrano, ognuno con il suo ritardo), misura (larghezza e altezza),
     anima(t, dt): movimento proprio dopo l'arrivo, azzera(): torna come all'inizio. */

  // UNGHIE: tre boccette di smalto
  function boccetta(colore) {
    const g = new THREE.Group();
    const L = 1.5, H = 1.7;
    const smalto = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(colore), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.2, sheenColor: 0xffffff });
    const liquido = new THREE.Mesh(blocco(L - 0.32, 1.12, 0.24, 0.07), smalto); liquido.position.y = 0.28; g.add(liquido);
    g.add(new THREE.Mesh(blocco(L, H, 0.36, 0.15), vetro));
    const collo = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.14, 32), vetro); collo.position.y = H + 0.07; g.add(collo);
    const anello = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.05, 48), oro); anello.position.y = H + 0.155; g.add(anello);
    const tappo = tornio([[0, 0], [0.355, 0], [0.36, 0.02], [0.36, 1.18], [0.352, 1.215], [0.33, 1.236], [0.3, 1.245], [0, 1.245]], oro); tappo.position.y = H + 0.18; g.add(tappo);
    const et = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.46), marchioMat); et.position.set(0, 0.86, L / 2 + 0.003); g.add(et);
    g.scale.setScalar(0.62);
    g.userData.smalto = smalto;
    return g;
  }
  function smalti() {
    const lista = colori.smalti.map((c) => new THREE.Color(c.smalto));
    const posti = [[-1.3, -0.55, 0.5], [0, 0.45, -0.25], [1.3, -0.55, 0.15]]; // x, z, angolo di partenza
    const pezzi = posti.map(([x, z, a], i) => {
      const p = new THREE.Group(); p.position.set(x, 0, z);
      const giro = new THREE.Group(); giro.rotation.y = a; p.add(giro);
      giro.add(boccetta(lista[i % lista.length]));
      p.add(ombra(2.1, 1.3));
      return { p, giro, ritardo: i * 0.16, base: a };
    });
    let k = 0, cambio = 0, prossimo = 3.4;
    const da = pezzi.map(() => new THREE.Color()), a = pezzi.map(() => new THREE.Color());
    const o = {
      pezzi, w: 3.75, h: 1.95,
      // Piccole e vicine: quella al centro un po' più avanti
      inclina() {
        pezzi.forEach((pz, i) => { pz.p.position.x = pz.x0 = (i - 1) * 0.9; pz.p.position.z = i === 1 ? 0.3 : -0.3; });
        o.w = 3.0;
      },
      azzera() {
        k = 0; cambio = 0; prossimo = 3.4;
        pezzi.forEach((pz, i) => pz.giro.children[0].userData.smalto.color.copy(lista[i % lista.length]));
        aColore(1);
      },
      anima(t, dt) {
        // Ogni tanto lo smalto passa al colore dopo: cipria, rosso, nude, bordeaux
        if (t > prossimo && cambio === 0) {
          k = (k + 1) % lista.length; cambio = 0.0001;
          pezzi.forEach((pz, i) => { da[i].copy(pz.giro.children[0].userData.smalto.color); a[i].copy(lista[(k + i) % lista.length]); });
          aColore((k + 1) % lista.length);
        }
        if (cambio > 0) {
          cambio += dt / 1.1;
          const e = liscio(0, 1, cambio);
          pezzi.forEach((pz, i) => pz.giro.children[0].userData.smalto.color.lerpColors(da[i], a[i], e));
          if (cambio >= 1) { cambio = 0; prossimo = t + 3.6; }
        }
      }
    };
    return o;
  }

  // TRUCCO: rossetto con astuccio oro che si apre
  function rossetto() {
    const p = new THREE.Group();
    const giro = new THREE.Group(); p.add(giro);
    const base = new THREE.Group(); base.position.x = -0.32; giro.add(base);
    // Astuccio: base appena più larga in basso, fascia lucida in alto, marchio in verticale
    base.add(tornio([[0, 0], [0.3, 0], [0.322, 0.012], [0.33, 0.04], [0.33, 0.1], [0.312, 0.16], [0.31, 0.86], [0.31, 0.88], [0, 0.88]], oro));
    base.add(tornio([[0, 0.88], [0.314, 0.88], [0.318, 0.9], [0.318, 1.1], [0.31, 1.12], [0, 1.12]], oroLucido));
    base.add(tornio([[0.333, 0.1], [0.333, 0.115]], oroScuro));
    const nomeR = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.62, 32, 1, true, -0.4, 0.8), new THREE.MeshStandardMaterial({ map: scritta('Velia', null, 256, 1024, true), transparent: true, metalness: 0.6, roughness: 0.5, depthWrite: false, color: '#9a7440' }));
    nomeR.position.y = 0.5; base.add(nomeR);
    const manica = tornio(cilindro(0.255, 0.5, 0.02, false, true), oroScuro); manica.position.y = 0.72; base.add(manica);
    // Lo stick: cilindro con la punta tagliata in obliquo
    const sg = new THREE.CylinderGeometry(0.205, 0.205, 0.62, SEG / 2, 6);
    const pos = sg.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0.3) pos.setY(i, 0.31 - (pos.getX(i) + 0.205) * 0.55);
    }
    sg.computeVertexNormals();
    const stick = new THREE.Mesh(sg, rossettoMat); stick.position.y = 0.92; base.add(stick);
    const tappo = new THREE.Group(); base.add(tappo);
    tappo.add(tornio([[0.24, 0], [0.315, 0], [0.32, 0.03], ...cilindro(0.32, 0.98, 0.05, false, true).slice(1)], oro));
    tappo.add(tornio([[0.324, 0.04], [0.324, 0.16]], oroLucido));
    p.add(ombra(2.0, 1.2));
    const chiuso = 0.86;
    const su0 = 0.6, st0 = 0.72;
    return {
      pezzi: [{ p, giro, ritardo: 0, base: 0.35 }], w: 1.9, h: 2.05,
      azzera() { tappo.position.set(0, chiuso, 0); stick.position.y = st0; manica.position.y = su0; },
      anima(t) {
        // Il tappo si alza, si sposta di lato e si appoggia; poi lo stick esce un po'
        const su = liscio(0.15, 0.7, t), lato = liscio(0.6, 1.35, t), giu = liscio(1.0, 1.55, t);
        tappo.position.set(lato * 0.95, chiuso + su * 0.95 - giu * (chiuso + 0.95), 0);
        const fuori = liscio(1.3, 2.2, t);
        manica.position.y = su0 + fuori * 0.22;
        stick.position.y = st0 + fuori * 0.55;
      }
    };
  }

  // VISO: vasetto di crema in vetro satinato con coperchio oro sollevato
  function vasetto() {
    const p = new THREE.Group();
    const giro = new THREE.Group(); p.add(giro);
    // Vetro spesso: aperto sopra, con il bordo arrotondato e il fondo pieno
    giro.add(tornio([...cilindro(0.82, 0.86, 0.12, true, false), [0.81, 0.872], [0.77, 0.882], [0.73, 0.872], [0.715, 0.85], [0.715, 0.27], [0, 0.27]], satinato));
    const dentro = tornio(cilindro(0.66, 0.5, 0.06, true, false), crema); dentro.position.y = 0.27; giro.add(dentro);
    // Superficie della crema, appena bombata, con un ricciolo
    const sup = tornio([[0.66, 0.77], [0.58, 0.795], [0.35, 0.808], [0, 0.812]], crema); giro.add(sup);
    const ricciolo = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.055, 12, 40, Math.PI * 1.4), crema);
    ricciolo.rotation.x = -Math.PI / 2; ricciolo.position.set(0.05, 0.815, 0.05); giro.add(ricciolo);
    const coperchio = new THREE.Group(); giro.add(coperchio);
    coperchio.add(tornio([[0.7, 0], ...cilindro(0.86, 0.34, 0.06, false, true)], oro));
    const filo = tornio([[0.862, 0.05], [0.862, 0.08]], oroScuro); coperchio.add(filo);
    // Sotto il coperchio il disco bianco di protezione, come nei vasetti veri
    const disco = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), new THREE.MeshStandardMaterial({ color: '#ece6df', roughness: 0.7 }));
    disco.rotation.x = Math.PI / 2; disco.position.y = 0.04; coperchio.add(disco);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.46), new THREE.MeshStandardMaterial({ map: marchioTex, transparent: true, metalness: 0.8, roughness: 0.4, depthWrite: false }));
    top.rotation.x = -Math.PI / 2; top.position.y = 0.343; coperchio.add(top);
    p.add(ombra(2.6, 1.5));
    return {
      pezzi: [{ p, giro, ritardo: 0, base: 0.2 }], w: 2.0, h: 2.1,
      azzera() { coperchio.position.set(0, 0.86, 0); coperchio.rotation.set(0, 0, 0); },
      anima(t) {
        const su = liscio(0.1, 1.0, t);
        coperchio.position.set(su * 0.2, 0.86 + su * 0.34 + Math.sin(t * 1.3) * 0.025 * su, su * -0.08);
        coperchio.rotation.set(su * -0.1, 0, su * -0.26);
      }
    };
  }

  // SOPRACCIGLIA E CIGLIA: mascara laccato con tappo oro, in diagonale
  function mascara() {
    const p = new THREE.Group();
    const incl = new THREE.Group(); p.add(incl);
    const giro = new THREE.Group(); incl.add(giro);
    const asse = new THREE.Group(); asse.position.y = -1.3; giro.add(asse);
    asse.add(tornio(cilindro(0.2, 1.5, 0.05), lacca));
    const coll = tornio([[0.205, 1.47], [0.205, 1.53]], oroScuro); asse.add(coll);
    const tappo = new THREE.Group(); tappo.position.y = 1.5; asse.add(tappo);
    tappo.add(tornio(cilindro(0.206, 1.08, 0.07, false, true), oro));
    tappo.add(tornio([[0.209, 0.0], [0.209, 0.07]], oroLucido));
    const stelo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.7, 16), oroScuro); stelo.position.y = -0.35; tappo.add(stelo);
    // Scritta verticale sul tubo
    const nome = new THREE.Mesh(new THREE.CylinderGeometry(0.202, 0.202, 1.0, 32, 1, true, -0.5, 1.0), new THREE.MeshStandardMaterial({ map: scritta('Velia', null, 256, 1024, true), transparent: true, metalness: 0.8, roughness: 0.35, depthWrite: false }));
    nome.position.y = 0.72; asse.add(nome);
    p.add(ombra(2.8, 1.0));
    const o = {
      pezzi: [{ p, giro, ritardo: 0, base: 0.4 }], w: 1.9, h: 2.4,
      azzera() { giro.position.y = 0; tappo.position.y = 1.5; },
      // In una vetrina larga sta più in diagonale; in una alta quasi in piedi
      inclina(stretto) {
        const a = stretto ? 0.66 : 0.34, c = Math.cos(a), sn = Math.sin(a);
        incl.rotation.z = -a;
        incl.position.y = 1.29 * c + 0.21 * sn + 0.1;
        o.h = 2 * incl.position.y; o.w = 2 * (1.29 * sn + 0.21 * c);
      },
      anima(t) { giro.position.y = Math.sin(t * 1.1) * 0.035; tappo.position.y = 1.5 + liscio(0.2, 1.1, t) * 0.34; }
    };
    return o;
  }

  const fabbriche = { smalti, rossetto, vasetto, mascara };
  const pronti = {};
  function oggetto(nome) {
    if (!pronti[nome]) {
      const o = fabbriche[nome]();
      o.nome = nome;
      o.radice = new THREE.Group();
      o.pezzi.forEach((pz) => o.radice.add(pz.p));
      o.radice.visible = false;
      scena.add(o.radice);
      pronti[nome] = o;
    }
    return pronti[nome];
  }

  /* ---------- Misure ---------- */
  let W = 1, Hc = 1, visibileW = 4, visibileH = 3, stretto = true;
  const TAN = Math.tan(THREE.MathUtils.degToRad(11));
  function misura() {
    W = tela.clientWidth || 1; Hc = tela.clientHeight || 1;
    renderer.setSize(W, Hc, false);
    camera.aspect = W / Hc;
    camera.updateProjectionMatrix();
    const d = camera.position.length();
    visibileH = 2 * d * TAN; visibileW = visibileH * camera.aspect;
    stretto = camera.aspect > 1.05; // tela più larga che alta: mascara più in diagonale
    Object.values(pronti).forEach(adatta);
    sporco = true;
  }
  // La tela è nell'angolo in basso a destra della foto: l'oggetto sta a destra e in basso,
  // il resto della tela serve a non tagliarlo mentre gira. Entra ed esce dal bordo destro.
  function adatta(o) {
    if (o.inclina) o.inclina(stretto);
    const s = Math.min(visibileW * 0.6 / o.w, visibileH * 0.8 / o.h);
    o.scala = s;
    o.radice.scale.setScalar(s);
    o.radice.position.x = visibileW / 2 - visibileW * 0.07 - o.w * s / 2;
    o.radice.position.y = -visibileH / 2 + visibileH * 0.1 + 0.05;
    o.fuori = (visibileW / 2 - o.radice.position.x) + o.w * s * 0.7 + 0.3;
  }
  let sporco = true, larghezzaPrima = 0;
  const osserva = new ResizeObserver(() => {
    // Sul telefono la tastiera e le barre cambiano solo l'altezza della pagina: qui conta la tela
    if (tela.clientWidth === larghezzaPrima && Math.abs(tela.clientHeight - Hc) < 2) return;
    larghezzaPrima = tela.clientWidth; misura();
  });
  osserva.observe(tela);
  misura();

  /* ---------- Entrate e uscite ---------- */
  let attuale = null;       // { o, dir, t, stato: 'entra' | 'fermo' }
  const uscenti = [];       // { o, dir, t }
  let inAttesa = null, visibile = false;

  function posa(o, x, giro, nascosto) {
    o.pezzi.forEach((pz) => { pz.p.position.x = pz.x0 + x / o.scala; pz.giro.rotation.y = pz.base + giro; });
    o.radice.visible = !nascosto;
  }
  function prepara(o) {
    o.pezzi.forEach((pz) => { if (pz.x0 === undefined) pz.x0 = pz.p.position.x; });
  }

  function mostra(nome) {
    const dir = 1; // sempre dal bordo destro, dove sta l'angolo
    if (attuale && attuale.o.nome === nome) return;
    if (attuale) { uscenti.push({ o: attuale.o, dir: -1, t: 0, giro: attuale.giro }); attuale = null; }
    if (!nome || !fabbriche[nome]) { sporco = true; avviaCiclo(); return; }
    const o = oggetto(nome);
    adatta(o); prepara(o); o.azzera();
    // Se lo stesso oggetto stava ancora uscendo, lo riprende da capo
    for (let i = uscenti.length - 1; i >= 0; i--) if (uscenti[i].o === o) uscenti.splice(i, 1);
    // Se un oggetto sta uscendo, il nuovo parte dopo: non si incrociano
    attuale = { o, dir, t: uscenti.length ? -0.5 : 0, giro: 0, stato: 'entra' };
    posa(o, dir * o.fuori, 0, true);
    if (!visibile) inAttesa = attuale; // entra quando la vetrina si vede
    avviaCiclo();
  }

  /* ---------- Ciclo ---------- */
  let rafId = 0, prima = 0;
  const destinazione = new THREE.Color('#F4E6E2');
  function avviaCiclo() {
    if (rafId || !visibile || document.hidden) return;
    prima = performance.now();
    rafId = requestAnimationFrame(fotogramma);
  }
  function fotogramma(ora) {
    rafId = 0;
    const dt = Math.min(0.05, (ora - prima) / 1000); prima = ora;
    let vivo = false;

    for (let i = uscenti.length - 1; i >= 0; i--) {
      const u = uscenti[i]; u.t += dt;
      const e = dentroMorbido(u.t / USCITA);
      u.o.pezzi.forEach((pz) => {
        pz.p.position.x = pz.x0 + (-u.dir * u.o.fuori * e) / u.o.scala;
        pz.giro.rotation.y = pz.base + u.giro - u.dir * Math.PI * 1.2 * e;
      });
      if (u.t >= USCITA) { u.o.radice.visible = false; uscenti.splice(i, 1); }
      vivo = true;
    }

    if (attuale && attuale !== inAttesa) {
      const a = attuale, o = a.o;
      a.t += dt;
      o.radice.visible = true;
      let fermo = true;
      o.pezzi.forEach((pz) => {
        const k = (a.t - pz.ritardo) / ENTRATA;
        const e = fuoriMorbido(k);
        if (k < 1) fermo = false;
        // Arriva dal lato girando su se stesso (un giro intero che rallenta), poi gira piano
        pz.p.position.x = pz.x0 + (a.dir * o.fuori * (1 - e)) / o.scala;
        pz.giro.rotation.y = pz.base + a.giro + a.dir * Math.PI * 2 * (1 - e);
      });
      a.giro += GIRO * dt * (fermo ? 1 : liscio(0.5, 1, (a.t - o.pezzi[o.pezzi.length - 1].ritardo) / ENTRATA));
      if (fermo) a.stato = 'fermo';
      o.anima(Math.max(0, a.t - ENTRATA - o.pezzi[o.pezzi.length - 1].ritardo), dt);
      vivo = true;
    }

    // Il vetro vede dietro di sé la tinta della vetrina (sfuma insieme allo sfondo)
    if (!renderer.coloreTrasmissione.equals(destinazione)) { renderer.coloreTrasmissione.lerp(destinazione, Math.min(1, dt * 3)); vivo = vivo || !!attuale; }

    if (vivo || sporco) { renderer.render(scena, camera); sporco = false; }
    if (vivo) avviaCiclo();
  }

  /* ---------- Pausa ---------- */
  function vedi(si) {
    visibile = si;
    if (si && inAttesa) { inAttesa = null; }
    if (si) { sporco = true; avviaCiclo(); }
    else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }
  const io = new IntersectionObserver((v) => vedi(v[0].isIntersecting), { rootMargin: '40px 0px' });
  io.observe(tela);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
    else avviaCiclo();
  });

  return {
    mostra,
    tinta(hex, subito) { destinazione.set(hex); if (subito) renderer.coloreTrasmissione.copy(destinazione); sporco = true; avviaCiclo(); },
    // Per le prove e per le immagini ferme: salta all'oggetto già fermo al centro
    fermo(nome, t) {
      uscenti.forEach((u) => { u.o.radice.visible = false; }); uscenti.length = 0;
      Object.values(pronti).forEach((o) => { o.radice.visible = false; });
      if (!nome) { attuale = null; renderer.render(scena, camera); return; }
      const o = oggetto(nome); adatta(o); prepara(o); o.azzera();
      attuale = { o, dir: 1, t: ENTRATA + 0.5 + (t || 3), giro: 0, stato: 'fermo' };
      inAttesa = null;
      o.anima(t || 3, 0.016); o.anima(t || 3, 1);
      posa(o, 0, 0, false);
      renderer.render(scena, camera);
    },
    osserva, io
  };
}
