// v2.81.1 Tercer contador, el «árbitro»: mira el ritmo de varias partes del cuerpo a la vez (hombros, cadera, muñecas, codos
// y rodillas). Solo interviene si el contador principal vio poco más de la mitad de la serie o menos, y si 3 o más partes ven, cada una por su lado, el mismo número de
// repeticiones parejas en tamaño y en tiempo. Arregla las series que el contador principal se salta porque un movimiento
// grande al empezar o al terminar (agacharse por la barra, acercarse a la cámara) subió el recorrido mínimo exigido.
const F = 15; // cuadros por segundo con que trabaja
const med = (a) => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
const cv = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) / m; };
const suave = (x, k) => x.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(x.length - 1, i + k); j++) if (Number.isFinite(x[j])) { s += x[j]; c++; } return c ? s / c : NaN; });
const mediana = (x, k) => x.map((_, i) => med(x.slice(Math.max(0, i - k), i + k + 1)));
function parejo(t, x) { // a F cuadros por segundo, sin huecos
  const n = Math.floor((t[t.length - 1] - t[0]) * F), o = []; let j = 0;
  for (let i = 0; i <= n; i++) { const q = t[0] + i / F; while (j < t.length - 2 && t[j + 1] < q) j++; o.push(x[j] + (x[j + 1] - x[j]) * ((q - t[j]) / (t[j + 1] - t[j] || 1))); }
  return suave(mediana(o, 2), 2);
}
function pivotes(y, h) { // extremos alternos: [cuadro, 1 arriba | -1 abajo]
  const p = []; let d = 0, e = 0, a = 0, b = 0;
  for (let i = 1; i < y.length; i++) {
    if (!d) {
      if (y[i] > y[b]) b = i; if (y[i] < y[a]) a = i;
      if (y[b] - y[a] >= h) { if (a < b) { p.push([a, -1]); d = 1; e = b; } else { p.push([b, 1]); d = -1; e = a; } }
    } else if ((y[i] - y[e]) * d > 0) e = i;
    else if ((y[e] - y[i]) * d >= h) { p.push([e, d]); d = -d; e = i; }
  }
  if (d) p.push([e, d]);
  return p;
}
// La racha más larga (y más amplia) de repeticiones parejas de una señal: { n, cT, cA, A, mT, p (extremos), i0, i1 }
function racha(y, piso) {
  const s = [...y].sort((a, b) => a - b), r = s[Math.floor(0.98 * s.length)] - s[Math.floor(0.02 * s.length)]; let mejor = null;
  for (let h = r * 0.6; h >= piso; h *= 0.85) {
    const p = pivotes(y, h);
    for (const tip of [1, -1]) {
      const e = [];
      for (let i = 1; i < p.length - 1; i++) if (p[i][1] === tip) { const [a] = p[i], [l] = p[i - 1], [q] = p[i + 1]; e.push({ a, l, q, A: (Math.abs(y[a] - y[l]) + Math.abs(y[a] - y[q])) / 2 }); }
      for (let i = 0; i < e.length; i++) {
        let j = i;
        while (j + 1 < e.length) {
          const g = e.slice(i, j + 2), mA = med(g.map((x) => x.A)), T = g.slice(1).map((x, k) => x.a - g[k].a), mT = med(T);
          if (!g.every((x) => x.A > 0.6 * mA && x.A < 1.55 * mA) || !T.every((x) => x > 0.5 * mT && x < 2 * mT)) break;
          j++;
        }
        const n = j - i + 1; if (n < 4) continue;
        const g = e.slice(i, j + 1), A = med(g.map((x) => x.A)), T = g.slice(1).map((x, k) => (x.a - g[k].a) / F), mT = med(T);
        if (mT < 0.9 || mT > 8) continue;
        if (!mejor || n * A > mejor.peso * 1.001) mejor = { n, peso: n * A, cT: cv(T), cA: cv(g.map((x) => x.A)), tip, A, mT: mT * F, p, i0: g[0].l, i1: g[n - 1].q };
      }
    }
  }
  return mejor;
}
// Las reps de la racha, contadas como se cuenta el ejercicio: por bajadas si empieza de pie (sentadilla, zancada) o por subidas
// si empieza abajo (encogimientos, peso muerto). La primera y la última valen si su lado de adentro es del tamaño de las demás:
// por fuera están el agacharse por la barra o el dejarla, que siempre son más grandes.
function repsDe(y, r, bajadas) {
  const tip = bajadas ? -1 : 1, o = [];
  for (let i = 0; i < r.p.length; i++) {
    const [a, d] = r.p[i]; if (d !== tip) continue;
    const izq = i ? Math.abs(y[a] - y[r.p[i - 1][0]]) : 0, der = i < r.p.length - 1 ? Math.abs(y[a] - y[r.p[i + 1][0]]) : 0;
    const bien = (v) => v > 0.6 * r.A && v < 1.55 * r.A;
    if (a >= r.i0 && a <= r.i1 ? !(bien(izq) || bien(der)) : !(a < r.i0 ? r.i0 - a < 2 * r.mT && bien(der) : a - r.i1 < 2 * r.mT && bien(izq))) continue;
    const l = i ? r.p[i - 1][0] : 0, q = i < r.p.length - 1 ? r.p[i + 1][0] : y.length - 1;
    let c = l; while (c < a && y[a] - y[c] > 1.3 * r.A) c++; // la primera subida empieza donde empiezan las otras (no desde el piso)
    o.push(bajadas ? [a, q] : [Math.max(0, Math.min(c, a - 3)), a]); // la subida
  }
  return o;
}
// frames: puntos crudos de la IA [{ t, puntos }]. principal: reps del contador normal. bajadas: el ejercicio empieza de pie. Devuelve null (no interviene) o
// las reps [[t0, t1]] (la subida de cada una, en segundos)
export function arbitro(frames, ej, principal, bajadas) {
  if (ej.unilateral || ej.alterno || ej.sentido !== 'arriba' || !frames) return null;
  const g = frames.filter((f) => f.puntos && f.puntos.length >= 33); if (g.length < 60) return null;
  const t = g.map((f) => f.t), P = g.map((f) => f.puntos);
  const largo = P.map((p) => Math.hypot((p[11][0] + p[12][0] - p[23][0] - p[24][0]) / 2, (p[11][1] + p[12][1] - p[23][1] - p[24][1]) / 2)), L = med(largo);
  if (!(L > 0) || t[t.length - 1] - t[0] < 5) return null;
  const vis = (i) => med(P.map((p) => p[i][2]));
  const angulo = (p, a, b, c) => { const u = [p[a][0] - p[b][0], p[a][1] - p[b][1]], v = [p[c][0] - p[b][0], p[c][1] - p[b][1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) + 1e-9)))) * 180 / Math.PI; };
  const alturas = [[11, 12], [23, 24], [15], [16]].filter((k) => k.length === 2 || vis(k[0]) > 0.6);
  const media = (p, k) => k.reduce((a, i) => a + p[i][1], 0) / k.length;
  const angulos = [[11, 13, 15], [12, 14, 16], [23, 25, 27], [24, 26, 28]].filter(([, b, c]) => Math.min(vis(b), vis(c)) > 0.6)
    .map((k) => racha(parejo(t, P.map((p) => angulo(p, ...k))), 14));
  const salida = (usadas) => { // las que más votos tienen ya contadas como se cuenta el ejercicio
    const l = usadas.map(([y, r]) => repsDe(y, r, bajadas)), n = med(l.map((x) => x.length)), v = l.find((x) => x.length === n);
    return v && n > principal ? v.map(([a, b]) => [t[0] + a / F, t[0] + b / F]) : null;
  };
  const bien = (r, cT) => r && r.cT < cT && r.cA < 0.2;
  // A) 3 o más partes con el mismo número (5 o más: con menos, acomodarse y dejar la barra se parecen a una rep)
  const ha = alturas.map((k) => { const y = parejo(t, P.map((p) => -media(p, k) / L)); return [y, racha(y, k.length === 2 ? 0.05 : 0.06)]; });
  const buenas = [...ha.map((x) => x[1]), ...angulos].filter((r) => bien(r, 0.3)), votos = {};
  for (const r of buenas) votos[r.n] = (votos[r.n] || 0) + 1;
  const [nA, vA] = Object.entries(votos).map(([n, v]) => [+n, v]).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] || [0, 0];
  // cámara que se mece: también los tobillos suben y bajan con el mismo ritmo y casi el mismo tamaño; eso no son reps
  const pies = [[27, 28], [27], [28]].map((k) => racha(parejo(t, P.map((p) => -media(p, k) / L)), 0.03));
  if (ha.some(([, r]) => bien(r, 0.3) && r.n === nA && pies.some((q) => q && Math.abs(q.n - nA) <= 1 && q.A > 0.5 * r.A))) return null;
  if (vA >= 3 && nA >= 5 && principal < 0.6 * nA) { const u = ha.filter(([, r]) => bien(r, 0.3) && r.n === nA); if (u.length) return salida(u); }
  // B) la persona se acerca o se aleja (zancada caminando): cada altura se mide contra el tamaño que tiene en ese momento
  const cerca = mediana(largo, 45);
  const hb = alturas.map((k) => { const y = parejo(t, P.map((p, i) => -media(p, k) / cerca[i])), b = suave(suave(y, 4 * F), 4 * F), z = y.map((v, i) => v - b[i]); return [z, racha(z, 0.06)]; }).filter(([, r]) => bien(r, 0.36));
  const nB = med(hb.map(([, r]) => r.n)), juntas = hb.filter(([, r]) => Math.abs(r.n - nB) <= 1);
  return juntas.length >= 3 && nB >= 6 && principal < 0.5 * nB ? salida(juntas) : null;
}
