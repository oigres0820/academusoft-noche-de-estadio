// Academusoft UTS · «Noche de estadio» — prototipo funcional
// Un solo archivo: pégalo como App.tsx en Figma Make (solo necesita React).
import React, { useEffect, useMemo, useRef, useState } from "react";

/* =========================================================
   DATOS DE EJEMPLO (ficticios)
   ========================================================= */
const STUDENT = { name: "Andrés Rojas", initials: "AR", sem: 5 };

type Comp = { p: number; a: number; ae: number };
type Materia = { code: string; name: string; doc: string; cr: number; fallas: number; c1: Comp; c2: Comp };

// Cada corte: 60 % Parcial · 30 % Actividades · 10 % Autoevaluación
// Definitiva: Corte 1 (33 %) + Corte 2 (33 %) + Corte 3 (34 %)
const NOTAS: Materia[] = [
  { code: "DCB008", name: "Cálculo Multivariable", doc: "Doc. L. Mantilla", cr: 4, fallas: 2, c1: { p: 3.2, a: 3.8, ae: 4.5 }, c2: { p: 2.2, a: 3.0, ae: 4.0 } },
  { code: "TSI600", name: "Desarrollo de Aplicaciones Empresariales", doc: "Doc. C. Herrera", cr: 4, fallas: 0, c1: { p: 4.0, a: 4.5, ae: 4.8 }, c2: { p: 3.8, a: 4.2, ae: 4.5 } },
  { code: "FCN030", name: "Introducción a la Ingeniería", doc: "Doc. P. Quintero", cr: 2, fallas: 1, c1: { p: 3.5, a: 4.0, ae: 5.0 }, c2: { p: 4.4, a: 4.6, ae: 5.0 } },
  { code: "TSI601", name: "Nuevas Tecnologías de Desarrollo", doc: "Doc. S. Villamizar", cr: 4, fallas: 3, c1: { p: 2.0, a: 3.0, ae: 4.0 }, c2: { p: 2.5, a: 3.2, ae: 4.0 } },
  { code: "TSI015", name: "Seguridad de las Tecnologías de la Información", doc: "Doc. M. Galvis", cr: 4, fallas: 2, c1: { p: 4.5, a: 4.8, ae: 5.0 }, c2: { p: 4.2, a: 4.5, ae: 4.8 } },
  { code: "TSI604", name: "Selección y Evaluación de Tecnología", doc: "Doc. R. Peña", cr: 2, fallas: 0, c1: { p: 3.6, a: 4.2, ae: 4.5 }, c2: { p: 3.2, a: 3.8, ae: 4.5 } },
  { code: "TSI614", name: "Web Services", doc: "Doc. A. Durán", cr: 2, fallas: 1, c1: { p: 4.8, a: 4.6, ae: 5.0 }, c2: { p: 4.2, a: 4.6, ae: 5.0 } },
];
const W_CORTES = [0.33, 0.33, 0.34];
const corteNota = (c: Comp) => 0.6 * c.p + 0.3 * c.a + 0.1 * c.ae;
const acumulado = (m: Materia) => W_CORTES[0] * corteNota(m.c1) + W_CORTES[1] * corteNota(m.c2);
const necesita = (m: Materia) => Math.max(0, Math.ceil(((3 - acumulado(m)) / W_CORTES[2]) * 10 - 1e-9) / 10);
const f1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
const f2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

const HISTORIAL = [
  { per: "2024-2", prom: 3.85, cr: 18 }, { per: "2025-1", prom: 3.98, cr: 20 },
  { per: "2025-2", prom: 3.9, cr: 19 }, { per: "2026-1", prom: 3.95, cr: 20 },
];

type Ses = { d: number; a: number; b: number; code: string; name: string; short: string; room: string; kind: "aula" | "lab"; doc: string };
const SES: Ses[] = [
  { d: 0, a: 7.5, b: 9, code: "DCB008", name: "Cálculo Multivariable", short: "Cálculo Multivariable", room: "Aula 303-C", kind: "aula", doc: "Doc. L. Mantilla" },
  { d: 3, a: 7.5, b: 9, code: "DCB008", name: "Cálculo Multivariable", short: "Cálculo Multivariable", room: "Aula 301-C", kind: "aula", doc: "Doc. L. Mantilla" },
  { d: 4, a: 7.5, b: 9, code: "FCN030", name: "Introducción a la Ingeniería", short: "Intro. a la Ingeniería", room: "Aula 308-C", kind: "aula", doc: "Doc. P. Quintero" },
  { d: 0, a: 16.5, b: 18, code: "TSI015", name: "Seguridad de las TI", short: "Seguridad de las TI", room: "Lab SINF 302-A", kind: "lab", doc: "Doc. M. Galvis" },
  { d: 3, a: 15, b: 16.5, code: "TSI015", name: "Seguridad de las TI", short: "Seguridad de las TI", room: "Aula 204-C", kind: "aula", doc: "Doc. M. Galvis" },
  { d: 1, a: 9, b: 10.5, code: "TSI600", name: "Desarrollo de Aplicaciones Empresariales", short: "Aplicaciones Empresariales", room: "Aula 401-B", kind: "aula", doc: "Doc. C. Herrera" },
  { d: 2, a: 9, b: 10.5, code: "TSI600", name: "Desarrollo de Aplicaciones Empresariales", short: "Aplicaciones Empresariales", room: "Aula 401-B", kind: "aula", doc: "Doc. C. Herrera" },
  { d: 1, a: 13.5, b: 15, code: "TSI601", name: "Nuevas Tecnologías de Desarrollo", short: "Nuevas Tecnologías", room: "Lab SINF 305", kind: "lab", doc: "Doc. S. Villamizar" },
  { d: 4, a: 10.5, b: 12, code: "TSI601", name: "Nuevas Tecnologías de Desarrollo", short: "Nuevas Tecnologías", room: "Lab SINF 305", kind: "lab", doc: "Doc. S. Villamizar" },
  { d: 2, a: 15, b: 16.5, code: "TSI604", name: "Selección y Evaluación de Tecnología", short: "Selección y Eval. de Tecnología", room: "Aula 207-C", kind: "aula", doc: "Doc. R. Peña" },
  { d: 5, a: 7.5, b: 10.5, code: "TSI614", name: "Web Services", short: "Web Services", room: "Lab SINF 301", kind: "lab", doc: "Doc. A. Durán" },
];
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DAYS_FULL = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

type Grupo = { g: string; slots: [number, number, number][]; doc: string; occ: number; cap: number };
type Oferta = { code: string; name: string; ab: string; cr: number; cat: "obl" | "elec" | "hum"; groups: Grupo[] };
const OFERTA: Oferta[] = [
  { code: "TSI701", name: "Ingeniería de Software II", ab: "IS", cr: 4, cat: "obl", groups: [{ g: "A161 · Edif. C", slots: [[0, 7.5, 9], [2, 7.5, 9]], doc: "Doc. P. Quintero", occ: 22, cap: 35 }] },
  { code: "TSI702", name: "Gestión de Proyectos de TI", ab: "GP", cr: 3, cat: "obl", groups: [{ g: "B162 · Edif. B", slots: [[1, 13.5, 16.5]], doc: "Doc. S. Villamizar", occ: 30, cap: 35 }] },
  { code: "TSI706", name: "Electiva: Desarrollo Móvil", ab: "DM", cr: 2, cat: "elec", groups: [{ g: "D166 · Lab SINF", slots: [[1, 9, 10.5]], doc: "Doc. N. Prada", occ: 20, cap: 30 }, { g: "D169 · Lab SINF", slots: [[3, 13.5, 15]], doc: "Doc. N. Prada", occ: 11, cap: 30 }] },
  { code: "TSI703", name: "Trabajo de Grado", ab: "TG", cr: 4, cat: "obl", groups: [{ g: "A163 · Edif. A", slots: [[4, 7.5, 10.5]], doc: "Doc. M. Galvis", occ: 12, cap: 25 }] },
  { code: "TSI708", name: "Electiva: Computación en la Nube", ab: "CN", cr: 2, cat: "elec", groups: [{ g: "D168 · Lab SINF", slots: [[0, 13.5, 15]], doc: "Doc. J. Serrano", occ: 19, cap: 35 }] },
  { code: "TSI704", name: "Arquitectura de Software", ab: "AS", cr: 3, cat: "obl", groups: [{ g: "A164 · Edif. C", slots: [[1, 9, 10.5], [3, 9, 10.5]], doc: "Doc. C. Herrera", occ: 27, cap: 35 }] },
  { code: "TSI705", name: "Electiva: Inteligencia Artificial", ab: "IA", cr: 2, cat: "elec", groups: [{ g: "D165 · Lab SINF", slots: [[3, 15, 16.5]], doc: "Doc. R. Peña", occ: 33, cap: 35 }] },
  { code: "FHU220", name: "Emprendimiento e Innovación", ab: "EI", cr: 2, cat: "hum", groups: [{ g: "H121 · Edif. H", slots: [[2, 15, 16.5]], doc: "Doc. L. Mantilla", occ: 40, cap: 40 }] },
  { code: "FHU210", name: "Ética Profesional", ab: "ÉP", cr: 2, cat: "hum", groups: [{ g: "H120 · Edif. H", slots: [[5, 7.5, 9]], doc: "Doc. A. Durán", occ: 15, cap: 40 }] },
];
const CRED_MAX = 20;
const FORMACION = [[50, 14], [22, 36], [78, 36], [50, 58], [24, 82], [76, 82], [50, 86], [10, 60], [90, 60]];

/* =========================================================
   UTILIDADES
   ========================================================= */
