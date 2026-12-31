import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toEastern } from '../lib/arabic';
import { bookGroups, LAYERS, type Item, type MapData } from './data';

/** What the map should bring forward. `focus`: where the camera goes. */
export interface View {
  lit: Set<string> | null; // null: everything
  /** thin curves from a person or source to the sheikh's books (or from a book to them) */
  fan: [string, string][];
  /** checked links to light up, as "a>b" */
  edges: Set<string> | null;
  focus: string | 'all' | 'chain' | 'teachers';
  /** only the sheikh's books, seen from above */
  books?: boolean;
}

const TOP = 9.6, SELF = -5.5, BOOKS = -7.9;
/** Stops of the side rail: the top, the seven layers, then his books. */
export const LEVELS = ['النبي ﷺ', ...LAYERS.slice(1), 'كتب الشيخ'];
const LAYER_Y = [TOP, 7.3, 5.3, 3.5, 1.5, -0.3, -1.9, -3.7];
const BAND = [0, 0.35, 0.3, 0.6, 1.1, 0.7, 0.9, 0.5];
const GOLD = new THREE.Color('#E2C47A'), IVORY = new THREE.Color('#F5EFE0'), LEAF = new THREE.Color('#7FC3A0');

export class MapScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  private controls: OrbitControls;
  private pos = new Map<string, THREE.Vector3>();
  private size = new Map<string, number>();
  private ids: string[] = [];
  private inst: { mesh: THREE.InstancedMesh; ids: string[]; base: THREE.Color[]; kind: Item['kind'] }[] = [];
  private halo!: THREE.Points;
  private web!: THREE.LineSegments;
  private fan: THREE.LineSegments | null = null;
  private tubes: { key: string; mat: THREE.ShaderMaterial; mesh: THREE.Mesh }[] = [];
  private labels = new Map<string, { el: HTMLElement; w: number; h: number; shown: boolean }>();
  private view: View = { lit: null, fan: [], edges: null, focus: 'all' };
  private hover: string | null = null;
  private raf = 0;
  private last = 0;
  private dead = false;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private touched = false;
  private lastLabels = 0;
  private inset: Inset = { left: 0, top: 0, bottom: 0 };
  private captions: { el: HTMLElement; y: number; w: number }[] = [];
  private groups: { el: HTMLElement; at: THREE.Vector3; w: number }[] = [];
  private stop = -1;
  private fly: { t: number; from: Cam; to: Cam; secs: number } | null = null;
  private ro: ResizeObserver;
  private down: { x: number; y: number; id: number } | null = null;
  private time = { value: 0 };

  constructor(private host: HTMLElement, private labelHost: HTMLElement, private data: MapData, private onPick: (id: string | null) => void, private onTouch: () => void, private onLevel: (n: number) => void) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.75 : 2));
    const cv = this.renderer.domElement;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'خريطة ثلاثية الأبعاد للصلات. كل ما فيها متاح أيضًا من البحث والقوائم.');
    host.appendChild(cv);

    this.scene.background = backdrop();
    this.scene.fog = new THREE.Fog('#0F1A15', 26, 62);
    this.scene.add(new THREE.HemisphereLight('#fff4d8', '#1c3328', 1.9));
    const sun = new THREE.DirectionalLight('#ffe9b8', 2.2);
    sun.position.set(3, 14, 8);
    this.scene.add(sun);

    this.layout();
    this.rings();
    this.nodes();
    this.webLines();
    this.edges();
    this.makeLabels();

    this.controls = new OrbitControls(this.camera, cv);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, zoomToCursor: true, minDistance: 3, maxDistance: 60, minPolarAngle: 0.15, maxPolarAngle: 1.95, rotateSpeed: 0.6, zoomSpeed: 1.1, autoRotate: !this.calm, autoRotateSpeed: 0.35 });
    this.controls.addEventListener('start', () => { if (!this.touched) this.onTouch(); this.touched = true; this.controls.autoRotate = false; this.fly = null; });

    cv.addEventListener('pointerdown', this.onDown);
    cv.addEventListener('pointerup', this.onUp);
    cv.addEventListener('pointermove', this.onMove);
    cv.addEventListener('pointercancel', this.onLeave);
    cv.addEventListener('pointerleave', this.onLeave);
    document.addEventListener('visibilitychange', this.onVis);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.put(this.camFor('all'));
    this.raf = requestAnimationFrame(this.tick);
  }

  // ---------- where everything stands ----------

  private layout() {
    const { items, chains } = this.data;
    const at = (id: string, ang: number, r: number, y: number) => this.pos.set(id, new THREE.Vector3(Math.sin(ang) * r, y, Math.cos(ang) * r));
    at('nabi', 0, 0, TOP);
    at('self', 0, 0, SELF);

    // height inside a layer follows the year of death
    const byLayer = new Map<number, Item[]>();
    for (const i of items.values()) if (i.kind === 'person' && !i.chainOnly) byLayer.set(i.layer, [...(byLayer.get(i.layer) ?? []), i]);
    const y = new Map<string, number>([['nabi', TOP]]);
    for (const [l, list] of byLayer) {
      list.sort((a, b) => (a.death ?? 0) - (b.death ?? 0));
      list.forEach((p, i) => y.set(p.id, LAYER_Y[l] + (p.death === null ? (i % 2 ? 0.25 : -0.25) * BAND[l] * 2 : BAND[l] * (1 - (2 * i) / Math.max(1, list.length - 1)))));
    }

    // the two printed chains climb as two spirals, one each way
    const taken = new Map<number, number[]>();
    chains.forEach((c, ci) => {
      const dir = ci ? -1 : 1, s = c.s, n = s.length - 1;
      s.forEach((id, i) => {
        if (id === 'nabi') return;
        if (!y.has(id)) {
          let a = i, b = i;
          while (!y.has(s[a])) a--;
          while (!y.has(s[b])) b++;
          y.set(id, y.get(s[a])! + ((y.get(s[b])! - y.get(s[a])!) * (i - a)) / (b - a));
        }
        const l = items.get(id)!.layer;
        const ang = dir * i * 0.2;
        if (!this.pos.has(id)) at(id, ang, 5.1 - (2.4 * i) / n, y.get(id)!);
        taken.set(l, [...(taken.get(l) ?? []), ang]);
      });
    });

    // his two teachers stand in front, close above him
    at('albani', 0.62, 3, y.get('albani')!); at('azzam', -0.62, 3, y.get('albani')!);
    taken.set(7, [0.62, -0.62]);

    // everyone else takes the widest gap left on the layer's ring
    const R = [0, 3.3, 3.9, 4.6, 5.2, 5.4, 5.3, 4.7];
    const gap = (a: number, b: number) => { const d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); };
    for (const [l, list] of byLayer) {
      const used = taken.get(l) ?? [];
      [...list].sort((a, b) => b.pages - a.pages).forEach((p, k) => {
        if (this.pos.has(p.id)) return;
        let best = 0, far = -1;
        for (let i = 0; i < 180; i++) {
          const a = (i / 180) * 2 * Math.PI + l * 0.37;
          const d = used.length ? Math.min(...used.map((u) => gap(u, a))) : 9;
          if (d > far + 1e-6) { far = d; best = a; }
        }
        used.push(best);
        at(p.id, best, R[l] + (k % 2 ? 0.7 : 0), y.get(p.id)!);
      });
    }

    // source books: a small ring around their author, on the outer side
    const bySrc = new Map<string, Item[]>();
    for (const i of items.values()) if (i.kind === 'src') bySrc.set(i.author!, [...(bySrc.get(i.author!) ?? []), i]);
    for (const [a, list] of bySrc) {
      const c = this.pos.get(a)!, out = new THREE.Vector3(c.x, 0, c.z).normalize(), side = new THREE.Vector3(out.z, 0, -out.x);
      list.forEach((s, i) => {
        const t = (i / list.length) * 2 * Math.PI + 0.9, r = list.length > 8 ? 0.95 : 0.6;
        this.pos.set(s.id, c.clone().addScaledVector(out, 0.55).addScaledVector(side, Math.cos(t) * r).add(new THREE.Vector3(0, Math.sin(t) * r * 0.75, 0)));
      });
    }

    // his books: a rosette, one petal for each category
    const all = [...items.values()].filter((i) => i.kind === 'book');
    let from = 0;
    for (const g of bookGroups) {
      const list = all.filter((b) => b.color === g.color);
      const span = (list.length / all.length) * 2 * Math.PI;
      list.forEach((b, i) => {
        // equal area: angle by golden steps inside the petal, radius by square root
        const u = ((i * 0.618034) % 1) * 0.86 + 0.07;
        const r = 1.5 + 4.9 * Math.sqrt((i + 0.5) / list.length);
        at(b.id, from + span * u, r, BOOKS + (r * r) * 0.016);
      });
      from += span;
    }
  }

  // ---------- drawing ----------

  private ringLines!: THREE.LineSegments;
  private rings() {
    const pts: number[] = [];
    [3.6, 4.2, 5, 5.5, 5.7, 5.6, 5].forEach((r, i) => {
      for (let k = 0; k < 120; k += 2) for (const j of [k, k + 1]) { const a = (j / 120) * 2 * Math.PI; pts.push(Math.sin(a) * r, LAYER_Y[i + 1], Math.cos(a) * r); }
    });
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.ringLines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#C9A24A', transparent: true, opacity: 0.16, depthWrite: false }));
    this.scene.add(this.ringLines);
  }

  private nodes() {
    const { items } = this.data;
    const pick = (f: (i: Item) => boolean) => [...items.values()].filter(f);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    const add = (list: Item[], geo: THREE.BufferGeometry, scale: (i: Item) => number, color: (i: Item) => THREE.Color, rough: number, glow: number) => {
      const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: rough, metalness: 0.15, emissive: '#ffffff', emissiveIntensity: 0 }), list.length);
      const base = list.map(color);
      list.forEach((it, i) => {
        const p = this.pos.get(it.id)!, s = scale(it);
        q.setFromAxisAngle(up, Math.atan2(p.x, p.z));
        mesh.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(s, s, s)));
        mesh.setColorAt(i, base[i]);
        this.size.set(it.id, s);
      });
      (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = glow;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      this.inst.push({ mesh, ids: list.map((i) => i.id), base, kind: list[0].kind });
    };
    const big = Math.sqrt(1800);
    add(pick((i) => i.kind === 'person'), new THREE.SphereGeometry(1, 20, 14), (i) => (i.chainOnly ? 0.075 : 0.1 + 0.17 * (Math.sqrt(i.pages) / big)), (i) => (i.chainOnly ? IVORY : GOLD).clone().lerp(IVORY, i.layer < 3 ? 0.55 : 0), 0.45, 0.04);
    add(pick((i) => i.kind === 'src'), new THREE.OctahedronGeometry(1), () => 0.085, () => LEAF, 0.5, 0.03);
    // a small standing book: cover boards with lighter pages between them
    const cover = new THREE.BoxGeometry(0.24, 0.34, 0.09);
    add(pick((i) => i.kind === 'book'), cover, () => 1, (i) => new THREE.Color(i.color), 0.6, 0.02);
    add(pick((i) => i.kind === 'self'), new THREE.SphereGeometry(1, 20, 14), () => 0.15, () => IVORY, 0.5, 0.05);

    // soft light around each person, and one larger light at the top
    const glow = pick((i) => i.kind !== 'book' && i.kind !== 'src');
    const p: number[] = [], s: number[] = [];
    for (const i of glow) { p.push(...this.pos.get(i.id)!.toArray()); s.push(i.kind === 'nabi' ? 3.6 : i.kind === 'self' ? 0.9 : (this.size.get(i.id) ?? 0.1) * 5.5); }
    this.ids = glow.map((i) => i.id);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
    g.setAttribute('o', new THREE.Float32BufferAttribute(s.map(() => 1), 1));
    this.halo = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 800 } },
      vertexShader: 'attribute float s;attribute float o;uniform float h;varying float v;void main(){v=o;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*h/-p.z;}',
      fragmentShader: 'varying float v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(vec3(1.,.84,.52)*a*.62*v,1.);}',
    }));
    this.halo.frustumCulled = false;
    this.scene.add(this.halo);
  }

  /** A curve that leans in to the sheikh's place on its way to the books. */
  private bend(a: THREE.Vector3, b: THREE.Vector3) {
    return new THREE.CubicBezierCurve3(a, new THREE.Vector3(a.x * 0.45, a.y * 0.4 + SELF * 0.6, a.z * 0.45), new THREE.Vector3(b.x * 0.3, SELF + 0.2, b.z * 0.3), b);
  }
  private lines(pairs: [string, string][], seg: number, opacity: number, color: (a: string, t: number) => THREE.Color) {
    const v = new Float32Array(pairs.length * seg * 6), c = new Float32Array(pairs.length * seg * 6);
    let k = 0;
    for (const [a, b] of pairs) {
      const pts = this.bend(this.pos.get(a)!, this.pos.get(b)!).getPoints(seg);
      for (let i = 0; i < seg; i++) for (const j of [i, i + 1]) { pts[j].toArray(v, k); color(b, j / seg).toArray(c, k); k += 3; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(v, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    l.frustumCulled = false;
    this.scene.add(l);
    return l;
  }
  private webLines() {
    const pairs: [string, string][] = [];
    for (const i of this.data.items.values()) if (i.kind === 'person') for (const [b] of i.mentions) pairs.push([i.id, 'b:' + b]);
    const c = new THREE.Color('#8a7440');
    this.web = this.lines(pairs, 12, 0.036, () => c);
  }

  /** The checked links: gold threads with a light travelling down from the elder to the younger. */
  private edges() {
    const pairs = new Map<string, [string, string]>();
    for (const r of this.data.rel) pairs.set(r.a + '>' + r.b, [r.a, r.b]);
    for (const c of this.data.chains) for (let i = 1; i < c.s.length; i++) pairs.set(c.s[i - 1] + '>' + c.s[i], [c.s[i - 1], c.s[i]]);
    let n = 0;
    for (const [key, [a, b]] of pairs) {
      const A = this.pos.get(b)!, B = this.pos.get(a)!, mid = A.clone().add(B).multiplyScalar(0.5);
      const out = new THREE.Vector3(mid.x, 0, mid.z);
      if (b !== 'nabi' && out.length() > 0.1) mid.addScaledVector(out.normalize(), A.distanceTo(B) * 0.12);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { t: this.time, o: { value: 0.5 }, f: { value: (n++ * 0.37) % 1 } },
        vertexShader: 'varying float x;void main(){x=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform float t;uniform float o;uniform float f;varying float x;void main(){float d=fract(t*.16+f)*1.4-.2-x;float g=exp(-d*d*260.);gl_FragColor=vec4(vec3(.89,.72,.4)*o+vec3(1.,.9,.65)*g*o*1.3,1.);}',
      });
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, B), 28, 0.022, 6), mat);
      this.scene.add(mesh);
      this.tubes.push({ key, mat, mesh });
    }
    // stem from the sheikh down to his books
    const stems = [...this.data.items.values()].filter((i) => i.kind === 'book').map((b) => {
      const p = this.pos.get(b.id)!, s = this.pos.get('self')!;
      return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, new THREE.Vector3(p.x * 0.55, SELF - 0.5, p.z * 0.55), p), 10, 0.006, 3);
    });
    this.scene.add(new THREE.Mesh(mergeGeometries(stems)!, new THREE.MeshBasicMaterial({ color: '#C9A24A', transparent: true, opacity: 0.28, depthWrite: false })));
  }

  // ---------- names ----------

  private makeLabels() {
    for (const i of this.data.items.values()) {
      const el = document.createElement('span');
      el.className = `m-label is-${i.kind}` + (i.chainOnly ? ' is-chain' : '');
      el.textContent = toEastern(i.id === 'c1a' ? 'المسلَّم القيسي وصاحباه' : i.name);
      if (i.name.includes('ﷺ')) { // the display font draws this sign as a square block
        const [a, b] = toEastern(i.name).split('ﷺ'), saw = document.createElement('span');
        saw.className = 'm-saw'; saw.textContent = 'ﷺ';
        el.replaceChildren(a, saw, b);
      }
      this.labelHost.appendChild(el);
      this.labels.set(i.id, { el, w: 0, h: 0, shown: false });
    }
    for (let l = 1; l < LAYERS.length; l++) {
      const el = document.createElement('span');
      el.className = 'm-label is-layer';
      el.textContent = LAYERS[l];
      this.labelHost.appendChild(el);
      this.captions.push({ el, y: LAYER_Y[l], w: 0 });
    }
    for (const g of bookGroups) {
      const m = this.petal(g.id), a = Math.atan2(m.x, m.z), el = document.createElement('button');
      if (!m.lengthSq()) continue;
      el.type = 'button'; el.tabIndex = -1;
      el.className = 'm-label is-group';
      el.textContent = g.short;
      el.style.setProperty('--c', g.color);
      el.addEventListener('click', () => this.onPick('g:' + g.id));
      this.labelHost.appendChild(el);
      this.groups.push({ el, at: new THREE.Vector3(Math.sin(a) * 7.5, BOOKS + 0.9, Math.cos(a) * 7.5), w: 0 });
    }
    this.measure();
    void document.fonts.ready.then(() => this.measure());
  }
  private measure() {
    if (this.dead) return;
    for (const l of this.labels.values()) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    for (const c of this.captions) c.w = c.el.offsetWidth;
    for (const g of this.groups) g.w = g.el.offsetWidth;
    this.lastLabels = 0;
  }

  private v = new THREE.Vector3();
  private screen(id: string) {
    const v = this.v.copy(this.pos.get(id)!).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.host.clientWidth, y: ((1 - v.y) / 2) * this.host.clientHeight, z: v.z };
  }

  private weight = new Map<string, number>();
  /** distance from the eye to the middle of the map, at this item's height */
  private axis(id: string) { const c = this.camera.position; return Math.hypot(c.x, c.y - this.pos.get(id)!.y, c.z); }
  private rank(i: Item) {
    const { lit, focus } = this.view;
    if (i.id === this.hover) return 1e9;
    if (i.id === focus) return 1e8;
    if (this.view.books && i.kind !== 'book') return -1;
    if (i.kind === 'nabi') return 1e7;
    if (i.kind === 'self') return 1e6;
    if (lit) {
      if (!lit.has(i.id)) return -1;
      if (i.kind === 'book' && this.view.books) {
        // the whole rosette shows its categories; names come with a category, or on zooming in
        const d = this.pos.get(i.id)!.distanceTo(this.camera.position);
        return this.whole() ? -1 : 1e4 - d;
      }
      return 1e4 + (this.weight.get(i.id) ?? i.pages) + (i.chainOnly ? 1500 : 0);
    }
    // up close, the books and sources say their names too
    if (i.kind === 'book' || i.kind === 'src') return this.pos.get(i.id)!.distanceTo(this.camera.position) < (i.kind === 'book' ? 15 : 9) ? 5 + 1 / (1 + this.pos.get(i.id)!.distanceTo(this.camera.position)) : -1;
    return i.chainOnly ? 0 : 10 + i.pages;
  }
  private drawLabels(now: number) {
    const again = now - this.lastLabels > 140;
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (again) {
      this.lastLabels = now;
      const boxes: number[][] = [];
      const list = [...this.data.items.values()].map((i) => [this.rank(i), i] as const).sort((a, b) => b[0] - a[0]);
      for (const [r, i] of list) {
        const l = this.labels.get(i.id)!;
        let show = r >= 0;
        if (show) {
          const s = this.screen(i.id), y = s.y + this.drop(i);
          const b = [s.x - l.w / 2 - 3, y - 1, s.x + l.w / 2 + 3, y + l.h - 3];
          const depth = this.pos.get(i.id)!.distanceTo(this.camera.position);
          const cam = this.axis(i.id);
          const back = i.kind !== 'book' && depth - cam > 1.2 && r < 1e5;
          const old = l.shown ? 3 : 0; // a name already shown keeps its place a little longer
          show = s.z < 1 && b[2] > 0 && b[0] < w && b[3] > 0 && b[1] < h && (!back || !!this.view.lit)
            && !boxes.some((o) => b[0] + old < o[2] && b[2] - old > o[0] && b[1] + old < o[3] && b[3] - old > o[1]);
          if (show) { boxes.push(b); l.el.style.setProperty('--far', String(THREE.MathUtils.clamp(1.05 - (depth - cam + 5) / 16, 0.4, 1))); }
        }
        if (show !== l.shown) { l.shown = show; l.el.classList.toggle('on', show); }
      }
    }
    for (const [id, l] of this.labels) {
      if (!l.shown) continue;
      const s = this.screen(id);
      l.el.style.transform = `translate3d(${(s.x - l.w / 2).toFixed(1)}px,${(s.y + this.drop(this.data.items.get(id)!)).toFixed(1)}px,0)`;
    }
  }
  /** the layers' names, down the left side; only where there is room */
  private whole() { return this.view.focus === 'books' && this.camera.position.distanceTo(this.controls.target) > this.camFor('books').d * 0.8; }
  private drawCaptions() {
    const W = this.host.clientWidth, H = this.host.clientHeight, whole = this.whole();
    for (const g of this.groups) {
      g.el.classList.toggle('on', whole);
      if (!whole) continue;
      const v = this.v.copy(g.at).project(this.camera);
      const x = THREE.MathUtils.clamp(((v.x + 1) / 2) * W - g.w / 2, this.inset.left + 6, Math.max(this.inset.left + 6, W - g.w - 6));
      g.el.style.transform = `translate3d(${x.toFixed(1)}px,${(((1 - v.y) / 2) * H - 16).toFixed(1)}px,0)`;
    }
    // which stop of the rail is in the middle; none while the whole map shows
    const t = this.controls.target.y, d = this.camera.position.distanceTo(this.controls.target);
    let stop = -1;
    if (d < this.camFor('all').d * 0.8) { const ys = [...LAYER_Y, BOOKS + 0.8]; ys.forEach((y, i) => { if (stop < 0 || Math.abs(y - 0.2 - t) < Math.abs(ys[stop] - 0.2 - t)) stop = i; }); }
    if (stop !== this.stop) { this.stop = stop; this.onLevel(stop); }
    const on = !this.inset.left && this.host.clientWidth >= 900;
    const side = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0).setY(0).normalize().multiplyScalar(-7.9);
    for (const c of this.captions) {
      c.el.classList.toggle('on', on);
      if (!on) continue;
      const v = this.v.set(side.x, c.y, side.z).project(this.camera);
      c.el.style.transform = `translate3d(${(((v.x + 1) / 2) * this.host.clientWidth - c.w).toFixed(1)}px,${(((1 - v.y) / 2) * this.host.clientHeight - 12).toFixed(1)}px,0)`;
    }
  }
  /** how far under its node a name sits, in px */
  private drop(i: Item) {
    if (i.kind === 'nabi') return -this.labels.get('nabi')!.h - 6;
    const d = this.pos.get(i.id)!.distanceTo(this.camera.position);
    const r = i.kind === 'book' ? 0.2 : this.size.get(i.id) ?? 0.1;
    return (r * this.host.clientHeight) / (2 * Math.tan((this.camera.fov * Math.PI) / 360) * d) + 2;
  }

  // ---------- choosing ----------

  private hit(e: PointerEvent, slop: number): string | null {
    const box = this.host.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    // a name can be pressed too
    for (const [id, l] of this.labels) {
      if (!l.shown) continue;
      const s = this.screen(id), t = s.y + this.drop(this.data.items.get(id)!);
      if (Math.abs(x - s.x) < l.w / 2 + 2 && y > t && y < t + l.h) return id;
    }
    let best: string | null = null, near = slop;
    const lit = this.view.lit;
    for (const i of this.data.items.values()) {
      const s = this.screen(i.id);
      if (s.z > 1 || (this.view.books && i.kind !== 'book' && i.kind !== 'self')) continue;
      let d = Math.hypot(x - s.x, y - s.y) + (this.pos.get(i.id)!.distanceTo(this.camera.position) - this.axis(i.id)) * 0.25;
      if (lit && !lit.has(i.id)) d += slop * 0.5;
      if (d < near) { best = i.id; near = d; }
    }
    return best;
  }
  // One finger: sideways turns the map, up and down moves along it (OrbitControls would tilt it instead).
  // Two fingers: zoom towards the fingers, and move.
  private fingers = new Map<number, { x: number; y: number }>();
  private glide = 0;
  private hold(phi: number | null) { this.controls.minPolarAngle = phi ?? 0.15; this.controls.maxPolarAngle = phi ?? 1.95; }
  private tilt() { return THREE.MathUtils.mapLinear(THREE.MathUtils.clamp(this.controls.target.y, -7.5, -2.5), -7.5, -2.5, 0.95, 1.38); }
  private slide(px: number) {
    const c = this.controls, off = this.camera.position.clone().sub(c.target), sph = new THREE.Spherical().setFromVector3(off);
    const unit = (2 * Math.tan((this.camera.fov * Math.PI) / 360) * sph.radius) / this.host.clientHeight;
    if (this.view.books) c.target.add(new THREE.Vector3(-off.x, 0, -off.z).normalize().multiplyScalar((px * unit) / Math.max(0.35, Math.cos(sph.phi))));
    else {
      c.target.y += px * unit;
      // look down a little more on the way to the books, so they do not hide each other
      sph.phi += (this.tilt() - sph.phi) * Math.min(1, Math.abs(px) / 160);
      this.hold(sph.phi);
    }
    this.camera.position.setFromSpherical(sph).add(c.target);
  }
  /** never lose the map off the screen */
  private fence() {
    const t = this.controls.target, r = Math.hypot(t.x, t.z), k = r > 6.5 ? 6.5 / r : 1;
    const to = new THREE.Vector3(t.x * k, THREE.MathUtils.clamp(t.y, BOOKS - 0.6, TOP), t.z * k), d = to.clone().sub(t);
    if (d.lengthSq() > 1e-8) { t.copy(to); this.camera.position.add(d); }
  }
  private onDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.glide = 0;
      this.hold(new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target)).phi);
    }
    this.press(e);
  };
  private press = (e: PointerEvent) => { this.down = this.down ? null : { x: e.clientX, y: e.clientY, id: e.pointerId }; };
  private onUp = (e: PointerEvent) => {
    this.fingers.delete(e.pointerId);
    const d = this.down; this.down = null;
    if (!d || d.id !== e.pointerId || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
    this.onPick(this.hit(e, e.pointerType === 'mouse' ? 14 : 26));
  };
  private onMove = (e: PointerEvent) => {
    const f = this.fingers.get(e.pointerId);
    if (f) {
      if (this.fingers.size === 1) { const dy = e.clientY - f.y; this.slide(dy); this.glide = dy; }
      f.x = e.clientX; f.y = e.clientY;
    }
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const id = this.hit(e, 14);
    if (id !== this.hover) {
      if (this.hover) this.labels.get(this.hover)?.el.classList.remove('hot');
      this.hover = id; this.lastLabels = 0;
      if (id) this.labels.get(id)?.el.classList.add('hot');
      this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    }
  };
  private onLeave = (e: PointerEvent) => {
    this.fingers.delete(e.pointerId);
    if (this.hover) this.labels.get(this.hover)?.el.classList.remove('hot'); this.hover = null; this.down = null; };

  /** Bring some items forward and quieten the rest. */
  show(view: View, inset: Inset) {
    const moved = inset.left !== this.inset.left || inset.top !== this.inset.top || inset.bottom !== this.inset.bottom;
    this.weight = new Map(view.fan.flatMap(([a, b], i) => [[a, 5000 - i], [b, 5000 - i]] as [string, number][]));
    this.view = view; this.inset = inset; this.lastLabels = 0;
    if (moved) this.resize();
    const lit = view.lit, c = new THREE.Color();
    for (const g of this.inst) {
      g.ids.forEach((id, i) => g.mesh.setColorAt(i, c.copy(g.base[i]).multiplyScalar(!lit || lit.has(id) ? 1 : 0.16)));
      g.mesh.instanceColor!.needsUpdate = true;
    }
    const o = this.halo.geometry.getAttribute('o') as THREE.BufferAttribute;
    this.ids.forEach((id, i) => o.setX(i, id === 'nabi' ? 1 : !lit ? 0.8 : lit.has(id) ? 1.25 : 0.06));
    o.needsUpdate = true;
    this.web.visible = !lit;
    for (const g of this.inst) g.mesh.visible = !view.books || g.kind === 'book' || g.kind === 'self';
    this.halo.visible = this.ringLines.visible = !view.books;
    for (const t of this.tubes) t.mesh.visible = !view.books;
    for (const t of this.tubes) t.mat.uniforms.o.value = !view.edges ? 0.42 : view.edges.has(t.key) ? 0.95 : 0.04;
    if (this.fan) { this.scene.remove(this.fan); this.fan.geometry.dispose(); (this.fan.material as THREE.Material).dispose(); this.fan = null; }
    if (view.fan.length) {
      const mix = new THREE.Color();
      this.fan = this.lines(view.fan, 26, view.fan.length > 60 ? 0.5 : 0.75, (b, t) => mix.copy(GOLD).lerp(new THREE.Color(this.data.items.get(b)?.color ?? '#E2C47A'), t).multiplyScalar(0.75));
    }
    this.go(this.camFor(view.focus));
    if (view.focus !== 'all') this.controls.autoRotate = false;
  }

  // ---------- camera ----------

  private free() { return { w: Math.max(200, this.host.clientWidth - this.inset.left), h: Math.max(200, this.host.clientHeight - this.inset.bottom - this.inset.top) }; }
  private camFor(f: View['focus']): Cam {
    const { w, h } = this.free(), full = this.host.clientHeight;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    // distance that fits a box (half width, half height) in the free part of the screen
    const fit = (hw: number, hh: number) => Math.max((hh * full) / h, (hw * full) / w) / tan;
    const now = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls?.target ?? new THREE.Vector3()));
    if (f === 'all') return { y: 0.3, x: 0, z: 0, d: fit(6, 10) + 3.4, th: this.touched ? now.theta : 0.12, ph: 1.4 };
    if (f === 'chain') return { y: 3.7, x: 0, z: 0, d: fit(4.4, 7) + 3.4, th: 0, ph: 1.42 };
    if (f === 'teachers') return { y: -4.6, x: 0, z: 1, d: fit(3.4, 2.7) + 4, th: 0, ph: 1.35 };
    if (f === 'books') return { y: BOOKS + 0.4, x: 0, z: 0, d: fit(6.9, 5.8) + 2, th: 0, ph: 0.72 };
    if (f.startsWith('g:')) {
      const m = this.petal(f.slice(2));
      return { y: BOOKS + 0.5, x: m.x, z: m.z, d: fit(2.9, 2.7) + 2, th: Math.atan2(m.x, m.z), ph: 0.8 };
    }
    const p = this.pos.get(f)!, kind = this.data.items.get(f)!.kind;
    const th = Math.hypot(p.x, p.z) > 0.3 ? Math.atan2(p.x, p.z) : now.theta;
    if (kind === 'book') return { y: (p.y + 4) / 2, x: 0, z: 0, d: fit(5.2, 8) + 2, th, ph: 1.3 };
    if (kind === 'nabi') return { y: 6.6, x: 0, z: 0, d: fit(4.3, 4.6) + 3, th: now.theta, ph: 1.45 };
    // the person and the books below, both in view
    const top = p.y + 1.3, bottom = BOOKS - 0.8;
    return { y: (top + bottom) / 2, x: 0, z: 0, d: fit(5.4, (top - bottom) / 2 + 0.4) + 5, th: th + 0.2, ph: 1.3 };
  }
  /** middle of one category's books */
  private petal(group: string) {
    const color = bookGroups.find((g) => g.id === group)!.color, m = new THREE.Vector3();
    const list = [...this.data.items.values()].filter((i) => i.kind === 'book' && i.color === color);
    for (const b of list) m.add(this.pos.get(b.id)!);
    return m.divideScalar(list.length || 1);
  }
  /** Closer (k < 1) or further, on what is in the middle of the screen. */
  zoom(k: number) {
    const c = this.fly?.to ?? this.cam();
    this.begin();
    this.go({ ...c, d: THREE.MathUtils.clamp(c.d * k, 3.2, 58) }, 0.4);
  }
  /** Close view of one stop of the rail. */
  level(n: number) {
    this.begin();
    const { w, h } = this.free(), full = this.host.clientHeight, tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const d = Math.max((2.7 * full) / w, (2 * full) / h) / tan + 3.5;
    this.go({ x: 0, y: LAYER_Y[n] - (n ? 0.2 : 1), z: 0, d, th: this.cam().th, ph: 1.36 }, 0.9);
  }
  /** Everything in view again. */
  home() { this.go(this.camFor(this.view.focus)); }
  private begin() { if (!this.touched) this.onTouch(); this.touched = true; this.controls.autoRotate = false; }
  private cam(): Cam {
    const t = this.controls.target, s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(t));
    return { x: t.x, y: t.y, z: t.z, d: s.radius, ph: s.phi, th: s.theta };
  }
  private put(c: Cam) {
    this.hold(null);
    this.controls.target.set(c.x, c.y, c.z);
    this.camera.position.setFromSphericalCoords(c.d, c.ph, c.th).add(this.controls.target);
    this.controls.update();
  }
  private go(to: Cam, secs = 1.3) {
    const from = this.cam();
    this.glide = 0;
    to = { ...to, th: from.th + Math.atan2(Math.sin(to.th - from.th), Math.cos(to.th - from.th)) };
    if (this.calm) { this.put(to); return; }
    this.fly = { t: 0, from, to, secs };
  }

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // the panel covers one side: move the picture to the middle of what is left
    this.camera.setViewOffset(w, h, -this.inset.left / 2, (this.inset.bottom - this.inset.top) / 2, w, h);
    this.camera.updateProjectionMatrix();
    (this.halo.material as THREE.ShaderMaterial).uniforms.h.value = (h * this.renderer.getPixelRatio()) / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    if (this.controls && !this.touched) this.put(this.camFor(this.view.focus));
    this.lastLabels = 0;
  }

  private tick = (now: number) => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    if (!this.calm) this.time.value += dt;
    if (this.fly) {
      const f = this.fly; f.t = Math.min(1, f.t + dt / f.secs);
      const e = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2, mix = (k: keyof Cam) => f.from[k] + (f.to[k] - f.from[k]) * e;
      this.put({ x: mix('x'), y: mix('y'), z: mix('z'), d: mix('d'), th: mix('th'), ph: mix('ph') });
      if (f.t === 1) this.fly = null;
    } else {
      if (!this.fingers.size && Math.abs(this.glide) > 0.4 && !this.calm) { this.slide(this.glide); this.glide *= 0.9; }
      if (this.fingers.size === 2 && !this.view.books) { const ph = this.cam().ph; this.hold(ph + (this.tilt() - ph) * Math.min(1, dt * 4)); }
      this.controls.update(dt);
      this.fence();
    }
    const fog = this.scene.fog as THREE.Fog, far = this.camera.position.distanceTo(this.controls.target);
    fog.near = far - 1; fog.far = far + 20;
    this.renderer.render(this.scene, this.camera);
    this.drawLabels(now);
    this.drawCaptions();
  };
  private onVis = () => {
    cancelAnimationFrame(this.raf);
    if (!document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
  };

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    document.removeEventListener('visibilitychange', this.onVis);
    this.controls.dispose();
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); });
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labelHost.replaceChildren();
  }
}
/** The page's green, painted into the scene (adding light onto a see-through canvas would leave dark squares). */
function backdrop() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(256, 40, 0, 256, 40, 430);
  g.addColorStop(0, '#2C4E3F'); g.addColorStop(0.5, '#18281F'); g.addColorStop(1, '#0F1A15');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export interface Inset { left: number; top: number; bottom: number }
interface Cam { x: number; y: number; z: number; d: number; th: number; ph: number }