const hhmm = (t: number) => { const h = Math.floor(t); const m = Math.round((t - h) * 60); return `${h}:${String(m).padStart(2, "0")}`; };
const ampm = (t: number) => { const h = Math.floor(t); const m = Math.round((t - h) * 60); const h12 = ((h + 11) % 12) + 1; return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`; };
const slotText = (slots: [number, number, number][]) => {
  const same = slots.every((s) => s[1] === slots[0][1] && s[2] === slots[0][2]);
  if (same) return `${slots.map((s) => DAYS[s[0]]).join(" y ")} · ${hhmm(slots[0][1])}–${hhmm(slots[0][2])}`;
  return slots.map((s) => `${DAYS[s[0]]} ${hhmm(s[1])}–${hhmm(s[2])}`).join(", ");
};
const download = (name: string, content: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const getParams = () => { try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); } };

/* =========================================================
   ÍCONOS
   ========================================================= */
const ICONS: Record<string, string> = {
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.8 2.8-1.5 4.4H9.7L8.2 10.3z"/><path d="M12 7.5V3.2M15.8 10.3l4-1.3M14.3 14.7l2.5 3.6M9.7 14.7l-2.5 3.6M8.2 10.3l-4-1.3"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  whistle: '<circle cx="9" cy="14" r="5"/><path d="M12.6 10.6L21 6v4.2l-6.3 2.6"/><path d="M3.5 8.5l2 2M7 6l.5 2.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 3.5l9 16h-18z"/><path d="M12 10v4M12 17v.01"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  shirt: '<path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 17v.01"/>',
  drag: '<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/>',
};
const I = ({ n, s = 20, w = 1.8 }: { n: string; s?: number; w?: number }) => (
  <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}
    strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }} dangerouslySetInnerHTML={{ __html: ICONS[n] }} />
);

/* =========================================================
   ESTILOS
   ========================================================= */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&family=Barlow:wght@400;500;600;700&display=swap');
*{box-sizing:border-box}
html,body{margin:0;background:#06111C}
.app{font-family:'Barlow',system-ui,sans-serif;color:#EEF3F7;background:#06111C;min-height:100vh;-webkit-font-smoothing:antialiased}
.app a{color:var(--acc)}.app a:hover{color:var(--acc-hi)}
.app button{font-family:inherit}
.cond{font-family:'Barlow Condensed','Barlow',sans-serif}
.display{font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:800;font-style:italic;text-transform:uppercase;letter-spacing:.005em;line-height:.9;margin:0}
.eyebrow{font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:14px;letter-spacing:.18em;text-transform:uppercase;color:var(--acc);margin:0}
.muted{color:#9FB0C0}.num{font-variant-numeric:tabular-nums}
.card{background:#0B1B2A;border:1px solid rgba(255,255,255,.08);border-radius:18px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:0 22px;border-radius:12px;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:17px;letter-spacing:.07em;text-transform:uppercase;text-decoration:none;border:0;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,border-color .15s,transform .1s}
.btn:active{transform:translateY(1px)}
.btn-primary{background:var(--acc);color:#07130B}.btn-primary:hover{background:var(--acc-hi)}
.btn-ghost{background:transparent;color:#EEF3F7;border:1px solid rgba(255,255,255,.24)}.btn-ghost:hover{border-color:var(--acc);color:var(--acc)}
.btn-soft{background:rgba(var(--acc-rgb),.16);color:var(--acc)}.btn-soft:hover{background:rgba(var(--acc-rgb),.24)}
.btn-off{background:rgba(255,255,255,.06);color:#9FB0C0;cursor:not-allowed}
.btn:disabled{opacity:.6;cursor:not-allowed}
.chip{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:999px;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:14px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.chip-ok{background:rgba(var(--acc-rgb),.14);color:var(--acc)}.chip-mid{background:rgba(120,180,255,.14);color:#9CC8FF}
.chip-risk{background:rgba(255,154,77,.16);color:#FF9A4D}.chip-plain{background:rgba(255,255,255,.07);color:#C9D6E2}
.chip-sm{height:24px;font-size:12px;padding:0 10px}
.navlink{display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:10px;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:16px;letter-spacing:.09em;text-transform:uppercase;color:#9FB0C0;background:transparent;border:0;cursor:pointer}
.navlink:hover{color:#EEF3F7;background:rgba(255,255,255,.06)}
.navlink.on{color:#07130B;background:var(--acc)}
.iconbtn{position:relative;width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:transparent;color:#EEF3F7;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.iconbtn:hover{border-color:var(--acc);color:var(--acc)}
.label{display:block;margin-bottom:8px;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:#C9D6E2}
.field{display:flex;align-items:center;gap:10px;height:52px;padding:0 6px 0 14px;border-radius:12px;background:#081624;border:1px solid rgba(255,255,255,.16);color:#9FB0C0;transition:border-color .15s,box-shadow .15s}
.field:focus-within{border-color:var(--acc);box-shadow:0 0 0 3px rgba(var(--acc-rgb),.22)}
.field.bad{border-color:#FF9A4D}
.field input,.field select{flex:1;min-width:0;height:100%;background:transparent;border:0;outline:0;color:#EEF3F7;font:500 16px 'Barlow',system-ui,sans-serif}
.field select option{background:#0F2235}
.field input::placeholder{color:#8396A9}
.seg{height:44px;border:0;border-radius:10px;background:transparent;color:#9FB0C0;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:15px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.seg:hover{color:#EEF3F7}.seg.on{background:#163552;color:#EEF3F7}
.segwrap{display:inline-grid;grid-auto-flow:column;gap:4px;padding:4px;border-radius:13px;background:#081624;border:1px solid rgba(255,255,255,.10)}
.pill{height:44px;padding:0 16px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:transparent;color:#9FB0C0;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:15px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;display:inline-flex;align-items:center;gap:8px}
.pill:hover{color:#EEF3F7}.pill.on{background:#163552;color:#EEF3F7;border-color:transparent}
.bar{position:relative;display:block;height:8px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden}
.bar>span{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--acc);transition:width .35s}
.dotgrid{background-color:#081624;background-image:radial-gradient(rgba(255,255,255,.055) 1px,transparent 1.2px);background-size:7px 7px}
.err{display:flex;gap:8px;align-items:center;color:#FF9A4D;font-size:14px;margin-top:8px}

/* login */
.login{min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
@media (max-width:760px){.login{grid-template-columns:minmax(0,1fr)}}
.login-left{min-width:0;position:relative;overflow:hidden;min-height:720px;padding:40px clamp(24px,4vw,56px) 40px;display:flex;flex-direction:column;justify-content:space-between;gap:28px;user-select:none}
.login-left canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.login-right{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:28px 20px;background:#0A1826;border-left:1px solid rgba(255,255,255,.06)}
.ticket{position:relative;width:100%;max-width:540px;border-radius:24px;background:#0F2235;border:1px solid rgba(255,255,255,.08);box-shadow:0 40px 90px rgba(0,0,0,.5)}
.goal-msg{position:absolute;left:0;right:0;top:66%;text-align:center;pointer-events:none;animation:pop 1.6s ease forwards}
@keyframes pop{0%{opacity:0;transform:scale(.6)}15%{opacity:1;transform:scale(1.08)}30%{transform:scale(1)}85%{opacity:1}100%{opacity:0}}
.scorebug{display:flex;align-items:stretch;border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.4);font-family:'Barlow Condensed',sans-serif;font-weight:800;text-transform:uppercase}

/* shell */
.topbar{position:sticky;top:0;z-index:30;background:rgba(8,22,36,.96);backdrop-filter:blur(8px);border-bottom:1px solid rgba(255,255,255,.08)}
.topbar-in{max-width:1360px;margin:0 auto;padding:14px 32px;display:flex;flex-wrap:wrap;align-items:center;gap:14px 36px}
.hero{position:relative;overflow:hidden;background:repeating-linear-gradient(90deg,#0A1A28 0 120px,#0C1E2E 120px 240px);border-bottom:1px solid rgba(255,255,255,.06)}
.hero-in{position:relative;max-width:1360px;margin:0 auto;padding:44px 32px 40px;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:28px}
.hero h1{font-size:clamp(52px,6vw,76px);color:#fff}
.wrap{max-width:1360px;margin:0 auto;padding:32px;display:flex;flex-direction:column;gap:24px}
.two{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:28px;align-items:start}
@media (max-width:1100px){.two{grid-template-columns:minmax(0,1fr)}}
.foot{max-width:1360px;margin:0 auto;padding:28px 32px 40px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:13px;color:#8396A9}
.dropdown{position:absolute;right:0;top:54px;width:360px;max-width:calc(100vw - 32px);background:#0F2235;border:1px solid rgba(255,255,255,.12);border-radius:16px;box-shadow:0 30px 70px rgba(0,0,0,.55);padding:8px;z-index:40}
.dd-item{display:flex;gap:12px;width:100%;text-align:left;padding:12px;border-radius:12px;background:transparent;border:0;color:#EEF3F7;cursor:pointer}
.dd-item:hover{background:rgba(255,255,255,.05)}

/* modal + toast */
.modal-bg{position:fixed;inset:0;background:rgba(3,8,14,.74);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px;z-index:80;animation:fade .15s}
.modal{width:100%;max-width:520px;max-height:calc(100vh - 40px);overflow:auto;background:#0F2235;border:1px solid rgba(255,255,255,.1);border-radius:22px;padding:28px;box-shadow:0 40px 90px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:18px}
@keyframes fade{from{opacity:0}to{opacity:1}}
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:90;display:flex;align-items:center;gap:12px;padding:14px 20px;border-radius:14px;background:#EEF3F7;color:#07130B;font-weight:600;font-size:15px;box-shadow:0 20px 50px rgba(0,0,0,.5);animation:up .25s ease;max-width:calc(100vw - 32px)}
@keyframes up{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}

/* notas */
.tbl{width:100%;border-collapse:collapse;min-width:1120px}
.tbl th{font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#9FB0C0;text-align:left;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08);white-space:nowrap}
.tbl td{padding:16px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:middle}
.tbl tr.row{cursor:pointer}.tbl tr.row:hover td{background:rgba(255,255,255,.025)}
.tbl tr.row.open td{background:rgba(var(--acc-rgb),.05)}
.g{display:inline-flex;align-items:center;justify-content:center;min-width:56px;height:38px;padding:0 8px;border-radius:9px;font-family:'Barlow Condensed','Barlow',sans-serif;font-weight:800;font-size:21px;font-variant-numeric:tabular-nums;background:rgba(255,255,255,.07);color:#EEF3F7}
.g-low{background:rgba(255,154,77,.15);color:#FF9A4D}
.g-pend{background:transparent;border:1px dashed rgba(255,255,255,.26);color:#9FB0C0;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.comp{display:grid;grid-template-columns:minmax(0,1fr) 52px;align-items:center;gap:6px 12px;font-size:14px}
.range{width:100%;accent-color:var(--acc);height:24px;cursor:pointer}

/* horario */
.blk{display:flex;flex-direction:column;gap:3px;margin:2px 3px;padding:8px 10px;border-radius:10px;overflow:hidden;min-width:0;text-align:left;cursor:pointer;font:inherit;transition:transform .12s,box-shadow .12s}
.blk:hover{transform:translateY(-1px)}
.blk-aula{background:#132A3E;border:1px solid rgba(255,255,255,.10);color:#EEF3F7}
.blk-lab{background:#0E4D78;border:1px solid rgba(156,200,255,.30);color:#fff}
.blk-live{background:var(--acc);border:1px solid var(--acc);color:#07130B;box-shadow:0 0 0 3px rgba(var(--acc-rgb),.25),0 10px 30px rgba(var(--acc-rgb),.25)}
.blk.sel{outline:2px solid #fff;outline-offset:1px}
.blk-code{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.8}
.blk-name{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:16px;line-height:1.08}
.blk-meta{font-size:12px;font-weight:500;opacity:.85}
.live-dot{width:9px;height:9px;border-radius:50%;background:#D93A1E;box-shadow:0 0 0 0 rgba(217,58,30,.6);animation:pulse 1.4s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(217,58,30,.55)}70%{box-shadow:0 0 0 9px rgba(217,58,30,0)}100%{box-shadow:0 0 0 0 rgba(217,58,30,0)}}

/* matrícula */
.fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(268px,1fr));gap:16px}
.fcard{position:relative;display:flex;flex-direction:column;gap:14px;padding:20px;border-radius:18px;background:#0E2133;border:1px solid rgba(255,255,255,.09);transition:border-color .2s,background .2s}
.fcard.on{border:2px solid var(--acc);background:#102A1E;padding:19px}
.fcard.warn{border:1px dashed rgba(255,154,77,.55)}
.fcard.full{opacity:.75}
.meta{display:flex;align-items:center;gap:8px;font-size:14px;color:#C9D6E2}
.token{display:flex;flex-direction:column;align-items:center;gap:6px;position:absolute;transform:translate(-50%,-50%);width:118px;text-align:center;transition:left .45s cubic-bezier(.2,.8,.2,1),top .45s cubic-bezier(.2,.8,.2,1);animation:fade .3s}
.token-dot{position:relative;width:48px;height:48px;border-radius:50%;background:var(--acc);color:#07130B;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:18px;box-shadow:0 0 0 4px rgba(6,17,28,.55),0 8px 18px rgba(0,0,0,.45)}
.token-name{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:13px;letter-spacing:.04em;line-height:1.1;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7)}
.tick{min-width:76px;height:76px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:50px;background:#081624;border:1px solid rgba(255,255,255,.12);color:#fff;font-variant-numeric:tabular-nums}
/* v4: guía, tooltips, álbum, penal, arrastrar */
.guide{padding:20px 24px;display:flex;flex-direction:column;gap:16px;border-color:rgba(var(--acc-rgb),.28)}
.guide-steps{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.guide-steps li{display:grid;grid-template-columns:40px minmax(0,1fr);gap:4px 12px;align-items:start}
.guide-n{grid-row:span 2;width:40px;height:40px;border-radius:12px;background:rgba(var(--acc-rgb),.14);color:var(--acc);display:flex;align-items:center;justify-content:center}
.tip{position:relative;display:inline-flex;vertical-align:middle;margin-left:4px;color:#9FB0C0;cursor:help;outline:none}
.tip:focus-visible{color:var(--acc)}
.tip-b{position:absolute;left:50%;top:calc(100% + 8px);transform:translateX(-50%);width:230px;padding:10px 12px;border-radius:10px;background:#EEF3F7;color:#07130B;font:500 13px/1.4 'Barlow',sans-serif;letter-spacing:0;text-transform:none;white-space:normal;opacity:0;pointer-events:none;transition:opacity .15s;z-index:25;box-shadow:0 12px 30px rgba(0,0,0,.4)}
.tip:hover .tip-b,.tip:focus .tip-b{opacity:1}
.album{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media (max-width:640px){.album{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cromo{height:196px;perspective:900px;background:none;border:0;padding:0;cursor:pointer;color:inherit;font:inherit;text-align:center}
.cromo-in{position:relative;display:block;width:100%;height:100%;transition:transform .55s cubic-bezier(.2,.8,.2,1);transform-style:preserve-3d}
.cromo.flip .cromo-in{transform:rotateY(180deg)}
.cromo-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;background:#0B1B2A;border:1px dashed rgba(255,255,255,.22);color:#8396A9}
.cromo-face.on{background:var(--acc);border:0;color:#07130B;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.cromo-back{transform:rotateY(180deg);background:#163552;border:1px solid rgba(255,255,255,.14);color:#EEF3F7;font-size:14px;line-height:1.45}
.penal{position:relative;height:150px;border-radius:12px;overflow:hidden;background:repeating-linear-gradient(180deg,#0F3D25 0 22px,#0C3420 22px 44px)}
.penal-goal{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:62%;height:54px;border:3px solid #fff;border-bottom:0;background-image:linear-gradient(rgba(255,255,255,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.14) 1px,transparent 1px);background-size:8px 8px}
.keeper{position:absolute;top:30px;left:50%;width:26px;height:36px;margin-left:-13px;border-radius:10px;background:#FF9A4D;box-shadow:0 0 0 2px #07130B}
.keeper.dive{animation:dive .45s .18s ease-out forwards}
@keyframes dive{to{transform:translateX(-56px) rotate(-70deg)}}
.pball{position:absolute;left:50%;bottom:14px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#fff;box-shadow:inset -3px -3px 0 rgba(0,0,0,.18)}
.pball.to-goal{animation:toGoal .7s ease-out forwards}
.pball.to-keeper{animation:toKeeper .6s ease-out forwards}
@keyframes toGoal{to{transform:translate(64px,-96px) scale(.6)}}
@keyframes toKeeper{80%{transform:translate(0,-80px) scale(.7)}100%{transform:translate(-30px,-40px) scale(.7)}}
.penal-msg{position:absolute;left:10px;right:10px;bottom:8px;margin:0;padding:6px 10px;border-radius:8px;background:rgba(6,17,28,.85);font-weight:700;font-size:14px;text-align:center;animation:fade .3s .5s both}
.dropzone{outline:3px dashed rgba(var(--acc-rgb),.9);outline-offset:-6px}
.drop-hint{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:rgba(6,17,28,.62);color:#fff;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:22px;letter-spacing:.04em;text-transform:uppercase;pointer-events:none;z-index:3;border-radius:16px}
.fcard[draggable=true]{cursor:grab}
.fcard[draggable=true]:active{cursor:grabbing}
.swatch{width:52px;height:52px;border-radius:50%;border:3px solid transparent;cursor:pointer;box-shadow:inset 0 0 0 2px rgba(0,0,0,.25)}
.swatch[aria-checked=true]{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.25)}
`;

/* =========================================================
   PIEZAS COMUNES
   ========================================================= */
function Logo({ sub = "UTS · Estudiante", onClick }: { sub?: string; onClick?: () => void }) {
  const inner = (
    <>
      <span style={{ width: 42, height: 42, borderRadius: 12, background: "var(--acc)", color: "#07130B", display: "flex", alignItems: "center", justifyContent: "center" }}><I n="ball" s={26} w={1.9} /></span>
      <span style={{ display: "flex", flexDirection: "column", gap: 3, lineHeight: 1, textAlign: "left" }}>
        <span className="cond" style={{ fontWeight: 800, fontStyle: "italic", fontSize: 23, letterSpacing: ".02em", textTransform: "uppercase", color: "#fff" }}>Academusoft</span>
        <span className="cond" style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".22em", textTransform: "uppercase", color: "#9FB0C0" }}>{sub}</span>
      </span>
    </>
  );
  const st: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, background: "none", border: 0, padding: 0, cursor: onClick ? "pointer" : "default" };
  return onClick ? <button style={st} onClick={onClick} aria-label="Ir a Notas">{inner}</button> : <div style={st}>{inner}</div>;
}

function PitchLines() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1400 300" preserveAspectRatio="xMaxYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} fill="none" stroke="rgba(255,255,255,0.075)" strokeWidth={2}>
      <rect x="640" y="-20" width="900" height="340" /><line x1="640" y1="-20" x2="640" y2="320" />
      <circle cx="640" cy="150" r="92" /><rect x="1180" y="34" width="240" height="232" />
      <rect x="1318" y="96" width="100" height="108" /><path d="M1180 106a62 62 0 0 0 0 88" />
    </svg>
  );
}

function Hero({ eyebrow, title, tag, sub, right }: { eyebrow: string; title: string; tag?: string; sub: string; right?: React.ReactNode }) {
  return (
    <section className="hero">
      <PitchLines />
      <div className="hero-in">
        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 780 }}>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display">{title}</h1>
          {tag && <span className="chip chip-ok" style={{ alignSelf: "flex-start" }}><I n="ball" s={15} />{tag}</span>}
          <p className="muted" style={{ margin: 0, fontSize: 18, lineHeight: 1.5, maxWidth: 640 }}>{sub}</p>
        </div>
        {right}
      </div>
    </section>
  );
}

function Modal({ title, eyebrow, onClose, children, wide }: { title: string; eyebrow?: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} style={wide ? { maxWidth: 860 } : undefined}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="display" style={{ fontSize: 36 }}>{title}</h2>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="Cerrar"><I n="x" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const ACCENTS: Record<string, { name: string; hex: string; hi: string; rgb: string }> = {
  lima: { name: "Lima UTS", hex: "#c5e03a", hi: "#d6ee5c", rgb: "197,224,58" },
  turquesa: { name: "Turquesa", hex: "#5EEAD4", hi: "#8FF3E3", rgb: "94,234,212" },
  lavanda: { name: "Lavanda", hex: "#C4B5FD", hi: "#DDD3FE", rgb: "196,181,253" },
  rosa: { name: "Rosa", hex: "#F9A8D4", hi: "#FBC8E4", rgb: "249,168,212" },
  celeste: { name: "Celeste", hex: "#7DD3FC", hi: "#A5E1FD", rgb: "125,211,252" },
};
type Prefs = { acc: string; saludo: "neutral" | "a" | "o"; nombre: string };
const greet = (p: Prefs) => (p.saludo === "a" ? "Bienvenida" : p.saludo === "o" ? "Bienvenido" : "Te damos la bienvenida");
const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase() || "UTS";

const LOGROS = [
  { id: "login", t: "Saltaste a la cancha", d: "Iniciaste sesión en el nuevo Academusoft.", how: "Inicia sesión.", icon: "ball" },
  { id: "gol", t: "Primer gol", d: "Anotaste un gol en la cancha del inicio de sesión.", how: "En el login, controla el balón y haz clic para rematar al arco.", icon: "flag" },
  { id: "simula", t: "Estratega", d: "Simulaste tu tercer corte en Notas.", how: "En Notas, mueve el simulador del corte 3.", icon: "chart" },
  { id: "penal", t: "Penal cobrado", d: "Pateaste un penal para probar tu nota.", how: "En el simulador de Notas, pulsa «Patear penal».", icon: "trophy" },
  { id: "fichaje", t: "Fichaje estrella", d: "Arrastraste una materia a tu cancha.", how: "En Matrícula, arrastra una materia a «Tu plantilla».", icon: "plus" },
  { id: "confirma", t: "Plantilla lista", d: "Confirmaste tu matrícula.", how: "En Matrícula, confirma tu plantilla.", icon: "check" },
  { id: "asist", t: "Presente", d: "Registraste asistencia a una clase.", how: "En Horario, registra asistencia en la clase en vivo.", icon: "clock" },
  { id: "estilo", t: "Camiseta propia", d: "Personalizaste tu Academusoft.", how: "Abre «Mi camiseta» y elige tu color.", icon: "shirt" },
];

function Tip({ text }: { text: string }) {
  return (
    <span className="tip" tabIndex={0} aria-label={text} onClick={(e) => e.stopPropagation()}>
      <I n="help" s={15} />
      <span className="tip-b" role="tooltip">{text}</span>
    </span>
  );
}

function Guide({ steps, onClose }: { steps: [string, string, string][]; onClose: () => void }) {
  return (
    <section aria-label="Cómo funciona esta sección" className="card guide">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <p className="eyebrow">Cómo funciona esta sección</p>
        <button onClick={onClose} style={{ background: "none", border: 0, color: "#9FB0C0", cursor: "pointer", fontSize: 14, textDecoration: "underline", minHeight: 32 }}>Entendido, ocultar</button>
      </div>
      <ol className="guide-steps">
        {steps.map(([ic, t, d], i) => (
          <li key={t}>
            <span className="guide-n" aria-hidden="true"><I n={ic} s={20} /></span>
            <strong className="cond" style={{ fontWeight: 800, fontSize: 18, textTransform: "uppercase", letterSpacing: ".03em" }}>{i + 1}. {t}</strong>
            <span style={{ fontSize: 14, lineHeight: 1.45, color: "#C9D6E2" }}>{d}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Album({ unlocked, onClose }: { unlocked: string[]; onClose: () => void }) {
  const [flip, setFlip] = useState<string | null>(null);
  return (
    <Modal title="Álbum de cromos" eyebrow={`${unlocked.length} de ${LOGROS.length} desbloqueados`} onClose={onClose} wide>
      <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>Cada cosa que haces en Academusoft desbloquea un cromo. Toca uno para darle la vuelta.</p>
      <span className="bar" style={{ height: 10 }}><span style={{ width: `${(unlocked.length / LOGROS.length) * 100}%` }} /></span>
      <div className="album">
        {LOGROS.map((l, i) => {
          const on = unlocked.includes(l.id), f = flip === l.id;
          return (
            <button key={l.id} className={"cromo" + (f ? " flip" : "")} onClick={() => setFlip(f ? null : l.id)} aria-pressed={f} aria-label={on ? `${l.t}: ${l.d}` : `Cromo bloqueado. ${l.how}`}>
              <span className="cromo-in">
                <span className={"cromo-face" + (on ? " on" : "")}>
                  <span className="cond num" style={{ fontWeight: 800, fontSize: 13, letterSpacing: ".14em" }}>#{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ width: 64, height: 64, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: on ? "rgba(7,19,11,.12)" : "rgba(255,255,255,.05)" }}>
                    {on ? <I n={l.icon} s={32} w={2} /> : <span className="cond" style={{ fontWeight: 800, fontSize: 34 }}>?</span>}
                  </span>
                  <span className="cond" style={{ fontWeight: 800, fontSize: 17, textTransform: "uppercase", lineHeight: 1.05 }}>{on ? l.t : "Bloqueado"}</span>
                </span>
                <span className="cromo-face cromo-back">
                  <span className="eyebrow" style={{ fontSize: 12 }}>{on ? "Logro" : "Cómo conseguirlo"}</span>
                  <span>{on ? l.d : l.how}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
    </Modal>
  );
}

function Apoyo({ toast }: { toast: (t: string) => void }) {
  const opts: [string, string][] = [
    ["Atención psicológica", "Habla con el equipo de Bienestar Universitario."],
    ["Ruta de atención de violencias basadas en género", "Orientación y acompañamiento si vives o presencias una situación de acoso o violencia."],
    ["Acompañamiento académico", "Tutorías y apoyo si sientes que una materia se te complica."],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {opts.map(([t, d]) => (
        <button key={t} className="dd-item" style={{ border: "1px solid rgba(255,255,255,.1)", alignItems: "center" }} onClick={() => toast(`Solicitud enviada: ${t}. Bienestar Universitario te escribirá a tu correo institucional.`)}>
          <span style={{ color: "var(--acc)" }}><I n="heart" s={22} /></span>
          <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
            <span style={{ fontWeight: 700 }}>{t}</span>
            <span style={{ fontSize: 13, color: "#9FB0C0", lineHeight: 1.4 }}>{d}</span>
          </span>
          <I n="arrow" s={18} />
        </button>
      ))}
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>Tu solicitud llega directamente a Bienestar Universitario.</p>
    </div>
  );
}

function Camiseta({ prefs, setPrefs, onClose, toast }: { prefs: Prefs; setPrefs: (p: Prefs) => void; onClose: () => void; toast: (t: string) => void }) {
  const first = prefs.nombre.trim().split(/\s+/)[0] || "";
  return (
    <Modal title="Mi camiseta" eyebrow="Personaliza tu Academusoft" onClose={onClose} wide>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label className="label" htmlFor="pf-n">¿Cómo quieres que te llamemos?</label>
            <div className="field"><I n="user" /><input id="pf-n" value={prefs.nombre} maxLength={40} onChange={(e) => setPrefs({ ...prefs, nombre: e.target.value })} /></div>
          </div>
          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
            <legend className="label">Saludo</legend>
            <div role="radiogroup" aria-label="Saludo" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {([["neutral", "Te damos la bienvenida"], ["a", "Bienvenida"], ["o", "Bienvenido"]] as [Prefs["saludo"], string][]).map(([k, l]) => (
                <button key={k} role="radio" aria-checked={prefs.saludo === k} className={"pill" + (prefs.saludo === k ? " on" : "")} onClick={() => setPrefs({ ...prefs, saludo: k })} style={{ textTransform: "none", letterSpacing: 0, fontSize: 16 }}>{l}</button>
              ))}
            </div>
          </fieldset>
          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
            <legend className="label">Color de tu camiseta</legend>
            <div role="radiogroup" aria-label="Color de acento" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {Object.entries(ACCENTS).map(([k, a]) => (
                <span key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <button role="radio" aria-checked={prefs.acc === k} aria-label={a.name} className="swatch" style={{ background: a.hex }} onClick={() => setPrefs({ ...prefs, acc: k })} />
                  <span style={{ fontSize: 12, color: "#C9D6E2" }}>{a.name}</span>
                </span>
              ))}
            </div>
          </fieldset>
          <div style={{ padding: 16, borderRadius: 14, background: "rgba(var(--acc-rgb),.12)", border: "1px solid rgba(var(--acc-rgb),.35)" }}>
            <span className="eyebrow" style={{ fontSize: 12 }}>Vista previa</span>
            <p className="display" style={{ fontSize: 30, marginTop: 6, color: "var(--acc)" }}>¡{greet(prefs)}{first ? `, ${first}` : ""}!</p>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span className="label" style={{ marginBottom: 0 }}>Bienestar y apoyo</span>
          <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>Accesos rápidos para pedir ayuda sin salir de Academusoft.</p>
          <Apoyo toast={toast} />
        </div>
      </div>
      <button className="btn btn-primary" onClick={onClose}>Guardar y volver</button>
    </Modal>
  );
}

function Penal({ approve, def, onKick }: { approve: boolean; def: number; onKick: () => void }) {
  const [shot, setShot] = useState<{ k: number; goal: boolean; def: number } | null>(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }} onClick={(e) => e.stopPropagation()}>
      <div className="penal" aria-hidden={!shot}>
        <div className="penal-goal" />
        <span key={"k" + (shot ? shot.k : 0)} className={"keeper" + (shot && shot.goal ? " dive" : "")} />
        <span key={"b" + (shot ? shot.k : 0)} className={"pball" + (shot ? (shot.goal ? " to-goal" : " to-keeper") : "")} />
        {shot && <p key={"m" + shot.k} className="penal-msg" role="status" style={{ color: shot.goal ? "var(--acc)" : "#FF9A4D" }}>{shot.goal ? `¡Gol! Con ${f1(shot.def)} apruebas.` : `¡Atajada! Con ${f1(shot.def)} no llegas al 3.0.`}</p>}
      </div>
      <button className="btn btn-primary" style={{ minHeight: 42, fontSize: 15 }} onClick={() => { setShot({ k: Date.now(), goal: approve, def }); onKick(); }}><I n="ball" s={18} />Patear penal con esta nota</button>
    </div>
  );
}

const statusOf = (need: number) => {
  if (need <= 0) return { cls: "chip-ok", txt: "Clasificado", icon: "check" };
  if (need > 5) return { cls: "chip-risk", txt: "Sin opciones", icon: "alert" };
  if (need > 3) return { cls: "chip-risk", txt: "Zona de riesgo", icon: "alert" };
  if (need > 2) return { cls: "chip-mid", txt: "Partido cerrado", icon: "clock" };
  return { cls: "chip-ok", txt: "Ventaja cómoda", icon: "check" };
};

/* =========================================================
   PARTIDO JUGABLE (canvas)
   ========================================================= */
function PitchGame({ onGoal }: { onGoal?: () => void }) {
  const [fem, setFem] = useState(true);
  const femRef = useRef(true);
  const goalRef = useRef(onGoal);
  useEffect(() => { femRef.current = fem; }, [fem]);
  useEffect(() => { goalRef.current = onGoal; }, [onGoal]);
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [minute, setMinute] = useState(0);
  const [goal, setGoal] = useState<{ txt: string; k: number } | null>(null);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    const L = 105, D = 68, GW = 7.32;
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), clock = 0, alive = true;
    let bg: HTMLCanvasElement | null = null;
    let geo = { yt: 0, yb: 0, cx: 0, hwt: 0, hwb: 0 };
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    type P = { x: number; y: number; bx: number; by: number; team: 0 | 1; gk: boolean; n: number; sp: number };
    const base: [number, number, boolean, number][] = [[3, 34, true, 1], [24, 18, false, 4], [24, 50, false, 5], [44, 25, false, 8], [44, 43, false, 10]];
    const players: P[] = [];
    base.forEach(([x, y, gk, n]) => {
      players.push({ x, y, bx: x, by: y, team: 0, gk, n, sp: gk ? 5 : rnd(6.6, 7.6) });
      players.push({ x: L - x, y, bx: L - x, by: y, team: 1, gk, n: n === 10 ? 9 : n === 8 ? 7 : n, sp: gk ? 5 : rnd(6.4, 7.4) });
    });
    const s: any = { ball: { x: L / 2, y: D / 2, vx: 0, vy: 0 }, ctrl: false, mouse: null as null | { x: number; y: number; sx: number; sy: number; inside: boolean }, kick: 0, goalT: 0, score: [0, 0], nearBall: false, lock: 0, min: 0, pauseT: 0, resetAfter: false };

    const proj = (x: number, y: number) => {
      const v = y / D, u = x / L;
      const hw = geo.hwt + (geo.hwb - geo.hwt) * v;
      return { x: geo.cx + (u - 0.5) * 2 * hw, y: geo.yt + (geo.yb - geo.yt) * v, s: (2 * hw) / L };
    };
    const unproj = (sx: number, sy: number) => {
      const v = (sy - geo.yt) / (geo.yb - geo.yt);
      const hw = geo.hwt + (geo.hwb - geo.hwt) * v;
      return { x: ((sx - geo.cx) / (2 * hw) + 0.5) * L, y: v * D, v };
    };
    const kickoff = () => {
      s.ball = { x: L / 2, y: D / 2, vx: 0, vy: 0 };
      players.forEach((p) => { p.x = p.bx; p.y = p.by; });
      s.kick = 0.8;
    };

    const buildBg = () => {
      const b = document.createElement("canvas"); b.width = W * dpr; b.height = H * dpr;
      const g = b.getContext("2d")!; g.scale(dpr, dpr);
      g.fillStyle = "#06111C"; g.fillRect(0, 0, W, H);
      const glow = (x: number, y: number, r: number, c: string) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, c); gr.addColorStop(1, "rgba(6,17,28,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      };
      const tY = H * 0.17, towers = [W * 0.74, W * 0.94];
      glow(towers[0], tY, W * 0.6, "rgba(244,251,217,0.18)"); glow(towers[1], tY, W * 0.5, "rgba(220,235,255,0.14)"); glow(W * 0.05, H * 0.3, W * 0.5, "rgba(197,224,58,0.05)");
      // haces de luz
      towers.forEach((tx, i) => {
        const gr = g.createLinearGradient(0, tY, 0, geo.yb);
        gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.beginPath();
        g.moveTo(tx - 12, tY + 20); g.lineTo(tx + 12, tY + 20);
        g.lineTo(i === 0 ? W * 0.55 : W * 0.86, geo.yt + 30); g.lineTo(i === 0 ? W * 0.22 : W * 0.5, geo.yt + 30); g.closePath(); g.fill();
      });
      // gradas
      const sTop = H * 0.43;
      g.fillStyle = "#0C1D2E"; g.beginPath(); g.moveTo(0, sTop + 24); g.quadraticCurveTo(W / 2, sTop - 18, W, sTop + 24); g.lineTo(W, geo.yt); g.lineTo(0, geo.yt); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2;
      for (let i = 0; i < 7; i++) { const y = sTop + 30 + i * ((geo.yt - sTop - 30) / 7); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W / 2, y - 30 + i * 3, W, y); g.stroke(); }
      let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const cols = ["#C5E03A", "#9CC8FF", "#EEF3F7", "#EEF3F7", "#1E3A52", "#1E3A52"];
      for (let i = 0; i < Math.round(W * 0.5); i++) {
        const x = r() * W, y = sTop + 14 + r() * (geo.yt - sTop - 18);
        g.globalAlpha = 0.25 + r() * 0.45; g.fillStyle = cols[Math.floor(r() * cols.length)];
        g.beginPath(); g.arc(x, y, 1.5, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      // torres
      towers.forEach((tx) => {
        g.fillStyle = "#0F2233"; g.fillRect(tx - 2, tY + 22, 4, geo.yt - tY - 22);
        g.fillStyle = "#132A3E"; g.beginPath(); (g as any).roundRect ? (g as any).roundRect(tx - 44, tY - 24, 88, 46, 6) : g.rect(tx - 44, tY - 24, 88, 46); g.fill();
        g.fillStyle = "#F6FBE2";
        for (let rr = 0; rr < 3; rr++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(tx - 35 + c * 14, tY - 13 + rr * 12, 4.2, 0, Math.PI * 2); g.fill(); }
      });
      // césped exterior
      const poly = (pts: { x: number; y: number }[], fill?: string, stroke?: string, lw = 2) => {
        g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
      };
      poly([proj(-6, -4), proj(L + 6, -4), proj(L + 6, D + 4), proj(-6, D + 4)], "#0B321E");
      const N = 14;
      for (let i = 0; i < N; i++) {
        const x0 = (i * L) / N, x1 = ((i + 1) * L) / N;
        poly([proj(x0, 0), proj(x1, 0), proj(x1, D), proj(x0, D)], i % 2 ? "#0C3721" : "#104327");
      }
      const line = "rgba(255,255,255,0.6)";
      poly([proj(0, 0), proj(L, 0), proj(L, D), proj(0, D)], undefined, line, 2.2);
      g.strokeStyle = line; g.lineWidth = 2;
      const path = (pts: { x: number; y: number }[]) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); };
      path([proj(L / 2, 0), proj(L / 2, D)]);
      const circ = (cx: number, cy: number, rad: number, a0 = 0, a1 = Math.PI * 2) => {
        const pts = []; for (let i = 0; i <= 48; i++) { const a = a0 + ((a1 - a0) * i) / 48; pts.push(proj(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad)); } path(pts);
      };
      circ(L / 2, D / 2, 9.15);
      [0, 1].forEach((side) => {
        const X = (x: number) => (side ? L - x : x);
        path([proj(X(0), 13.84), proj(X(16.5), 13.84), proj(X(16.5), 54.16), proj(X(0), 54.16)]);
        path([proj(X(0), 24.84), proj(X(5.5), 24.84), proj(X(5.5), 43.16), proj(X(0), 43.16)]);
        const a = Math.acos(5.5 / 9.15);
        circ(X(11), 34, 9.15, side ? Math.PI - a : -a, side ? Math.PI + a : a);
      });
      return b;
    };

    const drawGoal = (side: 0 | 1) => {
      const x = side ? L : 0;
      const p1 = proj(x, D / 2 - GW / 2), p2 = proj(x, D / 2 + GW / 2);
      const h1 = 2.44 * p1.s * 1.1, h2 = 2.44 * p2.s * 1.1, back = side ? 2.2 : -2.2;
      const q1 = proj(x + back, D / 2 - GW / 2), q2 = proj(x + back, D / 2 + GW / 2);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y - h1); ctx.lineTo(q1.x, q1.y - h1 * 0.7); ctx.lineTo(q2.x, q2.y - h2 * 0.7); ctx.lineTo(p2.x, p2.y - h2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.lineTo(q1.x, q1.y - h1 * 0.7); ctx.lineTo(q2.x, q2.y - h2 * 0.7); ctx.lineTo(q2.x, q2.y); ctx.stroke();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p1.x, p1.y - h1); ctx.lineTo(p2.x, p2.y - h2); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    };

    const resize = () => {
      const r = cv.getBoundingClientRect(); W = Math.max(320, r.width); H = Math.max(400, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      geo = { yt: H * 0.63, yb: H - 22, cx: W / 2, hwt: W * 0.35, hwb: W * 0.47 };
      bg = buildBg();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);

    const setMouse = (cx: number, cy: number) => {
      const r = cv.getBoundingClientRect(); const sx = cx - r.left, sy = cy - r.top;
      const f = unproj(sx, sy);
      s.mouse = { x: Math.min(L + 1, Math.max(-1, f.x)), y: Math.min(D, Math.max(0, f.y)), sx, sy, inside: f.v > -0.12 && f.v < 1.1 };
    };
    const onMove = (e: PointerEvent) => setMouse(e.clientX, e.clientY);
    const onLeave = () => { s.mouse = null; s.ctrl = false; };
    const onDown = (e: PointerEvent) => {
      setMouse(e.clientX, e.clientY);
      if (s.ctrl && s.mouse) { // remate hacia el arco rival
        const tx = L, ty = D / 2 + rnd(-2.5, 2.5);
        const dx = tx - s.ball.x, dy = ty - s.ball.y, d = Math.hypot(dx, dy) || 1;
        s.ball.vx = (dx / d) * 30; s.ball.vy = (dy / d) * 30; s.ctrl = false; s.kick = 0.5; s.lock = 0.7;
      }
    };
    cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerleave", onLeave); cv.addEventListener("pointerdown", onDown);

    const scoreGoal = (team: 0 | 1) => {
      s.score[team]++; setScore([s.score[0], s.score[1]]);
      if (team === 0 && goalRef.current) goalRef.current();
      setGoal({ txt: team === 0 ? "¡Gooool de la UTS!" : "Gol del visitante", k: Date.now() });
      s.goalT = 1.8; s.ctrl = false;
    };

    const step = (dt: number) => {
      const b = s.ball;
      if (s.pauseT > 0) {
        s.pauseT -= dt; b.vx *= 0.85; b.vy *= 0.85;
        if (s.pauseT <= 0) {
          if (s.resetAfter) { s.resetAfter = false; s.score = [0, 0]; setScore([0, 0]); s.min = 0; setMinute(0); setGoal({ txt: "¡Arranca un nuevo partido!", k: Date.now() }); }
          kickoff();
        }
        return;
      }
      if (s.goalT > 0) { s.goalT -= dt; b.vx *= 0.9; b.vy *= 0.9; b.x += b.vx * dt; b.y += b.vy * dt; b.x = Math.min(L + 1.8, Math.max(-1.8, b.x)); if (s.goalT <= 0) kickoff(); return; }
      s.kick = Math.max(0, s.kick - dt); s.lock = Math.max(0, s.lock - dt);
      // control con el mouse
      if (s.mouse && s.mouse.inside) {
        const bp = proj(b.x, b.y);
        const near = Math.hypot(s.mouse.sx - bp.x, s.mouse.sy - bp.y) < Math.max(26, bp.s * 3.2);
        s.nearBall = near;
        if (near && !s.ctrl && s.lock <= 0) { s.ctrl = true; setHint(false); }
      } else { s.nearBall = false; if (s.mouse && !s.mouse.inside) s.ctrl = false; }
      if (s.ctrl && s.mouse) {
        let dvx = (s.mouse.x - b.x) * 7, dvy = (s.mouse.y - b.y) * 7; const sp = Math.hypot(dvx, dvy), mx = 17;
        if (sp > mx) { dvx = (dvx / sp) * mx; dvy = (dvy / sp) * mx; }
        const k = Math.min(1, dt * 12); b.vx += (dvx - b.vx) * k; b.vy += (dvy - b.vy) * k;
      } else { const fr = Math.pow(0.55, dt); b.vx *= fr; b.vy *= fr; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < 0.3) { b.y = 0.3; b.vy = Math.abs(b.vy) * 0.6; }
      if (b.y > D - 0.3) { b.y = D - 0.3; b.vy = -Math.abs(b.vy) * 0.6; }
      const inMouth = Math.abs(b.y - D / 2) < GW / 2;
      if (b.x < 0) { if (inMouth) { scoreGoal(1); return; } b.x = 0; b.vx = Math.abs(b.vx) * 0.6; }
      if (b.x > L) { if (inMouth) { scoreGoal(0); return; } b.x = L; b.vx = -Math.abs(b.vx) * 0.6; }
      // jugadores
      const chasers = new Set<P>();
      [0, 1].forEach((t) => {
        const field = players.filter((p) => p.team === t && !p.gk).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
        field.slice(0, s.ctrl ? 3 : 1).forEach((p) => chasers.add(p));
      });
      players.forEach((p) => {
        let tx: number, ty: number, sp = p.sp * 0.55;
        if (p.gk) { tx = p.team ? L - 2.5 : 2.5; ty = Math.min(D / 2 + 3.2, Math.max(D / 2 - 3.2, b.y)); sp = 5; if (Math.hypot(p.x - b.x, p.y - b.y) < 11) { tx = b.x; ty = b.y; sp = 6.5; } }
        else if (chasers.has(p)) { tx = b.x; ty = b.y; sp = p.sp; }
        else { tx = p.bx + (b.x - L / 2) * 0.45; ty = p.by + (b.y - D / 2) * 0.3; }
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
        if (d > 0.05) { const m = Math.min(d, sp * dt); p.x += (dx / d) * m; p.y += (dy / d) * m; }
        // patada de la IA
        if (!s.ctrl && s.kick <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 1.3) {
          const gx = p.team ? 0 : L, gy = D / 2 + rnd(-6, 6);
          let ang = Math.atan2(gy - b.y, gx - b.x) + rnd(-0.55, 0.55);
          const far = Math.abs(gx - b.x) > 38; const pw = far ? rnd(12, 17) : rnd(17, 25);
          if (p.gk) ang = Math.atan2(rnd(-20, 20), p.team ? -1 : 1) + rnd(-0.3, 0.3);
          b.vx = Math.cos(ang) * pw; b.vy = Math.sin(ang) * pw; s.kick = 0.45;
        }
      });
      // separación ligera entre jugadores
      for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) {
        const a = players[i], c = players[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < 1.6) { const push = (1.6 - d) / 2; a.x -= (dx / d) * push; a.y -= (dy / d) * push; c.x += (dx / d) * push; c.y += (dy / d) * push; }
      }
    };

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      drawGoal(0);
      const items: { y: number; f: () => void }[] = [];
      players.forEach((p) => items.push({
        y: p.y, f: () => {
          const q = proj(p.x, p.y), r = Math.max(8, q.s * 1.85);
          ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(q.x, q.y, r * 1.05, r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
          const home = p.team === 0;
          const fill = p.gk ? (home ? "#FF9A4D" : "#9CC8FF") : home ? "#C5E03A" : "#EEF3F7";
          ctx.fillStyle = fill; ctx.strokeStyle = home ? "#07130B" : "#0E4D78"; ctx.lineWidth = 2;
          if (femRef.current && !p.gk) { ctx.fillStyle = "#3B2416"; ctx.beginPath(); ctx.arc(q.x + r * 0.78, q.y - r * 1.72, r * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = fill; }
          ctx.beginPath(); ctx.arc(q.x, q.y - r * 0.95, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = home ? "#07130B" : "#0E4D78"; ctx.font = `800 ${Math.round(r * 1.05)}px 'Barlow Condensed', sans-serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(p.n), q.x, q.y - r * 0.92);
        },
      }));
      const b = s.ball;
      items.push({
        y: b.y + 0.01, f: () => {
          const q = proj(b.x, b.y), r = Math.max(5, q.s * 0.8);
          ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(q.x + 2, q.y, r * 1.1, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
          if (s.ctrl || s.nearBall) {
            ctx.strokeStyle = `rgba(197,224,58,${0.55 + 0.35 * Math.sin(t / 120)})`; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(q.x, q.y, r * 3, r * 1.25, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(q.x, q.y - r, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#06111C"; ctx.beginPath(); ctx.arc(q.x - r * 0.2, q.y - r * 1.15, r * 0.38, 0, Math.PI * 2); ctx.fill();
        },
      });
      items.sort((a, c) => a.y - c.y).forEach((it) => it.f());
      drawGoal(1);
      cv.style.cursor = s.ctrl ? "grabbing" : s.nearBall ? "grab" : "default";
    };

    const loop = (t: number) => {
      if (!alive) return;
      const dt = Math.min(0.033, (t - last) / 1000); last = t;
      step(dt); draw(t);
      if (s.pauseT > 0 || s.goalT > 0) clock = 0;
      else {
        clock += dt;
        if (clock >= 1) {
          clock -= 1; s.min += 1; setMinute(s.min);
          if (s.min === 45) { s.pauseT = 2.4; s.ctrl = false; setGoal({ txt: `Medio tiempo · ${s.score[0]} – ${s.score[1]}`, k: Date.now() }); }
          else if (s.min >= 90) { s.pauseT = 3.4; s.ctrl = false; s.resetAfter = true; setGoal({ txt: `¡Final! UTS ${s.score[0]} – ${s.score[1]} VIS`, k: Date.now() }); }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    kickoff(); s.kick = 0;
    s.ball.vx = 9; s.ball.vy = -4;
    (window as any).__pitch = { s, proj, cv };
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect();
      cv.removeEventListener("pointermove", onMove); cv.removeEventListener("pointerleave", onLeave); cv.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-label="Partido animado: pasa el mouse sobre el balón para controlarlo y haz clic para rematar" role="img" />
      {goal && <div key={goal.k} className="goal-msg"><span className="display" style={{ fontSize: 64, color: "#C5E03A", textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>{goal.txt}</span></div>}
      <div style={{ position: "absolute", left: "clamp(24px,4vw,56px)", right: "clamp(24px,4vw,56px)", top: "calc(63% - 54px)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, pointerEvents: "none" }}>
        <span className="chip chip-plain" style={{ background: "rgba(6,17,28,.8)", height: 34, opacity: hint ? 1 : 0.0, transition: "opacity .6s" }}>
          <I n="ball" s={16} /> Pasa el mouse por el balón para controlarlo · clic para rematar
        </span>
        <div role="group" aria-label="Liga del partido" className="segwrap" style={{ pointerEvents: "auto", background: "rgba(6,17,28,.85)" }}>
          <button type="button" className={"seg" + (fem ? " on" : "")} aria-pressed={fem} onClick={() => setFem(true)} style={{ height: 34, fontSize: 13 }}>Femenino</button>
          <button type="button" className={"seg" + (!fem ? " on" : "")} aria-pressed={!fem} onClick={() => setFem(false)} style={{ height: 34, fontSize: 13 }}>Masculino</button>
        </div>
        <div className="scorebug" aria-live="polite">
          <span style={{ background: "#C5E03A", color: "#07130B", padding: "8px 12px", fontSize: 18 }}>{fem ? "UTS FEM" : "UTS"}</span>
          <span className="num" style={{ background: "#0F2235", color: "#fff", padding: "8px 14px", fontSize: 20 }}>{score[0]} – {score[1]}</span>
          <span style={{ background: "#EEF3F7", color: "#0E4D78", padding: "8px 12px", fontSize: 18 }}>VIS</span>
          <span className="num" style={{ background: "#081624", color: "#C5E03A", padding: "8px 12px", fontSize: 18 }}>{minute < 45 ? "1T" : "2T"} {minute}'</span>
        </div>
      </div>
    </>
  );
}

/* =========================================================
   LOGIN
   ========================================================= */
function Login({ onLogin, toast, onGoal }: { onLogin: () => void; toast: (t: string) => void; onGoal: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<{ f: string; m: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [reset, setReset] = useState(false);
  const [mail, setMail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.trim()) return setErr({ f: "u", m: "Ingresa tu usuario." });
    if (!/^\d{6,11}$/.test(user.trim())) return setErr({ f: "u", m: "Tu usuario es tu número de documento (solo números, 6 a 11 dígitos)." });
    if (pass.length < 4) return setErr({ f: "p", m: "La contraseña debe tener al menos 4 caracteres." });
    setErr(null); setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 900);
  };

  return (
    <main className="login">
      <section className="login-left" aria-label="Bienvenida">
        <PitchGame onGoal={onGoal} />
        <div style={{ position: "relative", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, pointerEvents: "none" }}>
          <Logo sub="Unidades Tecnológicas de Santander" />
          <span className="chip chip-ok" style={{ background: "rgba(6,17,28,.7)" }}><span className="live-dot" style={{ background: "var(--acc)", animation: "none" }} />Temporada 2026-2 en juego</span>
        </div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 20, maxWidth: 640, marginBottom: "auto", marginTop: 40, pointerEvents: "none" }}>
          <p className="eyebrow">Academusoft 4.0 · Portal del estudiante</p>
          <h1 className="display" style={{ fontSize: "clamp(56px, 7.2vw, 120px)", color: "#fff" }}>Salta a<br /><span style={{ color: "var(--acc)" }}>la cancha.</span></h1>
          <p style={{ margin: 0, fontSize: 20, lineHeight: 1.5, color: "#C9D6E2", maxWidth: 520 }}>Tu vida académica en la UTS con marcador en vivo: notas, horario y matrícula en un solo lugar.</p>
        </div>
      </section>

      <section className="login-right" aria-label="Iniciar sesión">
        <div className="ticket">
          <div style={{ position: "relative", borderRadius: "23px 23px 0 0", background: "var(--acc)", color: "#07130B", padding: "26px 28px 18px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
            <span aria-hidden="true" style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 72, height: 10, borderRadius: 6, background: "#07130B", opacity: 0.85 }} />
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span className="cond" style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".22em", textTransform: "uppercase" }}>Pase de acceso</span>
              <span className="display" style={{ fontSize: 30 }}>Acreditación</span>
            </span>
            <span className="cond" style={{ fontWeight: 800, fontStyle: "italic", fontSize: 30 }}>UTS</span>
          </div>
          <form onSubmit={submit} noValidate style={{ padding: "22px 28px 24px", display: "flex", flexDirection: "column", gap: 15 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <h2 className="display" style={{ fontSize: 50 }}>Inicia sesión</h2>
              <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.45 }}>Un solo acceso para toda la comunidad UTS. Entra con tu usuario institucional.</p>
            </div>
                        <div role="note" style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 14px", borderRadius: 12, background: "rgba(14,77,120,.38)", border: "1px solid rgba(156,200,255,.28)", color: "#9CC8FF" }}>
              <span style={{ marginTop: 1 }}><I n="screen" /></span>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: "#DCEBFA" }}><strong className="cond" style={{ fontWeight: 800, fontSize: 15, letterSpacing: ".08em", textTransform: "uppercase", color: "#9CC8FF" }}>Revisión VAR:</strong> el sistema de autenticación cambió. Ingresa con este formulario.</p>
            </div>
            <div>
              <label className="label" htmlFor="usuario">Usuario</label>
              <div className={"field" + (err?.f === "u" ? " bad" : "")}><I n="user" />
                <input id="usuario" inputMode="numeric" value={user} onChange={(e) => { setUser(e.target.value); setErr(null); }} placeholder="Número de documento" autoComplete="username" aria-invalid={err?.f === "u"} aria-describedby={err?.f === "u" ? "e-u" : undefined} />
              </div>
              {err?.f === "u" && <p id="e-u" className="err" role="alert"><I n="alert" s={16} />{err.m}</p>}
            </div>
            <div>
              <label className="label" htmlFor="clave">Contraseña</label>
              <div className={"field" + (err?.f === "p" ? " bad" : "")}><I n="lock" />
                <input id="clave" type={show ? "text" : "password"} value={pass} onChange={(e) => { setPass(e.target.value); setErr(null); }} placeholder="Tu contraseña" autoComplete="current-password" aria-invalid={err?.f === "p"} aria-describedby={err?.f === "p" ? "e-p" : undefined} />
                <button type="button" className="iconbtn" onClick={() => setShow(!show)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} style={{ border: 0, width: 40, height: 40, color: "#9FB0C0" }}><I n={show ? "eyeoff" : "eye"} /></button>
              </div>
              {err?.f === "p" && <p id="e-p" className="err" role="alert"><I n="alert" s={16} />{err.m}</p>}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 10, minHeight: 44, fontSize: 14, color: "#C9D6E2", cursor: "pointer" }}>
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--acc)", margin: 0 }} />Recordarme en este equipo
              </label>
              <button type="button" onClick={() => { setReset(true); setSent(false); }} style={{ background: "none", border: 0, padding: 0, color: "var(--acc)", fontSize: 14, fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}>¿Olvidaste tu contraseña?</button>
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: 58, fontSize: 21, width: "100%" }} disabled={loading}>
              {loading ? "Entrando al estadio…" : <>Ingresar a la cancha <I n="arrow" s={22} w={2.2} /></>}
            </button>
            <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={() => { setReset(true); setSent(false); }}>Restablecer acceso</button>
            <p className="muted" style={{ margin: 0, fontSize: 13, textAlign: "center" }}>Demo: cualquier número de documento y una contraseña de 4 caracteres o más.</p>
          </form>
          <div aria-hidden="true" style={{ position: "relative", height: 0, borderTop: "2px dashed rgba(255,255,255,.14)", margin: "0 22px" }}>
            <span style={{ position: "absolute", left: -35, top: -13, width: 26, height: 26, borderRadius: "50%", background: "#0A1826" }} />
            <span style={{ position: "absolute", right: -35, top: -13, width: 26, height: 26, borderRadius: "50%", background: "#0A1826" }} />
          </div>
          <div style={{ padding: "18px 28px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <span style={{ fontSize: 13, lineHeight: 1.4, color: "#9FB0C0" }}>¿Problemas para ingresar?<br />
              <button type="button" onClick={() => toast("Abrimos un caso con la Mesa de ayuda TIC. Te contactarán a tu correo institucional.")} style={{ background: "none", border: 0, padding: 0, color: "var(--acc)", fontWeight: 600, textDecoration: "underline", cursor: "pointer", fontSize: 13 }}>Mesa de ayuda TIC</button>
            </span>
            <svg aria-hidden="true" width="76" height="28" viewBox="0 0 76 28" style={{ opacity: 0.55 }}>
              {[[0, 2], [4, 1], [7, 3], [12, 1], [15, 2], [19, 1], [22, 4], [28, 1], [31, 2], [35, 1], [38, 3], [43, 2], [47, 1], [50, 3], [55, 1], [58, 2], [62, 1], [65, 4], [71, 1], [74, 2]].map(([x, w]) => <rect key={x} x={x} y={0} width={w} height={28} fill="#EEF3F7" />)}
            </svg>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: "#8396A9", textAlign: "center" }}>Academusoft 4.0 · Universidad de Pamplona – CIADTI</p>
      </section>

      {reset && (
        <Modal title="Restablecer acceso" eyebrow="Tiempo de reposición" onClose={() => setReset(false)}>
          {sent ? (
            <>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: 16, borderRadius: 14, background: "rgba(var(--acc-rgb),.10)", color: "var(--acc)" }}>
                <I n="check" s={24} w={2.4} />
                <p style={{ margin: 0, color: "#EEF3F7", lineHeight: 1.5 }}>Listo. Enviamos un enlace para crear una nueva contraseña a <strong>{mail}</strong>. Revisa también tu carpeta de spam.</p>
              </div>
              <button className="btn btn-primary" onClick={() => setReset(false)}>Volver al inicio de sesión</button>
            </>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) setSent(true); }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>Escribe tu correo institucional y te enviaremos un enlace para crear una nueva contraseña.</p>
              <div>
                <label className="label" htmlFor="mail">Correo institucional</label>
                <div className="field"><I n="user" /><input id="mail" type="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="nombre@correo.uts.edu.co" autoFocus /></div>
                {mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail) && <p className="err"><I n="alert" s={16} />Escribe un correo válido.</p>}
              </div>
              <button type="submit" className="btn btn-primary">Enviar enlace</button>
            </form>
          )}
        </Modal>
      )}
    </main>
  );
}

/* =========================================================
   SHELL (barra superior)
   ========================================================= */
type Screen = "login" | "matricula" | "horario" | "notas";
function Shell({ screen, go, logout, children, prefs, logros, onAlbum, onCamiseta, onApoyo }: { screen: Screen; go: (s: Screen) => void; logout: () => void; children: React.ReactNode; prefs: Prefs; logros: number; onAlbum: () => void; onCamiseta: () => void; onApoyo: () => void }) {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState([
    { id: 1, txt: "Se publicó la nota del Corte 2 de Seguridad de las TI.", when: "Hace 2 h", to: "notas" as Screen, read: false },
    { id: 2, txt: "La ventana de matrícula 2027-1 cierra en 2 días.", when: "Ayer", to: "matricula" as Screen, read: false },
    { id: 3, txt: "Cambio de aula: Seguridad de las TI del jueves pasa al 204-C.", when: "Hace 3 días", to: "horario" as Screen, read: true },
  ]);
  const unread = notifs.filter((n) => !n.read).length;
  const items: [Screen, string, string, string][] = [["matricula", "Matrícula", "edit", "Inscribe las materias del próximo semestre"], ["horario", "Horario", "calendar", "Tus clases de la semana"], ["notas", "Notas", "chart", "Tus calificaciones y promedios"]];
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-in">
          <Logo onClick={() => go("notas")} />
          <nav aria-label="Principal" style={{ display: "flex", flexWrap: "wrap", gap: 4, flex: "1 1 auto" }}>
            {items.map(([k, l, ic, d]) => <button key={k} title={d} className={"navlink" + (screen === k ? " on" : "")} aria-current={screen === k ? "page" : undefined} onClick={() => go(k)} style={{ gap: 8 }}><I n={ic} s={18} />{l}</button>)}
          </nav>
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
            <button className="iconbtn" title="Álbum de cromos" aria-label={`Álbum de cromos, ${logros} de ${LOGROS.length} desbloqueados`} onClick={onAlbum} style={{ width: "auto", padding: "0 12px", gap: 6 }}>
              <I n="trophy" /><span className="cond num" style={{ fontWeight: 800, fontSize: 15 }}>{logros}/{LOGROS.length}</span>
            </button>
            <button className="iconbtn" aria-label={`Notificaciones, ${unread} sin leer`} aria-expanded={open} onClick={() => setOpen(!open)}>
              <I n="bell" />
              {unread > 0 && <span style={{ position: "absolute", top: 7, right: 7, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 8, background: "#FF9A4D", color: "#07130B", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #081624" }}>{unread}</span>}
            </button>
            {open && (
              <>
                <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 35 }} />
                <div className="dropdown" role="menu">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px 10px" }}>
                    <span className="eyebrow">Notificaciones</span>
                    <button onClick={() => setNotifs(notifs.map((n) => ({ ...n, read: true })))} style={{ background: "none", border: 0, color: "#9FB0C0", cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>Marcar todo leído</button>
                  </div>
                  {notifs.map((n) => (
                    <button key={n.id} role="menuitem" className="dd-item" onClick={() => { setNotifs(notifs.map((x) => (x.id === n.id ? { ...x, read: true } : x))); setOpen(false); go(n.to); }}>
                      <span style={{ marginTop: 6, width: 8, height: 8, borderRadius: "50%", flex: "none", background: n.read ? "transparent" : "#FF9A4D" }} />
                      <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <span style={{ fontSize: 14, lineHeight: 1.4, fontWeight: n.read ? 400 : 600 }}>{n.txt}</span>
                        <span style={{ fontSize: 12, color: "#8396A9" }}>{n.when}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
            <button onClick={onCamiseta} title="Mi camiseta: personaliza colores y saludo" aria-label="Mi camiseta: personalizar" style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 14px 4px 4px", borderRadius: 14, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.08)", color: "#EEF3F7", cursor: "pointer", textAlign: "left" }}>
              <span className="cond" style={{ width: 38, height: 38, borderRadius: 11, background: "var(--acc)", color: "#07130B", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17 }}>{initials(prefs.nombre)}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 2, lineHeight: 1.1 }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{prefs.nombre || STUDENT.name}</span>
                <span className="cond" style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: "#9FB0C0", display: "inline-flex", alignItems: "center", gap: 4 }}><I n="shirt" s={13} />Mi camiseta · Sem. {STUDENT.sem}</span>
              </span>
            </button>
            <button className="iconbtn" aria-label="Cerrar sesión" onClick={logout}><I n="logout" /></button>
          </div>
        </div>
      </header>
      {children}
      <footer className="foot">
        <span>Academusoft 4.0 · Universidad de Pamplona – CIADTI</span>
        <button onClick={onApoyo} style={{ background: "none", border: 0, color: "var(--acc)", cursor: "pointer", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "underline" }}><I n="heart" s={15} />Bienestar y apoyo</button>
        <span>Unidades Tecnológicas de Santander · Rediseño conceptual «Noche de estadio»</span>
      </footer>
    </div>
  );
}

/* =========================================================
   NOTAS
   ========================================================= */
function Notas({ go, toast, focus, unlock, guide, hideGuide }: { go: (s: Screen) => void; toast: (t: string) => void; focus: string | null; unlock: (id: string) => void; guide: boolean; hideGuide: () => void }) {
  const [open, setOpen] = useState<string | null>(focus || "TSI601");
  const [sim, setSim] = useState<Record<string, Comp>>({});
  const [hist, setHist] = useState(false);
  const [tut, setTut] = useState(false);
  const rows = NOTAS.map((m) => ({ m, c1: corteNota(m.c1), c2: corteNota(m.c2), avg: (corteNota(m.c1) + corteNota(m.c2)) / 2, need: necesita(m) }));
  const totCr = NOTAS.reduce((a, m) => a + m.cr, 0);
  const prom = rows.reduce((a, r) => a + r.avg * r.m.cr, 0) / totCr;
  const fallas = NOTAS.reduce((a, m) => a + m.fallas, 0);
  const worst = [...rows].sort((a, b) => b.need - a.need)[0];
  const [tutMat, setTutMat] = useState(worst.m.code);
  const [tutDay, setTutDay] = useState("0");
  const [tutHour, setTutHour] = useState("10:00 a. m.");

  const days = useMemo(() => {
    const out: string[] = []; const d = new Date();
    while (out.length < 4) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) out.push(`${DAYS_FULL[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`); }
    return out;
  }, []);

  const exportCSV = () => {
    const head = "Codigo;Materia;Creditos;Fallas;Corte1 (33%);Corte2 (33%);Corte3 (34%);Promedio parcial;Necesita en C3";
    const lines = rows.map((r) => [r.m.code, r.m.name, r.m.cr, r.m.fallas, f2(r.c1), f2(r.c2), "Por jugar", f2(r.avg), f1(r.need)].join(";"));
    download("boletin-2026-2.csv", "﻿" + [head, ...lines].join("\n"), "text/csv;charset=utf-8");
    toast("Boletín descargado (boletin-2026-2.csv).");
  };

  const cell = (label: string, value: string, sub: string, color = "#fff", extra?: React.ReactNode, first = false) => (
    <div style={{ borderLeft: first ? "none" : "1px solid rgba(255,255,255,.08)", padding: "26px 28px", display: "flex", flexDirection: "column", gap: 10 }}>
      <span className="eyebrow" style={{ color: "#9FB0C0" }}>{label}</span>
      <span className="cond num" style={{ fontWeight: 800, fontSize: 92, lineHeight: 0.85, color }}>{value}</span>
      <span style={{ fontSize: 14, color: "#9FB0C0" }}>{sub}</span>
      {extra}
    </div>
  );

  const CompRows = ({ c, title, w }: { c: Comp; title: string; w: number }) => {
    const n = corteNota(c);
    return (
      <div className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, background: "#0E2133" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span className="cond" style={{ fontWeight: 800, fontSize: 18, textTransform: "uppercase", letterSpacing: ".04em" }}>{title} <span className="muted" style={{ fontSize: 14 }}>· {Math.round(w * 100)}%</span></span>
          <span className={"g" + (n < 3 ? " g-low" : "")}>{f1(n)}</span>
        </div>
        {([["Parcial", c.p, 60], ["Actividades", c.a, 30], ["Autoevaluación", c.ae, 10]] as [string, number, number][]).map(([l, v, p]) => (
          <div key={l} className="comp">
            <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ display: "flex", justifyContent: "space-between", color: "#C9D6E2" }}><span>{l}</span><span className="muted">{p}%</span></span>
              <span className="bar"><span style={{ width: `${(v / 5) * 100}%`, background: v < 3 ? "#FF9A4D" : "var(--acc)" }} /></span>
            </span>
            <span className="cond num" style={{ fontWeight: 800, fontSize: 20, textAlign: "right", color: v < 3 ? "#FF9A4D" : "#EEF3F7" }}>{f1(v)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <Hero eyebrow="Calificaciones · Periodo 2026-2" title="Mis notas" tag="Marcador del semestre"
        sub="Consulta tus notas por corte, tus fallas y cuánto necesitas en el tercer corte para aprobar cada materia."
        right={<div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <button className="btn btn-ghost" onClick={() => setHist(true)}><I n="book" />Registro extendido</button>
          <button className="btn btn-primary" onClick={exportCSV}><I n="download" />Descargar boletín</button>
        </div>} />
      <main className="wrap">
        {guide && <Guide onClose={hideGuide} steps={[["chart", "Mira tu marcador", "Arriba ves tu promedio del semestre, el de carrera y tus fallas."], ["book", "Toca una materia", "Se abre el detalle de cada corte: parcial (60 %), actividades (30 %) y autoevaluación (10 %)."], ["ball", "Simula y patea el penal", "Mueve las notas del corte 3 y patea el penal: si es gol, apruebas."]]} />}
        <section aria-label="Resumen" className="card dotgrid" style={{ overflow: "hidden", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" }}>
          {cell("Promedio del semestre", f2(prom), "Parcial, con cortes 1 y 2", "var(--acc)", undefined, true)}
          {cell("Promedio de carrera", "3.92", "Acumulado de 4 semestres")}
          {cell("Fallas del semestre", String(fallas), `En ${NOTAS.length} materias · ${totCr} créditos`, fallas > 8 ? "#FF9A4D" : "#fff")}
          {cell("Minuto del semestre", "66'", "Tercer corte en juego", "#fff",
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "grid", gridTemplateColumns: "33fr 33fr 34fr", gap: 4 }}>
                <span style={{ height: 8, borderRadius: 4, background: "var(--acc)" }} /><span style={{ height: 8, borderRadius: 4, background: "var(--acc)" }} /><span style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,.12)" }} />
              </div>
              <div className="cond" style={{ display: "grid", gridTemplateColumns: "33fr 33fr 34fr", gap: 4, fontWeight: 700, fontSize: 12, letterSpacing: ".12em", color: "#9FB0C0" }}><span>C1 33%</span><span>C2 33%</span><span>C3 34%</span></div>
            </div>)}
        </section>

        <section aria-labelledby="tabla-t" className="card" style={{ overflow: "hidden" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "22px 24px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <h2 id="tabla-t" className="display" style={{ fontSize: 34 }}>Tabla de materias</h2>
              <span style={{ fontSize: 14, color: "#9FB0C0" }}>Tecnología en Desarrollo de Sistemas Informáticos · Pensum TSI2019-2 · Diurna</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <span className="chip chip-ok"><I n="check" s={15} w={2.4} />Ventaja cómoda</span>
              <span className="chip chip-mid"><I n="clock" s={15} w={2.2} />Partido cerrado</span>
              <span className="chip chip-risk"><I n="alert" s={15} w={2.2} />Zona de riesgo</span>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="tbl">
              <thead><tr>
                <th scope="col">Materia</th><th scope="col">Cr.</th><th scope="col">Fallas<Tip text="Inasistencias registradas este semestre en la materia." /></th><th scope="col">Corte 1 · 33%</th><th scope="col">Corte 2 · 33%</th><th scope="col">Corte 3 · 34%</th><th scope="col">Promedio parcial<Tip text="Promedio de los cortes 1 y 2. La línea blanca de la barra marca el 3.0." /></th><th scope="col">Necesitas en C3<Tip text="Nota mínima que debes sacar en el corte 3 (34 %) para terminar la materia con 3.0." /></th><th scope="col">Estado</th><th scope="col"><span style={{ position: "absolute", left: -9999 }}>Detalle</span></th>
              </tr></thead>
              <tbody>
                {rows.map((r) => {
                  const st = statusOf(r.need), isOpen = open === r.m.code;
                  const col = st.cls === "chip-risk" ? "#FF9A4D" : st.cls === "chip-mid" ? "#9CC8FF" : "var(--acc)";
                  const s3 = sim[r.m.code] || { p: Math.min(5, Math.max(r.need, 3)), a: 3.5, ae: 4.5 };
                  const c3 = corteNota(s3), def = acumulado(r.m) + W_CORTES[2] * c3;
                  return (
                    <React.Fragment key={r.m.code}>
                      <tr className={"row" + (isOpen ? " open" : "")} onClick={() => setOpen(isOpen ? null : r.m.code)} aria-expanded={isOpen}>
                        <td style={{ maxWidth: 340 }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <span className="cond" style={{ fontWeight: 700, fontSize: 13, letterSpacing: ".14em", color: "#9FB0C0" }}>{r.m.code}</span>
                            <span style={{ fontWeight: 600, fontSize: 16, lineHeight: 1.3 }}>{r.m.name}</span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#9FB0C0" }}><I n="whistle" s={15} />{r.m.doc}</span>
                          </div>
                        </td>
                        <td><span className="cond num" style={{ fontWeight: 700, fontSize: 20 }}>{r.m.cr}</span></td>
                        <td>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <span className="cond num" style={{ fontWeight: 800, fontSize: 22, color: r.m.fallas >= 3 ? "#FF9A4D" : "#EEF3F7" }}>{r.m.fallas}</span>
                            <span style={{ display: "inline-flex", gap: 3 }} aria-hidden="true">
                              {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ width: 6, height: 14, borderRadius: 2, background: i < r.m.fallas ? (r.m.fallas >= 3 ? "#FF9A4D" : "#C9D6E2") : "rgba(255,255,255,.1)" }} />)}
                            </span>
                          </span>
                        </td>
                        <td><span className={"g" + (r.c1 < 3 ? " g-low" : "")}>{f1(r.c1)}</span></td>
                        <td><span className={"g" + (r.c2 < 3 ? " g-low" : "")}>{f1(r.c2)}</span></td>
                        <td><span className="g g-pend">Por jugar</span></td>
                        <td style={{ minWidth: 160 }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <span className="cond num" style={{ fontWeight: 800, fontSize: 22, color: r.avg < 3 ? "#FF9A4D" : "#EEF3F7" }}>{f2(r.avg)}</span>
                            <span className="bar" style={{ width: 130 }}><span style={{ width: `${(r.avg / 5) * 100}%`, background: r.avg < 3 ? "#FF9A4D" : "var(--acc)" }} /><i aria-hidden="true" style={{ position: "absolute", left: "60%", top: -3, bottom: -3, width: 2, background: "#fff", opacity: 0.7 }} /></span>
                          </div>
                        </td>
                        <td><span className="cond num" style={{ fontWeight: 800, fontSize: 30, color: col }}>{f1(r.need)}</span></td>
                        <td><span className={"chip " + st.cls}><I n={st.icon} s={15} w={2.2} />{st.txt}</span></td>
                        <td><span style={{ display: "inline-flex", color: "#9FB0C0", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}><I n="chevron" /></span></td>
                      </tr>
                      {isOpen && (
                        <tr><td colSpan={10} style={{ background: "rgba(var(--acc-rgb),.03)", padding: "6px 16px 22px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
                            <CompRows c={r.m.c1} title="Corte 1" w={W_CORTES[0]} />
                            <CompRows c={r.m.c2} title="Corte 2" w={W_CORTES[1]} />
                            <div className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, background: "#0E2133", border: "1px dashed rgba(var(--acc-rgb),.45)" }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                                <span className="cond" style={{ fontWeight: 800, fontSize: 18, textTransform: "uppercase", letterSpacing: ".04em" }}>Corte 3 <span className="muted" style={{ fontSize: 14 }}>· simulador</span></span>
                                <span className={"g" + (c3 < 3 ? " g-low" : "")}>{f1(c3)}</span>
                              </div>
                              {([["Parcial", "p", 60], ["Actividades", "a", 30], ["Autoevaluación", "ae", 10]] as [string, keyof Comp, number][]).map(([l, k, p]) => (
                                <label key={k} className="comp" onClick={(e) => e.stopPropagation()}>
                                  <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                                    <span style={{ display: "flex", justifyContent: "space-between", color: "#C9D6E2" }}><span>{l}</span><span className="muted">{p}%</span></span>
                                    <input className="range" type="range" min={0} max={5} step={0.1} value={s3[k]} onChange={(e) => { setSim({ ...sim, [r.m.code]: { ...s3, [k]: parseFloat(e.target.value) } }); unlock("simula"); }} aria-label={`${l} del corte 3`} />
                                  </span>
                                  <span className="cond num" style={{ fontWeight: 800, fontSize: 20, textAlign: "right" }}>{f1(s3[k])}</span>
                                </label>
                              ))}
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 14px", borderRadius: 12, background: def >= 2.95 ? "rgba(var(--acc-rgb),.12)" : "rgba(255,154,77,.12)" }}>
                                <span style={{ fontSize: 14, color: "#C9D6E2" }}>Definitiva proyectada</span>
                                <span className="cond num" style={{ fontWeight: 800, fontSize: 30, color: def >= 2.95 ? "var(--acc)" : "#FF9A4D" }}>{f1(def)} <span style={{ fontSize: 15 }}>{def >= 2.95 ? "· Aprobarías" : "· Perderías"}</span></span>
                              </div>
                              {r.need <= 5 && <button className="btn btn-soft" style={{ minHeight: 40, fontSize: 15 }} onClick={(e) => { e.stopPropagation(); setSim({ ...sim, [r.m.code]: { p: r.need, a: r.need, ae: r.need } }); unlock("simula"); }}>Poner lo mínimo para aprobar ({f1(r.need)})</button>}
                              <Penal approve={def >= 2.95} def={def} onKick={() => unlock("penal")} />
                            </div>
                          </div>
                        </td></tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "16px 24px", background: "rgba(255,255,255,.02)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: "#9FB0C0" }}><I n="info" s={16} />Consulta informativa: no es válida como certificado. La línea blanca de cada barra marca el 3.0.</span>
            <span style={{ fontSize: 13, color: "#9FB0C0" }}>Cada corte = 60 % parcial + 30 % actividades + 10 % autoevaluación</span>
          </div>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(440px, 100%), 1fr))", gap: 24 }}>
          <section aria-labelledby="clave-t" className="card" style={{ padding: 28, display: "flex", flexWrap: "wrap", gap: 28, alignItems: "center", background: "#15202A", borderColor: "rgba(255,154,77,.40)" }}>
            <div style={{ flex: "none", width: 170, height: 170, borderRadius: "50%", border: "3px solid #FF9A4D", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, background: "rgba(255,154,77,.08)" }}>
              <span className="cond" style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: "#FF9A4D" }}>Necesitas</span>
              <span className="cond num" style={{ fontWeight: 800, fontSize: 72, lineHeight: 0.9 }}>{f1(worst.need)}</span>
              <span className="cond" style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: "#FF9A4D" }}>en el 3er corte</span>
            </div>
            <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 12 }}>
              <p className="eyebrow" style={{ color: "#FF9A4D" }}>Jugada clave</p>
              <h2 id="clave-t" className="display" style={{ fontSize: 36, lineHeight: 0.95 }}>{worst.m.name}</h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: "#C9D6E2" }}>Llevas {f2(worst.avg)} de promedio parcial y {worst.m.fallas} fallas. Para aprobar con 3.0 necesitas al menos {f1(worst.need)} en el tercer corte, que vale el 34 % de la nota.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
                <button className="btn btn-primary" onClick={() => { setTutMat(worst.m.code); setTut(true); }}><I n="calendar" />Agendar tutoría</button>
                <button className="btn btn-ghost" onClick={() => setOpen(worst.m.code)}>Simular corte 3</button>
              </div>
            </div>
          </section>
          <section aria-labelledby="regla-t" className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
            <p className="eyebrow">Reglamento del partido</p>
            <h2 id="regla-t" className="display" style={{ fontSize: 36 }}>Cómo se calcula tu nota</h2>
            {([["Definitiva", [["Corte 1", 33, "var(--acc)"], ["Corte 2", 33, "#9CC8FF"], ["Corte 3", 34, "#FF9A4D"]]], ["Cada corte", [["Parcial", 60, "var(--acc)"], ["Actividades", 30, "#9CC8FF"], ["Autoevaluación", 10, "#FF9A4D"]]]] as [string, [string, number, string][]][]).map(([t, parts]) => (
              <div key={t} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span className="cond" style={{ fontWeight: 700, fontSize: 14, letterSpacing: ".12em", textTransform: "uppercase", color: "#C9D6E2" }}>{t}</span>
                <div style={{ display: "flex", gap: 4, height: 34 }}>
                  {parts.map(([l, p, c]) => <span key={l} className="cond" style={{ flex: `${p} 1 0`, minWidth: 0, borderRadius: 6, background: c, color: "#07130B", fontWeight: 800, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", overflow: "hidden", padding: "0 6px" }}>{p < 15 ? `${p}%` : `${l} · ${p}%`}</span>)}
                </div>
              </div>
            ))}
            <p style={{ margin: 0, fontSize: 14, color: "#9FB0C0", lineHeight: 1.5 }}>La nota mínima para aprobar es <strong style={{ color: "#EEF3F7" }}>3.0</strong> sobre 5.0. El 10 % de cada corte (autoevaluación) se ve como la parte más pequeña de la barra.</p>
          </section>
        </div>
      </main>

      {hist && (
        <Modal title="Registro extendido" eyebrow="Historial de temporadas" onClose={() => setHist(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[...HISTORIAL, { per: "2026-2", prom: Math.round(prom * 100) / 100, cr: totCr }].map((h, i, arr) => (
              <div key={h.per} style={{ display: "grid", gridTemplateColumns: "80px minmax(0,1fr) 56px", alignItems: "center", gap: 14 }}>
                <span className="cond" style={{ fontWeight: 700, fontSize: 16 }}>{h.per}{i === arr.length - 1 && <span className="muted"> *</span>}</span>
                <span className="bar" style={{ height: 12 }}><span style={{ width: `${(h.prom / 5) * 100}%`, background: i === arr.length - 1 ? "#9CC8FF" : "var(--acc)" }} /></span>
                <span className="cond num" style={{ fontWeight: 800, fontSize: 20, textAlign: "right" }}>{h.prom.toFixed(2)}</span>
              </div>
            ))}
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>* Semestre en curso, con cortes 1 y 2. Promedio de carrera: 3.92.</p>
          </div>
          <button className="btn btn-ghost" onClick={() => setHist(false)}>Cerrar</button>
        </Modal>
      )}
      {tut && (
        <Modal title="Agendar tutoría" eyebrow="Entrenamiento extra" onClose={() => setTut(false)}>
          <form onSubmit={(e) => { e.preventDefault(); setTut(false); const m = NOTAS.find((x) => x.code === tutMat)!; toast(`Tutoría de ${m.name} agendada: ${days[+tutDay]}, ${tutHour}.`); }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div><label className="label" htmlFor="t-m">Materia</label><div className="field"><I n="book" /><select id="t-m" value={tutMat} onChange={(e) => setTutMat(e.target.value)}>{NOTAS.map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}</select></div></div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 12 }}>
              <div><label className="label" htmlFor="t-d">Día</label><div className="field"><I n="calendar" /><select id="t-d" value={tutDay} onChange={(e) => setTutDay(e.target.value)}>{days.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></div></div>
              <div><label className="label" htmlFor="t-h">Hora</label><div className="field"><I n="clock" /><select id="t-h" value={tutHour} onChange={(e) => setTutHour(e.target.value)}>{["8:00 a. m.", "10:00 a. m.", "2:00 p. m.", "4:00 p. m."].map((h) => <option key={h}>{h}</option>)}</select></div></div>
            </div>
            <button type="submit" className="btn btn-primary">Confirmar tutoría</button>
          </form>
        </Modal>
      )}
    </>
  );
}

/* =========================================================
   HORARIO
   ========================================================= */
function Horario({ go, toast, demo, unlock, guide, hideGuide }: { go: (s: Screen, focus?: string) => void; toast: (t: string) => void; demo: boolean; unlock: (id: string) => void; guide: boolean; hideGuide: () => void }) {
  const [asist, setAsist] = useState<string | null>(null);
  const [remind, setRemind] = useState(false);
  const [now, setNow] = useState(() => (demo ? new Date(2026, 10, 5, 7, 50) : new Date()));
  useEffect(() => { if (demo) return; const i = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(i); }, [demo]);
  const [view, setView] = useState<"semana" | "lista">("semana");
  const [week, setWeek] = useState(0);
  const todayIdx = (now.getDay() + 6) % 7;
  const nowT = now.getHours() + now.getMinutes() / 60;
  const monday = new Date(now); monday.setHours(0, 0, 0, 0); monday.setDate(now.getDate() - todayIdx + week * 7);
  const dates = DAYS.map((_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return d; });
  const isLive = (x: Ses) => week === 0 && x.d === todayIdx && nowT >= x.a && nowT < x.b;
  const live = SES.find((x) => x.d === todayIdx && nowT >= x.a && nowT < x.b) || null;
  const upcoming = useMemo(() => {
    const list: { s: Ses; mins: number }[] = [];
    SES.forEach((x) => {
      let dd = x.d - todayIdx; let mins = dd * 1440 + (x.a - nowT) * 60;
      if (mins <= 0) mins += 7 * 1440;
      list.push({ s: x, mins });
    });
    return list.sort((a, b) => a.mins - b.mins);
  }, [todayIdx, nowT]);
  const next = upcoming[0];
  const [sel, setSel] = useState<Ses | null>(null);
  const detail = sel || live || next.s;
  const START = 7, END = 18, ROW = 32;
  const line = (t: number) => 2 + Math.round((t - START) * 2);
  const fmtLeft = (m: number) => { const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = Math.round(m % 60); return d > 0 ? [`${d}`, "d", `${String(h).padStart(2, "0")}`, "h"] : [`${String(h).padStart(2, "0")}`, "h", `${String(mm).padStart(2, "0")}`, "m"]; };
  const left = fmtLeft(next.mins);
  const range = `${dates[0].getDate()}${dates[0].getMonth() !== dates[5].getMonth() ? " de " + MONTHS[dates[0].getMonth()] : ""} – ${dates[5].getDate()} de ${MONTHS[dates[5].getMonth()]}`;
  const hours = SES.reduce((a, x) => a + (x.b - x.a), 0);

  const exportIcs = () => {
    const pad = (n: number) => String(n).padStart(2, "0");
    const stamp = (d: Date, t: number) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(Math.floor(t))}${pad(Math.round((t % 1) * 60))}00`;
    const ev = SES.map((x, i) => [
      "BEGIN:VEVENT", `UID:uts-${x.code}-${i}@academusoft`, `DTSTART;TZID=America/Bogota:${stamp(dates[x.d], x.a)}`, `DTEND;TZID=America/Bogota:${stamp(dates[x.d], x.b)}`,
      "RRULE:FREQ=WEEKLY;COUNT=16", `SUMMARY:${x.name}`, `LOCATION:${x.room} - UTS`, `DESCRIPTION:${x.code} · ${x.doc}`, "END:VEVENT"].join("\r\n"));
    download("horario-uts-2026-2.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UTS//Academusoft//ES", ...ev, "END:VCALENDAR"].join("\r\n"), "text/calendar");
    toast("Horario exportado: abre el archivo .ics con Google Calendar o Outlook.");
  };

  const cls = (x: Ses) => "blk " + (isLive(x) ? "blk-live" : x.kind === "lab" ? "blk-lab" : "blk-aula") + (detail === x ? " sel" : "");

  return (
    <>
      <Hero eyebrow="Horario · Periodo 2026-2" title="Mi horario" tag="Calendario de partidos"
        sub="Tus clases de la semana con aula, hora y docente. La clase que está en curso se marca sola y desde ahí registras tu asistencia."
        right={<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
          <div role="group" aria-label="Vista" className="segwrap">
            <button className={"seg" + (view === "semana" ? " on" : "")} aria-pressed={view === "semana"} onClick={() => setView("semana")}><I n="grid" s={17} />Semana</button>
            <button className={"seg" + (view === "lista" ? " on" : "")} aria-pressed={view === "lista"} onClick={() => setView("lista")}><I n="list" s={17} />Lista</button>
          </div>
          <button className="btn btn-ghost" onClick={exportIcs}><I n="download" />Exportar a calendario</button>
        </div>} />
      <main className="wrap">
        {guide && <Guide onClose={hideGuide} steps={[["calendar", "Mira tu semana", "Cada bloque es una clase: azul oscuro es aula y azul claro es laboratorio."], ["pin", "Toca una clase", "En «Ficha del partido» ves aula, hora, docente y el acceso a sus notas."], ["check", "Registra tu asistencia", "Cuando una clase está en vivo, márcate como presente desde la tarjeta de color."]]} />}
        <div className="two">
          <section aria-labelledby="sem-t" className="card" style={{ minWidth: 0, padding: "22px 24px 26px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14, marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button className="iconbtn" aria-label="Semana anterior" onClick={() => setWeek(week - 1)}><I n="back" /></button>
                <h2 id="sem-t" className="display" style={{ fontSize: 30, minWidth: 260, textAlign: "center" }}>{range}</h2>
                <button className="iconbtn" aria-label="Semana siguiente" onClick={() => setWeek(week + 1)}><I n="arrow" /></button>
                {week !== 0 && <button className="btn btn-soft" style={{ minHeight: 40, fontSize: 14 }} onClick={() => setWeek(0)}>Hoy</button>}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <span className="chip chip-plain"><span style={{ width: 12, height: 12, borderRadius: 4, background: "#132A3E", border: "1px solid rgba(255,255,255,.3)" }} />Aula</span>
                <span className="chip chip-plain"><span style={{ width: 12, height: 12, borderRadius: 4, background: "#0E4D78", border: "1px solid rgba(156,200,255,.5)" }} />Laboratorio</span>
                <span className="chip chip-ok"><span style={{ width: 12, height: 12, borderRadius: 4, background: "var(--acc)" }} />En curso</span>
              </div>
            </div>
            {view === "semana" ? (
              <div style={{ overflowX: "auto" }}>
                <div style={{ position: "relative", minWidth: 760, display: "grid", gridTemplateColumns: "58px repeat(6, minmax(0, 1fr))", gridTemplateRows: `52px repeat(${(END - START) * 2}, ${ROW}px)`, backgroundImage: `repeating-linear-gradient(to bottom, rgba(255,255,255,.06) 0 1px, transparent 1px ${ROW * 2}px)`, backgroundPosition: "0 52px", backgroundRepeat: "no-repeat", backgroundSize: `100% ${(END - START) * 2 * ROW}px` }}>
                  <div style={{ gridColumn: 1, gridRow: 1 }} />
                  {DAYS.map((d, i) => {
                    const today = week === 0 && i === todayIdx;
                    return (
                      <div key={d} style={{ gridColumn: i + 2, gridRow: 1, margin: "0 3px 6px", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: today ? "var(--acc)" : "transparent", color: today ? "#07130B" : "#EEF3F7" }}>
                        <span className="cond" style={{ fontWeight: 800, fontSize: 18, letterSpacing: ".08em", textTransform: "uppercase" }}>{d}</span>
                        <span className="cond num" style={{ fontWeight: 700, fontSize: 18, opacity: 0.8 }}>{dates[i].getDate()}</span>
                        {today && <span className="cond" style={{ fontWeight: 700, fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase" }}>Hoy</span>}
                      </div>
                    );
                  })}
                  {week === 0 && todayIdx < 6 && <div aria-hidden="true" style={{ gridColumn: todayIdx + 2, gridRow: `2 / ${line(END)}`, margin: "0 3px", borderRadius: 10, background: "rgba(var(--acc-rgb),.06)", border: "1px solid rgba(var(--acc-rgb),.18)" }} />}
                  {Array.from({ length: END - START }, (_, k) => START + k).map((h) => (
                    <div key={h} className="cond num" style={{ gridColumn: 1, gridRow: `${line(h)} / ${line(h) + 2}`, fontWeight: 600, fontSize: 13, color: "#8396A9", transform: "translateY(-8px)" }}>{h}:00</div>
                  ))}
                  {week === 0 && todayIdx < 6 && nowT >= START && nowT < END && (
                    <div aria-hidden="true" style={{ position: "absolute", left: 58, right: 0, top: 52 + (nowT - START) * 2 * ROW, height: 2, background: "rgba(255,154,77,.8)", zIndex: 0 }} />
                  )}
                  {SES.map((x, i) => (
                    <button key={i} className={cls(x)} style={{ gridColumn: x.d + 2, gridRow: `${line(x.a)} / ${line(x.b)}`, zIndex: 1 }} onClick={() => setSel(x)} aria-label={`${x.name}, ${DAYS_FULL[x.d]} ${hhmm(x.a)} a ${hhmm(x.b)}, ${x.room}`}>
                      {isLive(x) ? <span className="cond" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 800, fontSize: 11, letterSpacing: ".16em" }}><span className="live-dot" style={{ width: 7, height: 7 }} />EN VIVO</span> : <span className="blk-code">{x.code}</span>}
                      <strong className="blk-name">{x.short}</strong>
                      <span className="blk-meta">{x.room}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {DAYS.map((d, i) => {
                  const list = SES.filter((x) => x.d === i).sort((a, b) => a.a - b.a);
                  return (
                    <div key={d} style={{ display: "grid", gridTemplateColumns: "120px minmax(0,1fr)", gap: 16 }}>
                      <div style={{ paddingTop: 10 }}>
                        <span className="cond" style={{ fontWeight: 800, fontSize: 20, textTransform: "uppercase", color: week === 0 && i === todayIdx ? "var(--acc)" : "#fff" }}>{DAYS_FULL[i]}</span>
                        <span className="muted" style={{ display: "block", fontSize: 13 }}>{dates[i].getDate()} de {MONTHS[dates[i].getMonth()]}</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {list.length === 0 && <span className="muted" style={{ padding: "12px 0" }}>Día de descanso.</span>}
                        {list.map((x) => (
                          <button key={x.code + x.d} className={cls(x)} onClick={() => setSel(x)} style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: "12px 16px", margin: 0 }}>
                            <span className="cond num" style={{ fontWeight: 800, fontSize: 18, minWidth: 110 }}>{hhmm(x.a)}–{hhmm(x.b)}</span>
                            <span style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 0 }}><strong className="blk-name">{x.name}</strong><span className="blk-meta">{x.room} · {x.doc}</span></span>
                            {isLive(x) && <span className="chip" style={{ background: "#07130B", color: "var(--acc)" }}>En vivo</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <aside aria-label="Hoy" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <section style={{ position: "relative", overflow: "hidden", borderRadius: 18, background: "var(--acc)", color: "#07130B", padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
              <svg aria-hidden="true" viewBox="0 0 200 200" style={{ position: "absolute", right: -60, top: -60, width: 200, height: 200 }} fill="none" stroke="rgba(7,19,11,.12)" strokeWidth={3}><circle cx="100" cy="100" r="70" /><line x1="0" y1="100" x2="200" y2="100" /></svg>
              {live ? (
                <>
                  <span className="cond" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 14, letterSpacing: ".18em" }}><span className="live-dot" />EN VIVO · MINUTO {Math.round((nowT - live.a) * 60)}'</span>
                  <h2 className="display" style={{ fontSize: 40, lineHeight: 0.92 }}>{live.name}</h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 15, fontWeight: 500 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}><I n="clock" s={18} />{ampm(live.a)} – {ampm(live.b)}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}><I n="pin" s={18} />{live.room}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}><I n="whistle" s={18} />DT: {live.doc}</span>
                  </div>
                  <span style={{ position: "relative", height: 8, borderRadius: 99, background: "rgba(7,19,11,.15)", overflow: "hidden" }}><span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${((nowT - live.a) / (live.b - live.a)) * 100}%`, borderRadius: 99, background: "#07130B" }} /></span>
                  {asist === live.code + live.d
                    ? <span className="btn" style={{ background: "rgba(7,19,11,.12)", color: "#07130B", cursor: "default" }}><I n="check" s={20} w={2.6} />Asistencia registrada</span>
                    : <button className="btn" style={{ background: "#07130B", color: "var(--acc)" }} onClick={() => { setAsist(live.code + live.d); unlock("asist"); toast(`Asistencia registrada en ${live.name}.`); }}><I n="check" s={20} w={2.6} />Registrar asistencia</button>}
                </>
              ) : (
                <>
                  <span className="cond" style={{ fontWeight: 800, fontSize: 14, letterSpacing: ".18em" }}>SIN PARTIDO EN CURSO · PRÓXIMO</span>
                  <h2 className="display" style={{ fontSize: 40, lineHeight: 0.92 }}>{next.s.name}</h2>
                  <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 500 }}><I n="calendar" s={18} />{DAYS_FULL[next.s.d]} · {ampm(next.s.a)} · {next.s.room}</span>
                  <button className="btn" style={{ background: remind ? "rgba(7,19,11,.12)" : "#07130B", color: remind ? "#07130B" : "var(--acc)" }} aria-pressed={remind} onClick={() => { setRemind(!remind); toast(remind ? "Recordatorio quitado." : "Te avisaremos 15 minutos antes de la clase."); }}><I n="bell" s={20} />{remind ? "Recordatorio activo" : "Recordarme 15 min antes"}</button>
                </>
              )}
            </section>
            <section className="card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
              <p className="eyebrow">{live ? "Próximo partido" : "Faltan para el pitazo"}</p>
              <h2 className="display" style={{ fontSize: 30 }}>{next.s.name}</h2>
              <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, color: "#C9D6E2" }}><I n="clock" s={18} />{next.mins < 1440 - nowT * 60 ? "Hoy" : DAYS_FULL[next.s.d]} · {ampm(next.s.a)} · {next.s.room}</span>
              <div className="dotgrid" style={{ borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "baseline", justifyContent: "space-between", border: "1px solid rgba(255,255,255,.08)" }}>
                <span className="cond" style={{ fontWeight: 700, fontSize: 13, letterSpacing: ".14em", textTransform: "uppercase", color: "#9FB0C0" }}>Faltan</span>
                <span className="cond num" style={{ fontWeight: 800, fontSize: 40, lineHeight: 1 }}>{left[0]}<span style={{ color: "#9FB0C0", fontSize: 22 }}>{left[1]}</span> {left[2]}<span style={{ color: "#9FB0C0", fontSize: 22 }}>{left[3]}</span></span>
              </div>
            </section>
            <section className="card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 12 }} aria-live="polite">
              <p className="eyebrow">Ficha del partido</p>
              <h2 className="display" style={{ fontSize: 28 }}>{detail.name}</h2>
              <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "auto minmax(0,1fr)", gap: "8px 14px", fontSize: 14 }}>
                <dt className="muted">Código</dt><dd style={{ margin: 0 }}>{detail.code}</dd>
                <dt className="muted">Día</dt><dd style={{ margin: 0 }}>{DAYS_FULL[detail.d]}, {ampm(detail.a)} – {ampm(detail.b)}</dd>
                <dt className="muted">Cancha</dt><dd style={{ margin: 0 }}>{detail.room} · {detail.kind === "lab" ? "Laboratorio" : "Aula"}</dd>
                <dt className="muted">DT</dt><dd style={{ margin: 0 }}>{detail.doc}</dd>
              </dl>
              <button className="btn btn-soft" style={{ minHeight: 42, fontSize: 15 }} onClick={() => go("notas", detail.code)}>Ver notas de esta materia <I n="arrow" s={18} /></button>
            </section>
            <section className="card" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
              <p className="eyebrow">Resumen de la semana</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                {[["Sesiones", SES.length], ["Horas en cancha", hours], ["En laboratorio", SES.filter((x) => x.kind === "lab").length], ["Materias", new Set(SES.map((x) => x.code)).size]].map(([k, v]) => (
                  <div key={k as string} style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(255,255,255,.04)" }}>
                    <span className="cond num" style={{ display: "block", fontWeight: 800, fontSize: 34, lineHeight: 1 }}>{v}</span>
                    <span style={{ fontSize: 13, color: "#9FB0C0" }}>{k}</span>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}

/* =========================================================
   MATRÍCULA
   ========================================================= */
function Matricula({ go, toast, unlock, guide, hideGuide }: { go: (s: Screen) => void; toast: (t: string) => void; unlock: (id: string) => void; guide: boolean; hideGuide: () => void }) {
  const [drag, setDrag] = useState<{ kind: "add" | "rm"; code: string } | null>(null);
  const [over, setOver] = useState<"pitch" | "list" | null>(null);
  const [sel, setSel] = useState<string[]>(["TSI703", "TSI701", "TSI704", "TSI702", "TSI705", "FHU210"]);
  const [grp, setGrp] = useState<Record<string, number>>({});
  const [notify, setNotify] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"all" | "obl" | "elec" | "hum">("all");
  const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState(false);
  const [groupsOf, setGroupsOf] = useState<Oferta | null>(null);
  const deadline = useRef(Date.now() + ((2 * 24 + 14) * 60 + 30) * 60000);
  const [tick, setTick] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setTick(Date.now()), 1000); return () => clearInterval(i); }, []);
  const leftMs = Math.max(0, deadline.current - tick);
  const dd = Math.floor(leftMs / 86400000), hh = Math.floor((leftMs % 86400000) / 3600000), mm = Math.floor((leftMs % 3600000) / 60000), ss = Math.floor((leftMs % 60000) / 1000);

  const G = (o: Oferta) => o.groups[grp[o.code] || 0];
  const credits = sel.reduce((a, c) => a + (OFERTA.find((o) => o.code === c)?.cr || 0), 0);
  const overlap = (a: [number, number, number][], b: [number, number, number][]) => {
    for (const x of a) for (const y of b) if (x[0] === y[0] && x[1] < y[2] && y[1] < x[2]) return y;
    return null;
  };
  const conflictOf = (o: Oferta) => {
    for (const c of sel) {
      if (c === o.code) continue;
      const other = OFERTA.find((x) => x.code === c)!;
      const hit = overlap(G(o).slots, G(other).slots);
      if (hit) return { name: other.name, when: `${DAYS[hit[0]].toLowerCase()} ${hhmm(hit[1])}` };
    }
    return null;
  };
  const add = (o: Oferta) => {
    if (confirmed) return toast("Tu matrícula está confirmada. Toca «Modificar» para hacer cambios.");
    if (credits + o.cr > CRED_MAX) return toast(`No puedes superar ${CRED_MAX} créditos: con esta materia tendrías ${credits + o.cr}.`);
    setSel([...sel, o.code]); toast(`${o.name} fichada en tu plantilla.`);
  };
  const remove = (o: Oferta) => {
    if (confirmed) return toast("Tu matrícula está confirmada. Toca «Modificar» para hacer cambios.");
    setSel(sel.filter((c) => c !== o.code)); toast(`${o.name} salió de tu plantilla.`);
  };

  const shown = OFERTA.filter((o) => (cat === "all" || o.cat === cat) && (q.trim() === "" || (o.name + " " + o.code).toLowerCase().includes(q.trim().toLowerCase())));
  const ordered = [...sel].sort((a, b) => (a === "TSI703" ? -1 : b === "TSI703" ? 1 : 0));
  const short = (o: Oferta) => o.name.replace("Electiva: ", "Electiva ").replace("Ingeniería de Software II", "Ing. Software II").replace("Gestión de Proyectos de TI", "Gestión de Proyectos").replace("Arquitectura de Software", "Arquitectura").replace("Inteligencia Artificial", "IA").replace("Computación en la Nube", "Nube").replace("Desarrollo Móvil", "Móvil").replace("Emprendimiento e Innovación", "Emprendimiento");
  const anyConflict = sel.some((c) => conflictOf(OFERTA.find((o) => o.code === c)!));

  const steps: [string, string, "done" | "now" | "next"][] = [
    ["Liquidación", "Recibo generado", "done"], ["Pago", "Pago confirmado", "done"],
    ["Arma tu plantilla", `${sel.length} materias · ${credits} créditos`, confirmed ? "done" : "now"],
    ["Confirmación", confirmed ? "Matrícula confirmada" : "Pendiente", confirmed ? "done" : "next"],
  ];
  const Tick = ({ v, l }: { v: number; l: string }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span className="tick">{String(v).padStart(2, "0")}</span>
      <span className="cond" style={{ fontWeight: 700, fontSize: 12, letterSpacing: ".16em", color: "#9FB0C0" }}>{l}</span>
    </div>
  );
  const colon = <span className="cond" aria-hidden="true" style={{ fontWeight: 800, fontSize: 40, color: "var(--acc)", marginTop: 14 }}>:</span>;

  return (
    <>
      <Hero eyebrow="Matrícula en línea · Periodo 2027-1" title="Matrícula" tag="Mercado de fichajes"
        sub="Arma la plantilla con la que vas a jugar la Temporada 2027-1: cada materia que inscribes es parte de tu equipo y cada corte es un partido. Revisa créditos y choques, y confirma antes del cierre."
        right={<div role="timer" aria-label={`La ventana cierra en ${dd} días, ${hh} horas y ${mm} minutos`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span className="eyebrow" style={{ color: "#9FB0C0" }}>La ventana cierra en</span>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}><Tick v={dd} l="DÍAS" />{colon}<Tick v={hh} l="HORAS" />{colon}<Tick v={mm} l="MIN" />{colon}<Tick v={ss} l="SEG" /></div>
        </div>} />
      <main className="wrap" style={{ gap: 28 }}>
        {guide && <Guide onClose={hideGuide} steps={[["drag", "Convoca tu plantilla", "Arrastra a la cancha las materias que vas a jugar este semestre, o usa «Fichar materia»."], ["alert", "Revisa los avisos", "Te avisamos si hay choque de horario, si no hay cupos o si superas los 20 créditos."], ["check", "Confirma", "Cuando tu plantilla esté lista, pulsa «Confirmar matrícula»."]]} />}
        <section aria-labelledby="rival-t" className="card dotgrid" style={{ padding: "24px 26px", display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 200 }}>
              <p className="eyebrow">Tu equipo</p>
              <span className="display" style={{ fontSize: 40, color: "var(--acc)" }}>Tu plantilla</span>
              <span style={{ fontSize: 14, color: "#C9D6E2" }}>{sel.length} materias · {credits} créditos</span>
            </div>
            <span className="display" aria-hidden="true" style={{ fontSize: 64, color: "#fff", opacity: 0.9 }}>VS</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 200, textAlign: "right" }}>
              <p className="eyebrow" style={{ color: "#9FB0C0" }}>El rival</p>
              <h2 id="rival-t" className="display" style={{ fontSize: 40 }}>Temporada 2027-1</h2>
              <span style={{ fontSize: 14, color: "#C9D6E2" }}>Tu semestre: 3 partidos, uno por corte</span>
            </div>
          </div>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            {[["Partido 1", "Corte 1", "33 %"], ["Partido 2", "Corte 2", "33 %"], ["Partido 3 · Final", "Corte 3", "34 %"]].map(([pt, c, w]) => (
              <li key={pt} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "14px 16px", borderRadius: 12, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)" }}>
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span className="cond" style={{ fontWeight: 800, fontSize: 18, textTransform: "uppercase" }}>{pt}</span>
                  <span style={{ fontSize: 13, color: "#9FB0C0" }}>{c} · parcial, actividades y autoevaluación</span>
                </span>
                <span className="cond num" style={{ fontWeight: 800, fontSize: 24, color: "var(--acc)" }}>{w}</span>
              </li>
            ))}
          </ol>
          <p style={{ margin: 0, fontSize: 14, color: "#C9D6E2", display: "flex", gap: 8, alignItems: "center" }}><I n="trophy" s={18} />Ganas la temporada si apruebas tus materias con 3.0 o más. Arma una plantilla que puedas sostener: créditos que te alcancen y sin choques de horario.</p>
        </section>
        <nav aria-label="Pasos de la matrícula" className="card" style={{ padding: "22px 26px" }}>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18 }}>
            {steps.map(([t, s, st], i) => (
              <li key={t} aria-current={st === "now" ? "step" : undefined} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                {st === "done" ? <span style={{ flex: "none", width: 44, height: 44, borderRadius: "50%", background: "var(--acc)", color: "#07130B", display: "flex", alignItems: "center", justifyContent: "center" }}><I n="check" s={22} w={2.6} /></span>
                  : <span className="cond" style={{ flex: "none", width: 44, height: 44, borderRadius: "50%", border: st === "now" ? "3px solid var(--acc)" : "2px solid rgba(255,255,255,.22)", color: st === "now" ? "var(--acc)" : "#9FB0C0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20, boxShadow: st === "now" ? "0 0 0 6px rgba(var(--acc-rgb),.15)" : "none" }}>{i + 1}</span>}
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <span className="cond" style={{ fontWeight: 800, fontSize: 19, letterSpacing: ".04em", textTransform: "uppercase", color: st === "now" ? "var(--acc)" : st === "done" ? "#EEF3F7" : "#9FB0C0" }}>{t}</span>
                  <span style={{ fontSize: 13, color: "#9FB0C0" }}>{s}</span>
                </span>
                {i < 3 && <span aria-hidden="true" style={{ flex: "1 1 20px", height: 2, minWidth: 20, background: st === "done" ? "var(--acc)" : "rgba(255,255,255,.14)" }} />}
              </li>
            ))}
          </ol>
        </nav>

        {confirmed && (
          <div role="status" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14, padding: "16px 20px", borderRadius: 16, background: "rgba(var(--acc-rgb),.12)", border: "1px solid rgba(var(--acc-rgb),.4)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--acc)", fontWeight: 600 }}><I n="check" s={22} w={2.4} /><span style={{ color: "#EEF3F7" }}>Matrícula 2027-1 confirmada: {sel.length} materias, {credits} créditos.</span></span>
            <button className="btn btn-ghost" style={{ minHeight: 42 }} onClick={() => { setConfirmed(false); toast("Puedes modificar tu plantilla hasta el cierre."); }}><I n="edit" s={18} />Modificar</button>
          </div>
        )}

        <div className="two">
          <section aria-labelledby="of-t" className={over === "list" ? "dropzone" : undefined} style={{ position: "relative", minWidth: 0, display: "flex", flexDirection: "column", gap: 18, borderRadius: 16 }}
            onDragOver={(e) => { if (drag?.kind === "rm") { e.preventDefault(); setOver("list"); } }} onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); setOver(null); if (drag?.kind === "rm") { const o = OFERTA.find((x) => x.code === drag.code); if (o) remove(o); } setDrag(null); }}>
            {drag?.kind === "rm" && <div className="drop-hint">Suelta aquí para quitarla de tu plantilla</div>}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 14 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <p className="eyebrow">Oferta de materias · Semestre 6</p>
                <h2 id="of-t" className="display" style={{ fontSize: 40 }}>Jugadores disponibles</h2>
              </div>
              <div className="field" style={{ flex: "0 1 320px", height: 48 }}><I n="search" />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o código" aria-label="Buscar materia" />
                {q && <button className="iconbtn" style={{ border: 0, width: 36, height: 36 }} aria-label="Limpiar búsqueda" onClick={() => setQ("")}><I n="x" s={16} /></button>}
              </div>
            </div>
            <div role="group" aria-label="Filtrar materias" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {([["all", "Todas"], ["obl", "Obligatorias"], ["elec", "Electivas"], ["hum", "Humanidades"]] as [typeof cat, string][]).map(([k, l]) => (
                <button key={k} className={"pill" + (cat === k ? " on" : "")} aria-pressed={cat === k} onClick={() => setCat(k)}>{l}<span className="num" style={{ fontSize: 13, opacity: 0.7 }}>{k === "all" ? OFERTA.length : OFERTA.filter((o) => o.cat === k).length}</span></button>
              ))}
            </div>
            {shown.length === 0 && <div className="card" style={{ padding: 28, textAlign: "center", color: "#9FB0C0" }}>No hay materias que coincidan con «{q}». <button onClick={() => { setQ(""); setCat("all"); }} style={{ background: "none", border: 0, color: "var(--acc)", textDecoration: "underline", cursor: "pointer", fontSize: 16 }}>Ver todas</button></div>}
            <div className="fgrid">
              {shown.map((o) => {
                const g = G(o), on = sel.includes(o.code), full = g.occ >= g.cap && !on, conf = !on ? conflictOf(o) : null;
                const occ = g.occ + (on ? 1 : 0), pct = Math.min(100, (occ / g.cap) * 100);
                const over = !on && !full && !conf && credits + o.cr > CRED_MAX;
                return (
                  <article key={o.code} className={"fcard" + (on ? " on" : conf ? " warn" : full ? " full" : "")} aria-label={o.name}
                    draggable={!on && !full && !conf && !over && !confirmed}
                    onDragStart={(e) => { e.dataTransfer.setData("text/plain", o.code); e.dataTransfer.effectAllowed = "move"; setDrag({ kind: "add", code: o.code }); }}
                    onDragEnd={() => { setDrag(null); setOver(null); }}>
                    {!on && !full && !conf && !over && !confirmed && <span title="Arrástrala a tu cancha" style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", color: "#8396A9" }}><I n="drag" s={18} w={2.6} /></span>}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span className="cond" style={{ fontWeight: 700, fontSize: 13, letterSpacing: ".14em", color: "#9FB0C0" }}>{o.code}</span>
                          <span className={"chip chip-sm " + (on ? "chip-ok" : full || conf ? "chip-risk" : "chip-plain")}>{on ? "Fichada" : full ? "Sin cupos" : conf ? "Choque" : "Disponible"}</span>
                        </span>
                        <h3 className="display" style={{ fontSize: 26, lineHeight: 0.95 }}>{o.name}</h3>
                      </div>
                      <div style={{ flex: "none", width: 58, height: 64, borderRadius: 12, background: "#081624", border: "1px solid rgba(255,255,255,.10)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                        <span className="cond num" style={{ fontWeight: 800, fontSize: 30, lineHeight: 0.9, color: "var(--acc)" }}>{o.cr}</span>
                        <span className="cond" style={{ fontWeight: 700, fontSize: 11, letterSpacing: ".16em", color: "#9FB0C0" }}>CRÉD.</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <span className="meta"><I n="clock" s={17} />{slotText(g.slots)}</span>
                      <span className="meta"><I n="pin" s={17} />Grupo {g.g}</span>
                      <span className="meta"><I n="whistle" s={17} />{g.doc}</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <span style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#9FB0C0" }}><span>Cupos ocupados</span><span className="num" style={{ color: "#EEF3F7", fontWeight: 600 }}>{occ}/{g.cap}</span></span>
                      <span className="bar"><span style={{ width: `${pct}%`, background: occ >= g.cap ? "#FF9A4D" : pct >= 85 ? "#9CC8FF" : "var(--acc)" }} /></span>
                    </div>
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
                      {on ? (
                        <div style={{ display: "flex", gap: 8 }}>
                          <span className="btn btn-soft" style={{ flex: 1, cursor: "default" }}><I n="check" s={18} w={2.4} />En tu plantilla</span>
                          <button className="iconbtn" aria-label={`Quitar ${o.name}`} onClick={() => remove(o)}><I n="x" s={18} /></button>
                        </div>
                      ) : full ? (
                        <button className={"btn " + (notify.includes(o.code) ? "btn-soft" : "btn-ghost")} onClick={() => { if (notify.includes(o.code)) { setNotify(notify.filter((c) => c !== o.code)); toast("Ya no te avisaremos."); } else { setNotify([...notify, o.code]); toast(`Te avisaremos si se libera un cupo en ${o.name}.`); } }}>
                          <I n={notify.includes(o.code) ? "check" : "bell"} s={18} />{notify.includes(o.code) ? "Te avisaremos" : "Avisarme si hay cupo"}
                        </button>
                      ) : conf ? (
                        <>
                          <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: 10, background: "rgba(255,154,77,.12)", color: "#FF9A4D", fontSize: 13, lineHeight: 1.4 }}><I n="alert" s={18} /><span style={{ color: "#FFD3B0" }}>Choque con {conf.name} ({conf.when})</span></div>
                          <button className="btn btn-ghost" onClick={() => setGroupsOf(o)}>{o.groups.length > 1 ? "Ver otros grupos" : "Sin otros grupos"}</button>
                        </>
                      ) : over ? (
                        <button className="btn btn-off" onClick={() => add(o)}>Superas el tope ({credits + o.cr}/{CRED_MAX})</button>
                      ) : (
                        <button className="btn btn-primary" onClick={() => add(o)}><I n="plus" s={18} w={2.4} />Fichar materia</button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <aside aria-labelledby="pl-t" className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20, background: "#0C1F30", position: "sticky", top: 96 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <p className="eyebrow">Para la Temporada 2027-1</p>
                <h2 id="pl-t" className="display" style={{ fontSize: 40 }}>Tu plantilla</h2>
              </div>
              <span className="chip chip-plain">{sel.length} titulares</span>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 14, display: "flex", gap: 8, alignItems: "center" }}><I n="drag" s={16} w={2.6} />Arrastra materias a la cancha para ficharlas, o sácalas para quitarlas.</p>
            <div className={over === "pitch" ? "dropzone" : undefined} style={{ position: "relative", height: 340, borderRadius: 16, overflow: "hidden", background: "repeating-linear-gradient(180deg, #0F3D25 0 34px, #0C3420 34px 68px)" }}
              onDragOver={(e) => { if (drag?.kind === "add") { e.preventDefault(); setOver("pitch"); } }} onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); setOver(null); if (drag?.kind === "add") { const o = OFERTA.find((x) => x.code === drag.code); if (o) { const before = sel.length; add(o); if (credits + o.cr <= CRED_MAX && !confirmed && before >= 0) unlock("fichaje"); } } setDrag(null); }}>
              {drag?.kind === "add" && <div className="drop-hint">Suelta aquí para fichar la materia</div>}
              <svg aria-hidden="true" viewBox="0 0 300 340" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth={1.6}>
                <rect x="12" y="12" width="276" height="316" rx="2" /><line x1="12" y1="170" x2="288" y2="170" /><circle cx="150" cy="170" r="34" />
                <rect x="86" y="12" width="128" height="48" /><rect x="118" y="12" width="64" height="18" /><rect x="86" y="280" width="128" height="48" /><rect x="118" y="310" width="64" height="18" />
              </svg>
              {sel.length === 0 && <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#C9D6E2", fontSize: 15, padding: 30, textAlign: "center" }}>Tu cancha está vacía. Ficha materias de la oferta.</span>}
              <ul aria-label="Materias en tu plantilla" style={{ margin: 0, padding: 0, listStyle: "none", position: "absolute", inset: 0 }}>
                {ordered.map((c, i) => {
                  const o = OFERTA.find((x) => x.code === c)!; const [x, y] = FORMACION[i % FORMACION.length];
                  return (
                    <li key={c} className="token" style={{ left: `${x}%`, top: `${y}%`, cursor: confirmed ? "default" : "grab" }} draggable={!confirmed} title={confirmed ? undefined : "Arrástrala fuera de la cancha para quitarla"}
                      onDragStart={(e) => { e.dataTransfer.setData("text/plain", c); setDrag({ kind: "rm", code: c }); }} onDragEnd={() => { setDrag(null); setOver(null); }}>
                      <span className="token-dot">{o.ab}{c === "TSI703" && <span aria-label="capitán" style={{ position: "absolute", right: -6, top: -6, width: 20, height: 20, borderRadius: "50%", background: "#fff", color: "#07130B", fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>C</span>}</span>
                      <span className="token-name">{short(o)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <span className="eyebrow" style={{ color: "#9FB0C0" }}>Créditos</span>
                <span className="cond num" style={{ fontWeight: 800, fontSize: 44, lineHeight: 1 }}>{credits}<span style={{ fontSize: 24, color: "#9FB0C0" }}> / {CRED_MAX}</span></span>
              </div>
              <span className="bar" style={{ height: 12 }}><span style={{ width: `${(credits / CRED_MAX) * 100}%` }} /></span>
              <span style={{ fontSize: 14, color: "#9FB0C0" }}>{credits >= CRED_MAX ? "Llegaste al tope de créditos." : `Puedes sumar hasta ${CRED_MAX - credits} créditos más.`} {anyConflict ? "Hay choques de horario en tu plantilla." : "Sin choques de horario en tu plantilla."}</span>
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {sel.map((c) => {
                const o = OFERTA.find((x) => x.code === c)!;
                return (
                  <li key={c} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
                    <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}><span style={{ fontWeight: 600, fontSize: 15 }}>{o.name}</span><span style={{ fontSize: 13, color: "#9FB0C0" }}>{o.code} · {slotText(G(o).slots)}</span></span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span className="cond num" style={{ fontWeight: 800, fontSize: 20, color: "var(--acc)" }}>{o.cr} cr</span>
                      {!confirmed && <button className="iconbtn" style={{ width: 36, height: 36, border: 0, color: "#9FB0C0" }} aria-label={`Quitar ${o.name}`} onClick={() => remove(o)}><I n="x" s={16} /></button>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {!confirmed ? (
                <button className="btn btn-primary" style={{ height: 58, fontSize: 20 }} onClick={() => { if (sel.length === 0) return toast("Ficha al menos una materia antes de confirmar."); setConfirmed(true); setDone(true); unlock("confirma"); }}>Confirmar matrícula <I n="arrow" s={22} w={2.2} /></button>
              ) : (
                <button className="btn btn-soft" style={{ height: 58, fontSize: 20 }} onClick={() => go("horario")}>Ver mi horario <I n="arrow" s={22} w={2.2} /></button>
              )}
              <button className="btn btn-ghost" onClick={() => toast(`Borrador guardado: ${sel.length} materias, ${credits} créditos.`)}><I n="save" s={18} />Guardar borrador</button>
              <span style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 13, lineHeight: 1.45, color: "#9FB0C0" }}><I n="info" s={16} />Podrás hacer ajustes hasta el cierre de la ventana de matrícula.</span>
            </div>
          </aside>
        </div>
      </main>

      {groupsOf && (
        <Modal title="Otros grupos" eyebrow={groupsOf.name} onClose={() => setGroupsOf(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {groupsOf.groups.map((g, i) => {
              const cur = (grp[groupsOf.code] || 0) === i;
              const c = (() => { for (const s of sel) { if (s === groupsOf.code) continue; const o = OFERTA.find((x) => x.code === s)!; if (overlap(g.slots, G(o).slots)) return o.name; } return null; })();
              return (
                <button key={g.g} className="dd-item" style={{ border: `1px solid ${cur ? "var(--acc)" : "rgba(255,255,255,.1)"}`, alignItems: "center", justifyContent: "space-between" }}
                  onClick={() => { setGrp({ ...grp, [groupsOf.code]: i }); setGroupsOf(null); toast(c ? `Grupo ${g.g} elegido, pero también tiene choque con ${c}.` : `Grupo ${g.g} elegido: ya no hay choque.`); }}>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontWeight: 700 }}>Grupo {g.g}</span>
                    <span style={{ fontSize: 13, color: "#9FB0C0" }}>{slotText(g.slots)} · {g.doc} · {g.occ}/{g.cap} cupos</span>
                  </span>
                  <span className={"chip chip-sm " + (c ? "chip-risk" : "chip-ok")}>{c ? "Choque" : "Sin choque"}</span>
                </button>
              );
            })}
          </div>
        </Modal>
      )}
      {done && (
        <Modal title="¡Plantilla confirmada!" eyebrow="Matrícula 2027-1" onClose={() => setDone(false)}>
          <p style={{ margin: 0, lineHeight: 1.55, color: "#C9D6E2" }}>Tu plantilla para la Temporada 2027-1 quedó lista: <strong style={{ color: "#fff" }}>{sel.length} materias</strong> y <strong style={{ color: "#fff" }}>{credits} créditos</strong>. Te enviamos el comprobante a tu correo institucional.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{sel.map((c) => <span key={c} className="chip chip-ok">{OFERTA.find((o) => o.code === c)!.ab}</span>)}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button className="btn btn-primary" onClick={() => { setDone(false); go("horario"); }}>Ver mi horario</button>
            <button className="btn btn-ghost" onClick={() => setDone(false)}>Seguir aquí</button>
          </div>
        </Modal>
      )}
    </>
  );
}

/* =========================================================
   APP
   ========================================================= */
export default function App() {
  const params = getParams();
  const initial = (params.get("screen") as Screen) || "login";
  const demo = params.has("demo");
  const [screen, setScreen] = useState<Screen>(initial);
  const [focus, setFocus] = useState<string | null>(null);
  const [queue, setQueue] = useState<{ t: string; k: number }[]>([]);
  const toast = (t: string) => setQueue((q) => [...q, { t, k: Date.now() + Math.random() }]);
  const toastMsg = queue[0] || null;
  useEffect(() => { if (!toastMsg) return; const i = setTimeout(() => setQueue((q) => q.slice(1)), 3000); return () => clearTimeout(i); }, [toastMsg && toastMsg.k]);
  const go = (s: Screen, f?: string) => { setFocus(f || null); setScreen(s); try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch { /* */ } };
  const load = (k: string, d: any) => { try { const v = window.localStorage.getItem("acad-" + k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k: string, v: any) => { try { window.localStorage.setItem("acad-" + k, JSON.stringify(v)); } catch { /* */ } };
  const snap = params.has("snap");
  const [prefs, setPrefsRaw] = useState<Prefs>(() => (snap ? { acc: "lima", saludo: "neutral", nombre: STUDENT.name } : load("prefs", { acc: "lima", saludo: "neutral", nombre: STUDENT.name })));
  const [logros, setLogros] = useState<string[]>(() => (snap ? ["login", "gol", "simula", "penal", "asist"] : load("logros", [])));
  const [guides, setGuides] = useState<Record<string, boolean>>(() => (snap ? {} : load("guides", {})));
  const [modal, setModal] = useState<null | "album" | "camiseta" | "apoyo">((params.get("open") as any) || null);
  const setPrefs = (p: Prefs) => { if (p.acc !== prefs.acc) unlock("estilo"); setPrefsRaw(p); save("prefs", p); };
  const logrosRef = useRef(logros);
  const unlock = (id: string) => {
    if (logrosRef.current.includes(id)) return;
    const l = LOGROS.find((x) => x.id === id); const next = [...logrosRef.current, id];
    logrosRef.current = next; setLogros(next); save("logros", next);
    if (l) toast(`¡Nuevo cromo desbloqueado: ${l.t}! (${next.length}/${LOGROS.length})`);
  };
  const hide = (k: string) => { const g = { ...guides, [k]: true }; setGuides(g); save("guides", g); };
  const A = ACCENTS[prefs.acc] || ACCENTS.lima;
  const first = prefs.nombre.trim().split(/\s+/)[0] || "";

  return (
    <div className="app" style={{ ["--acc" as any]: A.hex, ["--acc-hi" as any]: A.hi, ["--acc-rgb" as any]: A.rgb }}>
      <style>{CSS}</style>
      {screen === "login" ? (
        <Login onLogin={() => { go("notas"); toast(`¡${greet(prefs)} a la cancha${first ? `, ${first}` : ""}!`); unlock("login"); }} toast={toast} onGoal={() => unlock("gol")} />
      ) : (
        <Shell screen={screen} go={go} logout={() => { go("login"); }} prefs={prefs} logros={logros.length} onAlbum={() => setModal("album")} onCamiseta={() => setModal("camiseta")} onApoyo={() => setModal("apoyo")}>
          {screen === "notas" && <Notas key={focus || "n"} go={go} toast={toast} focus={focus} unlock={unlock} guide={!guides.notas} hideGuide={() => hide("notas")} />}
          {screen === "horario" && <Horario go={go} toast={toast} demo={demo} unlock={unlock} guide={!guides.horario} hideGuide={() => hide("horario")} />}
          {screen === "matricula" && <Matricula go={go} toast={toast} unlock={unlock} guide={!guides.matricula} hideGuide={() => hide("matricula")} />}
        </Shell>
      )}
      {modal === "album" && <Album unlocked={logros} onClose={() => setModal(null)} />}
      {modal === "camiseta" && <Camiseta prefs={prefs} setPrefs={setPrefs} onClose={() => setModal(null)} toast={toast} />}
      {modal === "apoyo" && (
        <Modal title="Bienestar y apoyo" eyebrow="Estamos para ayudarte" onClose={() => setModal(null)}>
          <Apoyo toast={toast} />
        </Modal>
      )}
      {toastMsg && <div key={toastMsg.k} className="toast" role="status"><I n="ball" s={20} />{toastMsg.t}</div>}
    </div>
  );
}
