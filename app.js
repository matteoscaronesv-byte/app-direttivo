/* App Cittadino – Comitato Territoriale Lavagnola & limitrofi
   App separata dal Portale e dal Gestionale. Unico collegamento: l'invio dei moduli all'archivio
   (app web Apps Script, azione "submit", stesso formato del Portale), da cui il Gestionale li riceve. */
"use strict";
{
const API = window.PORTALE_API || "";
const PORT = !!window.PORTALE_MODE;
/* 1.4: due app dallo stesso codice. SPER è fissato alla costruzione (cittadini/build.py):
   - App Cittadino (per tutti): SPER = false, il codice delle criticità e della modalità evento viene tolto dal file;
   - App Cittadino Sperimentale: SPER = true, stesse funzioni più la segnalazione delle criticità durante gli eventi. */
const SPER = false;                       // stessa app servita da Apps Script come Portale (layer 4 di Figma)
const GSR = () => !!(window.google && google.script && google.script.run);
const HS = "https:" + "/" + "/";
const LOGO = window.APP_LOGO || "logo.png";
const CFG = window.APP_CITTADINO || {};
const VERSIONE = "1.20.0";
const LS = SPER ? "ctcitsp_" : "ctcit_";             // memorie separate: le due app possono stare sullo stesso indirizzo GitHub
const EMAIL = "quartierelavagnolacomitato@gmail.com";
const ZONE = ["Lavagnola", "Valle Lavanestro (Montemoro, Maschio)", "Valle Letimbro (San Bernardo in Valle, Santuario, Cimavalle)",
  "Alta Valle Letimbro (San Bartolomeo del Bosco, Naso di Gatto)", "Cantagalletto e loc. Ciatti – Via Mageni", "Marmorassi",
  "Via Repusseno", "Via San Nazario", "Via alla Strà", "Cadibona", "Fuori dal territorio del Comitato"];
const MAX_FOTO = 8, MAX_TOT = 15 * 1024 * 1024;

/* ---------------- utilità ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ls = {
  get(k, d = null) { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(LS + k); } catch (e) { } },
};
const oggi = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const token = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return "A" + Array.from(a, b => b.toString(16).padStart(2, "0")).join(""); };
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3200); }

const P = {
  back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  list: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  avvisi: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  meteo: '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  segnala: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  proposta: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  rifiuti: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  adesione: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  volontari: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  emergenza: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  foto: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  loc: '<path d="M2 12h3"/><path d="M19 12h3"/><path d="M12 2v3"/><path d="M12 19v3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  tel: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  share: '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M8 11H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/>',
  install: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 7v7"/><path d="m9 11 3 3 3-3"/><path d="M10 18h4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  tavoli: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  tessera: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 5L2 7"/>',
};
const ic = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------------- stato pubblico dell'archivio (dalla 2.3): informativa in vigore, mai dati di pratiche ---------------- */
let STATO = ls.get("stato", null);
function caricaStato() {
  if (navigator.onLine === false) return;
  const p = GSR() ? new Promise((ok, ko) => google.script.run.withSuccessHandler(ok).withFailureHandler(ko).statoPortale()) : API ? fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "stato" }) }).then(r => r.json()) : null;
  if (!p) return;
  return p.then(r => { if (r && r.ok) { const prima = JSON.stringify((STATO || {}).evento || null);
    STATO = { informativa_versione: r.informativa_versione || 0, informativa: r.informativa || "", evento: SPER ? (r.evento || null) : null, ic_versione: r.informativa_criticita_versione || 0, ic_testo: r.informativa_criticita || "", ic_bozza: !!r.informativa_criticita_bozza, t: Date.now() };
    ls.set("stato", STATO); } }).catch(() => { });
}
function informativaCompleta() {
  const t = STATO && STATO.informativa;
  modale(`<h2>Informativa sul trattamento dei dati</h2>${t ? `<div class="inf-t">${esc(t)}</div><p class="hint">Versione ${esc(STATO.informativa_versione)}</p>` : `<p>${esc(INFO("gestire le segnalazioni, le proposte e le altre richieste inviate con questa app"))}</p>`}<button type="button" class="btn p" id="inf-ok">Chiudi</button>`);
  $("#inf-ok").onclick = chiudiModale;
}

/* ---------------- moduli: stessi campi (id e valori) del Portale, così il Gestionale li mostra come sempre ---------------- */
const INFO = (scopo) => `I dati sono raccolti dal Comitato per ${scopo} e, se necessario, per trasmetterli al Comune di Savona o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a ${EMAIL}.`;
const CHI = (ente) => [
  { id: "nome", t: "text", label: "Nome e cognome", req: true, auto: "name" },
  ...(ente ? [{ id: "ente", t: "text", label: "Associazione o ente", hint: "Se proponi a nome di un'organizzazione" }] : []),
  { id: "email", t: "email", label: "E-mail", req: true, auto: "email" },
  { id: "telefono", t: "tel", label: "Telefono", hint: "Facoltativo: utile per essere ricontattato", auto: "tel" }];
const CONSENSO = (scopo, extra = []) => [
  { t: "info", text: INFO(scopo) },
  { id: "consenso_dati", t: "check1", text: "Ho letto l'informativa e acconsento al trattamento dei miei dati", req: true },
  ...extra,
  { id: "firma", t: "sign", label: "Firma con il dito (facoltativa)" }];

const FORMS = {
  segnalazione: { tit: "Segnala un problema", nome: "Segnalazione problema", ic: "segnala", col: "c-blu", sub: "Strade, luci, verde, decoro", filtro112: true,
    steps: [
      { tab: "Dove", h: "Dove si trova il problema?", s: "Scegli la zona e indica il luogo: aiuta il Comitato e gli uffici a intervenire.", fields: [
        { id: "zona", t: "radio", label: "Zona del quartiere", req: true, opts: ZONE },
        { id: "luogo", t: "area", rows: 2, label: "Indirizzo o luogo preciso", req: true, hint: "Via e civico, piazza, nome del giardino, numero del palo della luce…" },
        { id: "posizione", t: "geo", label: "Punto sulla mappa (facoltativo)" }] },
      { tab: "Cosa", h: "Di che cosa si tratta?", fields: [
        { id: "tema", t: "check", label: "Tema", req: true, other: true, opts: ["Illuminazione pubblica", "Strade, marciapiedi e segnaletica", "Verde pubblico", "Decoro e pulizia", "Rifiuti e contenitori", "Arredo urbano", "Veicoli abbandonati", "Acque, fognature, frane", "Sicurezza"] },
        { id: "descrizione", t: "area", rows: 5, label: "Descrivi il problema", req: true },
        { id: "da_quando", t: "text", label: "Da quando si presenta" },
        { id: "gravita", t: "radio", label: "Gravità", opts: ["Bassa", "Media", "Alta: rischio per persone o cose"] },
        { id: "gia_segnalato", t: "radio", label: "Già segnalato ad altri?", opts: ["No", "Sì"] },
        { id: "gia_dettagli", t: "text", label: "Se sì: a chi, data e n. pratica", showIf: ["gia_segnalato", "Sì"] },
        { t: "photos", label: "Foto e allegati" },
        { t: "note", text: "Per i guasti dell'illuminazione puoi chiamare anche il numero verde 800.060.266. Piccoli guasti: anche app Municipium del Comune." }] },
      { tab: "I tuoi dati", h: "I tuoi dati", s: "Servono per inviarti la ricevuta e le risposte del Comitato. Non vengono pubblicati.", fields: [
        ...CHI(false), { t: "summary" }, ...CONSENSO("gestire la segnalazione")] }] },
  proposte: { tit: "Fai una proposta", nome: "Proposta", ic: "proposta", col: "c-ver", sub: "Idee per migliorare il quartiere",
    steps: [
      { tab: "Chi", h: "La tua idea per il quartiere", s: "Le proposte vengono discusse dal Direttivo e, se serve, nei Tavoli tematici.", fields: CHI(true) },
      { tab: "Dove", h: "Dove?", fields: [
        { id: "zona", t: "radio", label: "Zona interessata", req: true, opts: [...ZONE, "Tutto il territorio del Comitato"] },
        { id: "luogo", t: "area", rows: 2, label: "Luogo preciso" },
        { id: "posizione", t: "geo", label: "Punto sulla mappa (facoltativo)" }] },
      { tab: "Proposta", h: "La proposta", fields: [
        { id: "titolo", t: "text", label: "Titolo (sintetizza l'argomento)", req: true },
        { id: "ambito", t: "check", label: "Ambito", other: true, opts: ["Verde e beni comuni", "Strade e viabilità", "Ambiente e rifiuti", "Scuole, giovani e socialità", "Cultura ed eventi"] },
        { id: "descrizione", t: "area", rows: 6, label: "Descrizione dettagliata", req: true },
        { id: "benefici", t: "area", rows: 2, label: "Benefici per il quartiere", hint: "Chi ne trarrebbe vantaggio e perché" },
        { id: "realizzazione", t: "area", rows: 3, label: "Come si potrebbe realizzare", hint: "Facoltativo: chi può occuparsene, risorse, tempi, esempi" },
        { t: "photos", label: "Foto e allegati (facoltativi)" }] },
      { tab: "Invio", h: "Partecipazione e consenso", fields: [
        { id: "partecipa", t: "radio", label: "Vuoi partecipare allo sviluppo della proposta?", req: true, opts: ["Sì", "No"] },
        { id: "come", t: "check", label: "Se sì, come", showIf: ["partecipa", "Sì"], opts: ["Partecipando al Tavolo tematico", "Iscrivendomi all'Albo dei Volontari", "Desidero solo essere informato sull'esito"] },
        { id: "competenze", t: "text", label: "Competenze che metto a disposizione", showIf: ["partecipa", "Sì"] },
        { t: "summary" }, ...CONSENSO("valutare la proposta e ricontattare chi la presenta")] }] },
  rifiuti: { tit: "Rifiuti e igiene urbana", nome: "Rifiuti e igiene urbana", ic: "rifiuti", col: "c-ara", sub: "Raccolta, cassonetti, abbandoni",
    steps: [
      { tab: "Dove", h: "Raccolta, cassonetti e pulizia", s: "Il Comitato raccoglie segnalazioni e domande e le porta a SEA-S e al Comune.", fields: [
        { id: "zona", t: "radio", label: "Zona", req: true, opts: ZONE },
        { id: "luogo", t: "area", rows: 2, label: "Via, civico o punto di raccolta" },
        { id: "posizione", t: "geo", label: "Punto sulla mappa (facoltativo)" }] },
      { tab: "Cosa", h: "Di che cosa si tratta?", fields: [
        { id: "tipo", t: "check", label: "Tipo", req: true, opts: ["Segnalazione", "Suggerimento", "Domanda", "Richiesta di modifica"] },
        { id: "argomento", t: "check", label: "Argomento", req: true, other: true, opts: ["Calendario e orari di raccolta", "Posizione o numero dei contenitori", "Contenitori pieni o danneggiati", "Abbandono di rifiuti", "Ingombranti e sfalci", "Raccolta porta a porta", "Centro di raccolta", "Pulizia e spazzamento strade", "Informazione ai cittadini"] },
        { id: "descrizione", t: "area", rows: 5, label: "Descrizione", req: true },
        { id: "soluzione", t: "area", rows: 2, label: "Proposta di soluzione", hint: "Facoltativo" },
        { t: "photos", label: "Foto (facoltative)" }] },
      { tab: "I tuoi dati", h: "I tuoi dati", fields: [...CHI(false), { t: "summary" }, ...CONSENSO("presentare la segnalazione a SEA-S e al Comune")] }] },
  adesione: { tit: "Aderisci al Comitato", nome: "Dichiarazione di adesione", ic: "adesione", col: "c-vio", sub: "Dichiarazione di adesione",
    steps: [
      { tab: "Dati", h: "Dichiarazione di adesione", s: "Possono aderire dai 16 anni compiuti i residenti nel quartiere e chi vi lavora, studia o fa parte di un'associazione con sede nel territorio (art. 6 del Regolamento). Il Comitato trasmette la dichiarazione al Comune di Savona, che verifica i requisiti.", fields: [
        { id: "cognome", t: "text", label: "Cognome", req: true, auto: "family-name" }, { id: "nome", t: "text", label: "Nome", req: true, auto: "given-name" },
        { id: "luogo_nascita", t: "text", label: "Nato/a a", req: true }, { id: "nascita", t: "date", label: "Il", req: true, minAge: 16 },
        { id: "comune_residenza", t: "text", label: "Residente in (Comune)", req: true }, { id: "indirizzo", t: "text", label: "Via e numero civico", req: true, auto: "street-address" },
        { id: "email", t: "email", label: "E-mail", req: true, auto: "email" }, { id: "telefono", t: "tel", label: "Telefono", req: true, auto: "tel" },
        { id: "doc_tipo", t: "radio", label: "Documento di identità", req: true, opts: ["Carta d'identità", "Patente", "Passaporto", "Altro"] },
        { id: "doc_numero", t: "text", label: "Numero del documento", req: true }] },
      { tab: "Richiesta", h: "Richiesta e dichiarazioni", s: "Consapevole delle sanzioni penali previste in caso di dichiarazioni mendaci (art. 76 del D.P.R. 445/2000), il/la sottoscritto/a:", fields: [
        { id: "chiede_adesione", t: "check1", req: true, text: "chiede di poter aderire al Comitato Territoriale Lavagnola – Santuario – Montemoro (Marmorassi)" },
        { id: "candidatura", t: "check1", text: "offre la propria candidatura ad essere eletto/a quale membro del Consiglio Direttivo del Comitato" },
        { id: "dic_eta", t: "check1", req: true, text: "dichiara di avere più di sedici anni di età" },
        { id: "motivo", t: "check", label: "Aderisco in quanto (motivo di iscrizione)", req: true, other: true, opts: ["Residenza", "Lavoro", "Studio", "Associazionismo"] },
        { id: "motivo_indirizzo", t: "text", label: "Indirizzo di residenza, lavoro, studio o sede dell'associazione nel quartiere", req: true },
        { id: "dic_unico", t: "check1", req: true, text: "dichiara di non essere iscritto/a in nessun altro Comitato Territoriale del Comune di Savona" },
        { id: "dic_445", t: "check1", req: true, text: "dichiara di essere consapevole delle sanzioni penali previste dall'art. 76 del D.P.R. 445/2000" }] },
      { tab: "Firma", h: "Informativa e firma", fields: [
        { t: "info", text: "Il/la dichiarante è informato/a, ai sensi del D.Lgs. 196/2003, come modificato dal D.Lgs. 101/2018, e del Regolamento UE 2016/679, che i dati personali raccolti saranno trattati e potranno essere comunicati ai soggetti previsti per legge, anche con strumenti informatici, esclusivamente nell'ambito del procedimento per il quale la presente dichiarazione viene resa, e che su di essi è possibile esercitare il diritto di accesso. La dichiarazione è trasmessa al Comune di Savona per la verifica dei requisiti (artt. 6, 9 e 18 del Regolamento comunale)." },
        { id: "consenso_dati", t: "check1", req: true, text: "Ho letto l'informativa sul trattamento dei dati personali" },
        { id: "firma", t: "sign", label: "Firma del/della dichiarante" },
        { t: "photos", label: "Copia del documento di identità (facoltativa: potrà esserti chiesta dal Comune)" },
        { t: "summary" }] }] },
  albo: { tit: "Albo dei Volontari", nome: "Iscrizione all'Albo dei Volontari", ic: "volontari", col: "c-ros", sub: "Dai una mano al quartiere",
    steps: [
      { tab: "Dati", h: "Dai una mano al quartiere", s: "L'Albo è aperto a tutti, iscritti o no al Comitato. Gli iscritti entrano nel gruppo in cui il Direttivo comunica le iniziative. L'iscrizione è gratuita e non obbliga a partecipare.", fields: [
        { id: "nome", t: "text", label: "Nome", req: true, auto: "given-name" }, { id: "cognome", t: "text", label: "Cognome", req: true, auto: "family-name" },
        { id: "nascita", t: "date", label: "Data di nascita", req: true },
        { id: "cellulare", t: "tel", label: "Cellulare", req: true, auto: "tel" }, { id: "email", t: "email", label: "E-mail", req: true, auto: "email" }] },
      { tab: "Disponibilità", h: "Quartiere e disponibilità", fields: [
        { id: "zona", t: "radio", label: "Zona di riferimento", req: true, opts: ZONE },
        { id: "legame", t: "check", label: "Rapporto con il quartiere", opts: ["Residente", "Lavoro o studio", "Altro legame", "Nessuno in particolare", "Sono già aderente al Comitato"] },
        { id: "attivita", t: "check", label: "In cosa vorresti aiutare?", req: true, other: true, opts: ["Verde e beni comuni", "Eventi e socialità", "Comunicazione e volantinaggio", "Punto di ascolto", "Scuole e giovani", "Vicinanza agli anziani"] },
        { id: "giorni", t: "check", label: "Giorni", opts: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"] },
        { id: "fasce", t: "check", label: "Fasce orarie", opts: ["Mattina", "Pomeriggio", "Sera"] },
        { id: "frequenza", t: "radio", label: "Frequenza indicativa", opts: ["Saltuaria", "Una volta al mese", "Più volte al mese"] },
        { id: "competenze", t: "area", rows: 2, label: "Competenze o abilitazioni utili", hint: "Mestieri, professioni, patentini, primo soccorso, lingue, uso dei social…" },
        { id: "limitazioni", t: "text", label: "Limitazioni da segnalare per la sicurezza", hint: "Facoltativo" }] },
      { tab: "Firma", h: "Dichiarazioni e consenso", fields: [
        { t: "note", text: "Per i minorenni: sotto i 14 anni si partecipa solo accompagnati da un genitore o da chi ne fa le veci." },
        { id: "gen_nome", t: "text", label: "Genitore o tutore: nome e cognome (solo per i minorenni)" },
        { id: "gen_recapito", t: "text", label: "Recapito del genitore" },
        { id: "gen_consenso", t: "check1", text: "Il genitore autorizza l'iscrizione; il minore partecipa alle attività pratiche solo con un adulto di riferimento" },
        { id: "dic_regolamento", t: "check1", req: true, text: "Dichiaro di sapere che l'iscrizione è gratuita, non obbliga a partecipare e non dà diritto di voto in Assemblea, e che i lavori pratici si svolgono solo con un patto di collaborazione o un'iniziativa del Comune, con l'assicurazione dei volontari" },
        { id: "dic_gratuito", t: "check1", req: true, text: "Dichiaro che l'attività è volontaria e gratuita e non costituisce rapporto di lavoro" },
        { id: "dic_sicurezza", t: "check1", req: true, text: "Dichiaro di seguire le indicazioni del referente e usare i dispositivi di protezione forniti" },
        { id: "dic_responsabilita", t: "check1", req: true, text: "Dichiaro di sapere che rispondo personalmente dei danni causati per colpa o dolo" },
        { t: "summary" },
        ...CONSENSO("gestire l'Albo dei Volontari e organizzare le attività", [
          { id: "consenso_assicurazione", t: "check1", text: "Acconsento alla comunicazione dei miei dati al Comune per la copertura assicurativa" },
          { id: "consenso_gruppo", t: "check1", text: "Acconsento all'inserimento nel gruppo di messaggistica dei volontari" },
          { id: "consenso_immagini", t: "check1", text: "Acconsento alla pubblicazione di foto in cui sono riconoscibile (facoltativo)" }])] }] },
};
const ORDINE = ["segnalazione", "proposte", "rifiuti", "adesione", "albo"];
const allFields = (F) => F.steps.flatMap(s => s.fields);

/* ---------------- stato del modulo in corso (bozza unica per modulo, sul telefono) ---------------- */
let st = null;           // { tipo, step, values, sigs, atts, token, t0 }
function bozza(tipo) {
  const b = ls.get("bozza_" + tipo);
  if (b && b.token) return b;
  const prof = ls.get("profilo", {}) || {};
  const v = {};
  if (prof.ricorda) ["nome", "email", "telefono"].forEach(k => { if (prof[k]) v[k] = prof[k]; });
  if (prof.ricorda && tipo !== "segnalazione" && tipo !== "proposte" && tipo !== "rifiuti") { delete v.nome; if (tipo === "albo" && prof.telefono) v.cellulare = prof.telefono; }
  return { tipo, step: 0, values: v, sigs: {}, atts: [], token: token(), t0: Date.now() };
}
function salvaBozza() { if (st) { try { ls.set("bozza_" + st.tipo, st); } catch (e) { st.atts = []; ls.set("bozza_" + st.tipo, st); } } }

/* ---------------- interfaccia comune ---------------- */
const app = $("#app");
function topbar(titolo, back, azione) {
  return `<header class="top">${back ? `<a class="ib" href="${back}" aria-label="Indietro">${ic("back")}</a>` : `<span class="ib"></span>`}<h1>${esc(titolo)}</h1>${azione || '<span class="ib"></span>'}</header>`;
}
function nav(on) {
  const it = [["home", "Home", "#home"], ["list", "Inviate", "#inviate"], ["meteo", "Allerta", "#allerta"], ["avvisi", "Avvisi", "#avvisi"], ["user", "Profilo", "#profilo"]];
  const nuovi = avvisiNuovi();
  return `<nav class="nav" aria-label="Menu">${it.map(([i, l, h]) => `<a href="${h}" class="${h === on ? "on" : ""}" ${h === on ? 'aria-current="page"' : ""}><span class="nav-i">${ic(i)}${h === "#avvisi" && nuovi && on !== "#avvisi" ? `<span class="dot" aria-label="${nuovi} nuovi"></span>` : ""}</span>${l}</a>`).join("")}</nav>`;
}
function modale(html) {
  chiudiModale();
  const o = document.createElement("div"); o.className = "ov"; o.id = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = `<div class="d">${html}</div>`; document.body.append(o);
  const f = o.querySelector("button,a"); if (f) f.focus();
  return o;
}
function chiudiModale() { const o = $("#ov"); if (o) o.remove(); }

/* ---------------- installazione (PWA) ---------------- */
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; const b = $("#inst-btn"); if (b) b.hidden = false; });
const standalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function boxInstalla() {
  if (standalone()) return "";
  const ios = isIOS();
  return `<section class="inst" aria-label="Installa l'app">
    <div class="hd"><span class="ic">${ic("install")}</span><div><b>Aggiungi l'app alla schermata Home</b><div class="hint">Gratis, senza App Store né Play Store. Si apre come un'app normale.</div></div></div>
    <div class="seg" role="group" aria-label="Il tuo telefono"><button type="button" data-os="ios" aria-pressed="${ios}">iPhone · Safari</button><button type="button" data-os="and" aria-pressed="${!ios}">Android · Chrome</button></div>
    <ol class="steps" id="st-ios" ${ios ? "" : "hidden"}><li>Apri questa pagina con Safari (da iOS 16.4 va bene anche Chrome).</li><li>Tocca il pulsante Condividi ${ic("share")}: il quadrato con la freccia in su.</li><li>Scorri e scegli «Aggiungi alla schermata Home», poi tocca «Aggiungi».</li><li>L'icona «${SPER ? "Cittadino Prova" : "App Cittadino"}» compare sulla schermata Home: d'ora in poi apri l'app da lì.</li></ol>
    <ol class="steps" id="st-and" ${ios ? "hidden" : ""}><li>Apri questa pagina con Chrome.</li><li>Tocca «Installa l'app» qui sotto, oppure il menu con i tre puntini in alto a destra.</li><li>Scegli «Aggiungi a schermata Home» e poi «Installa».</li><li>L'icona «${SPER ? "Cittadino Prova" : "App Cittadino"}» compare tra le app: d'ora in poi apri l'app da lì.</li></ol>
    <button type="button" class="btn s" id="inst-btn" ${deferredPrompt && !ios ? "" : "hidden"}>${ic("install")} Installa l'app</button>
    <div class="hint">${ic("info")} Il riquadro non compare più quando apri l'app dall'icona. L'app non contiene dati personali di altri: puoi eliminarla in qualsiasi momento.</div></section>`;
}
function legaInstalla(root) {
  $$(".seg button", root).forEach(b => b.onclick = () => {
    $$(".seg button", root).forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    $("#st-ios", root).hidden = b.dataset.os !== "ios"; $("#st-and", root).hidden = b.dataset.os !== "and";
    const ib = $("#inst-btn", root); if (ib) ib.hidden = !(b.dataset.os === "and" && deferredPrompt);
  });
  const ib = $("#inst-btn", root);
  if (ib) ib.onclick = async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) { } deferredPrompt = null; ib.hidden = true; };
}

/* ---------------- schermate ---------------- */
function scrBenvenuto() {
  app.innerHTML = `<main class="scr"><div class="hero"><div class="lg"><img src="${LOGO}" alt="Logo Comitato Territoriale – App Cittadino"></div></div>
    <div class="cnt"><div><h2 class="h2" style="font-size:28px;line-height:36px">Il tuo quartiere,<br>a portata di mano</h2>
    <p class="sub" style="font-size:15px;line-height:23px">Segnala problemi, proponi idee, iscriviti come volontario e invia i moduli al Comitato.</p>
    <p class="hint" style="color:var(--primary);font-weight:500;margin:6px 0 0">Lavagnola · Santuario · Montemoro · Cantagalletto · Marmorassi e zone collinari</p></div>
    ${boxInstalla()}</div>
    <div class="foot" style="flex-direction:column"><button type="button" class="btn p" id="go">Inizia</button></div></main>`;
  legaInstalla(app);
  $("#go").onclick = () => { ls.set("visto", 1); go("#home"); };
}

const MAPPA_SPORTELLO = HS + "maps.app.goo.gl/EpW9PSHaKxaRVvhXA";
/* chiusure dello sportello: date annullate in config.js + avvisi «Sportello» del Direttivo con la data di chiusura */
function chiusureSportello() {
  const m = new Map((CFG.sportelloAnnullati || []).map(d => [String(d), null]));
  ((ls.get("avvisi", null) || {}).avvisi || []).forEach(a => { if (a.chiuso) m.set(String(a.chiuso), a); });
  return m;
}
/* prossimi sportelli (secondo e ultimo martedì, 17-18). Con conChiusi le date chiuse restano nell'elenco con chiuso: true.
   2.4.7: se l'avviso del Direttivo sposta lo sportello, la nuova data entra nell'elenco (recupero: data originale, ora: orario) */
const oraFine = (ora) => { const m = String(ora || "").match(/(\d{1,2})(?:[.:](\d{2}))?\s*$/); return m ? [+m[1], +(m[2] || 0)] : [18, 0]; };
function prossimiSportelli(n = 2, conChiusi = false) {
  const ch = chiusureSportello();
  const out = [], now = new Date(), isoD = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  for (let m = 0; m < 14 && out.length < n + 4; m++) {
    const y = now.getFullYear(), mm = now.getMonth() + m, first = new Date(y, mm, 1), mese = first.getMonth();
    const tue = []; for (let d = new Date(first); d.getMonth() === mese; d.setDate(d.getDate() + 1)) if (d.getDay() === 2) tue.push(new Date(d));
    [tue[1], tue[tue.length - 1]].forEach(d => {
      const fine = new Date(d); fine.setHours(18, 0, 0, 0);
      const iso = isoD(d), chiuso = ch.has(iso), av = ch.get(iso) || null;
      if (fine > now && (conChiusi || !chiuso) && !out.some(x => x.iso === iso)) out.push({ d, iso, chiuso, avviso: av, spostatoA: chiuso && av && av.spostato ? av.spostato : "" });
    });
  }
  ch.forEach((av, iso) => { if (!av || !av.spostato) return;
    const d = new Date(av.spostato + "T12:00"), [h, mi] = oraFine(av.ora), fine = new Date(d); fine.setHours(h, mi, 0, 0);
    if (fine > now && !out.some(x => x.iso === av.spostato && !x.chiuso)) out.push({ d: new Date(av.spostato + "T00:00"), iso: av.spostato, chiuso: false, avviso: av, recupero: iso, ora: av.ora || "" }); });
  return out.sort((x, y) => x.d - y.d).slice(0, n);
}
const fmtG = (d, o) => d.toLocaleDateString("it-IT", o);

function sportelloHtml() {
  const tutti = prossimiSportelli(4, true), s0 = tutti[0];
  if (!s0) return "";
  const aperti = tutti.filter(x => !x.chiuso), lungo = (d) => fmtG(d, { weekday: "long", day: "numeric", month: "long" }), Mai = (t) => t.replace(/^./, c => c.toUpperCase());
  const lungoIso = (iso) => lungo(new Date(iso + "T12:00")), orario = (x) => "ore " + (x.ora || "17–18");
  const tile = `<div class="tile"><small>${esc(fmtG(s0.d, { weekday: "short" }).toUpperCase().replace(".", ""))}</small><b>${s0.d.getDate()}</b><small>${esc(fmtG(s0.d, { month: "short" }).toUpperCase().replace(".", ""))}</small></div>`;
  const dove = `<a href="${MAPPA_SPORTELLO}" target="_blank" rel="noopener">Come arrivare →</a>`;
  if (s0.chiuso) {
    const nx = aperti[0], av = s0.avviso, sp = s0.spostatoA;
    return `<section class="spo chiuso" id="spo-box" aria-label="Sportello del Comitato: ${sp ? "spostato" : "chiuso"}"><div class="k">SPORTELLO DEL COMITATO · ${sp ? "SPOSTATO" : "CHIUSO"}</div>
      <div class="row">${tile}<div><b style="font-size:18px;display:block">${esc(Mai(lungo(s0.d)))}: sportello ${sp ? "spostato" : "chiuso"}</b><span style="font-size:13px;line-height:18px;display:block">${esc(av && av.testo ? av.testo : sp ? "Lo sportello di questa data si tiene in un altro giorno." : "In questa data lo sportello non si tiene.")}</span></div></div>
      ${sp ? `<div class="pill">Nuova data: ${esc(lungoIso(sp))}, ${esc("ore " + (av.ora || "17–18"))}</div>` : nx ? `<div class="pill">Prossimo sportello aperto: ${esc(lungo(nx.d))}, ${esc(orario(nx))}</div>` : ""}
      <div class="ft"><span>${av ? `<a href="#avvisi">Avviso del Comitato</a>` : "Comunicazione del Comitato"}</span>${dove}</div></section>`;
  }
  const s1 = tutti[1];
  return `<section class="spo" id="spo-box" aria-label="Sportello del Comitato"><div class="k">SPORTELLO DEL COMITATO · ${s0.recupero ? "NUOVA DATA" : "PROSSIMO APPUNTAMENTO"}</div>
      <div class="row">${tile}<div><b style="font-size:18px;display:block">${esc(Mai(lungo(s0.d)))}</b><span style="font-size:13px;line-height:18px;display:block">${esc(orario(s0))} · Ex 1ª Circoscrizione, accanto al campo «Scaletti» di Lavagnola</span></div></div>
      <div class="pill">${s0.recupero ? "Al posto di " + esc(lungoIso(s0.recupero)) : "Il secondo e l'ultimo martedì di ogni mese"}</div>
      <div class="ft"><span>${s1 ? "Poi: " + esc(lungo(s1.d)) + (s1.chiuso ? (s1.spostatoA ? " (spostato)" : " (chiuso)") : "") : ""}</span>${dove}</div></section>`;
}
/* il banner si ridisegna quando arrivano gli avvisi (una chiusura appena pubblicata) */
function aggiornaSportello() { const b = $("#spo-box"); if (!b) return; const h = sportelloHtml(); if (h && b.outerHTML !== h) b.outerHTML = h; }
function scrPortale() {
  app.innerHTML = `<main class="scr phome"><div class="cnt">
    <header class="ph-top"><div class="ph-t"><h1>Moduli online<span class="pc-only"> per i cittadini</span></h1><p class="sub"><span class="tel-only">Scrivi al Comitato Lavagnola &amp; limitrofi</span><span class="pc-only">Comitato Territoriale Lavagnola · Santuario · Montemoro · Cantagalletto · Marmorassi e zone collinari</span></p></div>
      <img class="ph-logo" src="${LOGO}" alt="Logo del Comitato Territoriale Lavagnola e limitrofi"><div class="ph-ora pc-only" aria-live="off"><b id="ph-ora"></b><span id="ph-data"></span></div></header>
    <p class="ph-dt tel-only" id="ph-dt"></p>
    <div class="ph-body"><section class="ph-mod" aria-label="Moduli"><div class="lbl">Cosa vuoi comunicare al Comitato?</div>
      <p class="sub pc-only" style="margin:0">Ogni modulo riceve un numero di registrazione e una ricevuta via e-mail; il Comitato risponde di norma entro 15 giorni.</p>
      <div class="grid">${ORDINE.map(k => { const F = FORMS[k]; return `<a class="mc ${F.col}" href="#modulo/${k}"><span class="ic">${ic(F.ic)}</span><span><b>${esc(F.tit)}</b><small>${esc(F.sub)}</small></span></a>`; }).join("")}</div></section>
    <aside class="ph-side">${sportelloHtml()}${bannerAvvisiHtml()}${bannerAppHtml()}<p class="hint">Puoi compilare i moduli anche con l'aiuto di un componente del Direttivo allo sportello. Per domande: <a href="mailto:${EMAIL}">${EMAIL}</a> · <a href="#profilo">Informativa sui dati</a></p></aside></div>
  </div></main>`;
  orologioPortale();
  if (sonoVolontario()) volScarica(false).then(() => { const b = $("#vol-home"); if (b) b.outerHTML = volHomeHtml(); });
  avvisiScarica(false).then(() => { aggiornaSportello(); const b = $("#ph-avv"); if (b) b.outerHTML = bannerAvvisiHtml(); });
}
/* Portale (2.4.9): ora e data, banner degli avvisi (apre il portale avvisi) e banner dell'App Cittadino con il QR */
let orologioT = 0;
function orologioPortale() {
  const tick = () => { const o = $("#ph-ora"), d = $("#ph-data"), t = $("#ph-dt"); if (!o && !t) { clearInterval(orologioT); orologioT = 0; return; }
    const n = new Date(), ora = n.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }), g = n.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (o) o.textContent = ora; if (d) d.textContent = g.charAt(0).toUpperCase() + g.slice(1);
    if (t) { const gt = n.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); t.textContent = gt.charAt(0).toUpperCase() + gt.slice(1) + " · " + ora; } };
  tick(); if (!orologioT) orologioT = setInterval(tick, 20000);
}
function bannerAvvisiHtml() {
  const L = ((avvisiCache().avvisi) || []).slice().sort((a, b) => (b.evidenza ? 1 : 0) - (a.evidenza ? 1 : 0) || String(b.dal || "").localeCompare(String(a.dal || "")));
  const url = window.AVVISI_URL || "avvisi-comitato.html";
  return `<section class="pban" id="ph-avv" aria-label="Avvisi del Comitato"><div class="pban-k"><b>AVVISI DEL COMITATO</b>${L.length ? `<span>${L.length} in corso</span>` : ""}</div>
    ${L.length ? `<ul>${L.slice(0, 3).map(a => `<li><i style="background:${(AVV_COL[a.tipo] || AVV_COL.Altro)[0]}"></i>${esc(a.titolo)}</li>`).join("")}</ul>` : `<p>Nessun avviso in corso.</p>`}
    <a class="pban-b" href="${esc(url)}" target="_blank" rel="noopener">Apri gli avvisi →</a></section>`;
}
function bannerAppHtml() {
  const app = window.APP_URL_PUB || "https://matteoscaronesv-byte.github.io/app-cittadino/", qr = window.APP_QR || "";
  return `<section class="pban papp" aria-label="App Cittadino">${qr ? `<div class="pqr pc-only"><img src="${qr}" alt="Codice QR per scaricare l'App Cittadino"><img class="pqr-l" src="${LOGO}" alt=""></div>` : ""}
    <div class="papp-t"><div class="papp-m"><img src="${LOGO}" alt=""><b>App Cittadino</b></div>
    <p><span class="pc-only">Moduli, avvisi e allerta meteo sul telefono. Inquadra il codice con la fotocamera.</span><span class="tel-only">Moduli, avvisi e allerta meteo sempre a portata di mano.</span></p>
    <a class="pban-b tel-only" href="${esc(app)}" target="_blank" rel="noopener">Scarica l'app</a><small class="pc-only">Gratuita · iPhone e Android</small></div></section>`;
}
function scrHome() {
  const prof = ls.get("profilo", {}) || {};
  const nome = prof.ricorda && prof.nome ? String(prof.nome).split(" ")[0] : "";
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div class="hello"><img src="${LOGO}" alt=""><div style="flex:1"><h2>Ciao${nome ? " " + esc(nome) : ""}! 👋</h2><div class="sub" style="margin:2px 0 0">Comitato Lavagnola &amp; limitrofi</div></div></div>
    <a class="strip lv-nd" id="strip" href="#allerta">${ic("meteo")}<span style="flex:1"><b>ALLERTA METEO · ZONA B</b><span>Lettura in corso…</span></span>${ic("next")}</a>
    ${standalone() ? "" : `<div id="inst-home">${boxInstalla()}</div>`}
    <section class="sec"><div class="lbl">Cosa vuoi fare?</div><div class="grid">
      ${ORDINE.map(k => { const F = FORMS[k]; return `<a class="mc ${F.col}" href="#modulo/${k}"><span class="ic">${ic(F.ic)}</span><span><b>${esc(F.tit)}</b><small>${esc(F.sub)}</small></span></a>`; }).join("")}
      ${PORT ? `<a class="mc c-red" href="#allerta"><span class="ic">${ic("meteo")}</span><span><b>Allerta meteo</b><small>Livelli ARPAL, Letimbro e pioggia</small></span></a>` : casellaTessera()}
    </div></section>
    ${tesVol() ? "" : volHomeHtml()}
    ${PORT || tessere().some(attiva) ? "" : `<a class="att-home" id="att-home" href="#attivita"><span class="ic lgo"><img src="logo-comitato.png" alt=""></span><span style="flex:1"><b>Attività del Comitato</b><small>Volontari e Tavoli tematici: scopri come partecipare</small></span>${ic("next")}</a>`}
    ${sportelloHtml()}
    <p class="hint" style="text-align:center">App Cittadino${SPER ? " Sperimentale" : ""} ${VERSIONE} · <a href="#profilo">Informativa e contatti</a></p>
  </div>${nav("#home")}</main>`;
  const ih = $("#inst-home"); if (ih) legaInstalla(ih);
  if (!PORT && msgC().length && Date.now() - MSG_T > 6e5) { const p = msgNuovi(); msgScarica().then(ok => { const m = $("#mc-att"); if (ok && m && msgNuovi() !== p) m.outerHTML = casellaTessera(); }); }          // 1.13 risposte del Direttivo
  striscia();
  avvisiScarica(false).then(() => { aggiornaSportello(); const n = avvisiNuovi(), a = $('.nav a[href="#avvisi"] .nav-i'); if (n && a && !a.querySelector(".dot")) a.insertAdjacentHTML("beforeend", `<span class="dot" aria-label="${n} nuovi"></span>`); });
}

/* ---------------- moduli ---------------- */
function vis(f, v) { if (!f.showIf) return true; const x = v[f.showIf[0]]; return Array.isArray(x) ? x.includes(f.showIf[1]) : x === f.showIf[1]; }
function campo(f) {
  const v = st.values, id = f.id;
  if (!vis(f, v)) return "";
  const lab = (t) => `${esc(t)}${f.req ? ' <span class="req" aria-hidden="true">*</span>' : ""}`;
  const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : "";
  switch (f.t) {
    case "text": case "email": case "tel": case "date":
      return `<div class="f corto" data-f="${id}"><label for="f_${id}">${lab(f.label)}</label><input class="in" id="f_${id}" name="${id}" type="${f.t}" ${f.auto ? `autocomplete="${f.auto}"` : ""} ${f.t === "date" ? `max="${oggi()}"` : ""} value="${esc(v[id] || "")}">${hint}</div>`;
    case "area":
      return `<div class="f" data-f="${id}"><label for="f_${id}">${lab(f.label)}</label><textarea class="in" id="f_${id}" name="${id}" rows="${f.rows || 4}">${esc(v[id] || "")}</textarea>${hint}</div>`;
    case "radio":
      return `<div class="f" data-f="${id}" role="group" aria-label="${esc(f.label)}"><div class="lb">${lab(f.label)}</div><div class="chips">${f.opts.map(o => `<button type="button" class="chip" data-r="${id}" data-v="${esc(o)}" aria-pressed="${v[id] === o}">${esc(o)}</button>`).join("")}</div>${hint}</div>`;
    case "check": {
      const c = v[id] || { sel: [], other: "" };
      return `<div class="f" data-f="${id}" role="group" aria-label="${esc(f.label)}"><div class="lb">${lab(f.label)}</div><div class="chips">${f.opts.map(o => `<button type="button" class="chip" data-c="${id}" data-v="${esc(o)}" aria-pressed="${(c.sel || []).includes(o)}">${esc(o)}</button>`).join("")}</div>
        ${f.other ? `<input class="in" data-o="${id}" placeholder="Altro (specifica)" value="${esc(c.other || "")}" aria-label="${esc(f.label)}: altro">` : ""}${hint}</div>`;
    }
    case "check1":
      return `<div class="f" data-f="${id}"><label class="ck"><input type="checkbox" name="${id}" ${v[id] ? "checked" : ""}><span>${esc(f.text)}${f.req ? ' <span class="req">*</span>' : ""}</span></label></div>`;
    case "info": return `<div class="note">${ic("info")}<span>${esc(f.text)} <a href="#" class="inf-link">Leggi l'informativa completa</a></span></div>`;
    case "note": return `<div class="note">${ic("info")}<span>${esc(f.text)}</span></div>`;
    case "geo": {
      const pp = puntiGeo(v[id]);
      return `<div class="f" data-f="${id}"><div class="lb">${esc(f.label)}</div>
        <button type="button" class="pos" id="geo-me">${ic("loc")}<span id="geo-txt">${pp.length ? "Aggiungi la mia posizione" : "Usa la mia posizione"}</span></button>
        <div class="map" id="geo-map" ${window.L ? "" : "hidden"}></div>
        <div id="geo-list">${geoLista(pp)}</div>
        <div class="hint">Tocca la mappa per indicare il punto. Se il problema riguarda più luoghi tocca di nuovo per aggiungere altri punti (fino a ${GEO_MAX}); tieni premuto e trascina un segnaposto per spostarlo.</div></div>`;
    }
    case "photos":
      return `<div class="f"><div class="lb">${esc(f.label)}</div><div class="ph" id="ph">${st.atts.map((a, i) => `<div class="t" style="background-image:url('${a.kind === "image" ? a.data : ""}')" title="${esc(a.name)}">${a.kind === "image" ? "" : `<span style="font-size:11px;padding:6px;display:block;color:#fff">${esc(a.name)}</span>`}<button type="button" data-delatt="${i}" aria-label="Togli ${esc(a.name)}">×</button></div>`).join("")}
        ${st.atts.length < MAX_FOTO ? `<label class="add">${ic("plus")}Scatta / scegli<input type="file" id="ph-in" accept="image/*,application/pdf" multiple></label>` : ""}</div><div class="hint">Fino a ${MAX_FOTO} file, 15 MB in tutto. Le foto vengono ridotte in automatico.</div></div>`;
    case "sign":
      return `<div class="f"><div class="lb">${esc(f.label)}</div><div class="sig"><canvas id="sig" aria-label="Riquadro per la firma"></canvas><button type="button" id="sig-del">Cancella</button></div><div class="hint">Firma con il dito.</div></div>`;
    case "summary": {
      const F = FORMS[st.tipo], righe = [];
      allFields(F).forEach(x => {
        if (!x.id || !["zona", "luogo", "tema", "argomento", "titolo", "descrizione", "attivita", "motivo"].includes(x.id)) return;
        let val = v[x.id]; if (!val) return;
        if (typeof val === "object") val = [...(val.sel || []), val.other].filter(Boolean).join(", ");
        if (val) righe.push([x.label || x.id, String(val).slice(0, 90)]);
      });
      if (st.atts.length) righe.push(["Allegati", st.atts.length + (st.atts.length === 1 ? " file" : " file")]);
      { const n = puntiGeo(v.posizione).length; if (n) righe.push(["Posizione", n === 1 ? "1 punto sulla mappa" : n + " punti sulla mappa"]); }
      return righe.length ? `<dl class="sum" aria-label="Riepilogo"><b>Riepilogo</b>${righe.map(([a, b]) => `<div><dt>${esc(a.replace(/\s*\(.*\)$/, ""))}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>` : "";
    }
  }
  return "";
}

function scrModulo(tipo, passo) {
  const F = FORMS[tipo]; if (!F) { go("#home"); return; }
  if (!st || st.tipo !== tipo) st = bozza(tipo);
  if (passo != null) st.step = Math.max(0, Math.min(F.steps.length - 1, passo));
  const S = F.steps[st.step], n = F.steps.length;
  /* Portale su PC (2.4.9, Figma C-PORT 03): a sinistra la scheda del modulo con i passi, a destra il modulo in due colonne.
     Sul telefono la colonna di sinistra non si vede e il modulo resta quello dell'app. */
  const lato = PORT ? `<aside class="pm-side pc-only-b" aria-label="Il modulo"><div class="pm-card ${F.col}"><span class="ic">${ic(F.ic)}</span><b>${esc(F.tit)}</b><small>${esc(F.sub)}</small></div>
      ${n > 1 ? `<ol class="pm-steps">${F.steps.map((x, i) => `<li class="${i < st.step ? "ok" : i === st.step ? "on" : ""}"${i === st.step ? ' aria-current="step"' : ""}><i>${i < st.step ? "✓" : i + 1}</i><span>${esc(x.tab)}<small>${esc(x.h)}</small></span></li>`).join("")}</ol>` : ""}
      <p class="pm-nota">La bozza resta salvata in questo browser finché non invii. Ricevi un numero di registrazione e una ricevuta via e-mail; il Comitato risponde di norma entro 15 giorni.</p>
      <a class="pm-home" href="#home">← Torna ai moduli</a></aside>` : "";
  app.innerHTML = `<main class="scr${PORT ? " pmod" : ""}">${topbar(F.tit, st.step ? `#modulo/${tipo}/${st.step - 1}` : "#home", `<a class="ib" href="#profilo" aria-label="Informativa">${ic("info")}</a>`)}
    <div class="pm-wrap">${lato}<div class="pm-main">
    <form class="cnt" id="frm" novalidate>
      ${n > 1 ? `<div class="step" aria-label="Passo ${st.step + 1} di ${n}"><div class="bars">${F.steps.map((_, i) => `<i class="${i <= st.step ? "on" : ""}"></i>`).join("")}</div><div class="steplbl">${F.steps.map((x, i) => i === st.step ? `<b>${i + 1}  ${esc(x.tab)}</b>` : `<span>${i + 1}  ${esc(x.tab)}</span>`).join("")}</div></div>` : ""}
      <div><h2 class="h2">${esc(S.h)}</h2>${S.s ? `<p class="sub">${esc(S.s)}</p>` : ""}</div>
      ${S.fields.map(campo).join("")}
      <input type="text" name="website" id="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-5000px" aria-hidden="true">
      <div id="errs" class="note d" hidden role="alert"></div>
    </form>
    <div class="foot">${st.step ? `<a class="btn s" href="#modulo/${tipo}/${st.step - 1}">Indietro</a>` : ""}<button type="button" class="btn p" id="avanti">${st.step < n - 1 ? "Avanti" : "Invia al Comitato"}</button></div></div></div></main>`;
  legaModulo(F);
  window.scrollTo(0, 0);
  if (F.filtro112 && st.step === 0 && !st.filtro) chiediFiltro112();
}

function chiediFiltro112() {
  modale(`<h2>Prima di iniziare</h2><p><b>È in corso una situazione di pericolo per persone?</b></p>
    <button type="button" class="btn p" id="f-no">No, continua</button><button type="button" class="btn d" id="f-si">Sì, c'è pericolo</button>`);
  $("#f-no").onclick = () => { st.filtro = "No"; salvaBozza(); chiudiModale(); };
  $("#f-si").onclick = () => {
    modale(`<h2 style="color:var(--danger)">Chiama subito il 112</h2><p>Questo modulo non è un servizio di soccorso: viene letto dal Comitato nei giorni successivi.</p>
      <a class="btn d" href="tel:112">${ic("tel")} Chiama il 112</a><button type="button" class="btn s" id="f-back">Torna indietro</button>`);
    $("#f-back").onclick = () => { chiudiModale(); go("#home"); };
  };
}

function legaModulo(F) {
  const frm = $("#frm"), v = st.values;
  frm.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.o) { const c = v[t.dataset.o] || { sel: [], other: "" }; v[t.dataset.o] = { sel: c.sel || [], other: t.value }; }
    else if (t.type === "checkbox" && t.name) v[t.name] = t.checked;
    else if (t.name && t.name !== "website") v[t.name] = t.value;
    const fw = t.closest(".f"); if (fw) { fw.classList.remove("err"); const em = $(".em", fw); if (em) em.remove(); }
    salvaBozza();
  });
  frm.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.r) { const id = b.dataset.r; v[id] = v[id] === b.dataset.v ? "" : b.dataset.v; salvaBozza(); ridisegna(); }
    else if (b.dataset.c) { const id = b.dataset.c, c = v[id] || { sel: [], other: "" }, s = new Set(c.sel || []); s.has(b.dataset.v) ? s.delete(b.dataset.v) : s.add(b.dataset.v); v[id] = { sel: [...s], other: c.other || "" }; salvaBozza(); b.setAttribute("aria-pressed", s.has(b.dataset.v)); const fw = b.closest(".f"); fw.classList.remove("err"); const em = $(".em", fw); if (em) em.remove(); }
    else if (b.dataset.delatt != null) { st.atts.splice(+b.dataset.delatt, 1); salvaBozza(); ridisegna(); }
  });
  $$(".inf-link", frm).forEach(a => a.onclick = (e) => { e.preventDefault(); informativaCompleta(); });
  const ph = $("#ph-in"); if (ph) ph.onchange = async () => { await aggiungiFile(ph.files); ridisegna(); };
  geo(); firma();
  $("#avanti").onclick = () => {
    const miss = mancanti(F.steps[st.step].fields);
    if (miss.length) { segnala(miss); return; }
    if (st.step < F.steps.length - 1) { st.step++; salvaBozza(); go(`#modulo/${st.tipo}/${st.step}`); }
    else invia(F);
  };
}
function ridisegna() { const y = window.scrollY; scrModulo(st.tipo, st.step); window.scrollTo(0, y); }

function mancanti(fields) {
  const v = st.values, out = [];
  fields.forEach(f => {
    if (!f.id || !vis(f, v)) return;
    const x = v[f.id];
    let vuoto = f.t === "check" ? !(x && ((x.sel || []).length || (x.other || "").trim())) : f.t === "check1" ? !x : !(x && String(x).trim());
    if (f.req && vuoto) { out.push([f, "Campo obbligatorio"]); return; }
    if (!vuoto && f.t === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(x).trim())) out.push([f, "Indirizzo e-mail non valido"]);
    if (!vuoto && f.t === "tel" && !/^[+\d][\d\s./-]{5,}$/.test(String(x).trim())) out.push([f, "Numero di telefono non valido"]);
    if (!vuoto && f.minAge) { const d = new Date(x), lim = new Date(); lim.setFullYear(lim.getFullYear() - f.minAge); if (!(d <= lim)) out.push([f, `Servono almeno ${f.minAge} anni compiuti`]); }
  });
  return out;
}
function segnala(miss) {
  const errs = $("#errs");
  miss.forEach(([f, m]) => { const w = $(`.f[data-f="${f.id}"]`); if (w) { w.classList.add("err"); if (!$(".em", w)) w.insertAdjacentHTML("beforeend", `<div class="em">${esc(m)}</div>`); } });
  errs.hidden = false;
  errs.innerHTML = `${ic("info")}<span><b>${miss.length === 1 ? "Manca una voce" : `Mancano ${miss.length} voci`} per continuare:</b> ${miss.map(([f]) => esc(f.label || f.text || "")).join(" · ")}</span>`;
  const w = $(`.f[data-f="${miss[0][0].id}"]`); if (w) { w.scrollIntoView({ behavior: "smooth", block: "center" }); const i = $("input,textarea,button", w); if (i) i.focus({ preventScroll: true }); }
}

/* foto: lato lungo max 1600 px, JPEG ~0,8, ≤ 1 MB */
function riduci(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
      URL.revokeObjectURL(url); let q = 0.8, d = c.toDataURL("image/jpeg", q); while (d.length * 0.75 > 1048576 && q > 0.45) { q -= 0.1; d = c.toDataURL("image/jpeg", q); } res(d); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("img")); };
    im.src = url;
  });
}
const peso = () => st.atts.reduce((s, a) => s + (a.kind === "image" ? a.data.length : (a.b64 || "").length) * 0.75, 0);
async function aggiungiFile(files) {
  for (const file of Array.from(files || [])) {
    if (st.atts.length >= MAX_FOTO) { toast(`Massimo ${MAX_FOTO} file.`); break; }
    const base = file.name.replace(/\.[^.]+$/, "");
    try {
      const tipoF = String(file.type || "").toLowerCase(), immagine = tipoF.indexOf("image/") === 0;   /* niente doppia barra nelle espressioni: Apps Script taglierebbe la riga */
      if (immagine && !/heic|heif/.test(tipoF)) st.atts.push({ kind: "image", name: base + ".jpg", mime: "image/jpeg", title: base, desc: "", data: await riduci(file) });
      else if (tipoF === "application/pdf" || immagine) {
        const b64 = await new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.onerror = j; fr.readAsDataURL(file); });
        st.atts.push({ kind: "file", name: file.name, mime: file.type || "application/pdf", title: base, desc: "", b64 });
      } else toast("Tipo di file non ammesso: puoi allegare foto o PDF.");
    } catch (e) { toast("Impossibile leggere " + file.name); }
    if (peso() > MAX_TOT) { st.atts.pop(); toast("Allegati oltre 15 MB in tutto: l'ultimo file non è stato aggiunto."); break; }
  }
  salvaBozza();
}

/* posizione: uno o più punti (2.7.1), con tocco sulla mappa o posizione del telefono (tessere Esri).
   Valore: { lat, lng } (primo punto) e, se i punti sono 2 o più, punti: [{ lat, lng }, …]. */
const GEO_MAX = 10;
const pinIcon = (n) => L.divIcon({ className: "gpin-w", html: `<span class="gpin"><b>${n || ""}</b></span>`, iconSize: [40, 50], iconAnchor: [20, 48] });
function puntiGeo(v) {
  if (!v || typeof v !== "object") return [];
  const l = Array.isArray(v.punti) && v.punti.length ? v.punti : [v];
  return l.filter(p => p && isFinite(p.lat) && isFinite(p.lng) && p.lat !== "" && p.lng !== "").slice(0, GEO_MAX).map(p => ({ lat: +p.lat, lng: +p.lng }));
}
function geoLista(pp) {
  if (!pp.length) return "";
  return `<ol class="gl" aria-label="Punti indicati">${pp.map((p, i) => `<li><span class="gk">${i + 1}</span><span>${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}</span><button type="button" class="gx" data-gdel="${i}" aria-label="Togli il punto ${i + 1}">Togli</button></li>`).join("")}</ol>`;
}
function geo() {
  const box = $("#geo-map"), btn = $("#geo-me"); if (!btn) return;
  let map = null, layer = null;
  const lista = () => puntiGeo(st.values.posizione);
  const salva = (l) => { if (l.length) st.values.posizione = l.length > 1 ? { lat: l[0].lat, lng: l[0].lng, punti: l } : l[0]; else delete st.values.posizione; salvaBozza(); };
  const disegna = (adatta) => {
    const gl = $("#geo-list"), gt = $("#geo-txt"); if (!gl || !gt || !btn.isConnected) return;   // la pagina è già cambiata
    const l = lista();
    gl.innerHTML = geoLista(l);
    gt.textContent = l.length ? (l.length >= GEO_MAX ? "Hai indicato " + GEO_MAX + " punti (massimo)" : "Aggiungi la mia posizione") : "Usa la mia posizione";
    $$("#geo-list [data-gdel]").forEach(b => b.onclick = () => { const x = lista(); x.splice(+b.dataset.gdel, 1); salva(x); disegna(); });
    if (!map) return;
    layer.clearLayers();
    l.forEach((p, i) => { const m = L.marker([p.lat, p.lng], { icon: pinIcon(l.length > 1 ? i + 1 : ""), draggable: true, keyboard: false }).addTo(layer);
      m.on("dragend", () => { const ll = m.getLatLng(), x = lista(); x[i] = { lat: +ll.lat.toFixed(6), lng: +ll.lng.toFixed(6) }; salva(x); disegna(); }); });
    if (adatta && l.length > 1) map.fitBounds(L.latLngBounds(l.map(p => [p.lat, p.lng])).pad(0.3), { maxZoom: 17 });
  };
  const aggiungi = (p, z) => {
    const l = lista(); if (l.length >= GEO_MAX) { toast("Puoi indicare al massimo " + GEO_MAX + " punti."); return; }
    l.push({ lat: +(+p.lat).toFixed(6), lng: +(+p.lng).toFixed(6) }); salva(l); disegna();
    const f = btn.closest(".f"); if (f) f.classList.remove("err");
    if (map && z) map.setView([p.lat, p.lng], z);
  };
  if (box && window.L) {
    const l = lista();
    map = L.map(box, { zoomControl: true, attributionControl: true }).setView(l.length ? [l[0].lat, l[0].lng] : [44.333, 8.44], l.length ? 17 : 13);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 20, maxNativeZoom: 19, attribution: "Mappa © Esri" }).addTo(map);
    layer = L.layerGroup().addTo(map);
    map.on("click", e => aggiungi(e.latlng));
    disegna(true);
    setTimeout(() => { map.invalidateSize(); disegna(true); }, 200);
  } else disegna();
  btn.onclick = () => {
    if (!("geolocation" in navigator)) { toast("Posizione non disponibile su questo telefono."); return; }
    if (lista().length >= GEO_MAX) { toast("Puoi indicare al massimo " + GEO_MAX + " punti."); return; }
    $("#geo-txt").textContent = "Ricerca della posizione…";
    navigator.geolocation.getCurrentPosition(pos => aggiungi({ lat: pos.coords.latitude, lng: pos.coords.longitude }, 18),
      () => { $("#geo-txt").textContent = "Posizione non disponibile: tocca la mappa"; }, { enableHighAccuracy: true, timeout: 15000 });
  };
}

/* firma con il dito */
function firma() {
  const cv = $("#sig"); if (!cv) return;
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const g = cv.getContext("2d"); g.scale(dpr, dpr); g.lineWidth = 2.4; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#101623";
  if (st.sigs.firma) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, r.width, r.height); im.src = st.sigs.firma; }
  let on = false, dirty = false;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { on = true; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); g.beginPath(); g.moveTo(x, y); };
  cv.onpointermove = e => { if (!on) return; const [x, y] = pt(e); g.lineTo(x, y); g.stroke(); dirty = true; };
  const fine = () => { if (!on) return; on = false; if (dirty) { st.sigs.firma = cv.toDataURL("image/png"); salvaBozza(); } };
  cv.onpointerup = fine; cv.onpointercancel = fine;
  $("#sig-del").onclick = () => { g.clearRect(0, 0, cv.width, cv.height); st.sigs.firma = ""; salvaBozza(); };
}

/* invio all'archivio: stessa azione e stesso formato del Portale */
let inviando = false;
async function invia(F) {
  if (inviando || !st) return;
  if (!API && !GSR()) { nonInviata("Indirizzo dell'archivio non configurato."); return; }
  if (navigator.onLine === false) { nonInviata("Il telefono non è connesso a internet."); return; }
  const values = { ...st.values, data_firma: oggi() };
  if (st.tipo === "segnalazione") values.pericolo = "No";                   // risposta alla domanda «pericolo per persone?» data all'apertura
  Object.keys(values).forEach(k => { const f = allFields(F).find(x => x.id === k); if (f && !vis(f, values)) delete values[k]; });
  const payload = {
    type: st.tipo, token: st.token, values, canale: PORT ? "portale" : "app", informativa_versione: (STATO && STATO.informativa_versione) || 0, elapsed: Date.now() - (st.t0 || Date.now()), website: ($("#website") || {}).value || "",
    sigs: st.sigs.firma ? { firma: st.sigs.firma } : {},
    atts: st.atts.map(a => ({ kind: a.kind, name: a.name, mime: a.mime, title: a.title, desc: a.desc, b64: a.kind === "image" ? a.data.split(",")[1] : a.b64 })),
  };
  inviando = true; const b = $("#avanti"); if (b) { b.disabled = true; b.textContent = "Invio in corso…"; }          // 1.14 subito: un secondo tocco non deve partire
  if (payload.elapsed < 4500) await new Promise(r => setTimeout(r, 4500 - payload.elapsed));
  if (!st) { inviando = false; return; }
  payload.elapsed = Date.now() - st.t0;
  try {
    let r;
    if (GSR()) r = await new Promise((ok, ko) => google.script.run.withSuccessHandler(ok).withFailureHandler(e => ko(new Error((e && e.message) || "Archivio non raggiungibile."))).inviaModulo(payload));
    else { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 90000);
      r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "submit", payload }), signal: ctl.signal }).then(x => x.json()).finally(() => clearTimeout(to)); }
    if (!r || !r.ok || !r.id) throw new Error((r && r.error) || "L'archivio non ha restituito il numero.");
    const ogg = String(values.titolo || values.descrizione || values.cognome || F.nome).slice(0, 80);
    const elenco = (ls.get("inviate", []) || []).filter(x => x.id !== r.id);
    elenco.unshift({ id: r.id, tipo: st.tipo, nome: F.nome, ogg, data: new Date().toISOString(), email: values.email || "" });
    ls.set("inviate", elenco.slice(0, 200));
    const prof = ls.get("profilo", {}) || {};
    if (prof.ricorda) { ["nome", "email", "telefono"].forEach(k => { if (values[k] && !(st.tipo === "adesione" && k === "nome")) prof[k] = values[k]; }); ls.set("profilo", prof); }
    ls.del("bozza_" + st.tipo);
    const fatto = { id: r.id, email: values.email || "", tipo: st.tipo }; st = null;
    ls.set("ultimo", fatto);
    if (fatto.tipo === "albo" && !PORT) { ls.set("volontario", { id: r.id, data: new Date().toISOString(), nome: String([values.nome, values.cognome].filter(Boolean).join(" ")).trim() }); go("#volontari/benvenuto"); }
    else go("#ok");
  } catch (e) {
    nonInviata(e && e.name === "AbortError" ? "L'archivio non ha risposto in tempo." : String((e && e.message) || e));
  } finally { inviando = false; const b2 = $("#avanti"); if (b2) { b2.disabled = false; b2.textContent = "Invia al Comitato"; } }
}
function nonInviata(motivo) {
  modale(`<h2 style="color:var(--warning)">Non inviata</h2><p>Il Comitato <b>non ha ricevuto</b> il modulo: nessun numero è stato assegnato. ${esc(motivo || "")}</p>
    <p>I dati restano salvati su questo telefono.${/connession|connesso|tempo\.$|fetch|network/i.test(motivo || "") ? " Riprova quando c'è la connessione." : ""}</p>
    <p style="color:var(--danger)"><b>Se ci sono persone in pericolo chiama il 112</b> (funziona anche senza internet).</p>
    <button type="button" class="btn p" id="rp">Riprova l'invio</button><button type="button" class="btn s" id="cl">Chiudi</button>`);
  $("#rp").onclick = () => { chiudiModale(); const F = st && FORMS[st.tipo]; if (F) invia(F); };
  $("#cl").onclick = chiudiModale;
}

function scrOk() {
  const u = ls.get("ultimo"); if (!u) { go("#home"); return; }
  app.innerHTML = `<main class="scr"><div class="cnt ok" style="padding-top:48px">
    <div class="ring"><div>${ic("check")}</div></div>
    <div><h2 class="h2">Modulo inviato!</h2><p class="sub">Il Comitato lo esaminerà e ti risponderà, di norma entro 15 giorni.</p></div>
    <div class="code"><span class="hint">Numero di registrazione</span><b id="cod">${esc(u.id)}</b><button type="button" class="copy" id="cp">${ic("copy")} Copia numero</button></div>
    <div class="note s" style="text-align:left">${ic("check")}<span>${u.email ? `Ricevuta inviata a <b>${esc(u.email)}</b> (controlla anche lo spam). ` : ""}${PORT ? "Indica questo numero in ogni comunicazione con il Comitato." : "Il numero è salvato anche in «Inviate» su questo telefono."}</span></div>
  </div><div class="foot" style="flex-direction:column">${PORT ? `<a class="btn p" href="#home">Torna ai moduli</a>` : `<a class="btn p" href="#inviate">Le mie segnalazioni</a><a class="btn s" href="#home">Torna alla home</a>`}</div></main>`;
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(u.id); $("#cp").textContent = "Copiato ✓"; } catch (e) { toast("Seleziona il numero e copialo"); } };
}

function scrInviate() {
  const l = ls.get("inviate", []) || [];
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2" style="font-size:24px">Le mie segnalazioni</h2><p class="sub">Numeri dei moduli inviati da questo telefono. Gli aggiornamenti del Comitato arrivano via e-mail.</p></div>
    ${l.length ? l.map(x => { const F = FORMS[x.tipo] || (x.tipo === "criticita" ? { ic: "emergenza", col: "c-red" } : {}); return `<div class="li"><span class="ic ${F.col || ""}" style="color:inherit">${ic(F.ic || "list")}</span><div style="flex:1"><small>${esc(x.id)}</small><b>${esc(x.ogg || x.nome)}</b><em>${esc(x.nome)}</em> <span class="hint">· ${esc(new Date(x.data).toLocaleDateString("it-IT"))}</span></div></div>`; }).join("")
      : `<div class="note">${ic("info")}<span>Non hai ancora inviato moduli da questo telefono.</span></div>`}
    <div class="note">${ic("info")}<span>Questo elenco resta solo su questo telefono: il Comitato non lo legge e l'app non scarica dati dall'archivio.</span></div>
  </div>${nav("#inviate")}</main>`;
}

function scrProfilo(sub) {
  const p = ls.get("profilo", {}) || {};
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2" style="font-size:24px">Profilo</h2><p class="sub">Impostazioni salvate solo su questo telefono.</p></div>
    ${portafoglio()}
    <section class="card"><div class="kick">I miei dati</div>
      <label class="rowl" style="border:0;padding:0"><span><b>Compila i moduli più in fretta</b><small>Ricorda nome, e-mail e telefono su questo telefono</small></span><span class="sw"><input type="checkbox" id="ric" ${p.ricorda ? "checked" : ""} aria-label="Ricorda i miei dati"><i></i></span></label>
      <div id="dati" ${p.ricorda ? "" : "hidden"} style="display:grid;gap:10px">
        <div class="f"><label for="p_nome">Nome e cognome</label><input class="in" id="p_nome" autocomplete="name" value="${esc(p.nome || "")}"></div>
        <div class="f"><label for="p_email">E-mail</label><input class="in" id="p_email" type="email" autocomplete="email" value="${esc(p.email || "")}"></div>
        <div class="f"><label for="p_tel">Telefono</label><input class="in" id="p_tel" type="tel" autocomplete="tel" value="${esc(p.telefono || "")}"></div></div></section>
    <section class="card"><div class="kick">Informativa sui dati personali</div><p style="margin:0;font-size:13.5px;line-height:1.5">${esc(INFO("gestire le segnalazioni, le proposte e le altre richieste inviate con questa app"))}</p>
      <button type="button" class="btn s" id="inf-full">Leggi l'informativa completa${STATO && STATO.informativa_versione ? " (versione " + esc(STATO.informativa_versione) + ")" : ""}</button>
      <p class="hint" style="margin:0">L'app invia i moduli all'archivio riservato del Comitato e non legge né conserva dati di altre persone.</p></section>
    <section class="card"><div class="kick">Comitato</div>
      <a class="rowl" href="mailto:${EMAIL}"><span><b>Scrivi al Comitato</b><small>${EMAIL}</small></span>${ic("next")}</a>
      <a class="rowl" href="tel:112"><span><b>Emergenze</b><small>Pericolo per persone o cose: 112</small></span>${ic("tel")}</a></section>
    ${standalone() ? "" : boxInstalla()}
    <button type="button" class="btn s" id="cancella">Cancella i dati salvati su questo telefono</button>
    <p class="hint" style="text-align:center">Comitato Lavagnola &amp; limitrofi · App Cittadino ${VERSIONE}</p>
  </div>${nav("#profilo")}</main>`;
  legaInstalla(app);
  if (sub === "tessere") { const t = $("#tes-sec"); if (t) { t.classList.add("evid"); setTimeout(() => t.scrollIntoView({ block: "start", behavior: "smooth" }), 60); } }
  if (navigator.onLine !== false && tessere().length) aggiornaTessere().then(c => { if (c && /^#profilo/.test(location.hash)) scrProfilo(); });
  $("#inf-full").onclick = informativaCompleta;
  const salva = () => { const q = { ricorda: $("#ric").checked, nome: $("#p_nome").value.trim(), email: $("#p_email").value.trim(), telefono: $("#p_tel").value.trim() }; if (!q.ricorda) { q.nome = q.email = q.telefono = ""; } ls.set("profilo", q); $("#dati").hidden = !q.ricorda; };
  $("#ric").onchange = salva; ["#p_nome", "#p_email", "#p_tel"].forEach(s => $(s).oninput = salva);
  $("#cancella").onclick = () => {
    modale(`<h2>Cancellare i dati?</h2><p>Si cancellano da questo telefono le bozze, i tuoi dati salvati, l'elenco dei moduli inviati e le tessere. I moduli già inviati restano al Comitato; le tessere si riattivano solo con un nuovo codice del Comitato.</p><button type="button" class="btn d" id="si">Procedi e cancella</button><button type="button" class="btn s" id="no">Annulla</button>`);
    $("#si").onclick = () => { Object.keys(localStorage).filter(k => k.startsWith(LS)).forEach(k => localStorage.removeItem(k)); chiudiModale(); toast("Dati cancellati."); scrProfilo(); };
    $("#no").onclick = chiudiModale;
  };
}


/* ---------------- avvisi del Comitato: li pubblica il Direttivo, si leggono dall'archivio (…/exec?avvisi=1) ---------------- */
const AVV_COL = { Comitato: ["#2563eb", "#e6eefc", "avvisi"], Assemblea: ["#2563eb", "#e6eefc", "adesione"], Sportello: ["#4b5563", "#f1f2f4", "info"], Lavori: ["#6d4ed8", "#eeeafd", "segnala"], "Viabilità": ["#b45309", "#fdf1e3", "loc"], Altro: ["#4b5563", "#f1f2f4", "avvisi"] };
function avvisiCache() { return ls.get("avvisi", null) || { avvisi: [], t: 0 }; }
function avvisiNuovi() { const v = new Set(ls.get("avvisiVisti", []) || []); return (avvisiCache().avvisi || []).filter(a => !v.has(a.id)).length; }
async function avvisiScarica(forza) {
  const c = avvisiCache();
  if (!forza && Date.now() - (c.t || 0) < 10 * 60000) return c;
  if (GSR()) {                                     // Portale: stessa lettura pubblica, tramite google.script.run
    try { const r = await new Promise((ok, ko) => google.script.run.withSuccessHandler(ok).withFailureHandler(ko).avvisiPortale());
      if (r && r.ok) { const n = { avvisi: r.avvisi || [], t: Date.now(), agg: r.aggiornato || "" }; ls.set("avvisi", n); return n; } } catch (e) { }
    return c;
  }
  if (!API) return c;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(API + (API.includes("?") ? "&" : "?") + "avvisi=1&t=" + Date.now(), { cache: "no-store", signal: ctl.signal }).then(x => x.json());
    if (r && r.ok) { const n = { avvisi: r.avvisi || [], t: Date.now(), agg: r.aggiornato || "" }; ls.set("avvisi", n); return n; }
  } catch (e) { } finally { clearTimeout(to); }
  return c;
}
function avvisoCard(a) {
  const [col, bg, ico] = AVV_COL[a.tipo] || AVV_COL.Altro;
  const quando = a.dal ? " · dal " + new Date(a.dal + "T12:00").toLocaleDateString("it-IT", { day: "numeric", month: "long" }) : "";
  // nella lista: al massimo 3 righe e niente foto; «Leggi tutto» apre la comunicazione completa con le foto
  const nf = (a.foto || []).length;
  return `<article class="avv${a.evidenza ? " ev" : ""}"><span class="ic" style="background:${bg};color:${col}">${ic(ico)}</span><div>
    <small style="color:${col}">${esc(String(a.tipo || "Comitato").toUpperCase())}${esc(quando)}${a.evidenza ? " · IN EVIDENZA" : ""}</small>
    <b>${esc(a.titolo)}</b>${a.testo ? `<p class="lungo">${esc(a.testo)}</p>` : ""}<button type="button" class="leggi" data-avv="${esc(a.id)}" data-nf="${nf}" hidden>Leggi tutto</button>${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">Approfondisci →</a>` : ""}</div></article>`;
}
/* foto degli avvisi (2.4.3): l'archivio le dà solo per gli avvisi pubblicati (…/exec?foto=ID); restano in memoria
   e, dove il browser lo permette, nella cache del telefono per vederle anche senza rete */
const fotoMem = new Map();
async function fotoAvviso(id) {
  if (fotoMem.has(id)) return fotoMem.get(id);
  const chiave = "/__avviso_foto/" + encodeURIComponent(id);
  const p = (async () => {
    try { const c = await caches.open("avvisi-foto"), r = await c.match(chiave); if (r) return await r.text(); } catch (e) { }
    let r = null;
    try {
      if (GSR()) r = await new Promise((ok, ko) => google.script.run.withSuccessHandler(ok).withFailureHandler(ko).avvisoFotoPortale(id));
      else if (API) r = await fetch(API + (API.includes("?") ? "&" : "?") + "foto=" + encodeURIComponent(id), { cache: "no-store" }).then(x => x.json());
    } catch (e) { }
    const d = r && r.ok && /^data:image\/(jpeg|png);base64,/.test(r.data || "") ? r.data : "";
    if (d) { try { const c = await caches.open("avvisi-foto"); await c.put(chiave, new Response(d)); } catch (e) { } } else fotoMem.delete(id);
    return d;
  })();
  fotoMem.set(id, p); return p;
}
/* avviso completo (2.4.5): testo fino a 10.000 caratteri; nella lista si vedono le prime 5 righe */
function apriAvviso(id) {
  const a = ((avvisiCache().avvisi) || []).find(x => String(x.id) === String(id)); if (!a) return;
  const [col] = AVV_COL[a.tipo] || AVV_COL.Altro;
  const quando = a.dal ? " · dal " + new Date(a.dal + "T12:00").toLocaleDateString("it-IT", { day: "numeric", month: "long" }) : "";
  const o = modale(`<div class="avv-full"><small style="color:${col}">${esc(String(a.tipo || "Comitato").toUpperCase())}${esc(quando)}</small><h2>${esc(a.titolo)}</h2>
    ${(a.foto || []).length ? `<div class="avvf-l">${a.foto.map((f, i) => `<button type="button" class="avvf" data-foto="${esc(f)}" aria-label="Apri la foto ${i + 1} dell'avviso"><img alt="" hidden></button>`).join("")}</div>` : ""}
    <div class="avv-full-t">${esc(a.testo)}</div>${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">Approfondisci →</a>` : ""}</div>
    <button type="button" class="btn p" id="avv-full-ok">Chiudi</button>`);
  o.classList.add("full"); o.querySelector("#avv-full-ok").onclick = chiudiModale; o.onclick = (e) => { if (e.target === o) chiudiModale(); };
  o.querySelectorAll(".avvf[data-foto]").forEach(b => { const im = b.querySelector("img"); fotoAvviso(b.dataset.foto).then(d => { if (d) { im.src = d; im.hidden = false; b.classList.add("ok"); } else b.classList.add("ko"); });
    b.onclick = () => { if (im.src) b.classList.toggle("grande"); }; });
}
function caricaFotoAvvisi(box) {
  // «Leggi tutto» solo se il testo supera le 3 righe o se l'avviso ha foto (le foto si vedono solo aprendo la comunicazione)
  box.querySelectorAll(".avv .leggi").forEach(b => { const p = b.previousElementSibling, nf = +b.dataset.nf || 0;
    const oltre = !!(p && p.classList.contains("lungo") && p.scrollHeight > p.clientHeight + 2);
    b.hidden = !oltre && !nf; b.textContent = (oltre ? "Leggi tutto" : "Apri la comunicazione") + (nf ? ` · ${nf} foto` : "");
    b.onclick = () => apriAvviso(b.dataset.avv); });
  box.querySelectorAll(".avvf[data-foto]").forEach(b => {
    const id = b.dataset.foto, im = b.querySelector("img");
    fotoAvviso(id).then(d => { if (d) { im.src = d; im.hidden = false; b.classList.add("ok"); } else b.classList.add("ko"); });
    b.onclick = () => { if (!im.src) return; const o = modale(`<img class="avvf-big" src="${im.src}" alt="Foto dell'avviso"><button type="button" class="btn p" id="avvf-ok">Chiudi</button>`); o.querySelector("#avvf-ok").onclick = chiudiModale; o.onclick = (e) => { if (e.target === o) chiudiModale(); }; };
  });
  // la cache delle foto tiene solo quelle degli avvisi ancora pubblicati
  try { const vive = new Set(((avvisiCache().avvisi) || []).flatMap(a => a.foto || []).map(f => "/__avviso_foto/" + encodeURIComponent(f)));
    caches.open("avvisi-foto").then(c => c.keys().then(ks => ks.forEach(k => { const u = new URL(k.url).pathname; if (!vive.has(u)) c.delete(k); }))).catch(() => { }); } catch (e) { }
}
/* ================= 2.9.2 pagina «Volontari» =================
   Si apre a chi si iscrive all'Albo dei Volontari da questo telefono (o si è iscritto prima: si riconosce dalle «Inviate»).
   Mostra gli avvisi che il Direttivo pubblica «Solo per i volontari dell'Albo» (…/exec?avvisi=volontari): attività con giorno,
   orario, ritrovo, cosa portare e referente; si aggiungono al calendario del telefono e si risponde al Comitato per e-mail. */
function sonoVolontario() {
  if (PORT) return false;
  if (tesVol()) return true;
  const v = ls.get("volontario", null); if (v) return !v.nascosto;
  const x = (ls.get("inviate", []) || []).find(i => i.tipo === "albo");
  if (x) { ls.set("volontario", { id: x.id, data: x.data, nome: "" }); return true; }
  return false;
}
function volCache() { return ls.get("avvisiVol", null) || { avvisi: [], t: 0 }; }
function volNuovi() { const v = new Set(ls.get("avvisiVolVisti", []) || []); return (volCache().avvisi || []).filter(a => !v.has(a.id)).length; }
async function volScarica(forza) {
  const c = volCache();
  if (!forza && Date.now() - (c.t || 0) < 10 * 60000) return c;
  if (!API) return c;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(API + (API.includes("?") ? "&" : "?") + "avvisi=volontari&t=" + Date.now(), { cache: "no-store", signal: ctl.signal }).then(x => x.json());
    if (r && r.ok) { const n = { avvisi: r.avvisi || [], t: Date.now() }; ls.set("avvisiVol", n); return n; }
  } catch (e) { } finally { clearTimeout(to); }
  return c;
}
const volOggi = () => oggi();
function volAttivita(c) {          // attività con una data (prossime, poi passate) e comunicazioni senza data
  const L = (c.avvisi || []).slice(), o = volOggi();
  const prossime = L.filter(a => a.att && a.att.data && a.att.data >= o).sort((x, y) => (x.att.data + (x.att.inizio || "")).localeCompare(y.att.data + (y.att.inizio || "")));
  const comunic = L.filter(a => !(a.att && a.att.data)).sort((x, y) => (y.evidenza ? 1 : 0) - (x.evidenza ? 1 : 0) || String(y.dal || "").localeCompare(String(x.dal || "")));
  return { prossime, comunic };
}
function volQuando(t) {
  const g = new Date(t.data + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
  return g.replace(/^./, x => x.toUpperCase()) + (t.inizio ? ", dalle " + t.inizio + (t.fine ? " alle " + t.fine : "") : "");
}
/* 1.7 casella della tessera in Home (al posto di «Allerta meteo», che resta nella striscia in alto e nel menu):
   senza tessera porta al Profilo per aggiungerla; 1.8: con almeno una tessera diventa «Attività Comitato» (volontari e Tavoli tematici) */
function casellaTessera() {
  const l = tessere().filter(attiva), n = (tesVol() ? volNuovi() : 0) + msgNuovi();
  return l.length ? `<a class="mc c-att" href="#attivita" id="mc-att"><span class="ic lgo"><img src="logo-comitato.png" alt="">${n ? `<i class="dot" aria-label="${n} novità"></i>` : ""}</span><span><b>Attività Comitato</b><small>${msgNuovi() ? "Hai una risposta dal Direttivo" : "Volontari, Tavoli e Direttivo"}</small></span></a>`
    : `<a class="mc c-tes" href="#profilo/tessere" id="mc-tes"><span class="ic">${ic("tessera")}</span><span><b>Aggiungi la tessera</b><small>Aderenti, volontari, esterni: scrivi il codice</small></span></a>`;
}
const tesVol = () => PORT ? null : tessere().find(t => t.tipo === "volontario" && t.stato === "Attiva");
function volHomeHtml() {
  if (!sonoVolontario()) return "";
  const { prossime } = volAttivita(volCache()), p = prossime[0], n = volNuovi();
  return `<a class="vol-home" id="vol-home" href="#volontari"><span class="ic">${ic("volontari")}</span><span style="flex:1"><small>VOLONTARI DELL'ALBO${n ? " · " + n + (n === 1 ? " NOVITÀ" : " NOVITÀ") : ""}</small>
    <b>${p ? esc(p.titolo) : "Attività e comunicazioni per i volontari"}</b><span>${p ? esc(volQuando(p.att)) : "Qui trovi gli avvisi del Comitato dedicati ai volontari"}</span></span>${n ? `<i class="dot"></i>` : ""}${ic("next")}</a>`;
}
function volCard(a) {
  const t = a.att || {}, d = t.data ? new Date(t.data + "T12:00") : null;
  const righe = [["Quando", t.data ? volQuando(t) : ""], ["Ritrovo", t.ritrovo], ["Cosa portare", t.portare], [(t.referenti && t.referenti.length > 1) || / e /.test(t.referente || "") ? "Referenti" : "Referente", t.referente], ["Servono", +t.posti ? t.posti + " volontari" : ""]].filter(x => x[1]);
  return `<article class="vol-c${a.evidenza ? " ev" : ""}">
    ${d ? `<div class="vol-d" aria-hidden="true"><small>${d.toLocaleDateString("it-IT", { weekday: "short" }).replace(".", "").toUpperCase()}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("it-IT", { month: "short" }).replace(".", "").toUpperCase()}</small></div>` : `<span class="ic vol-i">${ic("avvisi")}</span>`}
    <div class="vol-b"><small>${esc((t.ambito || a.tipo || "Volontari").toUpperCase())}${a.evidenza ? " · IN EVIDENZA" : ""}</small><b>${esc(a.titolo)}</b>
      ${righe.length ? `<dl class="vol-dl">${righe.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      ${a.testo ? `<p class="lungo">${esc(a.testo)}</p>` : ""}<button type="button" class="leggi" data-vol="${esc(a.id)}" data-nf="${(a.foto || []).length}" hidden>Leggi tutto</button>
      ${volMiaHtml(a)}
      <div class="vol-az">${tesVol() && t.data && !volMie()[a.id] ? `<div class="vq" role="group" aria-label="Partecipi?">${Object.keys(VDISP).map(k => `<button type="button" class="vol-risp vd-${VDISP[k][1]}" data-risp="${esc(a.id)}" data-pre="${k}">${esc(VDISP[k][0])}</button>`).join("")}</div>` : tesVol() ? `<button type="button" class="btn ${volMie()[a.id] ? "s" : "p"} vol-risp" data-risp="${esc(a.id)}">${ic("avvisi")} ${volMie()[a.id] ? "Cambia la risposta" : t.data ? "Rispondi: partecipi?" : "Rispondi al Comitato"}</button>`
          : `<a class="btn s" href="${esc(volMail(a))}">${ic("avvisi")} ${t.data ? "Ci sono / scrivi al Comitato" : "Rispondi al Comitato"}</a>`}
        ${t.data ? `<button type="button" class="btn s vol-ics" data-ics="${esc(a.id)}">${ic("plus")} Aggiungi al calendario</button>` : ""}${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">Approfondisci →</a>` : ""}</div></div></article>`;
}
/* 1.7 risposte dei volontari con la tessera: disponibilità (attività con una data) e testo, inviati all'archivio
   (azione pubblica «vol_risposta», controllata con la tessera e il telefono collegato). Restano anche su questo telefono. */
const VDISP = { si: ["Partecipo", "v"], forse: ["Forse", "a"], no: ["Non posso", "r"] };
const volMie = () => ls.get("risposteVol", {}) || {};
function volMiaHtml(a) { const r = volMie()[a.id]; if (!r) return "";
  return `<div class="vol-mia"><small>LA TUA RISPOSTA · ${esc(r.agg || "")}</small>${r.disp ? `<b class="vd-${VDISP[r.disp][1]}">${esc(VDISP[r.disp][0])}</b>` : ""}${r.testo ? `<p>${esc(r.testo)}</p>` : ""}</div>`; }
async function volSincMie() {
  const t = tesVol(); if (!t || !API || navigator.onLine === false) return false;
  try { const r = await pubblica("vol_mie", { codice: t.codice }); const m = {}; (r.risposte || []).forEach(x => { m[x.avviso] = { disp: x.disp, testo: x.testo, agg: x.agg }; });
    const prima = JSON.stringify(volMie()); ls.set("risposteVol", m); return prima !== JSON.stringify(m); } catch (e) { return false; }
}
function volRispondi(id, dopo, pre) {
  const a = (volCache().avvisi || []).find(x => String(x.id) === String(id)), t = tesVol(); if (!a || !t) return;
  const att = !!(a.att && a.att.data), r0 = volMie()[a.id] || {}; let disp = pre || r0.disp || "";
  const o = modale(`<h2>${att ? "Partecipi all'attività?" : "Rispondi al Comitato"}</h2><p class="sub" style="margin:0 0 6px">${esc(a.titolo)}${att ? " · " + esc(volQuando(a.att)) : ""}</p>
    ${att ? `<div class="vr-d" role="radiogroup" aria-label="Disponibilità">${Object.keys(VDISP).map(k => `<button type="button" class="vr-o vd-${VDISP[k][1]}" data-d="${k}" aria-pressed="${disp === k}">${esc(VDISP[k][0])}</button>`).join("")}</div>` : ""}
    <label class="vr-l" for="vr-t">${att ? "Messaggio per i referenti (facoltativo)" : "Il tuo messaggio"}</label>
    <textarea class="in" id="vr-t" rows="4" maxlength="500" placeholder="${att ? "es. arrivo alle 9:30, porto due rastrelli" : "Scrivi qui la tua risposta"}">${esc(r0.testo || "")}</textarea>
    <p class="hint" style="margin:0">La risposta arriva ai Coordinatori e ai referenti dell'attività con il nome della tessera ${esc(t.codice)}. Puoi cambiarla finché l'attività è in programma.</p>
    <button type="button" class="btn p" id="vr-ok">Invia la risposta</button><button type="button" class="btn s" id="vr-no">Annulla</button>`);
  const ok = o.querySelector("#vr-ok"), ta = o.querySelector("#vr-t");
  const agg = () => { ok.disabled = att ? !disp : !ta.value.trim(); };
  o.querySelectorAll(".vr-o").forEach(b => b.onclick = () => { disp = b.dataset.d; o.querySelectorAll(".vr-o").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false")); agg(); });
  ta.oninput = agg; agg();
  o.querySelector("#vr-no").onclick = chiudiModale;
  ok.onclick = async () => { ok.disabled = true; ok.textContent = "Invio…";
    try { const r = await pubblica("vol_risposta", { codice: t.codice, avviso: a.id, disp, testo: ta.value.trim() });
      const m = volMie(); m[a.id] = { disp: r.risposta.disp, testo: r.risposta.testo, agg: r.risposta.agg }; ls.set("risposteVol", m);
      chiudiModale(); toast("Risposta inviata al Comitato."); if (dopo) dopo(); }
    catch (e) { toast(e.rete ? "Senza rete la risposta non parte: riprova quando sei connesso." : e.message); ok.disabled = false; ok.textContent = "Invia la risposta"; if (/non è più|non è collegata|tessera volontario attiva/.test(e.message)) aggiornaTessere(); } };
}
function volMail(a) {
  const v = ls.get("volontario", {}) || {}, p = ls.get("profilo", {}) || {}, nome = v.nome || (p.ricorda ? p.nome : "") || "";
  const sogg = (a.att && a.att.data ? "Ci sono: " : "Volontari: ") + a.titolo + (a.att && a.att.data ? " (" + new Date(a.att.data + "T12:00").toLocaleDateString("it-IT") + ")" : "");
  const corpo = "Buongiorno,\n" + (a.att && a.att.data ? "partecipo all'attività «" + a.titolo + "» del " + volQuando(a.att) + ".\n" : "scrivo per l'avviso «" + a.titolo + "».\n") + "\n" + (nome ? nome + "\n" : "") + (v.id ? "Iscrizione all'Albo n. " + v.id + "\n" : "");
  return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(sogg) + "&body=" + encodeURIComponent(corpo);
}
function volIcs(a) {
  const t = a.att || {}; if (!t.data) return;
  const d = t.data.replace(/-/g, ""), hh = (x) => x ? x.replace(":", "") + "00" : "";
  const esc2 = (x) => String(x || "").replace(/\\/g, "\\\\").replace(/[,;]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const fine = t.inizio ? (t.fine || (String(Math.min(23, +t.inizio.slice(0, 2) + 2)).padStart(2, "0") + t.inizio.slice(2))) : "";
  const giornoDopo = (() => { const x = new Date(t.data + "T12:00"); x.setDate(x.getDate() + 1); return x.toISOString().slice(0, 10).replace(/-/g, ""); })();
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Comitato Lavagnola//App Cittadino//IT", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:" + a.id + "@comitato-lavagnola", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""),
    t.inizio ? "DTSTART;TZID=Europe/Rome:" + d + "T" + hh(t.inizio) : "DTSTART;VALUE=DATE:" + d,
    t.inizio ? "DTEND;TZID=Europe/Rome:" + d + "T" + hh(fine) : "DTEND;VALUE=DATE:" + giornoDopo,
    "SUMMARY:" + esc2(a.titolo), t.ritrovo ? "LOCATION:" + esc2(t.ritrovo) : "",
    "DESCRIPTION:" + esc2([a.testo, t.portare ? "Cosa portare: " + t.portare : "", t.referente ? "Referente: " + t.referente : "", "Comitato Lavagnola & limitrofi"].filter(Boolean).join("\n")),
    "BEGIN:VALARM", "TRIGGER:-PT12H", "ACTION:DISPLAY", "DESCRIPTION:" + esc2(a.titolo), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
  const u = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" })), l = document.createElement("a");
  l.href = u; l.download = "attivita-volontari-" + t.data + ".ics"; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
function apriAvvisoVol(id) {
  const a = (volCache().avvisi || []).find(x => String(x.id) === String(id)); if (!a) return;
  const o = modale(`<div class="avv-full"><small style="color:#0f6b3a">${esc(((a.att && a.att.ambito) || "VOLONTARI").toUpperCase())}</small><h2>${esc(a.titolo)}</h2>
    ${a.att && a.att.data ? `<p><b>${esc(volQuando(a.att))}</b>${a.att.ritrovo ? "<br>Ritrovo: " + esc(a.att.ritrovo) : ""}</p>` : ""}
    ${(a.foto || []).length ? `<div class="avvf-l">${a.foto.map((f, i) => `<button type="button" class="avvf" data-foto="${esc(f)}" aria-label="Apri la foto ${i + 1}"><img alt="" hidden></button>`).join("")}</div>` : ""}
    <div class="avv-full-t">${esc(a.testo)}</div></div><button type="button" class="btn p" id="avv-full-ok">Chiudi</button>`);
  o.classList.add("full"); o.querySelector("#avv-full-ok").onclick = chiudiModale; o.onclick = (e) => { if (e.target === o) chiudiModale(); };
  o.querySelectorAll(".avvf[data-foto]").forEach(b => { const im = b.querySelector("img"); fotoAvviso(b.dataset.foto).then(d => { if (d) { im.src = d; im.hidden = false; b.classList.add("ok"); } else b.classList.add("ko"); }); b.onclick = () => { if (im.src) b.classList.toggle("grande"); }; });
}
function volLega(box) {
  box.querySelectorAll(".vol-c .leggi").forEach(b => { const p = b.previousElementSibling, nf = +b.dataset.nf || 0, oltre = !!(p && p.classList.contains("lungo") && p.scrollHeight > p.clientHeight + 2);
    b.hidden = !oltre && !nf; b.textContent = (oltre ? "Leggi tutto" : "Apri la comunicazione") + (nf ? ` · ${nf} foto` : ""); b.onclick = () => apriAvvisoVol(b.dataset.vol); });
  box.querySelectorAll(".vol-risp").forEach(b => b.onclick = () => volRispondi(b.dataset.risp, () => { if (/^#volontari/.test(location.hash)) route(); }, b.dataset.pre));
  box.querySelectorAll(".vol-ics").forEach(b => b.onclick = () => { const a = (volCache().avvisi || []).find(x => x.id === b.dataset.ics); if (a) { volIcs(a); toast("Apri il file scaricato per aggiungerla al calendario."); } });
}
let VTAB = "p";
function scrVolontari(benvenuto) {
  if (!sonoVolontario() && !benvenuto) {
    pagina(`${testata("Volontari dell'Albo", "Attività Comitato", "#attivita")}${parteVolontario()}
      ${nota("Questa pagina si apre a chi si iscrive all'Albo dei Volontari da questo telefono o aggiunge la tessera volontario: qui arrivano le attività e le comunicazioni del Comitato.")}
      ${ls.get("volontario", null) ? `<button type="button" class="pbt ps" id="vol-mostra">Mostra di nuovo la pagina (sono già iscritto)</button>` : ""}`, "#home", true);
    const m = $("#vol-mostra"); if (m) m.onclick = () => { const v = ls.get("volontario", {}); delete v.nascosto; ls.set("volontario", v); scrVolontari(); };
    return;
  }
  const v = ls.get("volontario", {}) || {}, u = ls.get("ultimo", null), tv = tesVol();
  pagina(`<div class="vh"><div class="vh-t"><a class="pbk" href="#attivita" aria-label="Indietro">${ic("back")}</a><h1>Volontari dell'Albo</h1><button type="button" class="pbk" id="vol-agg" aria-label="Aggiorna">${ic("refresh")}</button></div>
      ${tv ? `<a class="vh-c" href="#tessera/${tessere().indexOf(tv)}">${ic("tessera")}<span><b>${esc(tv.nome)}</b><small>Tessera ${esc(tv.codice)} · mostra il QR al referente</small></span>${ic("next")}</a>` : `<p>Attività e comunicazioni del Comitato per chi dà una mano nel quartiere.</p>`}
      <div class="vh-n" id="vol-num"></div></div>
    ${benvenuto && u && u.tipo === "albo" ? `<section class="vol-ok"><div class="ring sm"><div>${ic("check")}</div></div><div><b>Iscrizione inviata!</b><p>Il Comitato la esamina e ti conferma l'iscrizione all'Albo${u.email ? " via e-mail (ricevuta inviata a <b>" + esc(u.email) + "</b>)" : ""}. Da adesso in questa pagina trovi le attività e le comunicazioni per i volontari.</p>
      <div class="code sm"><span class="hint">Numero di registrazione</span><b>${esc(u.id)}</b></div></div></section>` : ""}
    <div class="vtab" role="tablist"><button type="button" role="tab" data-vt="p" id="vt-p">Attività</button><button type="button" role="tab" data-vt="c" id="vt-c">Comunicazioni</button></div>
    <div id="vol-p" class="avvl" role="tabpanel" aria-labelledby="vt-p"><p class="hint">Caricamento…</p></div><div id="vol-c" class="avvl" role="tabpanel" aria-labelledby="vt-c" hidden></div>
    <a class="pbt po" href="#modulo/proposte">Proponi un'attività nel quartiere</a>
    ${tv ? nota("Le attività le pubblica il Direttivo. Rispondi da qui: «Partecipo», «Forse» o «Non posso» e un messaggio per i referenti. I minorenni partecipano con un adulto di riferimento.")
      : `${nota("Le attività le pubblica il Direttivo. «Ci sono» prepara un'e-mail al Comitato con il tuo nome" + (v.id ? " e il numero d'iscrizione " + esc(v.id) : "") + ": la invii tu. Con la tessera volontario rispondi direttamente dall'app.")}<a class="pbt ps" href="#tessera-aggiungi">Aggiungi la tessera volontario</a>`}
    <p class="phint" id="vol-n">Gli avvisi si aggiornano quando apri questa pagina (serve la connessione); senza rete vedi gli ultimi scaricati.</p>
    <div class="vfoot"><a href="#avvisi">Avvisi per tutti i cittadini</a>${tv ? "" : `<button type="button" class="link" id="vol-nasc">Non sono più volontario: togli questa pagina</button>`}</div>`, "#home", true);
  const tab = (k) => { $$(".vtab button").forEach(b => b.setAttribute("aria-selected", b.dataset.vt === k ? "true" : "false")); $("#vol-p").hidden = k !== "p"; $("#vol-c").hidden = k !== "c"; VTAB = k; volLega(app); };
  const disegna = (c, rete) => {
    const { prossime, comunic } = volAttivita(c), mie = volMie(), si = prossime.filter(a => (mie[a.id] || {}).disp === "si").length;
    $("#vol-p").innerHTML = prossime.length ? prossime.map(volCard).join("") : `<div class="vv">${ic("cal")}<b>Nessuna attività in programma</b><p>${rete === false ? "Controlla la connessione." : "Quando il Comitato ne organizza una la trovi qui."}</p></div>`;
    $("#vol-c").innerHTML = comunic.length ? comunic.map(volCard).join("") : `<div class="vv">${ic("avvisi")}<b>Nessuna comunicazione</b><p>Qui arrivano i messaggi del Comitato ai volontari.</p></div>`;
    $("#vol-num").innerHTML = `<span><b>${prossime.length}</b>${prossime.length === 1 ? "attività in programma" : "attività in programma"}</span>${tv ? `<span><b>${si}</b>a cui partecipi</span>` : `<span><b>${comunic.length}</b>${comunic.length === 1 ? "comunicazione" : "comunicazioni"}</span>`}`;
    $("#vt-p").innerHTML = `Attività <em>${prossime.length}</em>`; $("#vt-c").innerHTML = `Comunicazioni <em>${comunic.length}</em>`;
    if (c.t) $("#vol-n").textContent = "Aggiornati il " + new Date(c.t).toLocaleString("it-IT", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) + ".";
    ls.set("avvisiVolVisti", (c.avvisi || []).map(a => a.id)); tab(VTAB);
  };
  if (benvenuto) VTAB = "p"; $$(".vtab button").forEach(b => b.onclick = () => tab(b.dataset.vt));
  disegna(volCache());
  volScarica(true).then(c => { if ($("#vol-p")) disegna(c, c.t ? true : false); });
  volSincMie().then(c => { if (c && /^#volontari/.test(location.hash)) disegna(volCache()); });
  $("#vol-agg").onclick = async () => { toast("Aggiornamento…"); disegna(await volScarica(true)); };
  if ($("#vol-nasc")) $("#vol-nasc").onclick = () => { const o = modale(`<h2>Togliere la pagina dei volontari?</h2><p>La pagina sparisce da questo telefono. Per uscire davvero dall'Albo scrivi al Comitato: l'iscrizione resta finché non la cancelli.</p>
      <a class="btn p" href="mailto:${EMAIL}?subject=${encodeURIComponent("Cancellazione dall'Albo dei Volontari" + (v.id ? " – " + v.id : ""))}">Scrivi al Comitato per uscire dall'Albo</a>
      <button type="button" class="btn s" id="vn-si">Togli solo la pagina</button><button type="button" class="btn s" id="vn-no">Annulla</button>`);
    o.querySelector("#vn-no").onclick = chiudiModale; o.querySelector("#vn-si").onclick = () => { ls.set("volontario", Object.assign({}, v, { nascosto: true })); chiudiModale(); go("#home"); }; };
}
function scrAvvisi() {
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div class="hello"><div style="flex:1"><h2>Avvisi</h2><div class="sub" style="margin:2px 0 0">Avvisi pubblicati dal Direttivo del Comitato e allerta meteo per la zona B.</div></div>
      <button type="button" class="ib" id="avv-agg" aria-label="Aggiorna">${ic("refresh")}</button></div>
    <div id="avv-al"></div>${sonoVolontario() ? `<a class="vol-home sm" href="#volontari"><span class="ic">${ic("volontari")}</span><span style="flex:1"><b>Avvisi per i volontari dell'Albo</b><span>Attività in programma e comunicazioni dedicate</span></span>${ic("next")}</a>` : ""}<div id="avv-l" class="avvl"><p class="hint">Caricamento…</p></div>
    <p class="hint" id="avv-n">Gli avvisi si aggiornano quando apri questa pagina (serve la connessione); senza rete vedi gli ultimi scaricati.</p>
  </div>${nav("#avvisi")}</main>`;
  const disegna = (c, rete) => {
    const L = (c.avvisi || []).slice().sort((x, y) => (y.evidenza ? 1 : 0) - (x.evidenza ? 1 : 0) || String(y.dal || "").localeCompare(String(x.dal || "")));
    const sp = prossimiSportelli(1)[0];
    const spo = sp ? `<article class="avv"><span class="ic" style="background:#f1f2f4;color:#4b5563">${ic("info")}</span><div><small style="color:#4b5563">SPORTELLO · CALENDARIO</small><b>Prossimo sportello: ${esc(fmtG(sp.d, { weekday: "long", day: "numeric", month: "long" }))}</b><p>${esc("Ore " + (sp.ora || "17–18"))}, Ex 1ª Circoscrizione. ${sp.recupero ? esc("Data spostata: al posto di " + fmtG(new Date(sp.recupero + "T12:00"), { weekday: "long", day: "numeric", month: "long" }) + ".") : "Il secondo e l'ultimo martedì di ogni mese."}</p></div></article>` : "";
    $("#avv-l").innerHTML = (L.length ? L.map(avvisoCard).join("") : `<p class="hint">${rete === false ? "Nessun avviso scaricato: controlla la connessione." : "In questo momento il Comitato non ha avvisi."}</p>`) + spo;
    caricaFotoAvvisi($("#avv-l"));
    if (c.t) $("#avv-n").textContent = "Aggiornati il " + new Date(c.t).toLocaleString("it-IT", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) + ". Gli avvisi li pubblica il Direttivo; l'allerta arriva da AllertaLiguria.";
    ls.set("avvisiVisti", (c.avvisi || []).map(a => a.id));
  };
  disegna(avvisiCache());
  const carica = async (forza) => { const prima = avvisiCache().t; const c = await avvisiScarica(forza); if ($("#avv-l")) disegna(c, c.t !== prima || !forza ? undefined : false); };
  $("#avv-agg").onclick = () => carica(true);
  carica(true);
  // allerta in corso (dati AllertaLiguria già usati dalla striscia della Home)
  allertaDati().then(d => { const lv = (d.zone.B || {}).livello, b = $("#avv-al"); if (!b || !lv || lv === "verde") return;
    b.innerHTML = `<a class="avv al" href="#allerta"><span class="ic" style="background:#fdf1e3;color:#ea580c">${ic("meteo")}</span><div><small style="color:#B4430A">ALLERTA METEO · ZONA B</small><b>${esc(riassunto(d.zone.B).titolo)}</b><p>${esc([riassunto(d.zone.B).periodo, d.emissione ? "messaggio del " + emIt(d.emissione) : ""].filter(Boolean).join(" · "))}. Livelli, Letimbro e pioggia nella sezione Allerta. Fa fede AllertaLiguria.</p></div></a>`; }).catch(() => { });
}
/* ---------------- allerta: ARPAL (zona B), Letimbro a Santuario, pioggia OMIRL ----------------
   2.8.1: l'allerta si legge prima dall'archivio del Comitato (?meteo=1: lettura unica ogni 5 minuti, ultimo dato buono se la
   pagina regionale non risponde); se l'archivio non risponde si legge la pagina regionale con il vecchio collegamento.
   Oggi e domani vengono dalle tabelle ora per ora del messaggio regionale. Ogni richiesta ha un tempo massimo; i dati
   del torrente e dei pluviometri più vecchi di 60 minuti sono segnalati come fermi. Tutto si aggiorna da solo ogni 10 minuti. */
const AL = { proxy: CFG.allertaProxy || "", fiumi: CFG.fiumiApi || "https://fiumi-liguria.matteo156.workers.dev/api", fonte: "https://allertaliguria.regione.liguria.it/" };
const ZN = { A: ["Ponente", "Imperiese e ponente savonese"], B: ["Savona-Genova", "Savonese e riviera centro (Savona, Varazze, Genova)"], C: ["Levante", "Levante e Spezzino"], D: ["Val Bormida", "Entroterra di ponente e Val Bormida"], E: ["Entroterra levante", "Entroterra di levante"] };
const LIV = { V: "verde", G: "giallo", A: "arancione", R: "rosso" }, PESO = { none: 0, verde: 1, giallo: 2, arancione: 3, rosso: 4 }, AGG = { verde: "verde", giallo: "gialla", arancione: "arancione", rosso: "rossa" };
const FERMO_MIN = 60, AGG_MIN = 10;
let cacheAl = null, cacheAlT = 0, cacheAlErr = null;
const hm = (d) => { try { const x = new Date(d), o = x.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); return x.toDateString() === new Date().toDateString() ? o : o + " del " + x.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit" }); } catch (e) { return ""; } };
const durata = (ms) => { const m = Math.round(ms / 60000); return m < 90 ? m + " min" : Math.round(m / 60) + " h"; };
function fT(url, ms, opt) { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 15000); return fetch(url, Object.assign({ cache: "no-store", signal: ctl.signal }, opt || {})).finally(() => clearTimeout(to)); }
function oreDa(s) { return String(s || "").split("").slice(0, 24).map(c => LIV[c] || null); }
/* riassunto dall'archivio → stessa forma usata dalla pagina */
function normMeteo(j) {
  const d = { zone: {}, msg: null, docs: j.docs || {}, emissione: j.emissione || "", letto: j.letto || null, vecchio: !!j.vecchio, via: "archivio" };
  Object.keys(j.zone || {}).forEach(z => { const o = j.zone[z] || {}; const giorni = (o.giorni || []).map(g => ({ data: g.data, ore: oreDa(g.ore), max: LIV[g.max] || null }));
    d.zone[z] = { livello: LIV[o.livello] || null, testo: o.testo || "", fenomeni: o.fenomeni || [], giorni, ore: giorni[0] ? giorni[0].ore : null }; });
  const m = j.messaggio || {}; d.msg = [m.titolo, (m.righe || []).filter(r => !/^Messaggio del/i.test(r))[0]].filter(Boolean).join(" · ") || null;
  return d;
}
async function meteoArchivio() {
  if (GSR()) return new Promise((ok, ko) => google.script.run.withSuccessHandler(ok).withFailureHandler(ko).meteoPortale());
  if (!API) throw new Error("archivio");
  return fT(API + (API.includes("?") ? "&" : "?") + "meteo=1&t=" + Date.now(), 20000).then(r => r.json());
}
/* lettura diretta della pagina regionale (riserva) */
async function meteoDiretto() {
  if (!AL.proxy) throw new Error("proxy");
  const html = await fT(AL.proxy + (AL.proxy.includes("?") ? "&" : "?") + "t=" + Date.now(), 20000).then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); });
  if (html.indexOf("al-accordion-zone-elem-") === -1) throw new Error("contenuto");
  const doc = new DOMParser().parseFromString(html, "text/html"), d = { zone: {}, msg: null, docs: {}, emissione: "", letto: new Date().toISOString(), vecchio: false, via: "diretta" };
  const m = html.match(/img\/mappe\/([VGAR])_([VGAR])_([VGAR])_([VGAR])_([VGAR])\.png/);
  if (m) ["A", "B", "C", "D", "E"].forEach((z, i) => d.zone[z] = { livello: LIV[m[i + 1]] });
  let re = /img\/mappe\/AREA_([A-E])_([VGAR])\.png/g, x; while ((x = re.exec(html))) { d.zone[x[1]] = d.zone[x[1]] || {}; if (!d.zone[x[1]].livello) d.zone[x[1]].livello = LIV[x[2]]; }
  const tab = (id) => { const pan = doc.getElementById(id); if (!pan) return null; const ore = new Array(24).fill(null); let n = 0;
    pan.querySelectorAll("table.tableCrit tbody tr").forEach(tr => { const c = tr.querySelectorAll("td"); for (let i = 1; i < c.length && i <= 24; i++) { const k = (c[i].className.match(/allerta(VERDE|GIALLA|ARANCIONE|ROSSA)/) || [])[1]; if (!k) continue; n++; const l = { VERDE: "verde", GIALLA: "giallo", ARANCIONE: "arancione", ROSSA: "rosso" }[k]; if (!ore[i - 1] || PESO[l] > PESO[ore[i - 1]]) ore[i - 1] = l; } });
    return n ? ore : null; };
  ["A", "B", "C", "D", "E"].forEach(z => {
    d.zone[z] = d.zone[z] || {}; d.zone[z].giorni = [];
    [["IdroDayOne", "NivoDayOne"], ["IdroDayTwo", "NivoDayTwo"]].forEach(([a, b]) => {
      const oi = tab("panel" + a + "-" + z), on = tab("panel" + b + "-" + z); if (!oi && !on) return;
      const ore = (oi || new Array(24).fill(null)).map((l, h) => on && on[h] && PESO[on[h]] > PESO[l || "none"] ? on[h] : l);
      const t = doc.querySelector('a[href="#panel' + a + "-" + z + '"]'), max = ore.reduce((mx, l) => l && PESO[l] > PESO[mx || "none"] ? l : mx, null);
      d.zone[z].giorni.push({ data: t ? t.textContent.trim() : "", ore, max });
    });
    d.zone[z].ore = d.zone[z].giorni[0] ? d.zone[z].giorni[0].ore : null;
    const mk = "<!-- Rischi meteo zona " + z + " -->", fen = []; let da = 0, i;
    while ((i = html.indexOf(mk, da)) !== -1) { const s = html.indexOf("<!-- Rischi meteo zona", i + mk.length), b = html.substring(i, s === -1 ? i + 3000 : s); const r2 = /spunta\.png"[^>]*alt="([^"]+)"/g; let y; while ((y = r2.exec(b))) if (!fen.includes(y[1])) fen.push(y[1]); da = i + mk.length; }
    d.zone[z].fenomeni = fen;
  });
  const bar = doc.querySelector('[class*="al-msgbar-"]'); if (bar) { const h1 = bar.querySelector("h1"), h2 = [...bar.querySelectorAll("h2")].map(h => h.textContent.replace(/\s+/g, " ").trim());
    d.msg = [h1 && h1.textContent.replace(/\s+/g, " ").trim(), h2.filter(r => !/^Messaggio del/i.test(r))[0]].filter(Boolean).join(" · ");
    const mm = h2.join(" ").match(/(\d{2}\/\d{2}\/\d{4})\s+ore\s+(\d{1,2}:\d{2})/); if (mm) d.emissione = mm[1] + " " + mm[2]; }
  const pa = html.match(/docs\/protciv_\d+\.pdf/), pv = html.match(/docs\/vigilanza_\d+\.pdf/); if (pa) d.docs.allerta = AL.fonte + pa[0]; if (pv) d.docs.vigilanza = AL.fonte + pv[0];
  return d;
}
async function allertaDati(forza) {
  if (!forza && cacheAl && Date.now() - cacheAlT < AGG_MIN * 60000) return cacheAl;
  let d = null, err = null;
  try { const j = await meteoArchivio(); if (j && j.zone && Object.values(j.zone).some(z => z && z.livello)) d = normMeteo(j); else err = new Error((j && j.errore) || "archivio"); } catch (e) { err = e; }
  if (!d) { try { d = await meteoDiretto(); } catch (e) { cacheAlErr = e; throw err || e; } }
  else if (d.vecchio) meteoDiretto().then(n => { cacheAl = n; cacheAlT = Date.now(); dispatchEvent(new Event("allerta-nuova")); }).catch(() => { });          // 1.14 l'ultimo dato buono si vede subito; la lettura diretta arriva dopo
  cacheAl = d; cacheAlT = Date.now(); cacheAlErr = null; return d;
}
/* data «10/12/2026» → oggi / domani / il 12/12 */
function quandoDa(data) {
  const m = String(data || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return "";
  const g = new Date(+m[3], +m[2] - 1, +m[1]), t = new Date(); t.setHours(0, 0, 0, 0);
  const n = Math.round((g - t) / 864e5); return n === 0 ? "oggi" : n === 1 ? "domani" : n < 0 ? "" : "il " + m[1].padStart(2, "0") + "/" + m[2].padStart(2, "0");
}
/* allerta di una zona: livello, quando e fascia oraria */
function riassunto(info) {
  info = info || {}; const lv = info.livello || null;
  if (!lv) return { lv: "none", titolo: "Livello non disponibile", periodo: "" };
  if (lv === "verde") return { lv, titolo: "Nessuna allerta", periodo: "" };
  for (const g of info.giorni || []) {
    if (!g.max || PESO[g.max] <= PESO.verde) continue;
    const q = quandoDa(g.data); if (q === "") continue;
    const ix = g.ore.map((l, h) => l && PESO[l] > PESO.verde ? h : -1).filter(h => h >= 0), da = ix[0], a = ix[ix.length - 1];
    const fascia = da === 0 && a === 23 ? "tutto il giorno" : "dalle " + String(da).padStart(2, "0") + ":00 alle " + String(a).padStart(2, "0") + ":59";
    return { lv: g.max, quando: q, titolo: "Allerta " + AGG[g.max] + " " + q, periodo: fascia };
  }
  return { lv, titolo: "Allerta " + AGG[lv], periodo: "" };
}
const emIt = (s) => { const m = String(s || "").match(/(\d{2})\/(\d{2})\/\d{4}\s+(\d{1,2}:\d{2})/); return m ? m[1] + "/" + m[2] + " ore " + m[3] : ""; };
async function fiumeDati() {
  const [a, h] = await Promise.all([fT(AL.fiumi + "/latest?b=centa", 15000).then(r => r.json()), fT(AL.fiumi + "/history?b=centa&c=1&hours=168", 15000).then(r => r.json())]);
  const st2 = (a.stations || []).find(s => s.id === "SANTU") || null;
  const hist = (((h.s || {}).SANTU) || []).filter(p => p[1] != null).map(p => [new Date(p[0]), p[1]]);
  return { st: st2, hist, t: Date.now() };
}
async function pioggiaDati() { const j = await fT(AL.fiumi + "/rain?b=centa&hours=1", 15000).then(r => r.json()); const g = j.gauges || j || []; return ["SANTU", "LAVAG", "INASV", "CCADB"].map(id => g.find(x => x.id === id)).filter(Boolean); }
const nf = (v, d = 2) => v == null ? "–" : v.toLocaleString("it-IT", { minimumFractionDigits: d, maximumFractionDigits: d });
const eta = (ts) => ts ? Date.now() - Date.parse(ts) : Infinity;
/* riga del Letimbro: livello, posizione rispetto alle soglie idrometriche, ora del dato o «dato fermo» */
function rigaFiume(s) {
  if (!s || s.level == null) return { t: "Letimbro: dato non disponibile", fermo: true };
  const e = eta(s.ts);
  if (e > FERMO_MIN * 60000) return { t: "Letimbro: dato fermo da " + durata(e) + " (ultimo alle " + hm(s.ts) + ")", fermo: true };
  const pos = s.level >= s.liv2 ? "sopra la 2ª soglia" : s.level >= s.liv1 ? "sopra la 1ª soglia" : "sotto la 1ª soglia";
  return { t: "Letimbro a Santuario " + nf(s.level) + " m · " + pos + " · ore " + hm(s.ts), fermo: false };
}

/* striscia della Home: sempre presente */
async function striscia() {
  const s = $("#strip"); if (!s) return;
  let d = null; try { d = await allertaDati(); } catch (e) { }
  strisciaScrivi(d, undefined);                                    // 1.14 prima l'allerta, poi il torrente: una lettura lenta non blocca l'altra
  let f = null; try { f = (await fT(AL.fiumi + "/latest?b=centa", 15000).then(r => r.json())).stations.find(x => x.id === "SANTU"); } catch (e) { }
  strisciaScrivi(cacheAl || d, f || null);
}
window.addEventListener("allerta-nuova", () => { if ($("#al-b")) caricaAllerta(); else if ($("#strip")) striscia(); });
function strisciaScrivi(d, f) {
  const s = $("#strip"); if (!s) return;
  const rf = f === undefined ? { t: "Torrente: lettura in corso…", fermo: false } : rigaFiume(f), info = d && d.zone.B;
  let cls, h, sub;
  if (!d || !info || !info.livello) {
    cls = "lv-nd"; h = "ALLERTA: DATO NON DISPONIBILE";
    sub = (cacheAlT ? "Ultima lettura riuscita alle " + hm(cacheAlT) + " · " : "") + "tocca per aprire la pagina Allerta";
  } else {
    const r = riassunto(info);
    cls = "lv-" + r.lv + (r.quando && r.quando !== "oggi" ? " poi" : "");
    h = (r.lv === "verde" ? "NESSUNA ALLERTA" : r.titolo.toUpperCase()) + " · ZONA B";
    const fen = (info.fenomeni || [])[0];
    sub = r.lv === "verde" ? (d.emissione ? "Messaggio del " + emIt(d.emissione) + " · fa fede AllertaLiguria" : "Fa fede AllertaLiguria")
      : [fen, r.periodo, d.emissione ? "messaggio delle " + (d.emissione.split(" ")[1] || "") : ""].filter(Boolean).join(" · ");
    if (d.vecchio) { cls += " vecchio"; sub = "Dato regionale non aggiornato (letto alle " + hm(d.letto) + ") · " + sub; }
  }
  s.className = "strip " + cls;
  s.innerHTML = `${ic("meteo")}<span style="flex:1"><b>${esc(h)}</b><span>${esc(sub)}</span><span class="fi${rf.fermo ? " fermo" : ""}">${esc(rf.t)}</span></span>${ic("next")}`;
  s.hidden = false;
}

let zonaSel = "B", giornoSel = -1, oreFiume = 48, chiavePioggia = "h1";
function scrAllerta() {
  app.innerHTML = `<main class="scr"><div class="cnt" style="gap:16px">
    <div class="hello"><img src="${LOGO}" alt=""><div style="flex:1"><h2>Allerta meteo</h2><div class="sub" style="margin:2px 0 0">Zona B · Savona e riviera centro · si aggiorna ogni ${AGG_MIN} minuti</div></div><button type="button" class="ib" id="agg" aria-label="Aggiorna">${ic("refresh")}</button></div>
    <div class="note d">${ic("tel")}<span><b>Pericolo immediato? Chiama il 112.</b> Questa pagina riassume dati pubblici e non è un servizio di allerta: fanno fede AllertaLiguria e la Protezione Civile.</span></div>
    <section class="card" id="c-al"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="kick">Protezione Civile · ARPAL Liguria</span><span class="hint" id="al-ts">caricamento…</span></div><div id="al-b"></div></section>
    <section class="card" id="c-fi"><span class="kick">Torrente Letimbro</span><b style="font-size:18px">Letimbro a Santuario di Savona</b><div id="fi-b"><span class="hint">Caricamento dati…</span></div></section>
    <section class="card" id="c-pi"><span class="kick">Pluviometri OMIRL</span><b style="font-size:18px">Pioggia nel quartiere</b><div id="pi-b"><span class="hint">Caricamento dati…</span></div></section>
    <section class="card"><span class="kick">Canali ufficiali</span><b style="font-size:16px;line-height:22px">Per allerte, ordinanze e strade chiuse fanno fede questi canali</b>
      <a class="rowl" href="${AL.fonte}" target="_blank" rel="noopener"><span><b>AllertaLiguria</b><small>allertaliguria.regione.liguria.it · zona B</small></span>${ic("next")}</a>
      <div class="rowl"><span><b>Protezione civile Comune di Savona</b><small>Canale Telegram ufficiale: cerca «Protezione Civile Savona» su Telegram</small></span></div>
      <a class="rowl" href="${HS}www.comune.savona.it" target="_blank" rel="noopener"><span><b>Comune di Savona</b><small>Albo pretorio, ordinanze e pannelli Infocity</small></span>${ic("next")}</a>
      <a class="rowl" href="${HS}www.it-alert.gov.it" target="_blank" rel="noopener"><span><b>IT-alert</b><small>Avvisi di emergenza sul telefono</small></span>${ic("next")}</a>
      <p class="hint" style="margin:0">Il Comitato non dà indicazioni sulla percorribilità delle strade né sulla sicurezza dei luoghi.</p></section>
    <a class="btn s" href="tel:112">${ic("tel")} Chiama il 112</a>
  </div>${nav("#allerta")}</main>`;
  $("#agg").onclick = () => { fiume = null; pioggia = null; caricaAllerta(true); };
  caricaAllerta();
}
async function caricaAllerta(forza) {
  const b = $("#al-b");
  try {
    const d = await allertaDati(forza); if (!$("#al-b")) return;
    const z = zonaSel, info = d.zone[z] || {}, r = riassunto(info), lv = r.lv;
    const ts = $("#al-ts"); ts.textContent = (d.vecchio ? "dato non aggiornato · letto alle " + hm(d.letto) : "letto alle " + hm(d.letto || cacheAlT)); ts.classList.toggle("vecchio", !!d.vecchio);
    const gg = info.giorni || [];
    if (giornoSel < 0 || giornoSel >= gg.length) { const i = gg.findIndex(g => g.max && PESO[g.max] > PESO.verde && quandoDa(g.data) !== ""); giornoSel = i >= 0 ? i : 0; }
    const g = gg[giornoSel], now = new Date().getHours(), oggiSel = g && quandoDa(g.data) === "oggi";
    const lab = (x) => { const q = quandoDa(x.data), dm = String(x.data || "").slice(0, 5); return (q === "oggi" ? "Oggi" : q === "domani" ? "Domani" : "Giorno") + (dm ? " · " + dm : ""); };
    b.innerHTML = `<div style="display:grid;gap:12px">
      <a class="alb lv-${lv}" href="${(d.docs.allerta && lv !== "verde") ? d.docs.allerta : AL.fonte}" target="_blank" rel="noopener"><div style="flex:1"><div class="z">ZONA ${z} · ${esc(ZN[z][0].toUpperCase())}</div><div class="l">${esc(lv === "verde" ? "Nessuna allerta" : lv === "none" ? "Livello non disponibile" : "Allerta " + AGG[lv])}</div><div class="m">${esc([r.quando ? ((info.fenomeni || [])[0] ? info.fenomeni[0] + " · " : "") + r.quando + " " + r.periodo : d.msg, ZN[z][1]].filter(Boolean).join(" · "))}</div></div>${lv !== "none" ? `<span class="bd">${AGG[lv] || ""}</span>` : ""}</a>
      ${d.emissione ? `<b class="al-em">Messaggio del ${esc(d.emissione.replace(" ", " ore "))} · Regione Liguria</b>` : ""}
      ${d.vecchio ? `<div class="note w">${ic("info")}<span>Il sito regionale non ha risposto all'ultima lettura: il riepilogo è quello letto alle ${esc(hm(d.letto))}. <a href="${AL.fonte}" target="_blank" rel="noopener">Controlla AllertaLiguria</a>.</span></div>` : ""}
      ${(info.fenomeni || []).length ? `<div><div class="kick" style="margin-bottom:8px">Fenomeni previsti</div><div class="chips">${info.fenomeni.map(f => `<span class="chip" style="cursor:default">${esc(f)}</span>`).join("")}</div></div>` : ""}
      ${g ? `<div style="background:var(--bg);border-radius:12px;padding:12px;display:grid;gap:8px">
        ${gg.length > 1 ? `<div class="tabs" role="group" aria-label="Giorno">${gg.map((x, i) => `<button type="button" class="chip" data-g="${i}" aria-pressed="${i === giornoSel}">${esc(lab(x))}</button>`).join("")}</div>` : ""}
        <b style="font-size:12px">Criticità idrologica ${esc(lab(g).toLowerCase())} — zona ${z}</b><div class="ore">${g.ore.map((l, i) => `<i class="${l ? "lv-" + l : ""}${oggiSel && i === now ? " adesso" : ""}"></i>`).join("")}</div><div class="scala"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></div>` : ""}
      <div><div class="kick" style="margin-bottom:8px">Tutta la Liguria</div><div class="zone">${["A", "B", "C", "D", "E"].map(k => `<button type="button" data-z="${k}" aria-current="${k === z}"><span class="pt lv-${(d.zone[k] || {}).livello || "none"}"></span><b>${k}</b><small>${esc(ZN[k][0])}</small></button>`).join("")}</div></div>
      <div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;font-weight:600"><a href="${AL.fonte}" target="_blank" rel="noopener">Sito ufficiale AllertaLiguria</a>${d.docs.allerta ? `<a href="${d.docs.allerta}" target="_blank" rel="noopener">Messaggio di allerta (PDF)</a>` : ""}${d.docs.vigilanza ? `<a href="${d.docs.vigilanza}" target="_blank" rel="noopener">Bollettino di vigilanza (PDF)</a>` : ""}</div>
      <p class="hint" style="margin:0">Riepilogo non ufficiale: fa fede il sito regionale.</p></div>`;
    $$("[data-z]", b).forEach(x => x.onclick = () => { zonaSel = x.dataset.z; giornoSel = -1; caricaAllerta(); });
    $$("[data-g]", b).forEach(x => x.onclick = () => { giornoSel = +x.dataset.g; caricaAllerta(); });
  } catch (e) {
    if (!b) return; $("#al-ts").textContent = "dati non disponibili";
    b.innerHTML = `<div class="note w">${ic("info")}<span>Non riesco a leggere l'allerta in questo momento${cacheAlT ? " (ultima lettura riuscita alle " + esc(hm(cacheAlT)) + ")" : ""}. <a href="${AL.fonte}" target="_blank" rel="noopener">Apri il sito ufficiale AllertaLiguria</a>.</span></div>`;
  }
  caricaFiume(); caricaPioggia();
}
let fiume = null;
async function caricaFiume() {
  const b = $("#fi-b"); if (!b) return;
  try { fiume = fiume || await fiumeDati(); } catch (e) { b.innerHTML = `<span class="hint">Dati non disponibili al momento.</span>`; return; }
  if (!$("#fi-b")) return;
  const s = fiume.st; if (!s) { b.innerHTML = `<span class="hint">Stazione non trovata.</span>`; return; }
  const o = s.liv1, r = s.liv2, lv = s.level, dd = s.dh1, e = eta(s.ts), fermo = e > FERMO_MIN * 60000;
  const stato = fermo ? [`Dato fermo da ${durata(e)}: il sensore non trasmette`, "var(--muted)"] : lv >= r ? [`Sopra la 2ª soglia idrometrica (${nf(r)} m)`, "#4C338C"] : lv >= o ? [`Sopra la 1ª soglia idrometrica: mancano ${nf(r - lv)} m alla 2ª`, "#4C338C"] : [`Sotto la 1ª soglia idrometrica: mancano ${nf(o - lv)} m`, "var(--success)"];
  b.innerHTML = `<div style="display:grid;gap:8px"><div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><span class="lvl${fermo ? " fermo" : ""}">${nf(lv)} m</span><span class="hint">${dd == null || fermo ? "" : (dd > 0 ? "↑ " : dd < 0 ? "↓ " : "") + nf(Math.abs(dd)) + " m nell'ultima ora"}</span></div>
    <b style="color:${stato[1]};font-size:14px">${esc(stato[0])} · dato delle ${esc(hm(s.ts))}</b><span class="hint" id="fi-pk"></span>
    <div class="tabs w" role="group" aria-label="Periodo">${[[6, "6 ore"], [24, "24 ore"], [48, "48 ore"], [168, "7 giorni"]].map(([h, l]) => `<button type="button" class="chip" data-h="${h}" aria-pressed="${h === oreFiume}">${l}</button>`).join("")}</div>
    <div class="chart" id="fi-ch"></div><span class="hint">Livello in metri sullo zero idrometrico; le soglie idrometriche sono quelle della stazione OMIRL e non sono i colori dell'allerta. Dati OMIRL – Regione Liguria, non validati. Ultimo dato: ${esc(new Date(s.ts).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}.</span></div>`;
  $$("[data-h]", b).forEach(x => x.onclick = () => { oreFiume = +x.dataset.h; caricaFiume(); });
  grafico();
}
function grafico() {
  const el = $("#fi-ch"); if (!el || !fiume) return;
  const s = fiume.st, hist = fiume.hist, end = hist.length ? hist[hist.length - 1][0].getTime() : Date.now(), start = end - oreFiume * 36e5;
  const pts = hist.filter(p => p[0].getTime() >= start); if (pts.length < 2) { el.innerHTML = ""; return; }
  const pk = pts.reduce((a, b2) => b2[1] > a[1] ? b2 : a); $("#fi-pk").textContent = "Colmo nel periodo: " + nf(pk[1]) + " m, " + pk[0].toLocaleString("it-IT", { weekday: "short", hour: "2-digit", minute: "2-digit" }) + ".";
  const W = 360, H = 190, L0 = 34, R0 = 6, T0 = 10, B0 = 22, o = s.liv1, r = s.liv2, vals = pts.map(p => p[1]);
  let mn = Math.min(...vals), mx = Math.max(...vals); mx = Math.max(mx, o + 0.2); mn = Math.min(mn, 0) - 0.1; if (r <= mx + 0.8) mx = Math.max(mx, r + 0.2);
  const x = t => L0 + (t - start) / (end - start) * (W - L0 - R0), y = v => T0 + (mx - v) / (mx - mn) * (H - T0 - B0);
  const p10 = Math.pow(10, Math.floor(Math.log10((mx - mn) / 4))), f = (mx - mn) / 4 / p10, step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p10;
  let g = "";
  for (let v = Math.ceil(mn / step) * step; v <= mx; v += step) g += `<line x1="${L0}" x2="${W - R0}" y1="${y(v)}" y2="${y(v)}" stroke="#E5E7EB"/><text x="${L0 - 5}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="#6B7280">${nf(Math.abs(v) < 1e-9 ? 0 : v, step < 0.1 ? 2 : 1)}</text>`;
  const nt = oreFiume <= 48 ? 4 : 7;
  for (let i = 0; i <= nt; i++) { const t = start + (end - start) * i / nt, d = new Date(t); g += `<text x="${x(t)}" y="${H - 6}" font-size="10" text-anchor="${i === 0 ? "start" : i === nt ? "end" : "middle"}" fill="#6B7280">${oreFiume > 48 ? d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric" }) : d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</text>`; }
  const th = (v, c, l) => v > mx ? "" : `<line x1="${L0}" x2="${W - R0}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${W - R0 - 2}" y="${y(v) - 4}" font-size="10" text-anchor="end" fill="${c}">${l} ${nf(v)} m</text>`;
  g += th(o, "#5A6B7A", "1ª soglia") + th(r, "#4C338C", "2ª soglia");
  const line = pts.map((p, i) => (i ? "L" : "M") + x(p[0].getTime()).toFixed(1) + " " + y(p[1]).toFixed(1)).join(" ");
  const last = pts[pts.length - 1];
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Livello del Letimbro a Santuario, ultime ${oreFiume} ore">${g}<path d="${line} L${x(last[0].getTime()).toFixed(1)} ${H - B0} L${x(pts[0][0].getTime()).toFixed(1)} ${H - B0} Z" fill="#CFE3EA" opacity=".7"/><path d="${line}" fill="none" stroke="#1B6E8C" stroke-width="2"/><circle cx="${x(last[0].getTime())}" cy="${y(last[1])}" r="4" fill="#1B6E8C"/></svg>`;
}
let pioggia = null;
async function caricaPioggia() {
  const b = $("#pi-b"); if (!b) return;
  try { pioggia = pioggia || await pioggiaDati(); } catch (e) { b.innerHTML = `<span class="hint">Dati non disponibili al momento.</span>`; return; }
  if (!$("#pi-b")) return;
  if (!pioggia.length) { b.innerHTML = `<span class="hint">Dati non disponibili al momento.</span>`; return; }
  const K = [["d15", "15 min", "negli ultimi 15 minuti"], ["h1", "1 ora", "nell'ultima ora"], ["h3", "3 ore", "nelle ultime 3 ore"], ["h6", "6 ore", "nelle ultime 6 ore"], ["h12", "12 ore", "nelle ultime 12 ore"], ["h24", "24 ore", "nelle ultime 24 ore"], ["h36", "36 ore", "nelle ultime 36 ore"]];
  const k = chiavePioggia, lab = K.find(x => x[0] === k)[2], vals = pioggia.map(s => s[k] || 0), max = Math.max(...vals), top = pioggia[vals.indexOf(max)], scale = Math.max(max, k === "d15" ? 2 : k === "h1" ? 5 : 10);
  const ts = pioggia.reduce((a, s) => s.ts > a ? s.ts : a, "");
  b.innerHTML = `<div style="display:grid;gap:10px"><b style="font-size:14px">${max > 0 ? `Massimo ${lab}: ${nf(max, 1)} mm a ${esc(top.name)}.` : `Nessuna pioggia registrata ${lab}.`}</b>
    <div class="tabs r" role="group" aria-label="Periodo">${K.map(([kk, l]) => `<button type="button" class="chip" data-k="${kk}" aria-pressed="${kk === k}">${l}</button>`).join("")}</div>
    ${pioggia.map(s => `<div class="prow"><div class="t"><span><b style="font-size:14px">${esc(s.name)}</b><span class="hint" style="display:block">${esc(s.quota)} m s.l.m.</span></span><b>${nf(s[k], 1)} mm</b></div><div class="bar"><i style="width:${((s[k] || 0) / scale * 100).toFixed(1)}%"></i></div></div>`).join("")}
    ${eta(ts) > FERMO_MIN * 60000 ? `<div class="note w">${ic("info")}<span>Dati della pioggia fermi da ${esc(durata(eta(ts)))}: i pluviometri non trasmettono.</span></div>` : ""}
    <span class="hint">Pioggia cumulata in millimetri${ts ? ", ultimo dato " + esc(new Date(ts).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : ""}. Dati OMIRL – Regione Liguria, non validati.</span></div>`;
  $$("[data-k]", b).forEach(x => x.onclick = () => { chiavePioggia = x.dataset.k; caricaPioggia(); });
}

/* aggiornamento automatico dell'allerta ogni 10 minuti, con l'app aperta in Home, Allerta o Avvisi */
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  const h = location.hash.replace("#", "").split("/")[0] || "home";
  if (h === "home" && $("#strip")) { cacheAl = null; striscia(); }
  else if (h === "allerta" && $("#al-b")) { fiume = null; pioggia = null; caricaAllerta(true); }
}, AGG_MIN * 60000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && cacheAlT && Date.now() - cacheAlT > AGG_MIN * 60000 && $("#strip")) striscia(); });

/* La segnalazione delle criticità esiste solo nell'App Cittadino Sperimentale. */

/* ---------------- percorsi ---------------- */
let HASH = "";
function go(h) { h = String(h || "").replace(/^#/, ""); if (PORT) { HASH = h; route(); window.scrollTo(0, 0); } else location.hash = "#" + h; }
/* ---------------- QR (codifica byte, correzione M), sul telefono: nessun dato esce dall'app ----------------
   Riduzione dell'algoritmo pubblico di Project Nayuki (licenza MIT). */
const QR = (() => {
  const ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  const BLK = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  const raw = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const dataCw = (v) => Math.floor(raw(v) / 8) - ECC[v] * BLK[v];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; };
  const divisor = (d) => { const r = new Array(d).fill(0); r[d - 1] = 1; let root = 1; for (let i = 0; i < d; i++) { for (let j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 0x02); } return r; };
  const remainder = (data, div) => { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
  const align = (v) => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6]; for (let p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p); return out; };
  function make(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let v = 1; for (; v <= 40; v++) { const cc = v < 10 ? 8 : 16; if (4 + cc + bytes.length * 8 <= dataCw(v) * 8) break; }
    if (v > 40) throw new Error("Testo troppo lungo per il QR");
    const bits = []; const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const cap = dataCw(v) * 8; put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let p = 0xEC; bits.length < cap; p ^= 0xEC ^ 0x11) put(p, 8);
    const dat = []; for (let i = 0; i < bits.length; i += 8) dat.push(bits.slice(i, i + 8).reduce((a, b) => a << 1 | b, 0));
    const nb = BLK[v], ec = ECC[v], rw = Math.floor(raw(v) / 8), ns = nb - rw % nb, sl = Math.floor(rw / nb), dv = divisor(ec), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = dat.slice(k, k + sl - ec + (i < ns ? 0 : 1)); k += d.length; const e = remainder(d, dv); if (i < ns) d.push(0); blocks.push(d.concat(e)); }
    const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== sl - ec || j >= ns) all.push(b[i]); });
    const S = v * 4 + 17, m = [...Array(S)].map(() => new Array(S).fill(false)), fn = [...Array(S)].map(() => new Array(S).fill(false));
    const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
    for (let i = 0; i < S; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < S && yy >= 0 && yy < S) set(xx, yy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(S - 4, 3); finder(3, S - 4);
    const ap = align(v), na = ap.length;
    for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
    const fmt = (mask) => { const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412;   // livello M = 00
      for (let i = 0; i <= 5; i++) set(8, i, ((b >>> i) & 1) === 1); set(8, 7, ((b >>> 6) & 1) === 1); set(8, 8, ((b >>> 7) & 1) === 1); set(7, 8, ((b >>> 8) & 1) === 1);
      for (let i = 9; i < 15; i++) set(14 - i, 8, ((b >>> i) & 1) === 1);
      for (let i = 0; i < 8; i++) set(S - 1 - i, 8, ((b >>> i) & 1) === 1); for (let i = 8; i < 15; i++) set(8, S - 15 + i, ((b >>> i) & 1) === 1); set(8, S - 8, true); };
    fmt(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) { const bt = ((b >>> i) & 1) === 1, a = S - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bt); set(c, a, bt); } }
    let i = 0;
    for (let right = S - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
      for (let vert = 0; vert < S; vert++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? S - 1 - vert : vert;
        if (!fn[y][x] && i < all.length * 8) { m[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
    const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
    const applica = (k) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!fn[y][x] && MASK[k](x, y) === 0) m[y][x] = !m[y][x]; };
    const penalita = () => { let p = 0;
      const linee = (get) => { for (let a = 0; a < S; a++) { let run = 1; for (let b = 1; b <= S; b++) { if (b < S && get(a, b) === get(a, b - 1)) run++; else { if (run >= 5) p += run - 2; run = 1; } }
        for (let b = 0; b + 10 < S + 4; b++) { const seq = [1, 0, 1, 1, 1, 0, 1].map(Boolean); const w = (k) => k < 0 || k >= S ? false : get(a, k);
          let ok = true; for (let k = 0; k < 7; k++) if (w(b + k) !== seq[k]) { ok = false; break; }
          if (ok && ((!w(b - 1) && !w(b - 2) && !w(b - 3) && !w(b - 4)) || (!w(b + 7) && !w(b + 8) && !w(b + 9) && !w(b + 10)))) p += 40; } } };
      linee((a, b) => m[a][b]); linee((a, b) => m[b][a]);
      for (let y = 0; y < S - 1; y++) for (let x = 0; x < S - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
      let dk = 0; m.forEach(r => r.forEach(c => { if (c) dk++; })); p += (Math.ceil(Math.abs(dk * 20 - S * S * 10) / (S * S)) - 1) * 10; return p; };
    let best = 0, min = Infinity;
    for (let k = 0; k < 8; k++) { applica(k); fmt(k); const p = penalita(); if (p < min) { min = p; best = k; } applica(k); }
    applica(best); fmt(best);
    return m;
  }
  function svg(text, px = 6) {
    const m = make(text), S = m.length, q = 4, n = S + q * 2; let d = "";
    m.forEach((r, y) => r.forEach((c, x) => { if (c) d += `M${x + q} ${y + q}h1v1h-1z`; }));
    return `<svg viewBox="0 0 ${n} ${n}" width="${n * px}" height="${n * px}" shape-rendering="crispEdges" role="img" aria-label="Codice QR"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#101623"/></svg>`;
  }
  return { make, svg };
})();

/* ================= 1.7 TESSERE nell'App Cittadino (grafica Figma: «Le mie tessere», sezioni 1, 5, 6 e 8) =================
   Inserito in tutte le costruzioni dell'App Cittadino (non nel Portale, dove le pagine non si aprono).
   Tessera aderente e tessera volontario: si aggiungono con il codice di attivazione (azione pubblica «tessera_attiva»),
   si mostrano con il QR, si possono cancellare. La tessera aderente per ora non dà altre funzioni nell'app; la tessera
   volontario apre la pagina «Volontari dell'Albo», dove si risponde agli avvisi del Comitato con la disponibilità e un testo. */
const LOGO_B = "logo-bianco.png";
/* ---------- pezzi comuni (stile Figma) ---------- */
/* pagina: g = fondo grigio (#F6F7F9) come le voci del menu, altrimenti bianco come i passaggi */
let NAVF = (on) => nav(on === "#tessere" ? "#profilo" : on), TES_BACK = "#profilo";      // il Prototipo usa il suo menu
const pagina = (corpo, navOn, g) => { app.innerHTML = `<main class="scr ps${g ? " g" : ""}"><div class="pc">${corpo}</div>${navOn === false ? "" : NAVF(navOn)}</main>`; window.scrollTo(0, 0); };
const titolo = (t, s) => `<div class="pzh"><h1>${esc(t)}</h1>${s ? `<p>${esc(s)}</p>` : ""}</div>`;
const testata = (t, s, back) => `<div class="pzt"><a class="pbk" href="${back}" aria-label="Indietro">${ic("back")}</a><div><h1>${esc(t)}</h1>${s ? `<p>${esc(s)}</p>` : ""}</div></div>`;
const sez = (t) => `<h2 class="psz">${esc(t)}</h2>`;
const nota = (t, tono) => `<div class="pno${tono ? " " + tono : ""}">${t}</div>`;
/* righe: { h: href | b: id pulsante, i: icona, bg/col: colori dell'icona, t, s, rosso, chev } */
function righe(L) {
  return `<div class="prc">${L.map(r => {
    const tag = r.h ? `a href="${r.h}"` : r.b ? `button type="button" id="${r.b}"` : `div style="cursor:default"`, fine = r.h ? "a" : r.b ? "button" : "div";
    return `<${tag} class="prr"><span class="pri" style="${r.sw ? "background:none;" : r.bg ? "background:" + r.bg + ";" : ""}${r.col ? "color:" + r.col : ""}">${r.sw ? `<i style="background:${r.sw}"></i>` : ic(r.i)}</span><span class="prt"><b${r.rosso ? ' class="ro"' : ""}>${esc(r.t)}</b>${r.s ? `<small>${esc(r.s)}</small>` : ""}</span>${r.pill || ""}${r.chev === false ? "" : ic("next", "prch")}</${fine}>`;
  }).join("")}</div>`;
}
const pill = (t, tono) => `<span class="ppl ${tono || ""}">${esc(t)}</span>`;
const dati = (L) => `<div class="pdt">${L.filter(r => r[1] !== "" && r[1] != null).map(([k, v, raw]) => `<div><span>${esc(k)}</span>${raw ? v : `<b>${esc(v)}</b>`}</div>`).join("")}</div>`;
const ricevuta = (L) => `<div class="prv">${L.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>`;
const pFatto = (t, s, grigio) => `<div class="pok"><span class="pokc${grigio ? " gr" : ""}"><i>${ic("check")}</i></span><h1>${esc(t)}</h1>${s ? `<p>${esc(s)}</p>` : ""}</div>`;
const dIt = (d) => { const s = String(d || ""); const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + "/" + m[2] + "/" + m[1] : s.slice(0, 10); };
const pOra = () => new Date().toLocaleString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", " ·");
const profilo = () => ls.get("profilo", {}) || {};

/* ---------- tessere sul telefono ---------- */
function telefonoId() { let d = ls.get("telefono", ""); if (!d) { const a = new Uint8Array(16); crypto.getRandomValues(a); d = "T" + Array.from(a, b => b.toString(16).padStart(2, "0")).join(""); ls.set("telefono", d); } return d; }
const tessere = () => ls.get("tessere", []) || [];
const salvaTessere = (l) => ls.set("tessere", l);
const attiva = (t) => t && (t.stato === "Attiva" || t.stato === "Cancellazione richiesta");
const tesAderente = () => tessere().find(t => t.tipo === "aderente" && attiva(t));
async function pubblica(azione, dati) {
  if (!API) throw new Error("Indirizzo dell'archivio mancante in config.js.");
  let r;
  try { r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action: azione, telefono: telefonoId() }, dati)) }).then(x => x.json()); }
  catch (e) { const x = new Error("Connessione non disponibile: riprova quando sei in rete."); x.rete = true; throw x; }
  if (!r || !r.ok) throw new Error((r && r.error) || "L'archivio non ha accettato la richiesta.");
  return r;
}
async function aggiornaTessere() {
  const l = tessere(); let cambio = false;
  for (const t of l) { try { const r = await pubblica("tessera_stato", { codice: t.codice }); if (r.tessera.stato !== t.stato || r.tessera.qr !== t.qr) { Object.assign(t, r.tessera); cambio = true; } } catch (e) { } }
  if (cambio) salvaTessere(l);
  return cambio;
}
const TT = { aderente: { k: "ADERENTE", c: "ade", tit: "Tessera aderente", sw: "#8B1E1E", sub: "Assemblee, sportello e consultazioni", grande: "TESSERA ADERENTE" },
             volontario: { k: "VOLONTARIO", c: "vol", tit: "Tessera volontario", sw: "#0B4D2E", sub: "Attività dell'Albo dei Volontari", grande: "TESSERA VOLONTARIO" },
             esterno: { k: "ESTERNO", c: "est", tit: "Tessera partecipante esterno", sw: "#4B2E6B", sub: "Solo per i Tavoli tematici", grande: "PARTECIPANTE ESTERNO" } };
const tt = (t) => TT[t.tipo] || TT.aderente;
/* tessera «mini» 343×215 (Figma: Tessera/Aderente – mini, Tessera/Volontario – mini) */
function carta(t, extra) {
  const T = tt(t), chiusa = !attiva(t);
  const riga = t.tipo === "volontario" ? "Albo dei Volontari · nell'Albo dal " + dIt(t.dal) : t.tipo === "esterno" ? (t.ruolo ? t.ruolo + " · " : "") + "Tavoli tematici dal " + dIt(t.dal) : (t.zona ? "Zona " + t.zona + " · " : "") + "aderente dal " + dIt(t.dal);
  return `<div class="tc ${T.c}${chiusa ? " chiusa" : ""}${extra ? " " + extra : ""}"><i class="tc-l"></i><i class="tc-g"></i>
    <img class="tc-logo" src="${LOGO_B}" alt=""><span class="tc-k1">COMITATO TERRITORIALE</span><span class="tc-k2">Lavagnola &amp; limitrofi · Savona</span>
    <span class="tc-tipo">${T.k}</span><b class="tc-cod">${esc(t.codice)}</b><span class="tc-n">${esc(t.nome)}</span><span class="tc-s">${esc(riga)}</span>
    ${chiusa ? `<span class="tc-st">${esc(t.stato)}</span>` : ""}</div>`;
}
/* tessera grande con QR (Figma: Tessera/Aderente – dettaglio con QR) */
function cartaQr(t) {
  const T = tt(t);
  return `<div class="tq ${T.c}"><i class="tc-l"></i><i class="tc-g"></i><i class="tq-n nl"></i><i class="tq-n nr"></i>
    <div class="tq-h"><img src="${LOGO_B}" alt=""><span><b>COMITATO TERRITORIALE</b><small>Lavagnola – Santuario – Montemoro<br>Cantagalletto – Marmorassi · Savona</small></span></div>
    <h2>${T.grande}</h2>
    <div class="tq-r"><div><small>NOME</small><b>${esc(t.nome)}</b></div><div class="dx"><small>${t.tipo === "esterno" ? "ENTE" : "ZONA"}</small><b>${esc((t.tipo === "esterno" ? t.ruolo : t.zona) || "—")}</b></div></div>
    <div class="tq-r"><div><small>CODICE</small><b>${esc(t.codice)}</b></div></div>
    <div class="tq-r"><div><small>${t.tipo === "volontario" ? "NELL'ALBO DAL" : t.tipo === "esterno" ? "AI TAVOLI DAL" : "ADERENTE DAL"}</small><b>${esc(dIt(t.dal))}</b></div><div class="dx"><small>STATO</small><b>${esc(t.stato)}</b></div></div>
    <p>${t.tipo === "volontario" ? "Mostra il QR al referente dell'attività." : t.tipo === "esterno" ? "Mostra il QR al Referente del Tavolo." : "Mostra il QR allo sportello, in assemblea e al ritiro delle schede."} Il codice non contiene dati personali.</p>
    <div class="tq-qr">${t.qr ? QR.svg(t.qr, 4) : ""}</div></div>`;
}

/* 2.14 / 1.9 · Profilo: le tessere aggiunte come in un portafoglio, una dietro l'altra; quella davanti si vede intera */
const inOrdine = () => tessere().map((t, i) => [t, i]).sort((a, b) => (attiva(a[0]) - attiva(b[0])) || ((a[0].tipo === "aderente") - (b[0].tipo === "aderente")));
const pila = (cl) => `<div class="tstack ${cl || ""}">${inOrdine().map(([t, i]) => `<a href="#tessera/${i}" aria-label="${esc(tt(t).tit)}, codice ${esc(t.codice)}">${carta(t)}</a>`).join("")}</div>`;
function portafoglio() {
  const n = tessere().length;
  return `<section class="waf" id="tes-sec"><div class="waf-h"><h3>Le mie tessere</h3>${n ? `<a href="#tessera-aggiungi">${ic("plus")} Aggiungi</a>` : ""}</div>
    ${n ? pila("wal") + `<p class="waf-p">Tocca una tessera per aprirla e mostrare il QR.</p>`
      : `<div class="waf-v"><p>Se sei aderente, volontario dell'Albo o partecipante esterno, aggiungi qui la tessera con il codice di attivazione che ti ha dato il Comitato. Con la tessera in Home compare «Attività Comitato».</p><a class="btn p" href="#tessera-aggiungi">${ic("plus")} Aggiungi una tessera</a></div>`}</section>`;
}

/* ================= P1 · Le mie tessere / A2 vuoto ================= */
function scrTessere() {
  const l = tessere();
  if (!l.length) {
    pagina(`${testata("Le mie tessere", "Tessere", TES_BACK)}
      <div class="pvu tr"><span class="rs">${ic("adesione")}</span><b>Non hai ancora una tessera</b><p>La tessera del Comitato vive in questa app e funziona anche senza rete.</p></div>
      <a class="pbt pb" href="#tessera-aggiungi">Scrivi il codice</a>
      ${sez("Dove trovo il codice di attivazione?")}
      ${righe([{ i: "doc", bg: "#F6F7F9", col: "#101623", t: "Sulla ricevuta di adesione", s: "Consegnata allo sportello o arrivata via e-mail", chev: false }, { i: "volontari", bg: "#F6F7F9", col: "#101623", t: "Volontari dell'Albo", s: "Codice di attivazione nella conferma di iscrizione all'Albo", chev: false }])}`, "#tessere");
    return;
  }
  pagina(`${testata("Le mie tessere", "Tessere", TES_BACK)}
    ${pila()}
    ${righe(l.map((t, i) => ({ h: "#tessera/" + i, sw: tt(t).sw, t: tt(t).tit, s: attiva(t) ? (t.stato === "Attiva" ? tt(t).sub : "Cancellazione richiesta") : t.stato })))}
    <a class="pbt po" href="#tessera-aggiungi">Aggiungi una tessera</a>
    ${nota("Le tessere non scadono: valgono finché resti iscritta/o. Funzionano anche senza rete.")}`, "#tessere");
  aggiornaTessere().then(c => { if (c && location.hash === "#tessere") scrTessere(); });
}

/* ================= P2 / P3 · Tessera ================= */
function scrTessera(i) {
  const l = tessere(), t = l[+i]; if (!t) { location.hash = "#tessere"; return; }
  const T = tt(t), vol = t.tipo === "volontario", est = t.tipo === "esterno", ok = attiva(t);
  const stato = t.stato === "Attiva" ? pill("Attiva", "v") : t.stato === "Cancellazione richiesta" ? pill("Cancellazione richiesta", "a") : pill(t.stato, "r");
  pagina(`${testata(T.tit, "Comitato Lavagnola & limitrofi", "#tessere")}
    ${carta(t)}
    ${ok ? `<div class="pzq"><p>${est ? "Mostra questo codice al Referente del Tavolo" : vol ? "Mostra questo codice al referente dell'attività" : "Mostra questo codice allo sportello, in assemblea e al ritiro delle schede"}</p>
      <div class="pzq-c">${t.qr ? QR.svg(t.qr, 4) : ""}</div><b>${esc(t.codice)}</b><a class="pbt ps" href="#tessera-qr/${i}">Schermo intero</a></div>`
      : `<div class="prev"><b>Tessera ${esc(String(t.stato).toLowerCase())}</b><p>${t.stato === "Revocata" ? "Il Direttivo ha revocato la tessera. Il QR non è più valido." : "La tessera non è più valida e il QR non funziona più."}</p><small>Se pensi sia un errore, scrivi al Comitato.</small></div>`}
    ${sez("Dati della tessera")}
    ${dati([["Intestataria/o", t.nome], ["Tipo", est ? "Partecipante esterno ai Tavoli tematici" : vol ? "Albo dei Volontari" : "Aderente al Comitato"], ["Zona", t.zona], ["Ente o competenza", est ? t.ruolo : ""], [est ? "Ai Tavoli dal" : vol ? "Nell'Albo dal" : "Aderente dal", dIt(t.dal)], ["Stato", stato, true], ["Validità", ok ? (est ? "Finché partecipi ai Tavoli" : vol ? "Finché resti nell'Albo" : "Finché resti iscritta/o") : "Tessera non più valida"]])}
    ${t.stato === "Cancellazione richiesta" ? nota("Hai chiesto la cancellazione: il Segretario la registra e ti scrive. Fino ad allora la tessera resta valida.", "am") : nota(est ? "Vale solo per i Tavoli tematici, con funzione consultiva: non dà diritto di voto." : vol ? "Non dà diritto di voto. I minorenni partecipano alle attività con un adulto di riferimento." : "Con questa tessera partecipi e voti in assemblea e nelle consultazioni degli aderenti.")}
    ${sez("Azioni")}
    ${t.stato === "Attiva" ? righe([{ h: "#attivita", i: "tavoli", t: "Attività Comitato", s: est ? "I tuoi Tavoli tematici e le riunioni" : "Volontari e Tavoli tematici" }, vol ? { h: "#volontari", i: "cal", t: "Attività e comunicazioni", s: "Gli avvisi del Comitato per i volontari" } : null, vol ? { h: "#modulo/albo", i: "volontari", bg: "#F6F7F9", col: "#101623", t: "Cambia le mie disponibilità", s: "Ambiti, giorni e zona" } : null,
        { h: "#lascia/" + i, i: "close", bg: "#FEF2F2", col: "#C0262D", rosso: true, t: est ? "Esci dai Tavoli tematici" : vol ? "Cancella l'iscrizione all'Albo" : "Cancella la mia adesione", s: vol || est ? "In ogni momento, con effetto immediato" : "Recesso dal Comitato, in ogni momento" }].filter(Boolean))
      : righe([{ b: "t-tog", i: "close", bg: "#F6F7F9", col: "#101623", t: "Togli la tessera da questo telefono", s: "Resta nell'archivio del Comitato" }])}`, "#tessere", true);
  const tg = $("#t-tog"); if (tg) tg.onclick = () => { salvaTessere(l.filter((_, j) => j !== +i)); location.hash = "#tessere"; };
  if (navigator.onLine) pubblica("tessera_stato", { codice: t.codice }).then(r => { if (r.tessera.stato !== t.stato) { Object.assign(t, r.tessera); salvaTessere(l); if (location.hash === "#tessera/" + i) scrTessera(i); } }).catch(() => { });
}
/* P4 / P5 · QR a schermo intero */
function scrTesseraQr(i) {
  const t = tessere()[+i]; if (!t || !attiva(t)) { location.hash = "#tessere"; return; }
  app.innerHTML = `<main class="scr pqf"><div class="pc"><a class="pqf-x" href="#tessera/${i}">Chiudi</a>${cartaQr(t)}<p class="pqf-l">${ic("info")} Luminosità al massimo finché resti qui</p></div></main>`;
  window.scrollTo(0, 0);
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").catch(() => { }); } catch (e) { }
}

/* ================= A3–A7 · Attiva la tessera ================= */
let ATT = null;   // { codice, tessera, errore }
function scrTesseraAggiungi() {
  pagina(`${testata("Attiva la tessera", "Passo 1 di 3 · codice", tessere().length ? "#tessere" : "#tessere")}
    <label class="pcl">Codice di attivazione<input class="pcode" id="att" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" maxlength="14" value="${esc(ATT && ATT.codice || "")}"></label>
    <p class="perr" id="att-e" ${ATT && ATT.errore ? "" : "hidden"}>${esc(ATT && ATT.errore || "")}</p>
    <p class="phint">Lo trovi sulla ricevuta: 12 lettere e numeri. Non è il codice della tessera (LAV-…, VOL-… o EST-…), che invece si mostra a schermo.</p>
    <button type="button" class="pbt pb" id="att-ok" disabled>Continua</button>
    ${ATT && ATT.errore ? `<a class="pbt ps" href="#profilo/aiuto">Chiedi aiuto allo sportello</a>${nota("Dopo troppi tentativi sbagliati l'attivazione si blocca per qualche minuto.", "am")}` : ""}`, false);
  const inp = $("#att"), b = $("#att-ok");
  const fmt = () => { const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12); inp.value = v.replace(/(.{4})(?=.)/g, "$1-"); b.disabled = v.length !== 12; inp.classList.toggle("ko", !!(ATT && ATT.errore)); };
  inp.oninput = () => { if (ATT) ATT.errore = ""; $("#att-e").hidden = true; inp.classList.remove("ko"); fmt(); };
  fmt(); inp.focus();
  b.onclick = () => { ATT = { codice: inp.value, tessera: null, errore: "" }; scrControllo(); };
}
async function scrControllo() {
  const step = (s, t) => `<div class="pst ${s}"><i>${s === "ok" ? "✓" : s === "on" ? "…" : ""}</i><span>${esc(t)}</span></div>`;
  const disegna = (a, b) => pagina(`${testata("Attiva la tessera", "Passo 2 di 3 · controllo", "#tessera-aggiungi")}
    <div class="pchk"><span class="spin2"></span><h1>Sto controllando il codice…</h1><p>Ci vogliono pochi secondi.</p></div>
    <div class="pstl">${step(a, "Codice di attivazione valido")}${step(b, "Confronto con i tuoi dati salvati")}${step("", "Salvataggio della tessera sul telefono")}</div>
    ${nota("Il codice di attivazione viene controllato dall'archivio del Comitato: i dati del tuo profilo restano su questo telefono.")}`, false);
  disegna("on", "");
  try {
    const r = await pubblica("tessera_attiva", { attivazione: ATT.codice.replace(/-/g, "") });
    ATT.tessera = r.tessera; disegna("ok", "on");
    setTimeout(scrConfermaDati, 900);
  } catch (e) { ATT.errore = e.message; location.hash === "#tessera-aggiungi" ? scrTesseraAggiungi() : (location.hash = "#tessera-aggiungi"); }
}
function scrConfermaDati() {
  const t = ATT && ATT.tessera; if (!t) { location.hash = "#tessera-aggiungi"; return; }
  const p = profilo(), norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
  const coincide = p.nome && norm(p.nome) === norm(t.nome);
  pagina(`${testata("Attiva la tessera", "Passo 3 di 3 · conferma", "#tessera-aggiungi")}
    <label class="pcl">Tessera trovata<span class="pcode si">${esc(t.codice)}</span></label>
    ${sez("Controllo con i tuoi dati")}
    ${righe([{ i: "user", t: "Nome e cognome", s: t.nome, chev: false, b: "c1", pill: coincide ? pill("coincide", "v") : pill(p.nome ? "diverso" : "da controllare", "a") },
      { i: "loc", t: t.tipo === "esterno" ? "Ente o competenza" : "Zona", s: (t.tipo === "esterno" ? t.ruolo : t.zona) || "—", chev: false, b: "c2", pill: pill("dalla tessera", "g") },
      { i: "tessera", t: tt(t).tit, s: (t.tipo === "volontario" ? "Nell'Albo dal " : t.tipo === "esterno" ? "Tavoli tematici dal " : "Aderente dal ") + dIt(t.dal), chev: false, b: "c3" }])}
    ${nota("La tessera è collegata solo a questo telefono. I tuoi dati restano qui: al Comitato non arrivano.", "vd")}
    <button type="button" class="pbt pb" id="c-si">Salva la tessera</button>
    <button type="button" class="pbt ps" id="c-no">Non sono io / annulla</button>`, false);
  $("#c-si").onclick = () => { const l = tessere().filter(x => x.codice !== t.codice); l.push(t); salvaTessere(l); scrPronta(l.length - 1); };
  $("#c-no").onclick = () => { const o = modale(`<h2>Non è la tua tessera?</h2><p class="sub">La tessera non viene salvata su questo telefono. Il codice di attivazione però è già stato usato: avvisa il Comitato, che ti darà un nuovo codice.</p><a class="pbt pb" href="mailto:${EMAIL}?subject=Tessera%20${encodeURIComponent(t.codice)}">Scrivi al Comitato</a><button type="button" class="pbt ps" id="nn">Chiudi</button>`);
    o.querySelector("#nn").onclick = () => { chiudiModale(); ATT = null; location.hash = "#tessere"; }; };
}
function scrPronta(i) {
  const t = tessere()[i]; ATT = null;
  const vol = t && t.tipo === "volontario";
  pagina(`${pFatto("La tua tessera è pronta", TES_BACK === "#profilo" ? "Da adesso in Home trovi «Attività Comitato»: " + (vol ? "le attività dei volontari e i Tavoli tematici." : "i Tavoli tematici, con referenti e riunioni.") : TES_BACK === "#home" ? "La trovi nella voce Tessere del menu." : "La trovi nel Profilo, in «Le mie tessere».")}${carta(t)}
    ${vol ? `<a class="pbt pb" href="#volontari">Apri la pagina dei volontari</a><a class="pbt ps" href="#tessera/${i}">Vedi la tessera</a>` : `<a class="pbt pb" href="#attivita">Apri Attività Comitato</a><a class="pbt ps" href="#tessera/${i}">Vedi la tessera</a>`}`, "#tessere");
}

/* ================= E2–E4 / F2–F3 · Cancellazione ================= */
function scrLascia(i) {
  const t = tessere()[+i]; if (!t || t.stato !== "Attiva") { location.hash = "#tessere"; return; }
  const est = t.tipo === "esterno", vol = t.tipo === "volontario" || est;                       // l'uscita di volontari ed esterni è immediata
  const voci = est ? [["x", "Non partecipi più alle riunioni dei Tavoli tematici"], ["x", "La tessera " + t.codice + " viene disattivata subito"], ["v", "Le altre tessere, se ne hai, restano attive"], ["v", "Puoi chiedere di partecipare di nuovo quando vuoi"]] : vol ? [["x", "Non ricevi più gli inviti alle attività di volontariato"], ["x", "La tessera " + t.codice + " viene disattivata subito"], ["v", "La tessera aderente, se ce l'hai, resta attiva"], ["v", "Puoi chiedere l'attestato delle attività svolte"], ["v", "Puoi iscriverti di nuovo quando vuoi"]]
    : [["x", "Non voti più in assemblea e nelle consultazioni degli aderenti"], ["x", "Esci dall'elenco degli aderenti: la tessera " + t.codice + " viene disattivata"], ["v", "La tessera volontario, se ce l'hai, resta attiva"], ["v", "Le segnalazioni e le proposte che hai inviato restano"], ["v", "Puoi aderire di nuovo quando vuoi"]];
  const MOT = ["Cambio zona", "Poco tempo", "Non mi interessa più", "Altro"];
  pagina(`${testata(est ? "Lasciare i Tavoli" : vol ? "Lasciare l'Albo" : "Lasciare il Comitato", est ? "Partecipante esterno" : vol ? "Albo dei Volontari" : "Cancellazione dell'adesione", "#tessera/" + i)}
    <div class="plh"><span>${ic(vol ? "volontari" : "adesione")}</span><h1>${est ? "Vuoi uscire dai Tavoli tematici?" : vol ? "Vuoi cancellarti dall'Albo?" : "Vuoi cancellare la tua adesione?"}</h1><p>Puoi farlo in ogni momento. Ecco cosa cambia:</p></div>
    <div class="pcs">${voci.map(([k, v]) => `<div><i class="${k}">${k === "x" ? "✕" : "✓"}</i><span>${esc(v)}</span></div>`).join("")}</div>
    <div><p class="pcl" style="margin:0 0 8px">Vuoi dirci perché? (facoltativo)</p><div class="pch">${MOT.map(m => `<button type="button" aria-pressed="false">${m}</button>`).join("")}</div></div>
    <label class="pck"><input type="checkbox" id="lt"><i>✓</i><span>Ho letto cosa succede e voglio ${est ? "lasciare i Tavoli" : vol ? "lasciare l'Albo" : "lasciare il Comitato"}</span></label>
    <button type="button" class="pbt pd" id="l-ok" disabled>${est ? "Esci dai Tavoli tematici" : vol ? "Cancella l'iscrizione all'Albo" : "Continua"}</button>
    <a class="pbt ps" href="#tessera/${i}">${vol ? "Annulla" : "Annulla, resto aderente"}</a>`, false);
  let mot = "";
  $$(".pch button").forEach(b => b.onclick = () => { const on = b.getAttribute("aria-pressed") !== "true"; $$(".pch button").forEach(x => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", on ? "true" : "false"); mot = on ? b.textContent : ""; });
  $("#lt").onchange = () => { $("#l-ok").disabled = !$("#lt").checked; };
  const invia = async (btn) => {
    btn.disabled = true; btn.textContent = "Invio in corso…";
    try { const r = await pubblica("tessera_cancella", { codice: t.codice, motivo: mot }); const l = tessere(); Object.assign(l[+i], r.tessera); salvaTessere(l); ls.set("ultimaRicevuta", { i: +i, ric: r.ricevuta, t: pOra() }); chiudiModale(); location.hash = "#lasciato/" + i; }
    catch (e) { chiudiModale(); toast(e.rete ? "Senza rete: la richiesta non è partita. Riprova quando sei connessa/o." : e.message); const b = $("#l-ok"); if (b) { b.disabled = false; b.textContent = est ? "Esci dai Tavoli tematici" : vol ? "Cancella l'iscrizione all'Albo" : "Continua"; } }
  };
  $("#l-ok").onclick = () => {
    if (vol) { invia($("#l-ok")); return; }
    const o = modale(`<div class="pfg"><i class="pfg-m"></i><h2>Confermi la cancellazione?</h2>${ricevuta([["Adesione", "Comitato Lavagnola & limitrofi"], ["Tessera", t.codice], ["Aderente dal", dIt(t.dal)]])}
      <p>La richiesta arriva al Segretario, che ti toglie dall'elenco degli aderenti e ne informa il Comune.</p>
      <button type="button" class="pbt pd" id="e-si">Sì, cancella la mia adesione</button><button type="button" class="pbt ps" id="e-no">Annulla</button></div>`);
    o.classList.add("pfoglio"); o.querySelector("#e-no").onclick = chiudiModale; o.querySelector("#e-si").onclick = (e) => invia(e.target);
  };
}
function scrLasciato(i) {
  const t = tessere()[+i], r = ls.get("ultimaRicevuta", {}) || {}; if (!t) { location.hash = "#tessere"; return; }
  if (t.tipo === "esterno")
    pagina(`${pFatto("Non partecipi più ai Tavoli tematici", "Grazie per il contributo che hai dato.", true)}${ricevuta([["Chiusa il", r.t || pOra()], ["Ricevuta", r.ric || "—"], ["Tessera", t.codice + " · disattivata"]])}<a class="pbt pb" href="#tessere">Vai alle mie tessere</a>`, "#tessere");
  else if (t.tipo === "volontario")
    pagina(`${pFatto("Non sei più nell'Albo dei Volontari", "Grazie per l'aiuto che hai dato al quartiere.", true)}
      ${ricevuta([["Cancellata il", r.t || pOra()], ["Ricevuta", r.ric || "—"], ["Tessera", t.codice + " · disattivata"]])}
      <a class="pbt po" href="mailto:${EMAIL}?subject=Attestato%20attivit%C3%A0%20volontario%20${encodeURIComponent(t.codice)}">Chiedi l'attestato delle attività</a>
      <a class="pbt pb" href="#tessere">Vai alle mie tessere</a>`, "#tessere");
  else
    pagina(`${pFatto("Richiesta di cancellazione inviata", "Ti arriverà una conferma via e-mail quando il Segretario l'avrà registrata.", true)}
      ${ricevuta([["Numero", r.ric || "—"], ["Inviata il", r.t || pOra()], ["Tessera", t.codice], ["Stato", "In registrazione"]])}
      ${nota("Hai cambiato idea? Puoi aderire di nuovo in ogni momento con la dichiarazione di adesione.")}
      <a class="pbt pb" href="#tessere">Vai alle mie tessere</a>`, "#tessere");
}


/* 2.20 – Relazione di progetto: dalla pagina scritta dal Tavolo (relpagina.js) a Word e PDF, sul modello «Relazione» del Comitato.
   2.21: daPagina() legge titoli, sottotitoli, testo, elenchi, tabelle, note e foto; htmlScheda() prepara la pagina dai testi della scheda.
   Modello, caratteri e loghi arrivano dall'archivio (marchio): qui non c'è nessun dato del Comitato.
   Usa pdf-lib (PDFLib) e LETTERA (caratteri incorporati nel modello della lettera). Stesso file per Gestionale e App Direttivo.
   Non si inventa nulla: entrano solo le voci compilate. Restano fuori recapiti, elenco dei volontari e conflitti di interessi;
   chi non è del Direttivo è indicato con il ruolo («Volontario»), non con il nome. */
const RELPROG = (function () {
  const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  const iso = (s) => { s = String(s || ""); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return m[0]; m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""; };
  const dl = (s) => { const m = iso(s).match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${+m[3]} ${MESI[+m[2] - 1]} ${m[1]}` : String(s || ""); };
  const txt = (v) => (v && typeof v === "object" ? [].concat(v.sel || [], v.other ? [v.other] : []).join(", ") : String(v == null ? "" : v)).replace(/^'(?=[=+@-])/, "").replace(/\r/g, "").trim();
  const uno = (v) => v && typeof v === "object" ? String((v.sel || [])[0] || "") : String(v || "");
  const b64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const oggi = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const chi = (c) => c && c.tipo === "Direttivo" ? c.nome : (c && c.tipo) || "";

  /* ---------------- contenuto: capitoli con paragrafi, elenchi, tabelle e foto */
  function dati(p, o) {
    o = o || {}; const C = capitoli(p, o); return copertina(p, o, C);
  }
  function capitoli(p, o) {
    const v = p.valori || {}, C = [], cap = (t, ...b) => { b = b.flat().filter(Boolean); if (b.length) C.push({ t, b }); };
    const T = (t, k) => { const x = txt(v[k]); return x ? [{ h: t }, ...x.split(/\n+/).map(s => s.trim()).filter(Boolean).map(s => /^[-•–*]\s+/.test(s) ? { li: s.replace(/^[-•–*]\s+/, "") } : { p: s })] : []; };
    const R = (l, x) => (x = typeof x === "string" ? x : txt(x)) ? [l, x] : null, tab = (...r) => { r = r.filter(Boolean); return r.length ? { tab: r, w: [32, 68] } : null; };
    const tav = (p.tavoli || []).map(t => t.nome).join(", "), Q = p.decisioni && p.decisioni.length ? p.decisioni : uno(v.esito) ? [{ esito: uno(v.esito), data: v.appr_data, verbale: v.appr_verbale, motivo: txt(v.appr_modifiche) }] : [];
    cap("Premessa e obiettivi", T("Il problema", "problema"), T("L'obiettivo", "obiettivo"), T("Chi ne ha vantaggio", "beneficiari"));
    const luogo = [txt(v.luogo), p.zona ? "Zona: " + p.zona : ""].filter(Boolean);
    cap("L'intervento", luogo.length ? [{ h: "Dove" }, ...luogo.map(x => ({ p: x }))] : null, T("Che cosa si fa", "interventi"), T("Risultati attesi", "risultato_atteso"));
    cap("Persone e tempi", tab(R("Tavolo tematico", tav), R("Responsabile", p.resp), R("Vice responsabile", p.vice), R("Soggetti coinvolti", [txt(v.soggetti), txt(v.soggetti_det)].filter(Boolean).join(" – ")), R("Inizio previsto", v.data_inizio ? dl(v.data_inizio) : ""), R("Durata", v.durata)));
    const st = uno(v.strumento).replace(/\s*\(art\.[^)]*\)/g, "").replace(/\s*\(([^)]*)\)$/, ": $1");
    cap("Strumento e risorse", tab(R("Come si realizza", st), R("Ente", /^Tramite ente/.test(st) ? v.strumento_ente : ""), R("Richieste al Comune", v.beni), R("Spese da far autorizzare al Comune", v.spese_descr), R("Importo indicativo", txt(v.spese_importo) ? (/€|euro/i.test(txt(v.spese_importo)) ? "" : "€ ") + txt(v.spese_importo) : ""), R("Lettere ufficiali", v.lettere)));
    const L = uno(v.sic_lavori), as = uno(v.sic_ass);
    cap("Sicurezza", tab(R("Lavori pratici sul posto", L), L === "Sì" ? R("Assicurazione", as ? (as === "Sì" ? "Sì" + (txt(v.sic_ass_estremi) ? ": " + txt(v.sic_ass_estremi) : "") : "Non ancora: i lavori pratici non possono partire") : "") : null, L === "Sì" ? R("Elenco dei partecipanti al Comune", v.sic_elenco ? "Inviato il " + dl(v.sic_elenco) : "") : null, L === "Sì" ? R("Rischi", v.sic_rischi) : null, L === "Sì" ? R("Protezioni", v.dpi) : null, R("Partecipano minorenni", uno(v.minori))));
    const K = p.lista || []; cap("Attività", K.length ? { cap: ["Che cosa", "Chi", "Entro", "Stato"], tab: K.map(c => [c.testo, chi(c.chi), c.entro ? iso(c.entro).split("-").reverse().join("/") : "", c.fatto ? "Fatto il " + iso(c.fatto).split("-").reverse().join("/") : "Da fare"]), w: [40, 21, 17, 22] } : null);
    cap("Comunicazione e mantenimento", tab(R("Come si avvisano i cittadini", v.com), R("Prossimo aggiornamento al Direttivo", v.prossimo_aggiornamento ? dl(v.prossimo_aggiornamento) : "")), T("Chi se ne prende cura dopo", "mantenimento"));
    cap("Decisioni del Consiglio Direttivo", Q.length ? { cap: ["Seduta", "Verbale", "Decisione", "Indicazioni"], tab: Q.map(d => [dl(d.data), d.verbale ? "n. " + d.verbale : "", d.esito, d.motivo || ""]), w: [22, 14, 24, 40] } : null);
    cap("Risultati", T("Che cosa è stato fatto", "risultati"), tab(R("Volontari", v.n_volontari), R("Ore in tutto", v.ore), R("Consegnati il", v.chiusura_data ? dl(v.chiusura_data) : ""), R("Presa d'atto del Direttivo", v.presa_data ? dl(v.presa_data) + (v.presa_verbale ? ", verbale n. " + txt(v.presa_verbale) : "") : "")), T("Risposte del Comune o degli enti", "risposte"), T("Difficoltà e suggerimenti", "criticita"));
    if (o.diario) cap("Diario del progetto", (p.diario || []).filter(n => n.testo).slice().reverse().map(n => ({ rif: dl(n.quando) + ", " + (/^(Aderente|Volontario|Esterno)$/.test(n.come) ? n.come.toLowerCase() : n.autore), p: txt(n.testo) })));
    if ((o.foto || []).length) cap("Documentazione fotografica", o.foto.map((f, i) => ({ img: f, dida: `Foto ${i + 1}` + (f.data ? " – " + dl(f.data) : "") + (f.testo ? ". " + f.testo : "") })));
    return C;
  }
  /* i numeri li mette il documento; un capitolo senza titolo (testo prima del primo titolo) resta senza numero */
  function copertina(p, o, C) {
    let nc = 0; C.forEach(c => { let n = 0; c.n = c.t ? ++nc : 0; c.b.forEach(x => { if (x.h) x.n = c.n ? `${c.n}.${++n}` : ""; }); });
    const tav = (p.tavoli || []).map(t => t.nome).join(", "), d = oggi(), M = o.marchio || {}; return { titolo: txt(p.titolo), sotto: tav ? "Tavolo tematico " + tav : "", genere: "Relazione di progetto", nota: `(Scheda progetto ${p.id} – fase: ${p.fase})`, anno: d.slice(0, 4), rev: rev(p), data: dl(d), luogo: M.citta || "", cap: C, firma: p.resp || "", ruolo: p.resp ? "Responsabile del progetto" : "", id: p.id };
  }
  /* ---------------- 2.21 dalla pagina al documento: paragrafi con grassetto, corsivo e sottolineato */
  const pezzi = (e) => { const R = []; const giro = (n, f) => n.childNodes.forEach(c => { if (c.nodeType === 3) { const s = c.nodeValue.replace(/[\u00a0\s]+/g, " "); if (s) R.push(Object.assign({ s }, f)); } else if (c.nodeName === "BR") R.push(Object.assign({}, f, { s: "\n" })); else if (!/^(UL|OL)$/.test(c.nodeName)) giro(c, Object.assign({}, f, c.nodeName === "B" ? { b: 1 } : c.nodeName === "I" ? { i: 1 } : c.nodeName === "U" ? { u: 1 } : {})); }); giro(e, {});
    while (R.length && !R[R.length - 1].s.trim()) R.pop(); while (R.length && !R[0].s.trim()) R.shift(); return R; };
  const soloTesto = (e) => pezzi(e).map(r => r.s).join("").replace(/ *\n */g, "\n").trim();
  function daPagina(html, p, o) {
    o = o || {}; const C = [], F = o.foto || {}; let c = null, nf = 0; const metti = (x) => { if (!c) C.push(c = { t: "", b: [] }); c.b.push(x); };
    const senzaN = (s) => s.replace(/^\s*\d+(\.\d+)*[.)]?\s+(?=\S)/, "").replace(/\n/g, " ").trim();
    [...RELPAG.pulisci(html).children].forEach(e => { const t = e.nodeName;
      if (t === "H2") { const s = senzaN(soloTesto(e)); if (s) C.push(c = { t: s, b: [] }); } else if (t === "H3") { const s = senzaN(soloTesto(e)); if (s) metti({ h: s }); }
      else if (t === "UL" || t === "OL") { let k = 0; const giro = (l, liv) => [...l.children].forEach(li => { if (/^(UL|OL)$/.test(li.nodeName)) { giro(li, liv + 1); return; } const r = pezzi(li); if (r.length) metti({ li: r, seg: l.nodeName === "OL" ? ++k + "." : "–", liv }); [...li.children].filter(x => /^(UL|OL)$/.test(x.nodeName)).forEach(x => giro(x, liv + 1)); }); giro(e, 0); }
      else if (t === "TABLE") { const R = [...e.rows].map(r => [...r.cells].map(soloTesto)).filter(r => r.some(Boolean)); if (!R.length) return; const n = Math.max(...R.map(r => r.length)), testa = e.rows[0].cells[0].nodeName === "TH"; R.forEach(r => { while (r.length < n) r.push(""); });
        const w = Array.from({ length: n }, (x, i) => Math.min(60, Math.max(9, ...R.map(r => Math.max(...r[i].split("\n").map(s => s.length)), 0)))), tot = w.reduce((a, b) => a + b, 0), kv = e.classList.contains("kv") && n === 2, mi = Array.from({ length: n }, (x, i) => Math.min(100 / n, 3 + 1.4 * Math.max(...R.map(r => Math.max(...r[i].split(/\s+/).map(q => q.length)))))), pc = w.map(x => x / tot * 100), su = pc.reduce((a, x, i) => a + Math.max(0, x - mi[i]), 0), gi = pc.reduce((a, x, i) => a + Math.max(0, mi[i] - x), 0); w.forEach((x, i) => { w[i] = (pc[i] < mi[i] ? mi[i] : pc[i] - (pc[i] - mi[i]) / (su || 1) * gi) * tot / 100; });      // 2.23 ogni colonna contiene almeno la sua parola più lunga
        metti({ cap: testa ? R[0] : null, tab: testa ? R.slice(1) : R, w: kv ? [32, 68] : w.map(x => x / tot * 100), piano: !kv }); }
      else if (t === "FIGURE") { const f = F[e.getAttribute("data-f")]; if (f) metti({ img: f, dida: `Foto ${++nf}` + (e.getAttribute("data-d") ? ". " + e.getAttribute("data-d") : "") }); }
      else { const r = pezzi(e); if (r.length) metti(t === "BLOCKQUOTE" ? { nota: r } : e.className === "rif" ? { p: /^riferiment/i.test(r[0].s) ? r.map(x => Object.assign({}, x, { i: 1 })) : [{ s: "Riferimento normativo: ", i: 1 }, ...r.map(x => Object.assign({}, x, { i: 1 }))] } : { p: r }); } });
    return copertina(p, o, C);
  }
  const fotoIn = (html) => [...RELPAG.pulisci(html).querySelectorAll("figure[data-f]")].map(f => f.getAttribute("data-f"));
  /* un capitolo della scheda come pagina da correggere */
  const hx = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
  function htmlCap(c) {
    let o = `<h2>${hx(c.t)}</h2>`, ul = false; const chiudi = () => { if (ul) { o += "</ul>"; ul = false; } };
    c.b.forEach(b => { if (b.li) { if (!ul) { o += "<ul>"; ul = true; } o += `<li>${hx(b.li)}</li>`; return; } chiudi(); if (b.h) o += `<h3>${hx(b.h)}</h3>`; else if (b.tab) o += `<table${b.cap ? "" : ' class="kv"'}>${b.cap ? "<tr>" + b.cap.map(x => `<th>${hx(x)}</th>`).join("") + "</tr>" : ""}${b.tab.map(r => "<tr>" + r.map(x => `<td>${hx(x)}</td>`).join("") + "</tr>").join("")}</table>`; else if (b.p) o += `<p>${b.rif ? "<b>" + hx(b.rif) + "</b><br>" : ""}${hx(b.p)}</p>`; });
    chiudi(); return o;
  }
  const htmlScheda = (p) => capitoli(p, {}).map(htmlCap).join("");
  const rev = (p) => (p.relazioni || []).reduce((a, r) => Math.max(a, Number(r.rev || 0) + 1), 0);
  const nome = (d, est) => ("Relazione di progetto " + d.id + " " + d.titolo).normalize("NFC").replace(/[^\p{L}\p{N} ._-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 90).trim() + " rev" + d.rev + "." + est;

  /* ---------------- zip senza compressione */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function zip(P) {
    const enc = new TextEncoder(), K = Object.keys(P).sort((a, b) => a === "[Content_Types].xml" ? -1 : b === "[Content_Types].xml" ? 1 : 0), pz = [], cd = []; let off = 0;
    for (const k of K) { const n = enc.encode(k), d = P[k]; let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
      const h = (sig, l, extra) => { const b = new Uint8Array(l + n.length), v = new DataView(b.buffer); v.setUint32(0, sig, true); extra(v); b.set(n, l); return b; };
      const com = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, n.length, true); };
      pz.push(h(0x04034b50, 30, v => com(v, 4)), d); const o0 = off; cd.push(h(0x02014b50, 46, v => { v.setUint16(4, 20, true); com(v, 6); v.setUint32(42, o0, true); })); off += 30 + n.length + d.length; }
    const lc = cd.reduce((a, b) => a + b.length, 0), f = new Uint8Array(22), v = new DataView(f.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, K.length, true); v.setUint16(10, K.length, true); v.setUint32(12, lc, true); v.setUint32(16, off, true);
    const out = new Uint8Array(off + lc + 22); let q = 0; for (const x of [...pz, ...cd, f]) { out.set(x, q); q += x.length; } return out;
  }

  /* ---------------- Word: copertina, intestazioni e piè di pagina del modello; dentro, gli stessi formati del modello */
  const x = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function docx(d, modello) {
    if (!modello || !modello["word/document.xml"]) throw new Error("Nell'archivio manca il modello Word della relazione (file Marchio_docRelazione.html).");
    const dec = new TextDecoder(), enc = new TextEncoder(), P = {}; for (const [k, v] of Object.entries(modello)) P[k] = b64(v);
    let dx = dec.decode(P["word/document.xml"]), rel = dec.decode(P["word/_rels/document.xml.rels"]), ct = dec.decode(P["[Content_Types].xml"]), ni = 0;
    const AM = "Amasis MT Pro Light", F = (f) => `<w:rFonts w:ascii="${f}" w:eastAsia="${f === "Batang" ? f : "Georgia"}" w:hAnsi="${f}" w:cs="${f === "Batang" ? "Times New Roman" : "Georgia"}"/>`;
    const par = (t, o) => { o = o || {}; const car = (q) => F(o.f || AM) + (o.b || q.b ? "<w:b/>" : "") + (o.i || q.i ? "<w:i/>" : "") + (o.c ? `<w:color w:val="${o.c}"/>` : "") + `<w:sz w:val="${o.sz || 21}"/>` + (q.u ? '<w:u w:val="single"/>' : ""), rp = car({}), run = (s, q) => String(s == null ? "" : s).split("\n").map((z, i) => `<w:r><w:rPr>${car(q)}</w:rPr>${i ? "<w:br/>" : ""}<w:t xml:space="preserve">${x(z)}</w:t></w:r>`).join("");
      return `<w:p><w:pPr>${o.kn ? "<w:keepNext/>" : ""}${o.pb ? "<w:pageBreakBefore/>" : ""}${o.bd || ""}${o.sp || '<w:spacing w:after="140" w:line="264" w:lineRule="auto"/>'}${o.ind || ""}${o.jc ? `<w:jc w:val="${o.jc}"/>` : ""}${o.lv != null ? `<w:outlineLvl w:val="${o.lv}"/>` : ""}<w:rPr>${rp}</w:rPr></w:pPr>${o.raw || (Array.isArray(t) ? t.map(q => run(q.s, q)).join("") : run(t, {}))}</w:p>`; };
    const immagine = (bytes, est, wPt, hPt, desc) => { const n = ++ni, id = "rIdRP" + n, f = `rp_${n}.${est}`; P["word/media/" + f] = bytes; const cx = Math.round(wPt * 12700), cy = Math.round(hPt * 12700);
      rel = rel.replace("</Relationships>", `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${f}"/></Relationships>`);
      if (!new RegExp(`Extension="${est}"`, "i").test(ct)) ct = ct.replace(/(<Types\b[^>]*>)/, `$1<Default Extension="${est}" ContentType="image/${est === "png" ? "png" : "jpeg"}"/>`);
      return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${900 + n}" name="Immagine ${n}" descr="${x(desc)}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${900 + n}" name="${f}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
    const H1 = (t, pb) => par(t, { f: "Batang", b: 1, sz: 36, kn: 1, pb, lv: 0, sp: '<w:spacing w:before="360" w:after="120"/>' }), H2 = (t) => par(t, { f: "Batang", b: 1, sz: 28, kn: 1, lv: 1, sp: '<w:spacing w:before="240" w:after="100"/>' });
    const TW = 8788, tabella = (b) => { const w = b.w.map(q => Math.round(TW * q / 100)), S = '<w:spacing w:before="50" w:after="50"/>', cella = (t, i, bg, o) => `<w:tc><w:tcPr><w:tcW w:w="${w[i]}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${bg}"/></w:tcPr>${par(t, Object.assign({ sp: S }, o))}</w:tc>`;
      const lato = (n) => `<w:${n} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`;
      return `<w:tbl><w:tblPr><w:tblW w:w="${TW}" w:type="dxa"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(lato).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${w.map(q => `<w:gridCol w:w="${q}"/>`).join("")}</w:tblGrid>` +
        (b.cap ? `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${b.cap.map((t, i) => cella(t, i, "1A2A4A", { b: 1, c: "FFFFFF" })).join("")}</w:tr>` : "") +
        b.tab.map((r, k) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((t, i) => cella(t, i, k % 2 ? "FFFFFF" : "EAF3FB", !b.cap && !i && !b.piano ? { b: 1 } : {})).join("")}</w:tr>`).join("") + "</w:tbl>" + par("", { sp: '<w:spacing w:after="80"/>', sz: 12 }); };
    let c = "";
    d.cap.filter(k => k.t).forEach((k) => { c += par(`${k.n}.  ${k.t}`, { b: 1, sp: '<w:spacing w:before="120" w:after="60"/>' }); k.b.filter(b => b.h).forEach(b => { c += par((b.n ? b.n + "  " : "") + b.h, { sz: 19, sp: '<w:spacing w:after="0"/>', ind: '<w:ind w:firstLine="284"/>' }); }); });
    d.cap.forEach((k, i) => { c += k.t ? H1(`${k.n}. ${k.t}`, i === 0) : par("", { pb: 1, sz: 4, sp: '<w:spacing w:after="0"/>' });
      k.b.forEach(b => { if (b.h) c += H2((b.n ? b.n + "  " : "") + b.h); else if (b.nota) c += par([{ s: "Nota: ", b: 1 }, ...b.nota.map(q => Object.assign({}, q, { i: 1 }))], { ind: '<w:ind w:left="200" w:right="200"/>', bd: '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="1A2A4A"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="EAF3FB"/>' }); else if (b.li) c += par(Array.isArray(b.li) ? [{ s: b.seg + "  " }, ...b.li] : "–  " + b.li, { ind: `<w:ind w:left="${426 + 340 * (b.liv || 0)}" w:hanging="284"/>`, sp: '<w:spacing w:after="60" w:line="264" w:lineRule="auto"/>' }); else if (b.tab) c += tabella(b); else if (b.img) { const s = misura(b.img, 439, 300); c += par("", { kn: 1, jc: "center", sp: '<w:spacing w:before="120" w:after="60"/>', raw: immagine(b.img.bytes, b.img.est, s.w, s.h, b.dida) }) + par(b.dida, { i: 1, jc: "center", sz: 19 }); } else { if (b.rif) c += par(b.rif, { b: 1, sz: 19, kn: 1, sp: '<w:spacing w:before="80" w:after="0"/>' }); c += par(b.p); } }); });
    c += par(`${d.luogo ? d.luogo + ", addì " : ""}${d.data}`, { kn: !!d.firma, sp: '<w:spacing w:before="480" w:after="300"/>' });
    if (d.firma) c += par(d.firma, { f: "Amasis MT Pro", b: 1, sz: 22, jc: "center", kn: 1, ind: '<w:ind w:left="4600"/>', sp: '<w:spacing w:after="0"/>' }) + par(d.ruolo, { f: "Amasis MT Pro", i: 1, sz: 22, jc: "center", ind: '<w:ind w:left="4600"/>' });
    /* la copertina e il titolo «Indice» con il suo filetto restano quelli del modello */
    const ini = dx.indexOf("<w:body>") + 8, sect = dx.lastIndexOf("<w:sectPr"), PR = dx.slice(ini, sect).match(/<w:p\b[^>]*\/>|<w:p\b(?:(?!<w:p\b)[\s\S])*?<\/w:p>|<w:tbl>[\s\S]*?<\/w:tbl>/g) || [], ti = (q) => (q.match(/<w:t\b[^>]*>[^<]*/g) || []).map(t => t.replace(/<[^>]+>/, "")).join("").trim();
    const k0 = PR.findIndex(q => ti(q) === "Indice"); if (k0 < 0) throw new Error("Il modello Word della relazione non è quello previsto: manca la pagina «Indice».");
    let cov = PR.slice(0, k0); const kn = cov.findIndex(q => q.includes("{{NOTA}}"));
    if (d.logo && kn >= 0) { const s = misura(d.logo, 104, 104); let z = 0; cov = cov.filter((q, i) => !(i > kn && !ti(q) && !/<w:drawing|<w:pict/.test(q) && z++ < 3)); cov.splice(kn + 1, 0, par("", { jc: "center", sp: '<w:spacing w:before="280" w:after="60"/>', raw: immagine(d.logo.bytes, d.logo.est, s.w, s.h, "Logo del Tavolo tematico") })); }
    const righe = Math.ceil(d.titolo.length / 42);                      // titolo su più righe: il filetto del modello scende sotto l'ultima
    if (righe > 1) cov = cov.map(q => q.includes("{{TITOLO}}") ? q.replace(/(<wp:positionV relativeFrom="paragraph"><wp:posOffset>)(\d+)/, (m, a, n) => a + (Number(n) + (righe - 1) * 335000)) : q);
    const V = { TITOLO: d.titolo, SOTTOTITOLO: d.sotto, GENERE: d.genere, NOTA: d.nota, ANNO: d.anno, REV: d.rev };
    P["word/document.xml"] = enc.encode(dx.slice(0, ini) + cov.join("").replace(/\{\{([A-Z]+)\}\}/g, (m, q) => x(V[q])) + PR.slice(k0, k0 + 2).join("") + c + dx.slice(sect));
    P["word/_rels/document.xml.rels"] = enc.encode(rel); P["[Content_Types].xml"] = enc.encode(ct);
    if (P["docProps/core.xml"]) P["docProps/core.xml"] = enc.encode(dec.decode(P["docProps/core.xml"]).replace(/<dc:title>[^<]*<\/dc:title>|<dc:title\/>/, `<dc:title>${x(d.genere + " – " + d.titolo)}</dc:title>`));
    return zip(P);
  }
  const misura = (im, W, H) => { const k = Math.min(W / im.w, H / im.h); return { w: im.w * k, h: im.h * k }; };

  /* ---------------- PDF: stessa impaginazione del modello, con i caratteri incorporati nel modello della lettera */
  async function pdf(d, A) {
    const { PDFDocument, StandardFonts, rgb } = PDFLib, doc = await PDFDocument.create(), M = A.marchio || {}, ente = M.nomeEsteso || M.nome || "";
    doc.setTitle(d.genere + " – " + d.titolo); if (ente) doc.setAuthor(ente); doc.setLanguage("it-IT");
    const S = async (n) => LETTERA.std(await doc.embedFont(StandardFonts[n])), prova = (fn) => { try { return fn(); } catch (e) { return null; } }, FM = A.font ? LETTERA.fonti(A.font) : {}, am = FM["Amasis MT Pro Light"] || {}, be = FM["Bell MT"] || {};
    const R = am.regular && prova(() => LETTERA.caratteri(doc, am.regular, "AmasisMTPro-Light")) || await S("TimesRoman"), I = am.italic && prova(() => LETTERA.caratteri(doc, am.italic, "AmasisMTPro-LightItalic")) || await S("TimesRomanItalic");
    const B = am.regular && prova(() => LETTERA.caratteri(doc, am.regular, "AmasisMTPro-Light", { bold: true })) || await S("TimesRomanBold"), H = be.regular && prova(() => LETTERA.caratteri(doc, be.regular, "BellMT")) || await S("TimesRoman"), HB = be.bold && prova(() => LETTERA.caratteri(doc, be.bold, "BellMT-Bold")) || await S("TimesRomanBold"), HI = be.italic && prova(() => LETTERA.caratteri(doc, be.italic, "BellMT-Italic")) || await S("TimesRomanItalic");
    const img = async (u) => { if (!u) return null; const [t, q] = String(u).split(","); try { return /png/.test(t) ? await doc.embedPng(b64(q)) : await doc.embedJpg(b64(q)); } catch (e) { return null; } }, IM = A.img || {}, logo = await img(IM.logo), piede = await img(IM.piede2 || IM.piede1);
    const PW = 595.28, PH = 841.89, ML = 78, W = PW - 2 * ML, NERO = rgb(0, 0, 0), GR = rgb(.35, .35, .35), LN = rgb(.45, .45, .45), GRI = rgb(.75, .75, .75), BLU = rgb(26 / 255, 42 / 255, 74 / 255), AZ = rgb(234 / 255, 243 / 255, 251 / 255), BIA = rgb(1, 1, 1);
    const ca = new Map(), safe = (s, f) => { let o = ""; for (const ch of String(s == null ? "" : s).replace(/[\t\u00a0]/g, " ").replace(/≥/g, ">=").replace(/≤/g, "<=")) { const k = f.name + ch; if (!ca.has(k)) { try { f.widthOfTextAtSize(ch, 10); ca.set(k, ch); } catch (e) { ca.set(k, ""); } } o += ca.get(k); } return o; };       // simboli che il carattere non ha (emoji): si tolgono
    const wrap = (t, f, z, w) => String(t == null ? "" : t).split("\n").flatMap(r => { const out = []; let l = ""; for (let q of safe(r, f).split(/ +/)) { while (f.widthOfTextAtSize(q, z) > w) { let c = q.length; while (c > 1 && f.widthOfTextAtSize(q.slice(0, c), z) > w) c--; if (l) { out.push(l); l = ""; } out.push(q.slice(0, c)); q = q.slice(c); } const n = l ? l + " " + q : q; if (f.widthOfTextAtSize(n, z) <= w) l = n; else { out.push(l); l = q; } } out.push(l); return out; });
    let pg, t; const PP = [], LIM = 748, nuova = () => { pg = doc.addPage([PW, PH]); PP.push(pg); t = 88; }, serve = (h) => { if (t + h > LIM) nuova(); };
    const w_ = (s, X, tt, f, z, c) => f.draw(pg, s, X, PH - tt, z, c || NERO), centro = (s, cx, tt, f, z, c) => { s = safe(s, f); w_(s, cx - f.widthOfTextAtSize(s, z) / 2, tt, f, z, c); }, linea = (a, b, tt, sp, c) => pg.drawLine({ start: { x: a, y: PH - tt }, end: { x: b, y: PH - tt }, thickness: sp || .6, color: c || LN });
    /* copertina */
    nuova(); if (logo) pg.drawImage(logo, { x: 77.7, y: PH - 41.6 - 90.35, width: 114.25, height: 90.35 });
    const CX = 368.5; { const s = safe(String(M.etichetta || "Comitato").toUpperCase(), H), tw = [...s].reduce((a, c) => a + H.widthOfTextAtSize(c, 18) + 1.5, -1.5); let X = CX - tw / 2; for (const c of s) { w_(c, X, 69.9, H, 18); X += H.widthOfTextAtSize(c, 18) + 1.5; } }
    (M.intestazione || [M.territorio || ""]).slice(0, 2).forEach((r, i) => centro(r, CX, 94.6 + i * 13.4, H, 12)); linea(234, 503, 114.25, .75);
    t = 262; wrap(d.titolo, HB, 20, W + 20).forEach(l => { centro(l, PW / 2, t, HB, 20); t += 25; }); t -= 9; linea(ML - 26.6, ML + 462.4, t, .5, rgb(.65, .65, .65)); t += 32;
    for (const s of [d.sotto, d.genere]) if (s) { wrap(s, HB, 22, W + 20).forEach(l => { centro(l, PW / 2, t, HB, 22); t += 27; }); t += 8; } centro(d.nota, PW / 2, t, HI, 12); t += 34;
    if (d.logo) { const s = misura(d.logo, 118, 118), g = d.logo.est === "png" ? await doc.embedPng(d.logo.bytes) : await doc.embedJpg(d.logo.bytes); pg.drawImage(g, { x: (PW - s.w) / 2, y: PH - t - s.h, width: s.w, height: s.h }); }
    centro("ANNO:", PW / 2, 612, H, 12); centro(d.anno, PW / 2, 640, HB, 18); centro("Revisione " + d.rev, PW / 2, 668, HI, 14);
    /* indice, con il numero di pagina scritto alla fine */
    nuova(); w_("Indice", ML + 28, t, HB, 14); t += 8; linea(ML, ML + W, t, .6, NERO); t += 28; const IN = [];
    d.cap.filter(k => k.t).forEach(k => { serve(20); IN.push([pg, t, `${k.n}.  ${k.t}`, k, B, 10.5, 0]); t += 17; k.b.filter(b => b.h).forEach(b => { serve(14); IN.push([pg, t, (b.n ? b.n + "  " : "") + b.h, b, R, 9.5, 14]); t += 12.5; }); t += 6; });
    /* capitoli */
    const par = (s, o) => { o = o || {}; const f = o.f || R, z = o.z || 10.5, lh = o.lh || 14.2, X = ML + (o.in || 0), ls = wrap(s, f, z, W - (o.in || 0)); if (ls.length > 1 && t + 2 * lh > LIM) nuova(); ls.forEach((l, i) => { serve(lh); if (o.punto && !i) w_("–", X - 13, t, R, z); w_(l, X, t, f, z, o.c); t += lh; }); t += o.dopo == null ? 6 : o.dopo; };
    /* paragrafo con stili misti: parole → righe */
    const ricco = (R0, o) => { o = o || {}; const z = 10.5, lh = 14.2, X = ML + (o.in || 0), mx = W - (o.in || 0) - (o.dx || 0), P = [[]]; let att = null; const fnt = (r) => r.b ? B : r.i ? I : R;
      R0.forEach(r => safe(String(r.s).replace(/\n/g, "\u0001"), { name: "x", widthOfTextAtSize: () => 0 }).split(/(\u0001| +)/).forEach(q => { if (q === "") return; if (q === "\u0001") { P.push([]); att = null; return; } if (/^ +$/.test(q)) { att = null; return; } const f = fnt(r); let s = safe(q, f); while (s) { let c = s.length; while (c > 1 && f.widthOfTextAtSize(s.slice(0, c), z) > mx) c--; const g = { s: s.slice(0, c), f, u: r.u, w: f.widthOfTextAtSize(s.slice(0, c), z) }; s = s.slice(c); if (att && !s && c === g.s.length && att.w + g.w <= mx) { att.g.push(g); att.w += g.w; } else { att = { g: [g], w: g.w }; P[P.length - 1].push(att); } } }));
      const sp = R.widthOfTextAtSize(" ", z), L = []; P.forEach(ws => { let l = [], w = 0; ws.forEach(q => { if (l.length && w + sp + q.w > mx) { L.push(l); l = []; w = 0; } w += (l.length ? sp : 0) + q.w; l.push(q); }); L.push(l); });
      if (L.length > 1 && t + 2 * lh > LIM) nuova(); L.forEach((l, i) => { serve(lh); if (o.sotto) o.sotto(i, L.length); if (o.punto && !i) w_(o.punto, X - 5 - R.widthOfTextAtSize(o.punto, z), t, R, z); let xx = X; l.forEach((q, j) => { if (j) { const a = l[j - 1].g, u = a[a.length - 1].u && q.g[0].u; if (u) linea(xx, xx + sp, t + 1.6, .5, NERO); xx += sp; } q.g.forEach(g => { w_(g.s, xx, t, g.f, z); if (g.u) linea(xx, xx + g.w, t + 1.6, .5, NERO); xx += g.w; }); }); t += lh; }); t += o.dopo == null ? 6 : o.dopo; };
    const tabella = (b) => { const cw = b.w.map(q => W * q / 100), z = 10, lh = 12.8, PD = 5; const riga = (r, bg, f0, col) => { const cs = r.map((s, i) => wrap(s, f0 && (f0 === "t" || !i) ? B : R, z, cw[i] - 2 * PD)); let da = 0; const n = Math.max(...cs.map(q => q.length));
        while (da < n) { let k = Math.min(n - da, Math.floor((LIM - t - 2 * PD) / lh)); if (k < n - da && (k < 3 || n - da <= 14) && t > 130) { nuova(); if (b.cap && f0 !== "t") riga(b.cap, BLU, "t", BIA); continue; } k = Math.max(k, 1); const h = k * lh + 2 * PD - 2; let X = ML; cs.forEach((q, i) => { pg.drawRectangle({ x: X, y: PH - t - h, width: cw[i], height: h, color: bg, borderColor: GRI, borderWidth: .5 }); q.slice(da, da + k).forEach((l, j) => w_(l, X + PD, t + PD + 8 + j * lh, f0 && (f0 === "t" || !i) ? B : R, z, col)); X += cw[i]; }); t += h; da += k; } };
      if (b.cap) { serve(60); riga(b.cap, BLU, "t", BIA); } b.tab.forEach((r, i) => riga(r, i % 2 ? BIA : AZ, b.cap || b.piano ? "" : "p")); t += 14; };
    let primo = true;
    for (const k of d.cap) { if (primo) nuova(); else { t += 14; serve(k.b[0] && k.b[0].img ? 50 + misura(k.b[0].img, W, 300).h + 40 : 90); } primo = false; if (k.t) { t += 8; k.pag = PP.length; wrap(`${k.n}. ${k.t}`, HB, 18, W).forEach(l => { w_(l, ML, t, HB, 18); t += 22; }); t += 4; }
      for (const b of k.b) {
        if (b.h) { serve(54); t += 6; b.pag = PP.length; wrap((b.n ? b.n + "  " : "") + b.h, HB, 14, W).forEach(l => { w_(l, ML, t, HB, 14); t += 17; }); t += 2; }
        else if (b.nota) { t += 4; ricco([{ s: "Nota: ", b: 1 }, ...b.nota.map(q => Object.assign({}, q, { i: 1 }))], { in: 14, dx: 10, dopo: 12, sotto: (i, n) => { const su = i ? 10.5 : 15, giu = i === n - 1 ? 8.5 : 4; pg.drawRectangle({ x: ML, y: PH - t - giu, width: W, height: su + giu, color: AZ }); pg.drawRectangle({ x: ML, y: PH - t - giu, width: 3, height: su + giu, color: BLU }); } }); }
        else if (Array.isArray(b.li)) ricco(b.li, { in: 20 + 16 * (b.liv || 0), punto: b.seg, dopo: 2 }); else if (Array.isArray(b.p)) ricco(b.p);
        else if (b.li) par(b.li, { in: 20, punto: 1, dopo: 2 }); else if (b.tab) tabella(b);
        else if (b.img) { const s = misura(b.img, W, 300); let g; try { g = b.img.est === "png" ? await doc.embedPng(b.img.bytes) : await doc.embedJpg(b.img.bytes); } catch (e) { continue; } const ld = wrap(b.dida, I, 9.5, W); serve(s.h + 14 + ld.length * 12); pg.drawImage(g, { x: ML + (W - s.w) / 2, y: PH - t - s.h + 8, width: s.w, height: s.h }); t += s.h + 6; ld.forEach(l => { centro(l, PW / 2, t, I, 9.5, GR); t += 12; }); t += 16; }
        else { if (b.rif) { serve(40); w_(safe(b.rif, B), ML, t, B, 9.5); t += 13; } par(b.p); } } }
    if (primo) nuova();
    t += 26; serve(90); w_(safe(`${d.luogo ? d.luogo + ", addì " : ""}${d.data}`, R), ML, t, R, 10.5); if (d.firma) { t += 34; centro(d.firma, ML + W * .74, t, B, 11); centro(d.ruolo, ML + W * .74, t + 15, I, 11); }
    IN.forEach(([q, tt, s, k, f, z, dx]) => { pg = q; const l = wrap(s, f, z, W - 40 - dx)[0], n = String(k.pag || ""), a = ML + dx; w_(l, a, tt, f, z); w_(n, ML + W - f.widthOfTextAtSize(n, z), tt, f, z); });
    const sede = (M.sede || []).concat(M.email ? ["Email: " + M.email] : []);
    PP.forEach((q, i) => { if (!i) return; pg = q; let z = 10; const hs = safe(ente, H); while (H.widthOfTextAtSize(hs, z) > 500 && z > 7.5) z -= .25; centro(hs, PW / 2, 50, H, z); linea(31.6, 565.1, 55.7); linea(28.75, 562.5, 765.5); if (piede) q.drawImage(piede, { x: 52.8, y: PH - 782 - 36.8, width: 66.55, height: 36.8 }); sede.forEach((s, k) => w_(safe(s, H), 134.7, 787.6 + k * 10.2, H, 8)); const n = String(i + 1); w_(n, PW - ML - H.widthOfTextAtSize(n, 10), 809, H, 10); });
    return await doc.save();
  }
  return { dati, daPagina, fotoIn, htmlCap, htmlScheda, docx, pdf, nome, rev };
})();

/* 2.23 – Importa una relazione già scritta in Word (.docx) nella pagina della relazione. Stesso file nelle tre app; legge il file sul dispositivo, senza librerie.
   leggi(buffer) → { html, foto: [{ k, name, mime, bytes }], saltate, tolti }: HTML semplice della pagina (relpagina.js), con le foto segnate <figure data-f="importa-N">.
   Copertina, indice e firma non si importano: li rimette il modello Relazione. I numeri scritti a mano nei titoli si tolgono, perché i capitoli si numerano da soli. */
const RELIMP = (function () {
  const td = new TextDecoder(), esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), escA = (t) => esc(t).replace(/"/g, "&quot;");
  const NO = "Questo file non è un documento Word (.docx) leggibile. Se è un vecchio .doc o ha una password, aprilo in Word e salvalo come .docx.";
  async function zip(buf) {
    const u = new Uint8Array(buf), v = new DataView(buf), F = {}; if (u.length < 22 || v.getUint32(0, true) !== 0x04034b50) throw new Error(NO);
    let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error(NO);
    for (let i = 0, n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); i < n && v.getUint32(p, true) === 0x02014b50; i++) { const l = v.getUint16(p + 28, true); F[td.decode(u.subarray(p + 46, p + 46 + l)).replace(/\\/g, "/")] = { m: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), d: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) }; p += 46 + l + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    const dai = async (nome) => { const f = F[nome]; if (!f) return null; if (f.d > 80 * 1048576) throw new Error("Il documento è troppo grande."); const a = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), b = u.subarray(a, a + f.c); if (!f.m) return b; if (f.m !== 8) throw new Error(NO); if (typeof DecompressionStream === "undefined") throw new Error("Questo browser è troppo vecchio per leggere i file Word: aggiornalo."); return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()); };
    return { dai, xml: async (n) => { const b = await dai(n); if (!b) return null; const d = new DOMParser().parseFromString(td.decode(b), "application/xml"); if (d.getElementsByTagName("parsererror").length) throw new Error(NO); return d; } };
  }
  const figli = (n, nome) => n ? [...n.childNodes].filter(x => x.nodeType === 1 && (!nome || x.localName === nome)) : [], figlio = (n, ...p) => p.reduce((a, b) => a && figli(a, b)[0], n) || null;
  const att = (n, nome) => { if (!n) return null; for (const a of n.attributes) if (a.localName === nome) return a.value; return null; }, val = (n) => att(n, "val"), acceso = (n) => n ? !/^(0|false|off|none)$/i.test(val(n) || "1") : null;
  const norma = (t) => String(t).toLowerCase().replace(/^\s*\d{1,2}([.)]\d{0,2})*\s*/, "").replace(/[\s.…]*\d*\s*$/, "").replace(/[^a-z0-9àèéìòù]+/g, " ").trim();
  const NUM = /^\s*(\d{1,2}(?:\.\d{1,2})+[.)]?|\d{1,2}[.)])\s*(?=\S)/, INDICE = /^\s*(indice|sommario|indice generale)\s*:?\s*$/i, COLONNE = 6;

  async function leggi(buf, tutto) {      // tutto: per leggerlo soltanto (archivio del progetto), con copertina, indice, firma e numeri dei titoli
    const z = await zip(buf), doc = await z.xml("word/document.xml"); if (!doc) throw new Error(NO); const corpo = doc.getElementsByTagNameNS("*", "body")[0]; if (!corpo) throw new Error(NO);
    const [sx, nx, rx, fx] = await Promise.all(["word/styles.xml", "word/numbering.xml", "word/_rels/document.xml.rels", "word/footnotes.xml"].map(n => z.xml(n).catch(() => null)));
    const REL = {}; if (rx) [...rx.getElementsByTagNameNS("*", "Relationship")].forEach(r => { REL[r.getAttribute("Id")] = r.getAttribute("Target"); });
    /* stili, con quelli da cui derivano */
    const ST = {}; let base = "", dimB = 20; if (sx) { [...sx.getElementsByTagNameNS("*", "style")].forEach(s => { const id = att(s, "styleId"); ST[id] = { n: s, su: val(figlio(s, "basedOn")), nome: String(val(figlio(s, "name")) || "").toLowerCase() }; if (att(s, "type") === "paragraph" && att(s, "default") === "1") base = id; }); dimB = Number(val(figlio(sx.documentElement, "docDefaults", "rPrDefault", "rPr", "sz"))) || 20; }
    const sale = (id, fn) => { for (let g = 0; id && ST[id] && g++ < 20; id = ST[id].su) { const v = fn(ST[id]); if (v != null) return v; } return null; };
    const rPr = (id, nome) => sale(id, s => figlio(s.n, "rPr", nome)), pPr = (id, nome) => sale(id, s => figlio(s.n, "pPr", nome));
    /* elenchi: puntati o numerati */
    const AN = {}, NU = {}; if (nx) { [...nx.getElementsByTagNameNS("*", "abstractNum")].forEach(a => { AN[att(a, "abstractNumId")] = Object.fromEntries(figli(a, "lvl").map(l => [att(l, "ilvl"), val(figlio(l, "numFmt"))])); }); figli(nx.documentElement, "num").forEach(n => { NU[att(n, "numId")] = AN[val(figlio(n, "abstractNumId"))] || {}; }); }
    const NOTE = {}; if (fx) figli(fx.documentElement, "footnote").forEach(n => { NOTE[att(n, "id")] = [...n.getElementsByTagNameNS("*", "t")].map(t => t.textContent).join("").trim(); });
    const foto = [], gia = {}; let saltate = 0;
    async function immagine(rid, piccola) {
      const t = REL[rid]; if (!t || piccola) return null; const est = (t.match(/\.(\w+)$/) || [])[1], mime = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", jfif: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" }[String(est).toLowerCase()];
      if (gia[t]) return gia[t]; const b = mime ? await z.dai(t[0] === "/" ? t.slice(1) : "word/" + t.replace(/^\.\//, "").replace(/^(\.\.\/)+/, "../")).catch(() => null) || await z.dai(t.replace(/^(\.\.\/)+/, "")).catch(() => null) : null; if (!b) { saltate++; return null; }
      const k = "importa-" + (foto.length + 1); foto.push({ k, name: "Foto " + (foto.length + 1) + "." + est, mime, bytes: b }); return gia[t] = k;
    }
    /* un paragrafo: testo con grassetto, corsivo e sottolineato; foto a parte */
    async function paragrafo(p) {
      const pp = figlio(p, "pPr"), st = val(figlio(pp, "pStyle")) || base, o = { tipo: "p", pezzi: [], foto: [], st, nome: (ST[st] || {}).nome || "", salto: false, icona: false, dim: 0 }; let campo = 0;
      async function giro(n, link) {
        for (const x of figli(n)) {
          const t = x.localName;
          if (t === "r") await corsa(x); else if (t === "AlternateContent") { const c = figlio(x, "Choice") || figlio(x, "Fallback"); if (c) await giro(c); }
          else if (/^(ins|hyperlink|smartTag|sdt|sdtContent|fldSimple|bdo|dir|moveTo|customXml)$/.test(t)) await giro(x); else if (t === "oMath" || t === "oMathPara") o.pezzi.push({ t: [...x.getElementsByTagNameNS("*", "t")].map(y => y.textContent).join("") });
        }
      }
      async function disegno(x) {
        for (const b of x.getElementsByTagNameNS("*", "txbxContent")) { if (b.closest && [...x.getElementsByTagNameNS("*", "txbxContent")].some(y => y !== b && y.contains(b))) continue; const L = []; for (const q of figli(b, "p")) { const r = await paragrafo(q); if (r.pezzi.some(y => y.t.trim())) L.push(...(L.length ? [{ t: "\n" }] : []), ...r.pezzi); o.foto.push(...r.foto); } if (L.length) o.dopo = (o.dopo || []).concat([L]); }
        const e = [...x.getElementsByTagNameNS("*", "extent")][0], sm = e && Math.max(Number(att(e, "cx")), Number(att(e, "cy"))) < 430000;
        for (const b of [...x.getElementsByTagNameNS("*", "blip"), ...x.getElementsByTagNameNS("*", "imagedata")]) { const rid = att(b, "embed") || att(b, "id"); if (sm) { o.icona = true; continue; } const k = await immagine(rid); if (k && !o.foto.includes(k)) o.foto.push(k); }
      }
      async function corsa(r) {
        const q = figlio(r, "rPr"), rs = val(figlio(q, "rStyle")), pr = (n) => { const a = figlio(q, n); return a || (rs && rPr(rs, n)) || rPr(st, n); }, f = { b: acceso(pr("b")) || false, i: acceso(pr("i")) || false, u: !!pr("u") && val(pr("u")) !== "none" }, dim = Number(val(pr("sz"))) || dimB, v = acceso(pr("vanish"));
        for (const x of figli(r)) { const t = x.localName;
          if (t === "fldChar") { const c = att(x, "fldCharType"); campo = c === "begin" ? campo + 1 : c === "separate" ? campo : Math.max(0, campo - 1); }
          else if (t === "t" && !v) o.pezzi.push(Object.assign({ t: x.textContent, dim }, f)); else if (t === "tab") o.pezzi.push(Object.assign({ t: "\t", dim }, f)); else if (t === "noBreakHyphen") o.pezzi.push(Object.assign({ t: "-", dim }, f)); else if (t === "sym") o.pezzi.push(Object.assign({ t: "•", dim }, f));
          else if (t === "br" || t === "cr") { if (att(x, "type") === "page") { if (o.pezzi.some(y => y.t.trim())) o.saltoDopo = true; else o.salto = true; } else o.pezzi.push({ t: "\n", dim }); } else if (t === "footnoteReference") { const n = NOTE[att(x, "id")]; if (n) o.pezzi.push({ t: " (nota: " + n + ")", dim }); }
          else if (t === "drawing" || t === "pict" || t === "object") await disegno(x); else if (t === "AlternateContent") { const c = figlio(x, "Choice") || figlio(x, "Fallback"); for (const y of figli(c)) if (/^(drawing|pict)$/.test(y.localName)) await disegno(y); } }
      }
      await giro(p); if (figlio(pp, "pageBreakBefore") && acceso(figlio(pp, "pageBreakBefore"))) o.salto = true; if (figlio(pp, "sectPr")) o.saltoDopo = true;
      o.testo = o.pezzi.map(x => x.t).join("").replace(/[ \t\u00a0]+/g, " ").trim(); const V = o.pezzi.filter(x => x.t.trim()); o.b = !!V.length && V.every(x => x.b); o.i = !!V.length && V.every(x => x.i); o.dim = V.reduce((m, x) => Math.max(m, x.dim || 0), 0); o.centro = val(figlio(pp, "jc") || pPr(st, "jc")) === "center";
      const ol = figlio(pp, "outlineLvl") || pPr(st, "outlineLvl"), nm = sale(st, s => { const m = s.nome.match(/^(?:heading|titolo|intestazione) (\d)$/); return m ? Number(m[1]) : null; }); o.liv = nm || (ol && Number(val(ol)) < 9 ? Number(val(ol)) + 1 : 0);
      const np = figlio(pp, "numPr") || pPr(st, "numPr"), ni = val(figlio(np, "numId")), il = val(figlio(np, "ilvl")) || "0"; if (np && ni && ni !== "0") o.el = { l: Number(il), t: /^(bullet|none)$/.test((NU[ni] || {})[il] || "bullet") ? "ul" : "ol", id: ni };
      const sh = figlio(pp, "shd") || pPr(st, "shd"), bo = figlio(pp, "pBdr") || pPr(st, "pBdr"), fl = sh && att(sh, "fill"); o.riq = (fl && !/^(auto|ffffff)$/i.test(fl)) || (!!bo && figli(bo).filter(x => !/^(nil|none)$/.test(val(x) || "")).length >= 2) || /quote|citazione/.test(o.nome) || (o.icona && o.testo.length > 20);
      o.indice = /^(toc|sommario|indice) ?\d/.test(o.nome); return o;
    }
    const inline = (P, no) => { let h = ""; const q = []; P.forEach(x => { const u = q[q.length - 1], f = no ? {} : x; if (u && !!u.b === !!f.b && !!u.i === !!f.i && !!u.u === !!f.u) u.t += x.t; else q.push({ t: x.t, b: f.b, i: f.i, u: f.u }); }); q.forEach(x => { if (!x.t) return; let a = esc(x.t.replace(/[\t\u00a0]+/g, " ").replace(/ {2,}/g, " ")).replace(/\n/g, "<br>"); if (x.t.trim()) { if (x.u) a = "<u>" + a + "</u>"; if (x.i) a = "<i>" + a + "</i>"; if (x.b) a = "<b>" + a + "</b>"; } h += a; }); return h.replace(/^(\s|<br>)+|(\s|<br>)+$/g, ""); };
    async function tabella(t) {
      const R = [], ff = []; for (const r of figli(t, "tr").concat(...figli(t, "sdt").map(s => figli(figlio(s, "sdtContent"), "tr")))) { const C = []; for (const c of figli(r).flatMap(x => x.localName === "tc" ? [x] : x.localName === "sdt" ? figli(figlio(x, "sdtContent"), "tc") : [])) { const q = figlio(c, "tcPr"), vm = figlio(q, "vMerge"), sp = Number(val(figlio(q, "gridSpan"))) || 1, L = []; for (const n of [...c.getElementsByTagNameNS("*", "p")]) { const p = await paragrafo(n); ff.push(...p.foto); const h = inline(p.pezzi); if (h) L.push((p.el ? "• " : "") + h); } C.push(vm && val(vm) !== "restart" ? "" : L.join("<br>")); for (let i = 1; i < sp; i++) C.push(""); } R.push(C); }
      return { tipo: "t", R: R.filter(r => r.some(Boolean)), foto: ff, testo: "" };
    }
    const B = []; async function blocchi(n) { for (const x of figli(n)) { const t = x.localName; if (t === "p") B.push(await paragrafo(x)); else if (t === "tbl") B.push(await tabella(x)); else if (t === "sdt") { const g = x.getElementsByTagNameNS("*", "docPartGallery")[0], da = B.length; await blocchi(figlio(x, "sdtContent")); if (g && /table of contents|sommario/i.test(val(g) || "")) B.slice(da).forEach(y => { y.indice = true; }); } else if (/^(ins|customXml|moveTo)$/.test(t)) await blocchi(x); } } await blocchi(corpo);

    /* corpo del testo: la dimensione usata di più */
    const D = {}; B.forEach(x => x.tipo === "p" && x.pezzi.forEach(y => { D[y.dim] = (D[y.dim] || 0) + y.t.length; })); const corpoDim = Number(Object.keys(D).sort((a, b) => D[b] - D[a])[0]) || 21;
    B.forEach(x => {
      if (x.tipo !== "p" || !x.testo || x.indice) return; const m = x.testo.match(NUM), lungo = x.testo.length > 140 || /[;:,.]$/.test(x.testo.replace(/\b(ecc|art|n)\.$/, "")) && !m; if (x.liv) { x.h = x.liv; return; } if (/^(title|titolo)$/.test(x.nome)) { x.h = 1; return; }
      if (!x.b || lungo || x.testo.length > 140 || /\n/.test(x.pezzi.map(y => y.t).join("").trim()) && x.testo.length > 90) return; if (x.dim >= corpoDim + 3 || (m && x.dim > corpoDim) || (m && !x.el && x.dim >= corpoDim && /^\s*\d/.test(x.testo))) x.h = m ? Math.min(3, (m[1].match(/\d+/g) || []).length) : x.dim >= corpoDim + 10 ? 1 : 2;
    });
    /* indice e copertina */
    const tolti = []; let da = 0, k = tutto ? -1 : B.findIndex((x, i) => i < 150 && (x.indice || (x.tipo === "p" && INDICE.test(x.testo))));
    if (k >= 0) {
      let f = k + 1; const auto = B.slice(k, k + 3).some(x => x.indice);
      if (auto) { while (f < B.length && (B[f].indice || !B[f].testo && B[f].tipo === "p" && !B[f].foto.length)) f++; }
      else { const v = B.findIndex((x, i) => i > k && x.testo), pr = v >= 0 ? norma(B[v].testo) : "", j = pr ? B.findIndex((x, i) => i > v && x.tipo === "p" && norma(x.testo) === pr) : -1; if (j > 0) f = j; else { const s = B.findIndex((x, i) => i > k && (x.salto || x.saltoDopo)); f = s > 0 ? s + (B[s].salto ? 0 : 1) : k + 1; } }
      if (B.slice(0, k).some(x => x.testo || x.foto && x.foto.length)) tolti.push("copertina"); tolti.push("indice"); da = f;
    } else if (!tutto) { const h = B.findIndex(x => x.h && !/^(title|titolo)$/.test(x.nome || "")), s = B.findIndex((x, i) => i < 40 && (x.saltoDopo || (x.salto && i > 0))); if (s >= 0 && h >= 0) { const f = s + (B[s].salto && !B[s].saltoDopo ? 0 : 1), pr = B.slice(0, f); if (pr.reduce((n, x) => n + x.testo.length, 0) < 700 && !pr.some(x => x.tipo === "t") && (h >= f || pr.some(x => x.foto && x.foto.length) || pr.every(x => !x.testo || x.centro || x.h))) { da = f; if (pr.some(x => x.testo || x.foto.length)) tolti.push("copertina"); } } }
    /* firma in fondo */
    let a = B.length; for (let i = B.length - 1; !tutto && i > da && i > B.length - 14; i--) if (B[i].tipo === "p" && /^\D{2,40},\s*(addì|lì|li|il)?\s*\d{1,2}[\s\/.°]|\baddì\b/i.test(B[i].testo) && B[i].testo.length < 70) { if (!B.slice(i + 1).some(x => x.h || x.tipo === "t") && B.slice(i).reduce((n, x) => n + x.testo.length, 0) < 320) { a = i; tolti.push("firma"); } break; }
    const L = B.slice(da, a), H = L.filter(x => x.h).map(x => x.h), min = H.length ? Math.min(...H) : 1;
    /* HTML della pagina */
    const out = []; let li = null; const chiudi = () => { li = null; }, fig = (id, d) => '<figure data-f="' + id + '"' + (d ? ' data-d="' + escA(d.slice(0, 200)) + '"' : "") + "></figure>";
    const didascalia = (x) => x && x.tipo === "p" && x.testo && !x.h && x.testo.length < 200 && (/caption|didascalia/.test(x.nome) || (x.centro && x.i) || /^(fig(ura|\.)?|foto|immagine|tavola)\s*\d*\s*[.:–-]/i.test(x.testo)) ? x.testo : "";
    for (let i = 0; i < L.length; i++) { const x = L[i];
      if (x.tipo === "t") { chiudi(); if (x.R.length) { const n = Math.max(...x.R.map(r => r.length)); if (n === 1 && x.R.length === 1) out.push("<blockquote>" + x.R[0][0] + "</blockquote>"); else if (n === 1) x.R.forEach(r => out.push("<p>" + r[0] + "</p>")); else out.push("<table><tbody>" + x.R.map((r, j) => "<tr>" + Array.from({ length: n }, (y, c) => { const g = !j ? "th" : "td", w = r[c] || ""; return "<" + g + ">" + (j ? w : w.replace(/<\/?b>/g, "")) + "</" + g + ">"; }).join("") + "</tr>").join("") + "</tbody></table>"); } for (const f of x.foto) out.push(fig(f)); continue; }
      if (x.testo) {
        if (x.h) { chiudi(); const t = x.h <= min ? "h2" : "h3", h = inline(x.pezzi, true).replace(/<br>/g, " ").replace(tutto ? /^$/ : NUM, ""); if (h) out.push("<" + t + ">" + h + "</" + t + ">"); }
        else { const m = x.testo.match(/^[-–•*·▪►✓]\s*(?=\S)/), el = x.el || (m && !/^-\d/.test(x.testo) ? { l: 0, t: "ul", id: "m" } : null); let h = inline(x.pezzi);
          if (el) { if (!x.el) h = h.replace(/^((?:<[biu]>)*)\s*[-–•*·▪►✓]\s*/, "$1"); if (!li || (li.t !== el.t && !el.l)) { li = { t: el.t, v: [] }; out.push(li); } li.v.push({ l: li.v.length ? el.l : 0, t: el.t, h }); }
          else { chiudi(); if (/^riferiment[oi] normativ[oi]\s*:/i.test(x.testo)) out.push('<p class="rif">' + inline(x.pezzi, true).replace(/^riferiment[oi] normativ[oi]\s*:\s*/i, "") + "</p>"); else if (x.riq) { const u = out[out.length - 1]; if (typeof u === "string" && /^<blockquote>/.test(u) && L[i - 1] && L[i - 1].riq) out[out.length - 1] = u.replace(/<\/blockquote>$/, "<br>" + h + "</blockquote>"); else out.push("<blockquote>" + h + "</blockquote>"); } else out.push("<p>" + h + "</p>"); } }
      } else if (!x.foto.length) chiudi();
      for (const f of x.foto) { chiudi(); const d = f === x.foto[x.foto.length - 1] && !x.testo ? didascalia(L[i + 1]) : ""; out.push(fig(f, d)); if (d) i++; }
      for (const b of x.dopo || []) { chiudi(); out.push("<blockquote>" + inline(b) + "</blockquote>"); }
    }
    const lista = (o) => { const giro = (i, l) => { let h = ""; const t = o.v[i].l > l || !l ? o.v[i].t : o.t; while (i < o.v.length && o.v[i].l >= l) { h += "<li>" + o.v[i].h; i++; if (i < o.v.length && o.v[i].l > l) { const r = giro(i, o.v[i].l); h += r[0]; i = r[1]; } h += "</li>"; } return ["<" + t + ">" + h + "</" + t + ">", i]; }; let h = "", i = 0; while (i < o.v.length) { const r = giro(i, 0); h += r[0]; i = r[1]; } return h; };
    const html = out.map(x => typeof x === "string" ? x : lista(x)).join(""), usate = foto.filter(f => html.includes('"' + f.k + '"')); if (!html.replace(/<[^>]*>/g, "").trim() && !usate.length) throw new Error("In questo documento non ho trovato testo.");
    return { html, foto: usate, saltate, tolti, larghe: L.filter(x => x.tipo === "t" && x.R.some(r => r.length > COLONNE)).length };
  }
  return { leggi };
})();

/* 2.21 – Relazione di progetto scritta come una pagina: titoli, sottotitoli, testo, elenchi, tabelle, note e foto. Stesso file nelle tre app.
   Il testo è HTML semplice, sempre ricostruito da un elenco chiuso di elementi (pulisci). I numeri di capitolo li mette da sé il documento.
   Scrive una persona alla volta: chi apre la pagina la «prende» per due minuti, rinnovati a ogni salvataggio.
   apri(box, o): o = { id, progetto, rel(dati) → archivio, file(id) → { b64, mime }, prepara(file) → foto ridotta, toast, torna(), esporta(),
   2.23: appunti() → appunti del progetto, subito = { file, dove } oppure { appunto }: lavoro da fare appena aperta } */
const RELPAG = (function () {
  let S = null;
  const h = (tag, a, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n.startsWith("on")) e[n] = v; else if (n === "class") e.className = v; else e.setAttribute(n, v === true ? "" : v); } k.flat(Infinity).forEach(x => { if (x != null && x !== false && x !== "") e.append(x.nodeType ? x : document.createTextNode(String(x))); }); return e; };
  const TAG = { P: "p", DIV: "p", BR: "br", H1: "h2", H2: "h2", H3: "h3", H4: "h3", B: "b", STRONG: "b", I: "i", EM: "i", U: "u", UL: "ul", OL: "ol", LI: "li", BLOCKQUOTE: "blockquote", TABLE: "table", TBODY: "tbody", THEAD: "tbody", TR: "tr", TD: "td", TH: "th", FIGURE: "figure" };
  const BLK = "p,h2,h3,ul,ol,blockquote,table,figure";
  function pulisci(html) {
    const src = new DOMParser().parseFromString("<body>" + String(html || "") + "</body>", "text/html").body, out = document.createElement("div");
    const giro = (da, a) => da.childNodes.forEach(n => {
      if (n.nodeType === 3) { a.append(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|SVG|MATH|HEAD|TITLE)$/i.test(n.nodeName)) return;
      let t = TAG[n.nodeName]; if (!t) { giro(n, a); return; }
      if (/^(b|i|u)$/.test(t) && n.closest && n.parentNode.closest("h2,h3")) { giro(n, a); return; }
      const e = document.createElement(t);
      if (t === "figure") { const id = n.getAttribute("data-f") || ""; if (!/^[\w-]{4,80}$/.test(id)) return; e.setAttribute("data-f", id); const d = n.getAttribute("data-d") || ""; if (d) e.setAttribute("data-d", d.slice(0, 200)); a.append(e); return; }
      if (t === "p" && n.classList.contains("rif")) e.className = "rif"; if (t === "table" && n.classList.contains("kv")) e.className = "kv";
      a.append(e); giro(n, e);
    });
    giro(src, out);
    for (let x, g = 0; g++ < 500 && (x = out.querySelector("p ul,p ol,p p,p h2,p h3,p blockquote,p table,p figure,h2 p,h3 p,blockquote p,blockquote ul"));) { const q = x.parentNode.closest("p,h2,h3,blockquote"); q.nodeName === "BLOCKQUOTE" || /^H/.test(q.nodeName) ? x.replaceWith(...x.childNodes, document.createElement("br")) : q.replaceWith(...q.childNodes); }
    const tw = document.createTreeWalker(out, NodeFilter.SHOW_TEXT); while (tw.nextNode()) if (/\u00a0/.test(tw.currentNode.nodeValue)) tw.currentNode.nodeValue = tw.currentNode.nodeValue.replace(/\u00a0/g, " ");
    out.querySelectorAll("td p,th p,td h2,td h3,td ul,td ol,td li,td blockquote").forEach(x => x.replaceWith(...x.childNodes, " ")); out.querySelectorAll("tbody").forEach(x => { if (!x.closest("table")) x.replaceWith(...x.childNodes); });
    let s = null; [...out.childNodes].forEach(n => { if (n.nodeType === 1 && n.matches(BLK)) { s = null; return; } if (n.nodeType === 3 && !n.nodeValue.trim() && !s) { n.remove(); return; } if (!s) { s = document.createElement("p"); n.before(s); } s.append(n); });       // testo sciolto: in un paragrafo
    return out;
  }
  const vuoto = (html) => { const d = pulisci(html); return !d.textContent.trim() && !d.querySelector("figure"); };
  const serie = (ed) => { const c = pulisci(ed.innerHTML); while (c.lastChild && c.lastChild.nodeName === "P" && !c.lastChild.textContent.trim()) c.lastChild.remove(); return c.innerHTML; };
  const IC = { back: '<path d="m15 6-6 6 6 6"/>', punti: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>', num: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14h2.5L4 18h2.5"/>', tab: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 10h17M3.5 14.5h17M10 5v14"/>', foto: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m4 17 5-4 4 3 3-2 4 3"/>', nota: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>', legge: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z"/>', scheda: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', piu: '<path d="M12 5v14M5 12h14"/>', bl: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>', su: '<path d="M12 19V5M6 11l6-6 6 6"/>', giu: '<path d="M12 5v14M6 13l6 6 6-6"/>', cest: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', exp: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>' };
  const ic = (n, s) => { const e = document.createElement("span"); e.className = "prj-i"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ""}</svg>`; return e; };
  const LS = { k: (id) => "rlp_" + id, get(id) { try { return JSON.parse(localStorage.getItem(this.k(id)) || "null"); } catch (e) { return null; } }, set(id, v) { try { v ? localStorage.setItem(this.k(id), JSON.stringify(v)) : localStorage.removeItem(this.k(id)); } catch (e) { } } };
  const btn = (t, cls, fn, a) => h("button", Object.assign({ type: "button", class: "prj-b " + (cls || ""), onclick: fn }, a || {}), t);
  const dt = (t) => String(t || "").slice(0, 16);

  async function apri(box, o) {
    const s = S = { box, o, id: o.id, dev: Math.random().toString(36).slice(2, 12), ver: 0, t: 0, corso: null, sporco: false, mio: false, urls: new Map() };
    box.innerHTML = ""; box.append(h("p", { class: "prj-att" }, h("span", { class: "prj-sp" }), "Apro la relazione…"));
    let r; try { r = await o.rel({ id: s.id, fa: "apri", dev: s.dev }); } catch (e) { if (S !== s) return; box.innerHTML = ""; box.append(btn([ic("back"), "Progetto"], "tr", o.torna), h("p", { class: "prj-att" }, o.dire ? o.dire(e) : e.message)); return; }
    if (S !== s || !box.isConnected) return; s.r = r; s.ver = r.ver; s.mio = r.scrivo; s.testo = r.testo || "";
    const z = s.mio && LS.get(s.id); if (z && z.testo !== s.testo) { if (z.ver === s.ver) { s.testo = z.testo; s.sporco = true; } else s.bozza = z.testo; } else if (z) LS.set(s.id, null);
    disegna(s); if (s.sporco) dopo(s, 300);
    const w = o.subito; if (w) { if (!s.mio) o.toast(r.occupata ? "In questo momento scrive " + r.occupata + ": riprova tra due minuti." : "Puoi solo leggere questa relazione.", "warn"); else if (s.bozza) o.toast("Prima scegli che cosa fare della versione non salvata, poi riprova.", "warn"); else if (w.file) await importa(s, w.file, w.dove); else if (w.appunto) await daAppunto(s, w.appunto, true); }
  }
  function disegna(s) {
    const { box, o, r } = s, p = o.progetto; box.innerHTML = ""; const zero = vuoto(s.testo);
    const st = s.st = h("span", { class: "rlp-st", role: "status" }, s.mio ? (s.sporco ? "Modifiche da salvare…" : s.ver ? "Salvata" : "") : "Sola lettura");
    box.append(h("div", { class: "rlp-t" }, btn([ic("back"), "Progetto"], "tr", o.torna, { id: "rlp-torna" }), st, o.anteprima ? btn(["Anteprima PDF"], "", e => fuoriDi(e, o.anteprima), { id: "rlp-ant", disabled: zero }) : null, o.esporta ? btn([ic("exp", 16), "Crea Word e PDF"], "", e => fuoriDi(e, o.esporta), { id: "rlp-exp", disabled: zero }) : null));
    async function fuoriDi(e, fa) { const b = e.currentTarget; b.disabled = true; try { if (await salva(s)) await fa(s.ed ? serie(s.ed) : s.testo); } catch (x) { o.toast(x.message, "warn"); } finally { b.disabled = false; } }
    if (r.occupata) box.append(h("div", { class: "prj-call sc" }, h("span", { class: "prj-e", "aria-hidden": "true" }, "✍️"), h("div", {}, h("small", {}, "In questo momento scrive " + r.occupata), h("b", {}, "Puoi leggere la relazione"), h("span", {}, "Si libera due minuti dopo l'ultima modifica.")), btn("Riprova", "", () => apri(box, o))));
    if (s.bozza) box.append(h("div", { class: "prj-call de" }, h("span", { class: "prj-e", "aria-hidden": "true" }, "📄"), h("div", {}, h("small", {}, "Su questo dispositivo c'è una versione non salvata"), h("b", {}, "Nel frattempo la relazione è cambiata"), h("span", {}, "Puoi aggiungere il tuo testo in fondo e poi sistemarlo.")), btn("Aggiungi in fondo", "pri", () => { s.testo += "<h2>Testo da rivedere</h2>" + s.bozza; s.bozza = null; s.sporco = true; disegna(s); dopo(s, 100); }), btn("Scarta", "", () => { s.bozza = null; LS.set(s.id, null); disegna(s); })));
    if (zero && s.mio && !s.iniziata) { box.append(inizio(s)); return; }
    const ed = s.ed = h("div", { class: "rlp-ed", id: "rlp-ed", contenteditable: s.mio ? "true" : "false", role: "textbox", "aria-multiline": "true", "aria-label": "Testo della relazione", "data-ph": s.mio ? "Scrivi qui, oppure premi «/» per scegliere che cosa aggiungere" : "Relazione ancora vuota", spellcheck: "true" });
    ed.append(...pulisci(s.testo).childNodes); if (s.mio && !ed.firstChild) ed.append(h("p", {}, h("br")));
    const fi = s.fi = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true, onchange: () => { foto(s, [...fi.files]); fi.value = ""; } });
    const man = s.man = h("div", { class: "rlp-m", hidden: true }, h("button", { type: "button", "aria-label": "Aggiungi qui sotto", title: "Aggiungi", onmousedown: e => e.preventDefault(), onclick: e => { const b = s.cor; if (!b) return; const q = b.nodeName === "P" && !b.textContent.trim() && !b.querySelector("img") ? b : nuovoDopo(b); cur(q); menu(s, e.currentTarget); } }, ic("piu", 17)), h("button", { type: "button", "aria-label": "Sposta, trasforma o elimina", title: "Sposta, trasforma o elimina", onmousedown: e => e.preventDefault(), onclick: e => menuBlocco(s, e.currentTarget) }, ic("bl", 17)));
    if (s.mio) box.append(barra(s));
    box.append(h("article", { class: "prj-pg rlp-pg" }, h("p", { class: "rlp-so" }, "Relazione di progetto · " + p.id), h("h1", {}, p.titolo), r.da ? h("p", { class: "prj-so" }, "Ultima modifica: " + r.da + ", " + dt(r.t)) : null, h("div", { class: "rlp-w" }, man, ed), fi));
    figure(s); if (s.mio) { eventi(s); if (s.iniziata) { cur(ed.lastElementChild); s.iniziata = 0; } }
  }
  /* ---------------- pagina vuota: quattro modi per cominciare */
  function inizio(s) {
    const via = (html) => { s.testo = html; s.iniziata = 1; if (html) s.sporco = true; disegna(s); if (html) dopo(s, 200); };
    const v = (e, t, x, fn, id) => h("button", { type: "button", class: "rlp-c", id, onclick: fn }, h("span", { class: "prj-e", "aria-hidden": "true" }, e), h("b", {}, t), h("small", {}, x));
    const imp = h("input", { type: "file", id: "rlp-if", accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document", hidden: true, onchange: () => { const f = imp.files[0]; imp.value = ""; if (f) importa(s, f, "sostituisci"); } });
    return h("article", { class: "prj-pg rlp-pg" }, h("h1", {}, "Relazione di progetto"), h("p", { class: "prj-so" }, "Si scrive come una pagina: titoli, sottotitoli, testo, tabelle e foto. Poi diventa un documento Word e PDF sul modello Relazione."),
      h("div", { class: "rlp-cc" }, v("📋", "Parti dalla scheda", "Titoli e testi già scritti nella scheda, da completare e correggere", () => via(RELPROG.htmlScheda(s.o.progetto)), "rlp-i1"), v("🧭", "Parti dalla traccia", "I capitoli del modello Relazione, vuoti", () => via(TRACCIA), "rlp-i2"), v("📄", "Pagina bianca", "Decidi tu i titoli", () => via(""), "rlp-i3"), v("📥", "Importa un documento Word", "Una relazione già scritta: titoli, testo, tabelle e foto", () => imp.click(), "rlp-i4")), imp);
  }
  const TRACCIA = ["<h2>Premessa e obiettivi</h2><p><br></p>", "<h2>Quadro di riferimento</h2><h3>Stato attuale</h3><p><br></p><h3>Normativa applicabile</h3><p><br></p>", "<h2>Proposta operativa</h2><p><br></p>", "<h2>Riferimenti normativi</h2><p class=\"rif\"><br></p>"].join("");

  /* ---------------- blocchi */
  const cur = (e, fine) => { if (!e) return; const ed = e.closest("[contenteditable=true]"); if (ed) ed.focus({ preventScroll: true }); const q = e.nodeName === "TABLE" ? e.querySelector("td,th") : e, g = document.createRange(); g.selectNodeContents(q); g.collapse(!fine); const z = getSelection(); z.removeAllRanges(); z.addRange(g); };
  const nodo = (s) => { let n = getSelection().anchorNode; if (n && n.nodeType === 3) n = n.parentNode; return n && s.ed.contains(n) ? n : null; };
  const blocco = (s) => { let n = nodo(s); if (!n) return null; if (n === s.ed) return s.ed.childNodes[Math.min(getSelection().anchorOffset, s.ed.childNodes.length - 1)] || null; while (n.parentNode !== s.ed) n = n.parentNode; return n; };
  const nuovoDopo = (b) => { const p = h("p", {}, h("br")); b.after(p); return p; };
  /* cambia il tipo del blocco senza execCommand: i browser annidano gli elenchi dentro i paragrafi */
  const tieni = (fn) => { const g = getSelection(), a = g.anchorNode, o = g.anchorOffset; const alt = fn(); if (a && a.isConnected && (a.nodeType === 3 || a.childNodes.length)) g.collapse(a, Math.min(o, a.nodeType === 3 ? a.length : a.childNodes.length)); else if (alt) cur(alt, true); };
  const cambiaTag = (e, t) => { const n = document.createElement(t); n.append(...e.childNodes); e.replaceWith(n); return n; };
  /* una voce esce dal suo elenco e diventa un paragrafo */
  function fuori(s, li) { let l = li.parentNode; while (l.parentNode !== s.ed) { const su = l.parentNode; if (su.nodeName === "LI") { su.after(li); if (!l.children.length) l.remove(); l = su.parentNode; } else break; } const dopo = document.createElement(l.nodeName), p = document.createElement("p"); while (li.nextSibling) dopo.append(li.nextSibling); l.after(p); p.append(...[...li.childNodes].filter(x => !/^(UL|OL)$/.test(x.nodeName))); [...li.children].filter(x => /^(UL|OL)$/.test(x.nodeName)).reverse().forEach(x => p.after(x)); li.remove(); if (dopo.childNodes.length) p.after(dopo); if (!l.children.length) l.remove(); if (!p.childNodes.length) p.append(document.createElement("br")); return p; }
  function trasforma(s, t) {
    s.ed.focus({ preventScroll: true }); let b = blocco(s) || s.ed.lastElementChild; if (!b) { b = h("p", {}, h("br")); s.ed.append(b); cur(b); } if (/^(TABLE|FIGURE)$/.test(b.nodeName)) { b = nuovoDopo(b); cur(b); }
    const n = nodo(s), li = n && n.closest("li"), L = t === "ul" || t === "ol";
    tieni(() => {
      if (li) { const l = li.parentNode; if (L && l.nodeName !== t.toUpperCase()) return cambiaTag(l, t); b = fuori(s, li); if (L) return b; }
      if (L) { const u = document.createElement(t), v = cambiaTag(b, "li"); v.before(u); u.append(v); for (const [q, f] of [[u.previousElementSibling, 1], [u.nextElementSibling, 0]]) if (q && q.nodeName === u.nodeName) { f ? u.prepend(...q.childNodes) : u.append(...q.childNodes); q.remove(); } return v; }
      const v = cambiaTag(b, t === "rif" ? "p" : t); if (t === "rif") v.className = "rif"; if (/^h/.test(t)) v.querySelectorAll("b,i,u").forEach(x => x.replaceWith(...x.childNodes)); return v; });
    cambia(s);
  }
  function inserisci(s, nodi) { let b = blocco(s) || s.ed.lastElementChild; nodi.forEach(n => { b.after(n); b = n; }); const z = b.nextElementSibling || nuovoDopo(b), a = nodi[0].previousElementSibling; if (a && a.nodeName === "P" && !a.textContent.trim()) a.remove(); cambia(s); return z; }
  function tabella(s) { const t = h("table", {}, h("tbody", {}, h("tr", {}, ["Voce", "Descrizione", "Note"].map(x => h("th", {}, x))), [0, 1].map(() => h("tr", {}, [0, 1, 2].map(() => h("td", {}, h("br"))))))); inserisci(s, [t]); cur(t.querySelector("td")); posiz(s); }
  function tabAz(s, c) {
    const n = nodo(s), td = n && n.closest("td,th"), t = td && td.closest("table"); if (!t) return; const R = [...t.rows], ri = td.parentNode.rowIndex, ci = td.cellIndex, vuota = (th) => h(th ? "th" : "td", {}, h("br"));
    if (c === "r+") { const r = h("tr", {}, [...R[ri].cells].map(() => vuota(false))); R[ri].after(r); cur(r.cells[0]); } else if (c === "c+") { if (R[0].cells.length >= 6) { s.o.toast("Al massimo 6 colonne: di più non si leggono sul foglio.", "warn"); return; } R.forEach(r => r.cells[ci].after(vuota(r.cells[ci].nodeName === "TH"))); }
    else if (c === "r-") { if (R.length < 2) t.replaceWith(h("p", {}, h("br"))); else { R[ri].remove(); cur((R[ri + 1] || R[ri - 1]).cells[0]); } } else if (c === "c-") { if (R[0].cells.length < 2) t.replaceWith(h("p", {}, h("br"))); else R.forEach(r => r.cells[ci] && r.cells[ci].remove()); }
    cambia(s);
  }
  function sposta(s, v) { const b = s.cor || blocco(s); if (!b) return; const a = v < 0 ? b.previousElementSibling : b.nextElementSibling; if (!a) return; v < 0 ? a.before(b) : a.after(b); cambia(s); posiz(s); b.scrollIntoView({ block: "nearest" }); }
  function togli(s) { const b = s.cor || blocco(s); if (!b) return; const z = b.nextElementSibling || b.previousElementSibling; b.remove(); if (!s.ed.firstChild) s.ed.append(h("p", {}, h("br"))); cur(z && z.isConnected ? z : s.ed.firstChild); s.cor = null; cambia(s); posiz(s); }

  /* ---------------- menu: «/», «+» e blocco */
  const VOCI = [["h2", "T", "Titolo", "Capitolo numerato"], ["h3", "t", "Sottotitolo", "Paragrafo numerato"], ["p", "¶", "Testo", ""], ["ul", "punti", "Elenco", ""], ["ol", "num", "Elenco numerato", ""], ["tab", "tab", "Tabella", ""], ["foto", "foto", "Foto", "Con la didascalia"], ["blockquote", "nota", "Nota in evidenza", ""], ["rif", "legge", "Riferimento normativo", "In corsivo, con gli estremi"], ["scheda", "scheda", "Dalla scheda", "Testi, attività, decisioni e foto del diario"], ["appunti", "nota", "Dagli appunti", "Quelli collegati al progetto"]];
  const seg = (i) => i.length < 2 ? h("span", { class: "rlp-l", "aria-hidden": "true" }, i) : ic(i, 18);
  const chiudiMenu = () => document.querySelectorAll(".rlp-mn").forEach(x => x.via ? x.via() : x.remove());
  function apriMenu(s, anc, voci) {
    chiudiMenu(); const g = getSelection(), punto = g.rangeCount ? g.getRangeAt(0).cloneRange() : null;
    const m = h("div", { class: "prj rlp-mn", role: "menu" }, voci.map(v => h("button", { type: "button", role: "menuitem", "data-m": v.k, onmousedown: e => e.preventDefault(), onclick: () => { via(); if (punto && s.ed.contains(punto.startContainer)) { s.ed.focus({ preventScroll: true }); g.removeAllRanges(); g.addRange(punto); } v.fn(); } }, seg(v.i), h("span", {}, h("b", {}, v.t), v.s ? h("small", {}, v.s) : null)))); document.body.append(m);
    const r = anc.getBoundingClientRect(), H = m.offsetHeight; m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + "px"; m.style.top = (r.bottom + H + 8 > innerHeight ? Math.max(8, r.top - H - 4) : r.bottom + 4) + "px";
    const B = [...m.children]; let i = 0; const acc = () => B.forEach((b, k) => b.classList.toggle("on", k === i)); acc();
    const tasto = (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); i = (i + (e.key === "ArrowDown" ? 1 : B.length - 1)) % B.length; acc(); B[i].scrollIntoView({ block: "nearest" }); } else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); B[i].click(); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); via(); } else if (e.key.length === 1 || e.key === "Backspace") via(); };
    const fuori = (e) => { if (!m.contains(e.target)) via(); }, via = m.via = () => { m.remove(); document.removeEventListener("keydown", tasto, true); document.removeEventListener("pointerdown", fuori, true); }; document.addEventListener("keydown", tasto, true); setTimeout(() => document.addEventListener("pointerdown", fuori, true), 0);
  }
  const fai = (s, k) => k === "tab" ? tabella(s) : k === "foto" ? (s.pf = blocco(s), s.fi.click()) : k === "scheda" ? dallaScheda(s) : k === "appunti" ? dagliAppunti(s) : trasforma(s, k);
  const menu = (s, anc, prima) => apriMenu(s, anc, VOCI.map(([k, i, t, x]) => ({ k, i, t, s: x, fn: () => { if (prima) prima(); fai(s, k); } })));
  function menuBlocco(s, anc) { const b = s.cor || blocco(s); if (!b) return; s.cor = b; const X = /^(TABLE|FIGURE)$/.test(b.nodeName); apriMenu(s, anc, [{ k: "su", i: "su", t: "Sposta su", fn: () => sposta(s, -1) }, { k: "giu", i: "giu", t: "Sposta giù", fn: () => sposta(s, 1) }, ...(X ? [] : VOCI.filter(v => ["h2", "h3", "p", "ul", "blockquote"].includes(v[0])).map(([k, i, t]) => ({ k, i, t: "Trasforma in " + t.toLowerCase(), fn: () => { if (blocco(s) !== b) cur(b); trasforma(s, k); } }))), { k: "togli", i: "cest", t: "Elimina", fn: () => togli(s) }]); }
  function dallaScheda(s) {
    const C = RELPROG.dati(s.o.progetto, { diario: true }).cap, b = blocco(s), F = s.o.progetto.diario.filter(n => n.file && /^image\//.test(n.file.mime)).reverse(), usate = new Set([...s.ed.querySelectorAll("figure[data-f]")].map(f => f.dataset.f)), V = C.map(c => ({ k: "c" + c.n, i: "scheda", t: c.t, fn: () => { if (b && b.isConnected) cur(b); const d = document.createElement("div"); d.innerHTML = RELPROG.htmlCap(c); inserisci(s, [...pulisci(d.innerHTML).childNodes]); } }));
    const L = F.filter(n => !usate.has(n.file.id)); if (L.length) V.push({ k: "foto", i: "foto", t: L.length === 1 ? "Foto del diario" : "Foto del diario (" + L.length + ")", fn: () => { if (b && b.isConnected) cur(b); inserisci(s, L.map(n => h("figure", { "data-f": n.file.id, "data-d": String(n.testo || "").replace(/\s+/g, " ").slice(0, 160) }))); figure(s); } });
    if (!V.length) { s.o.toast("La scheda è ancora vuota.", "warn"); return; } apriMenu(s, s.ba, V);
  }
  /* 2.23 – appunti del progetto: titolo come sottotitolo, testo e foto. Le foto le copia l'archivio, così restano anche se l'appunto cambia */
  function dagliAppunti(s) {
    const L = s.o.appunti ? s.o.appunti() : [], b = blocco(s); if (!L.length) { s.o.toast("Nel progetto non ci sono ancora appunti: si aggiungono dalla pagina del progetto.", "warn"); return; }
    apriMenu(s, s.ba, L.map(a => ({ k: a.id, i: "nota", t: a.titolo, s: a.autore + (a.usato || s.messi && s.messi.has(a.id) ? " · già nella relazione" : ""), fn: () => { if (b && b.isConnected) cur(b); daAppunto(s, a.id); } })));
  }
  async function daAppunto(s, id, fondo) {
    stato(s, "Aggiungo l'appunto…");
    try {
      const a = (await s.o.rel({ id: s.id, fa: "appunto", dev: s.dev, appunto: id })).appunto; if (S !== s) return;
      const c = pulisci(a.testo), messe = new Set(); c.querySelectorAll("h2,h3").forEach(x => { const p = document.createElement("p"), g = document.createElement("b"); g.append(...x.childNodes); p.append(g); x.replaceWith(p); });
      c.querySelectorAll("figure").forEach(f => { const n = a.mappa[f.getAttribute("data-f")]; if (n) { f.setAttribute("data-f", n); messe.add(n); } else f.remove(); }); Object.values(a.mappa).filter(n => !messe.has(n)).forEach(n => c.append(h("figure", { "data-f": n })));
      metti(s, [h("h3", {}, a.titolo), ...c.childNodes], fondo); (s.messi = s.messi || new Set()).add(id);
      s.o.toast(a.altri.length ? "Appunto aggiunto. " + (a.altri.length === 1 ? "Il file «" + a.altri[0] + "» resta" : "I file " + a.altri.map(x => "«" + x + "»").join(", ") + " restano") + " nell'appunto." : "Appunto aggiunto alla relazione.", "ok");
    } catch (e) { stato(s, s.ver ? "Salvata" : ""); s.o.toast(e.message, "warn"); }
  }
  /* mette i blocchi nel punto in cui si scrive o in fondo; se la pagina è vuota la comincia */
  function metti(s, nodi, fondo) {
    if (!s.ed || !s.ed.isConnected) { const d = document.createElement("div"); d.append(...nodi); s.testo = d.innerHTML; s.iniziata = 1; s.sporco = true; disegna(s); dopo(s, 200); return; }
    if (fondo) { const u = s.ed.lastElementChild; if (u && u.nodeName === "P" && !u.textContent.trim() && !u.querySelector("img")) u.remove(); s.ed.append(...nodi, h("p", {}, h("br"))); cambia(s); } else inserisci(s, nodi);
    figure(s); if (nodi[0].isConnected) { cur(nodi[0], true); nodi[0].scrollIntoView({ block: "center" }); }
  }
  /* 2.23 – importa un documento Word: prima si caricano tutte le foto, poi il testo entra nella pagina. Se qualcosa va storto la relazione resta com'era */
  async function importa(s, file, dove) {
    if (s.imp) return; s.imp = true; const box = s.box, velo = h("div", { class: "rlp-im", role: "status" }, h("span", { class: "prj-sp" }), h("span", {}, "Leggo il documento…")), dire = (t) => { velo.lastChild.textContent = t; }; box.prepend(velo); if (s.ed) s.ed.contentEditable = "false";
    try {
      if (!/\.docx$/i.test(file.name)) throw new Error(/\.pdf$/i.test(file.name) ? "Un PDF non si può trasformare in testo da modificare: importa il documento Word." : "Scegli un documento Word (.docx)."); if (file.size > 40 * 1048576) throw new Error("Il documento è troppo grande: massimo 40 MB.");
      const r = await RELIMP.leggi(await file.arrayBuffer()), M = {}; let ko = r.saltate, perche = ""; if (r.html.length > 262000) throw new Error("La relazione è troppo lunga per la pagina: dividila in due documenti."); if (r.foto.length > 100) throw new Error("Nel documento ci sono " + r.foto.length + " foto: il massimo è 100.");
      for (let i = 0; i < r.foto.length; i++) { const f = r.foto[i]; dire("Carico le foto: " + (i + 1) + " di " + r.foto.length); try { const x = await s.o.prepara(new File([f.bytes], f.name, { type: f.mime })), q = await s.o.rel({ id: s.id, fa: "foto", dev: s.dev, file: x }); M[f.k] = q.foto.id; if (S !== s) return; s.urls.set(q.foto.id, Promise.resolve(URL.createObjectURL(new Blob([Uint8Array.from(atob(x.b64), c => c.charCodeAt(0))], { type: x.mime })))); } catch (e) { if (S !== s) return; ko++; perche = e.message; if (/scrive|chiuso|delegato|limite/i.test(perche)) throw e; } }
      const c = pulisci(r.html); c.querySelectorAll("figure").forEach(f => { const n = M[f.getAttribute("data-f")]; if (n) f.setAttribute("data-f", n); else f.remove(); });
      if (dove === "fondo" && s.ed && s.ed.isConnected) { s.ed.contentEditable = "true"; metti(s, [...c.childNodes], true); } else { clearTimeout(s.t); if (s.corso) await s.corso; if (S !== s) return; s.testo = c.innerHTML; s.sporco = true; s.iniziata = 0; disegna(s); LS.set(s.id, { ver: s.ver, testo: s.testo }); dopo(s, 200); window.scrollTo(0, 0); }
      const t = r.tolti, no = [t.length ? "Non ho importato " + (t.length > 1 ? t.slice(0, -1).join(", ") + " e " + t[t.length - 1] : t[0]) + ": nel documento finale li mette il modello." : "", ko ? (ko === 1 ? "Una foto non si è potuta importare" : ko + " foto non si sono potute importare") + ": aggiungile a mano." : "", r.larghe ? "Ci sono tabelle con più di 6 colonne: controllale nell'anteprima." : ""].filter(Boolean);
      s.o.toast("Relazione importata: rileggila.", "ok"); if (no.length) { const n = h("div", { class: "prj-call sc", id: "rlp-nota" }, h("span", { class: "prj-e", "aria-hidden": "true" }, "📥"), h("div", {}, h("small", {}, "Importata da «" + file.name + "»"), h("span", {}, no.join(" "))), btn("Ho capito", "", () => n.remove())); s.box.querySelector(".rlp-t").after(n); }
    } catch (e) { s.o.toast(e.message, "warn"); } finally { s.imp = false; velo.remove(); if (S === s && s.ed && s.mio) s.ed.contentEditable = "true"; }
  }
  function barra(s) {
    const B = (i, t, fn, cls) => h("button", { type: "button", class: cls || "", title: t, "aria-label": t, onmousedown: e => e.preventDefault(), onclick: fn }, i), cmd = (c) => () => { s.ed.focus({ preventScroll: true }); document.execCommand(c); cambia(s); };
    const b = s.ba = h("div", { class: "rlp-ba", role: "toolbar", "aria-label": "Formato del testo" }, B([ic("piu", 17), "Aggiungi"], "Aggiungi", e => { if (!blocco(s)) cur(s.ed.lastElementChild, true); menu(s, e.currentTarget); }, "l"), h("i"), B("Titolo", "Titolo", () => trasforma(s, "h2"), "l f-h2"), B("Sottotitolo", "Sottotitolo", () => trasforma(s, "h3"), "l f-h3"), B("Testo", "Testo", () => trasforma(s, "p"), "l f-p"), h("i"), B("G", "Grassetto", cmd("bold"), "f-b"), B("C", "Corsivo", cmd("italic"), "f-i"), B("S", "Sottolineato", cmd("underline"), "f-u"), h("i"), B(ic("punti"), "Elenco", () => trasforma(s, "ul")), B(ic("num"), "Elenco numerato", () => trasforma(s, "ol")), B(ic("tab"), "Tabella", () => tabella(s)), B(ic("foto"), "Foto", () => fai(s, "foto")), B([ic("scheda"), "Dalla scheda"], "Dalla scheda", () => dallaScheda(s), "l"), B([ic("nota"), "Dagli appunti"], "Dagli appunti", () => dagliAppunti(s), "l"), h("i"), B(ic("bl"), "Sposta, trasforma o elimina", e => menuBlocco(s, e.currentTarget)));
    s.bt = h("div", { class: "rlp-bt", hidden: true, role: "toolbar", "aria-label": "Tabella" }, [["r+", "+ Riga"], ["c+", "+ Colonna"], ["r-", "Togli riga"], ["c-", "Togli colonna"]].map(([c, t]) => B(t, t, () => tabAz(s, c), "l")));
    return h("div", { class: "rlp-bb" }, b, s.bt);
  }
  /* quale formato è attivo e dove stanno i comandi del blocco */
  function posiz(s) {
    if (!s.ed || !s.ed.isConnected) return; const n = nodo(s), b = n && blocco(s); if (!b || b.nodeType !== 1) { return; } s.cor = b; s.man.hidden = false; s.man.style.top = b.offsetTop + (b.nodeName === "H2" ? 5 : 0) + "px";
    s.bt.hidden = !n.closest("table"); const on = (q, v) => { const x = s.ba.querySelector(q); if (x) x.classList.toggle("on", !!v); }; on(".f-h2", b.nodeName === "H2"); on(".f-h3", b.nodeName === "H3"); on(".f-p", b.nodeName === "P"); try { on(".f-b", b.nodeName[0] !== "H" && document.queryCommandState("bold")); on(".f-i", document.queryCommandState("italic")); on(".f-u", document.queryCommandState("underline")); } catch (e) { }
  }
  function eventi(s) {
    const ed = s.ed; try { document.execCommand("defaultParagraphSeparator", false, "p"); document.execCommand("styleWithCSS", false, false); } catch (e) { }
    s.sel = () => { if (S === s) posiz(s); }; document.addEventListener("selectionchange", s.sel);
    ed.addEventListener("input", (e) => {
      const fg = e.target.closest("figure"); if (fg) { fg.setAttribute("data-d", e.target.value); cambia(s); return; }
      const g = getSelection(), n = g.anchorNode, b = blocco(s);
      if (e.inputType === "insertText" && b && n && n.nodeType === 3) { const pre = b.textContent.slice(0, 4).replace(/\u00a0/g, " ");
        if (e.data === "/" && b.nodeName === "P" && b.textContent === "/") { menu(s, b, () => { b.textContent = ""; b.append(h("br")); cur(b); }); }
        else if (e.data === " " && b.nodeName === "P") { const m = { "# ": "h2", "## ": "h3", "- ": "ul", "* ": "ul", "1. ": "ol", "> ": "blockquote" }[["## ", "1. ", "# ", "- ", "* ", "> "].find(x => pre.startsWith(x) && g.anchorOffset === x.length) || ""]; if (m && !n.previousSibling) { n.nodeValue = n.nodeValue.slice(g.anchorOffset); if (!b.textContent) b.append(h("br")); cur(b); trasforma(s, m); } } }
      if (e.inputType === "insertParagraph") { const q = blocco(s); if (q && /^(H2|H3|BLOCKQUOTE|DIV)$/.test(q.nodeName) && !q.textContent.trim()) tieni(() => { const v = cambiaTag(q, "p"); if (!v.firstChild) v.append(h("br")); return v; }); if (q && q.className === "rif" && !q.textContent.trim()) q.className = ""; }
      cambia(s); });
    ed.addEventListener("keydown", (e) => {
      if (e.target.closest("figure")) return; const n = nodo(s), td = n && n.closest("td,th");
      if (td && e.key === "Tab") { e.preventDefault(); const C = [...td.closest("table").querySelectorAll("td,th")], k = C.indexOf(td) + (e.shiftKey ? -1 : 1); if (k >= C.length) tabAz(s, "r+"); else if (k >= 0) cur(C[k], true); return; }
      if (td && e.key === "Enter") { e.preventDefault(); document.execCommand("insertLineBreak"); return; }
      const b = blocco(s); const li = n && n.closest("li"); if (li && !li.textContent.trim() && !li.querySelector("ul,ol") && (e.key === "Enter" || e.key === "Backspace")) { e.preventDefault(); cur(fuori(s, li)); cambia(s); return; }      // voce vuota: si esce dall'elenco
      if (e.key === "Backspace" && b && /^(H2|H3|BLOCKQUOTE)$/.test(b.nodeName) && !b.textContent.trim()) { e.preventDefault(); trasforma(s, "p"); return; }
      if (e.key === "Enter" && b && b.nodeName === "BLOCKQUOTE" && !e.shiftKey) { e.preventDefault(); cur(nuovoDopo(b)); cambia(s); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); salva(s); } });
    ed.addEventListener("paste", (e) => { if (e.target.closest("figure")) return; const f = [...(e.clipboardData.files || [])].filter(x => /^image\//.test(x.type)); e.preventDefault(); if (f.length) { s.pf = blocco(s); foto(s, f); return; }
      const ht = e.clipboardData.getData("text/html"), tx = e.clipboardData.getData("text/plain"), n = nodo(s); if (ht && !(n && n.closest("td,th,h2,h3,li"))) { const c = pulisci(ht); c.querySelectorAll("figure").forEach(x => x.remove()); document.execCommand("insertHTML", false, c.innerHTML); } else document.execCommand("insertText", false, n && n.closest("td,th,h2,h3") ? tx.replace(/\s+/g, " ") : tx); });
    ed.addEventListener("dragover", e => { if ([...e.dataTransfer.types].includes("Files")) e.preventDefault(); }); ed.addEventListener("drop", e => { e.preventDefault(); const f = [...e.dataTransfer.files].filter(x => /^image\//.test(x.type)); if (f.length) { s.pf = null; foto(s, f); } });
  }

  /* ---------------- foto */
  const url = (s, id) => { if (!s.urls.has(id)) s.urls.set(id, s.o.file(id).then(f => { const b = atob(f.b64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: f.mime })); }).catch(e => { s.urls.delete(id); throw e; })); return s.urls.get(id); };
  function figure(s) {
    s.ed.querySelectorAll("figure[data-f]").forEach(f => { if (f.dataset.ok) return; f.dataset.ok = "1"; f.contentEditable = "false"; const d = f.getAttribute("data-d") || "", im = h("img", { alt: d || "Foto della relazione" }), at = h("span", { class: "prj-sp" }); f.replaceChildren(at, im, s.mio ? h("input", { type: "text", maxlength: 200, value: d, placeholder: "Didascalia", "aria-label": "Didascalia della foto" }) : d ? h("figcaption", {}, d) : "", s.mio ? h("button", { type: "button", class: "prj-x", "aria-label": "Togli la foto", onclick: () => { f.remove(); if (!s.ed.firstChild) s.ed.append(h("p", {}, h("br"))); cambia(s); } }, "×") : "");
      url(s, f.dataset.f).then(u => { im.src = u; at.remove(); }).catch(() => { at.replaceWith("Foto non disponibile"); }); });
  }
  async function foto(s, L) {
    for (const x of L.slice(0, 10)) { stato(s, "Carico la foto…"); try { const f = await s.o.prepara(x); if (!/^image\//.test(f.mime)) throw new Error("Scegli una foto."); const r = await s.o.rel({ id: s.id, fa: "foto", dev: s.dev, file: f }); if (S !== s) return; s.urls.set(r.foto.id, Promise.resolve(URL.createObjectURL(x))); const g = h("figure", { "data-f": r.foto.id }); if (s.pf && s.pf.isConnected) cur(s.pf); inserisci(s, [g]); s.pf = g; figure(s); } catch (e) { s.o.toast(e.message, "warn"); stato(s, "Salvata"); return; } }
    s.pf = null;
  }

  /* ---------------- salvataggio automatico */
  const stato = (s, t, ko) => { if (s.st) { s.st.textContent = t; s.st.classList.toggle("ko", !!ko); } };
  function cambia(s) { s.sporco = true; s.ed.classList.toggle("vuoto", !s.ed.textContent.trim() && !s.ed.querySelector("figure,table")); LS.set(s.id, { ver: s.ver, testo: serie(s.ed) }); stato(s, "Modifiche da salvare…"); s.box.querySelectorAll("#rlp-exp,#rlp-ant").forEach(x => { x.disabled = false; }); dopo(s, 1500); posiz(s); }
  function dopo(s, ms) { clearTimeout(s.t); s.t = setTimeout(() => salva(s), ms); }
  async function salva(s) {
    clearTimeout(s.t); if (s.corso) await s.corso; if (!s.sporco || !s.mio) return true;
    const testo = s.ed ? serie(s.ed) : s.testo; s.sporco = false; stato(s, "Salvataggio…"); let ok = false;
    s.corso = (async () => { try { const r = await s.o.rel({ id: s.id, fa: "salva", dev: s.dev, ver: s.ver, testo }); s.ver = r.ver; s.testo = testo; ok = true; if (s.sporco) LS.set(s.id, { ver: s.ver, testo: s.ed ? serie(s.ed) : testo }); else LS.set(s.id, null); stato(s, s.sporco ? "Modifiche da salvare…" : "Salvata"); }
      catch (e) { s.sporco = true; LS.set(s.id, { ver: s.ver, testo }); stato(s, "Non salvata: " + e.message, true); if (/cambiata|troppo lunga|chiuso|scrive/.test(e.message)) s.o.toast(e.message, "warn"); else if (S === s) s.t = setTimeout(() => salva(s), 15000); } })();
    await s.corso; s.corso = null; return ok;
  }
  /* si esce dalla pagina: si salva quello che manca e la si lascia libera */
  function chiudi() { const s = S; if (!s) return; S = null; clearTimeout(s.t); chiudiMenu(); if (s.sel) document.removeEventListener("selectionchange", s.sel); if (s.mio) salva(s).then(() => s.o.rel({ id: s.id, fa: "lascia", dev: s.dev })).catch(() => { }); }
  return { apri, chiudi, pulisci, vuoto, aperta: () => !!S };
})();

/* 2.24 – Archivio del progetto: cartelle e file di Google Drive collegati, da sfogliare in una finestra. Stesso file nelle tre app.
   Per essere veloce: l'elenco completo si chiede quando si apre il progetto (prepara), così la finestra si apre già piena e si passa da una cartella
   all'altra senza attese; le miniature arrivano a gruppi, solo quelle in vista; foto e PDF vicini si caricano in anticipo. Tutto resta in memoria, niente sul dispositivo.
   Il programma ospite passa o = { id, archivio, arch(dati) → archivio con chi legge, file(dati) → archivio con il lasciapassare, toast, dire, pdf(elemento, byte) } */
const PRGARCH = (function () {
  const h = (tag, a, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n.startsWith("on")) e[n] = v; else if (n === "class") e.className = v; else e.setAttribute(n, v === true ? "" : v); } k.flat(Infinity).forEach(x => { if (x != null && x !== false && x !== "") e.append(x.nodeType ? x : document.createTextNode(String(x))); }); return e; };
  const G = "application/vnd.google-apps.", CART = G + "folder", DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const IC = { cart: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', back: '<path d="m15 6-6 6 6 6"/>', next: '<path d="m9 6 6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', cerca: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', griglia: '<rect x="4" y="4" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.500" cy="6" r="1"/><circle cx="4.500" cy="12" r="1"/><circle cx="4.500" cy="18" r="1"/>', agg: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>', giu: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', fuori: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>' };
  const ic = (n, s) => { const e = document.createElement("span"); e.className = "prj-i"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`; return e; };
  const TIPI = [[/^image\//, "FOTO", "#1f7a4d"], [/pdf$/, "PDF", "#b3261e"], [/wordprocessing|msword|google-apps\.document/, "DOC", "#1d4f8c"], [/spreadsheet|ms-excel|csv/, "XLS", "#256241"], [/presentation|powerpoint/, "PPT", "#a15c00"], [/^video\//, "VIDEO", "#4b2a7b"], [/^audio\//, "AUDIO", "#4b2a7b"], [/shortcut$/, "LINK", "#6a6862"], [/zip|rar|7z/, "ZIP", "#6a6862"], [/^text\//, "TXT", "#45433e"]];
  const tipo = (v) => TIPI.find(t => t[0].test(v.m)) || [0, (v.n.match(/\.(\w{2,4})$/) || [0, "FILE"])[1].toUpperCase(), "#6a6862"], segno = (v) => { const t = tipo(v), e = h("span", { class: "arc-tp", "aria-hidden": "true" }, t[1]); e.style.background = t[2]; return e; };
  const foto = (v) => /^image\//.test(v.m), siVede = (v) => foto(v) || v.m === "application/pdf" || v.m === DOCX || /^text\/(plain|csv|markdown)$/.test(v.m) || new RegExp("^" + G.replace(/\./g, "\\.") + "(document|spreadsheet|presentation|drawing)$").test(v.m);
  const peso = (n) => !n ? "" : n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace(".", ",") + " MB", quando = (t) => { const d = new Date(t); return isNaN(d) ? "" : d.toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" }); };
  const byte = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const M = new Map(); let W = null;                                             // M: archivio di ogni progetto aperto in questa sessione; W: finestra aperta

  const stato = (o) => { let s = M.get(o.id); if (!s || s.ver !== o.archivio.ver) { if (s) svuota(s); s = { ver: o.archivio.ver, L: null, mini: new Map(), F: new Map(), corso: null, t: 0 }; M.set(o.id, s); if (M.size > 6) { const k = M.keys().next().value; if (k !== o.id) { svuota(M.get(k)); M.delete(k); } } } s.o = o; return s; };
  const svuota = (s) => s.F.forEach(f => f.then(x => x.url && URL.revokeObjectURL(x.url)).catch(() => { }));
  /* elenco completo: subito la copia dell'archivio, poi quella aggiornata se è più vecchia di un minuto */
  function elenco(s, forza) {
    if (s.corso && !forza) return s.corso;
    const mia = s.corso = (async () => {
      const r = await s.o.arch({ id: s.o.id, fa: "elenco", forza: !!forza }), L = r.voci.map(([i, n, m, d, t, p, l], k) => ({ i, n, m, d, t, p, l, k })), prima = s.L && JSON.stringify(s.L); s.g = r.g; s.tg = Date.now(); s.t = Date.now() - r.eta; s.tagliato = r.tagliato; s.persi = r.persi || []; s.lento = r.lento;
      if (JSON.stringify(L) !== prima) { const v = s.L; s.L = L; if (W && W.s === s) riporta(v); } else if (W && W.s === s) W.piede(); if (!forza && r.eta > 60000) setTimeout(() => elenco(s, true).catch(() => { }), 50); return s; })().finally(() => { if (s.corso === mia) s.corso = null; }); return mia;
  }
  /* chiede un file; se il lasciapassare è scaduto ne prende un altro e riprova una volta */
  async function chiedi(s, d) {
    if (!s.g || Date.now() - s.tg > 28 * 60000) await elenco(s); let r; try { r = await s.o.file(Object.assign({ g: s.g }, d)); } catch (e) { if (!/va aggiornato/.test(e.message)) throw e; await elenco(s, true); r = await s.o.file(Object.assign({ g: s.g }, d)); } return r;
  }
  function prepara(o) { if (!o.archivio || !o.archivio.v.length) return; const s = stato(o); if (!s.L) elenco(s).then(() => { const P = s.L.filter(v => v.p === -1), qui = P.length === 1 && P[0].m === CART ? P[0].k : -1; minia(s, s.L.filter(v => v.p === qui && v.l).slice(0, 18).map(v => v.i)); }).catch(() => { }); }
  const figli = (s, k) => s.L.filter(v => v.p === k).sort((a, b) => (b.m === CART) - (a.m === CART) || a.n.localeCompare(b.n, "it", { numeric: true, sensitivity: "base" }));

  /* miniature: a gruppi, solo quelle che si vedono */
  let coda = new Set(), tm = 0;
  async function minia(s, ids) { ids = ids.filter(i => !s.mini.has(i)); if (!ids.length) return; ids.forEach(i => s.mini.set(i, "")); for (let k = 0; k < ids.length; k += 24) { const q = ids.slice(k, k + 24); chiedi(s, { fa: "mini", ids: q }).then(r => { for (const [i, u] of Object.entries(r.mini)) if (/^data:image\/[\w.+-]+;base64,/.test(u)) { s.mini.set(i, u); if (W && W.s === s) W.box.querySelectorAll('[data-mini="' + i + '"]').forEach(e => metti(e, u)); } }).catch(() => { q.forEach(i => s.mini.delete(i)); }); } }
  const metti = (e, u) => { const im = h("img", { alt: "", src: u }); e.replaceChildren(im); };
  const osserva = (s, radice) => { const oss = new IntersectionObserver(E => { E.forEach(x => { if (x.isIntersecting) { oss.unobserve(x.target); coda.add(x.target.dataset.mini); } }); if (coda.size) { clearTimeout(tm); tm = setTimeout(() => { const q = [...coda]; coda = new Set(); minia(s, q); }, 60); } }, { root: radice, rootMargin: "250px" }); return oss; };

  /* file intero, tenuto in memoria (massimo 14) */
  function intero(s, v) {
    if (s.F.has(v.i)) return s.F.get(v.i); const p = chiedi(s, { fa: "vedi", file: v.i }).then(r => { const b = byte(r.b64); return { b, mime: r.mime, url: /^image\//.test(r.mime) ? URL.createObjectURL(new Blob([b], { type: r.mime })) : "" }; }); s.F.set(v.i, p); p.catch(() => s.F.delete(v.i));
    if (s.F.size > 14) { const k = s.F.keys().next().value; s.F.get(k).then(x => x.url && setTimeout(() => URL.revokeObjectURL(x.url), 5000)).catch(() => { }); s.F.delete(k); } return p;
  }

  /* ---------------- finestra */
  function apri(o) {
    chiudi(); const s = stato(o), prima = document.activeElement; let qui = -1, cerca = "", oss = null, vista = window.innerWidth < 640 ? "lista" : "griglia", aperto = null, giro = 0; try { vista = localStorage.getItem("prj_arc_vista") || vista; } catch (e) { }
    const corpo = h("div", { class: "arc-co", tabindex: "-1" }), br = h("nav", { class: "arc-br", "aria-label": "Cartelle" }), pie = h("p", { class: "arc-pi", role: "status" }), q = h("input", { type: "search", id: "arc-q", placeholder: "Cerca un file", "aria-label": "Cerca un file nell'archivio", oninput: () => { cerca = q.value.trim(); disegna(); } });
    const bv = h("button", { type: "button", class: "prj-x", id: "arc-v", onclick: () => { vista = vista === "lista" ? "griglia" : "lista"; try { localStorage.setItem("prj_arc_vista", vista); } catch (e) { } disegna(); } }), ba = h("button", { type: "button", class: "prj-x", id: "arc-agg", "aria-label": "Aggiorna l'elenco", title: "Aggiorna l'elenco", onclick: async () => { ba.disabled = true; pie.textContent = "Aggiorno…"; try { await elenco(s, true); piede(); } catch (e) { o.toast(o.dire(e), "warn"); piede(); } ba.disabled = false; } }, ic("agg"));
    const barra = h("div", { class: "arc-ba" }, br, h("div", { class: "arc-st" }, h("label", { class: "arc-q" }, ic("cerca", 16), q), bv, ba)), box = h("div", { class: "prj-dl arc-dl" }, h("div", { class: "prj-dh" }, h("h2", {}, "Archivio del progetto"), h("button", { type: "button", class: "prj-x", "aria-label": "Chiudi", onclick: () => via() }, ic("x", 20))), barra, corpo, pie);
    const ov = h("div", { class: "prj prj-ov arc-ov", role: "dialog", "aria-modal": "true", "aria-label": "Archivio del progetto", onclick: e => { if (e.target === ov) via(); } }, box);
    const tasto = (e) => { if (e.key === "Escape") { e.stopPropagation(); aperto ? torna() : via(); } else if (aperto && (e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.nodeName !== "INPUT") { e.preventDefault(); scorri(e.key === "ArrowRight" ? 1 : -1); } };
    const via = ov.via = () => { if (oss) oss.disconnect(); giro++; ov.remove(); document.removeEventListener("keydown", tasto, true); if (W && W.ov === ov) W = null; if (prima && prima.isConnected) prima.focus({ preventScroll: true }); };
    const piede = () => { const F = (s.L || []).filter(v => v.m !== CART).length, m = Math.max(0, Math.round((Date.now() - s.t) / 60000)); pie.textContent = !s.L ? "" : F + (F === 1 ? " file" : " file") + " · aggiornato " + (m < 1 ? "adesso" : m === 1 ? "un minuto fa" : m + " minuti fa") + (s.tagliato ? " · sono troppi: qui se ne vede solo una parte" : ""); };
    const radici = () => figli(s, -1), sola = () => { const R = radici(); return R.length === 1 && R[0].m === CART ? R[0] : null; }, vai = (k) => { qui = k; cerca = q.value = ""; aperto = null; disegna(); corpo.scrollTop = 0; };
    const percorso = (k) => { const P = []; for (let v = s.L[k]; v; v = s.L[v.p]) P.unshift(v); return P; };
    function disegna() {
      if (oss) oss.disconnect(); giro++; box.classList.remove("arc-vd"); bv.replaceChildren(ic(vista === "lista" ? "griglia" : "lista")); bv.title = vista === "lista" ? "Vedi le miniature grandi" : "Vedi come elenco"; bv.setAttribute("aria-label", bv.title);
      if (!s.L) { corpo.replaceChildren(h("div", { class: "arc-gr" }, Array.from({ length: 8 }, () => h("div", { class: "arc-sk" })))); return; }
      const rad = sola(); if (qui === -1 && rad) qui = rad.k; const P = qui >= 0 ? percorso(qui) : []; br.replaceChildren(...(rad ? [] : [passo("Tutto", -1, qui === -1)]), ...P.flatMap((v, i) => [i || !rad ? ic("next", 13) : "", passo(v.n, v.k, i === P.length - 1)]).filter(Boolean));
      const Q = cerca ? cerca.toLowerCase().split(/\s+/) : null, V = Q ? s.L.filter(v => v.p !== -1 || v.m !== CART).filter(v => Q.every(x => v.n.toLowerCase().includes(x))).sort((a, b) => a.n.localeCompare(b.n, "it", { numeric: true })).slice(0, 300) : figli(s, qui); s.V = V.filter(v => v.m !== CART);
      oss = osserva(s, corpo); const giu = vista === "lista", el = V.map(v => voce(v, giu, Q));
      corpo.replaceChildren(...(s.persi.length && qui === (rad ? rad.k : -1) ? [h("p", { class: "prj-al" }, "Non si apre più: " + s.persi.join(", ") + ". Il collegamento va controllato.")] : []), V.length ? h("div", { class: giu ? "arc-li" : "arc-gr", role: "list" }, el) : h("p", { class: "prj-no arc-vu" }, Q ? "Nessun file con questo nome." : s.persi.length && !s.L.length ? "" : "Questa cartella è vuota.")); el.forEach(e => { const m = e.querySelector("[data-mini]"); if (m && !m.querySelector("img")) oss.observe(m); }); piede();
    }
    const passo = (n, k, ult) => h("button", { type: "button", "aria-current": ult ? "page" : null, onclick: () => vai(k) }, n);
    function voce(v, giu, Q) {
      const c = v.m === CART, u = s.mini.get(v.i), m = h("span", { class: "arc-mi", "data-mini": !c && v.l ? v.i : null }, c ? ic("cart", giu ? 24 : 46) : segno(v)); if (u) metti(m, u); const n = c ? s.L.filter(x => x.p === v.k).length : 0, dove = Q && v.p >= 0 ? s.L[v.p].n : "";
      return h("button", { type: "button", role: "listitem", class: "arc-vo" + (c ? " c" : ""), title: v.n, "data-f": v.i, onclick: () => c ? vai(v.k) : vedi(v) }, m, h("span", { class: "arc-tx" }, h("b", {}, v.n), h("small", {}, c ? (n ? n + (n === 1 ? " elemento" : " elementi") : "Vuota") : [dove, peso(v.d), quando(v.t)].filter(Boolean).join(" · "))), giu && !c ? segno(v) : null);
    }
    /* ---------------- un file */
    const torna = () => { const f = aperto; aperto = null; disegna(); const e = f && corpo.querySelector('[data-f="' + f.i + '"]'); if (e) { e.scrollIntoView({ block: "nearest" }); e.focus({ preventScroll: true }); } }, scorri = (d) => { const i = s.V.findIndex(x => x.i === aperto.i), n = s.V[i + d]; if (n) vedi(n); };
    function vedi(v) {
      aperto = v; const g = ++giro; if (oss) oss.disconnect(); box.classList.add("arc-vd"); const i = s.V.findIndex(x => x.i === v.i), u = s.mini.get(v.i), sc = s.o.archivio.sc, zona = h("div", { class: "arc-zo" + (foto(v) ? " f" : "") }), P = (d, t) => h("button", { type: "button", class: "prj-x", "aria-label": t, title: t, disabled: !s.V[i + d], onclick: () => scorri(d) }, ic(d < 0 ? "back" : "next", 20));
      const lk = v.m.indexOf(G) === 0 ? "https://drive.google.com/open?id=" : "https://drive.google.com/file/d/", sg = h("button", { type: "button", class: "prj-b", id: "arc-sc", onclick: () => scarica(v, sg) }, ic("giu", 16), h("span", {}, v.m.indexOf(G) === 0 ? "Scarica PDF" : "Scarica"));
      corpo.replaceChildren(h("div", { class: "arc-te" }, h("button", { type: "button", class: "prj-b tr", id: "arc-torna", onclick: torna }, ic("back"), "File"), h("b", { title: v.n }, v.n), h("span", {}, P(-1, "File precedente"), P(1, "File successivo"))), zona, sc ? h("div", { class: "arc-az" }, /shortcut$/.test(v.m) ? null : sg, h("a", { class: "prj-b", href: lk + v.i + (v.m.indexOf(G) === 0 ? "" : "/view"), target: "_blank", rel: "noopener" }, ic("fuori", 16), h("span", {}, "Apri in Drive"))) : "");
      if (u) zona.append(h("img", { class: "arc-pr", src: u, alt: "" })); pie.textContent = [peso(v.d), quando(v.t)].filter(Boolean).join(" · ");
      if (!siVede(v)) { zona.classList.add("no"); if (!u) zona.append(segno(v)); zona.append(h("p", {}, /shortcut$/.test(v.m) ? "È una scorciatoia: si apre solo da Google Drive." : "Questo tipo di file non si può vedere qui." + (sc ? " Scaricalo o aprilo in Drive." : " Chiedi al Referente del Tavolo."))); return; }
      const at = h("span", { class: "arc-at", role: "status" }, h("span", { class: "prj-sp" }), foto(v) ? "" : "Apro il documento…"); zona.append(at);
      intero(s, v).then(async x => {
        if (g !== giro) return; if (x.url) { const im = h("img", { alt: v.n, src: x.url }); await im.decode().catch(() => { }); if (g === giro) zona.replaceChildren(im); }
        else if (x.mime === "application/pdf") { const d = h("div", { class: "prj-pv arc-pv", tabindex: "0", "aria-label": v.n }); await o.pdf(d, x.b.slice(), () => { if (g === giro) { zona.classList.remove("f"); zona.replaceChildren(d); } }); }
        else if (x.mime === DOCX) { const r = await RELIMP.leggi(x.b.slice().buffer, true), c = RELPAG.pulisci(r.html), I = Object.fromEntries(r.foto.map(f => [f.k, f])); c.querySelectorAll("figure").forEach(f => { const y = I[f.getAttribute("data-f")]; if (y) { const im = h("img", { alt: "" }); im.src = URL.createObjectURL(new Blob([y.bytes], { type: y.mime })); im.onload = () => URL.revokeObjectURL(im.src); f.replaceChildren(im); } else f.remove(); }); if (g === giro) zona.replaceChildren(h("div", { class: "prj-lg arc-tt", tabindex: "0" }, h("p", { class: "prj-so" }, "Solo il testo e le foto: l'impaginazione si vede aprendo il file."), [...c.childNodes])); }
        else zona.replaceChildren(h("pre", { class: "arc-tt", tabindex: "0" }, new TextDecoder().decode(x.b).slice(0, 400000)));
      }).catch(e => { if (g === giro) { at.remove(); zona.classList.add("no"); zona.append(h("p", {}, o.dire(e))); } });
      [s.V[i + 1], s.V[i - 1]].filter(x => x && siVede(x) && (foto(x) || x.d && x.d < 3 * 1048576)).forEach((x, k) => setTimeout(() => { if (g === giro && !s.F.has(x.i)) intero(s, x).catch(() => { }); }, 500 + k * 400));      // quelli accanto, in anticipo
    }
    async function scarica(v, b) { b.disabled = true; b.classList.add("occ"); try { const r = await chiedi(s, { fa: "scarica", file: v.i }), u = URL.createObjectURL(new Blob([byte(r.b64)], { type: r.mime })), a = h("a", { href: u, download: r.nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } catch (e) { o.toast(o.dire(e), "warn"); } finally { b.disabled = false; b.classList.remove("occ"); } }
    /* l'elenco aggiornato arriva mentre si guarda: si resta nella stessa cartella */
    W = { ov, s, box, piede, riporta: (v) => { const id = v && qui >= 0 && v[qui] ? v[qui].i : ""; if (id) { const n = s.L.find(x => x.i === id); qui = n ? n.k : -1; } if (!aperto) { const y = corpo.scrollTop; disegna(); corpo.scrollTop = y; } } };
    document.body.append(ov); document.addEventListener("keydown", tasto, true); disegna(); corpo.focus({ preventScroll: true });
    if (!s.L) elenco(s).catch(e => { corpo.replaceChildren(h("p", { class: "prj-no arc-vu" }, o.dire(e))); }); else if (Date.now() - s.t > 60000) elenco(s, true).catch(() => { });
  }
  const riporta = (v) => W && W.riporta(v), chiudi = () => { if (W) W.ov.via(); };
  return { apri, prepara, chiudi, scorda: () => { M.forEach(svuota); M.clear(); } };
})();

/* 2.19 – Progetti dei Tavoli: stesso file per Gestionale, App Direttivo e App Cittadino (stile in progetti.css, grafica Figma «Progetti dei Tavoli»).
   Il progetto è la scheda progetto (SCH): cinque fasi ricavate dall'archivio, un solo «Prossimo passo», cose da fare e diario.
   Il programma ospite passa: lista(tavolo), leggi(id, tavolo), fai(azione, dati, tavolo), rel(dati, tavolo) (pagina della relazione), file(id, file, tavolo), toast(testo), vai(tavolo, id|null), fissa(tavolo, id),
   zone() elenco delle zone, modulo(id) facoltativo (apre il modulo completo), arch(dati, tavolo) e archFile(dati) (2.24, archivio del progetto), appunto(id) facoltativo (2.23, solo Direttivo: apre un proprio appunto), relazione(tavolo) facoltativo → { modello, font, img, marchio, logo } (2.20, relazione di progetto). Permessi: li decide l'archivio (campo «puo»). */
const PROGETTI = (function () {
  let H = {}, box = null, T = null, L = null, P = null, vista = "", miei = false, mese = null, subito = null, aperte = new Set(), prima1 = true, giro = 0;
  const CH = {};                                                             // elenco già letto, per Tavolo
  const FASI = ["Idea", "Scheda", "Decisione", "In corso", "Concluso"], TONO = { Idea: "id", Scheda: "sc", Decisione: "de", "In corso": "co", Concluso: "fi", "Non approvato": "no" };
  const AIUTO = { Idea: "Titolo e perché", Scheda: "Si prepara la scheda", Decisione: "Tocca al Direttivo", "In corso": "Le cose da fare", Concluso: "Risultati consegnati" };
  const ICONE = ["🌳", "🌼", "🧹", "♻️", "💡", "🚸", "🚶", "🚲", "🚌", "🛣️", "🚧", "🪑", "🛝", "⚽", "🏫", "📚", "🎭", "🎉", "🤝", "👵", "🐕", "💧", "⚠️", "📌", "📷", "📋"];
  const ASS_NO = "No: il lavoro pratico non si può svolgere";
  /* domande semplici: le chiavi e i valori sono quelli della scheda progetto (schema.js) */
  const PARTI = [null,
    { t: "Dati generali", c: [["titolo", "testo", "Come si chiama il progetto?"], ["zona", "zone", "In quale zona?"], ["luogo", "area", "Dove, di preciso?", "Via, piazza, giardino, edificio"]] },
    { t: "Descrizione", c: [["problema", "area", "Quale problema o bisogno c'è?"], ["obiettivo", "area", "Che cosa cambia quando il progetto è finito?"], ["interventi", "area", "Che cosa si fa?"], ["beneficiari", "area", "Chi ne ha vantaggio?", "Facoltativo"], ["risultato_atteso", "area", "Come si capisce se è riuscito?", "Facoltativo. Per esempio: 4 panchine sistemate"]] },
    { t: "Persone coinvolte", c: [["resp_nome", "dir", "Chi è il responsabile?", "Un componente del Direttivo"], ["vice_nome", "dir", "Chi lo sostituisce?", "Un altro componente del Direttivo"], ["soggetti", "lista", "Chi altro è coinvolto?", "Facoltativo", ["Comune", "Scuole", "Parrocchie", "Associazioni", "Altri Comitati"]], ["soggetti_det", "testo", "Quale ufficio, scuola o associazione?", "Facoltativo"]] },
    { t: "Tempi", c: [["data_inizio", "data", "Quando si comincia?"], ["durata", "testo", "Quanto dura?", "Per esempio: 3 mesi"]] },
    { t: "Strumento e risorse", c: [["strumento", "uno", "Come si realizza?", "", [["Solo attività del Comitato (proposte, incontri, comunicazione: nessuna spesa né lavoro pratico)", "Solo attività del Comitato: proposte, incontri, comunicazione"], ["Patto di collaborazione ordinario con il Comune", "Patto di collaborazione ordinario con il Comune"], ["Patto di collaborazione complesso con il Comune", "Patto di collaborazione complesso con il Comune"], ["Iniziativa organizzata dal Comune", "Iniziativa organizzata dal Comune"], ["Tramite ente (associazione, parrocchia)", "Tramite un'associazione, una parrocchia o un altro ente"]]], ["strumento_ente", "testo", "Quale ente?", "", null, ["strumento", "Tramite ente (associazione, parrocchia)"]],
      ["beni", "lista", "Che cosa si chiede al Comune?", "Facoltativo", ["Materiali di consumo", "Attrezzi in comodato", "Dispositivi di protezione", "Uso di spazi comunali", "Affiancamento di personale comunale"]], ["spese_descr", "area", "Ci sono spese da far autorizzare al Comune?", "Facoltativo. Il Comitato non gestisce denaro"], ["spese_importo", "testo", "Quanto, circa? (€)", "Facoltativo"], ["lettere", "area", "Servono lettere ufficiali?", "Facoltativo. Le decide il Direttivo"]] },
    { t: "Sicurezza", c: [["sic_lavori", "scelta", "Ci sono lavori pratici da fare sul posto?", "", [["Sì", "Sì"], ["No", "No"]]], ["sic_ass", "scelta", "C'è un patto o un'iniziativa del Comune con l'assicurazione?", "", [["Sì", "Sì"], [ASS_NO, "Non ancora"]], ["sic_lavori", "Sì"]], ["sic_ass_estremi", "testo", "Quale patto o iniziativa?", "Numero o data", null, ["sic_ass", "Sì"]], ["sic_elenco", "data", "Quando è stato mandato al Comune l'elenco dei partecipanti?", "", null, ["sic_ass", "Sì"]],
      ["sic_rischi", "area", "Quali rischi vedi?", "Attrezzi, traffico, caldo, scivolate, bambini vicini", null, ["sic_lavori", "Sì"]], ["dpi", "lista", "Quali protezioni servono?", "Facoltativo", ["Guanti", "Scarpe antinfortunistiche", "Gilet alta visibilità", "Occhiali"], ["sic_lavori", "Sì"]], ["sic_info", "testo", "Chi spiega i rischi ai partecipanti, e quando?", "Facoltativo", null, ["sic_lavori", "Sì"]], ["minori", "scelta", "Partecipano minorenni?", "", [["Sì", "Sì"], ["No", "No"]]]] },
    { t: "Comunicazione e mantenimento", c: [["com", "lista", "Come si avvisano i cittadini?", "Facoltativo", ["Sito", "Social", "Chat", "Bacheche e locandine", "Punto di ascolto", "Incontro pubblico"]], ["prossimo_aggiornamento", "data", "Quando il Tavolo riferisce al Direttivo?", "Almeno ogni due mesi"], ["mantenimento", "area", "Chi se ne prende cura dopo?", "Chi, ogni quanto, con quali mezzi"]] }];
  const DOPO = ["sic_ass", "sic_ass_estremi", "sic_elenco", "sic_info", "prossimo_aggiornamento"];
  const h = (tag, a, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n.startsWith("on")) e[n] = v; else if (n === "class") e.className = v; else e.setAttribute(n, v === true ? "" : v); }
    k.flat(Infinity).forEach(x => { if (x != null && x !== false && x !== "") e.append(x.nodeType ? x : document.createTextNode(String(x))); }); return e; };
  const IC = { fase: '<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', luogo: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', data: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', ok: '<path d="m5 12 4.5 4.5L19 7"/>', dir: '<path d="M4 20h16M5 20V9l7-5 7 5v11M9 20v-6h6v6"/>', pag: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    board: '<rect x="4" y="4" width="4.5" height="16" rx="1"/><rect x="10" y="4" width="4.5" height="11" rx="1"/><rect x="16" y="4" width="4" height="7" rx="1"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>', back: '<path d="m15 6-6 6 6 6"/>', next: '<path d="m9 6 6 6-6 6"/>', piu: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', foto: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m4 17 5-4 4 3 3-2 4 3"/>', penna: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.700 1-2.500A6 6 0 0 0 12 3z"/>', file: '<path d="M20 11.500 12 19.500a5 5 0 0 1-7-7l8-8a3.500 3.500 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>' };
  const ic = (n, s) => { const e = document.createElement("span"); e.className = "prj-i"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `<svg viewBox="0 0 24 24" width="${s || 17}" height="${s || 17}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ""}</svg>`; return e; };
  const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  const oggi = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const isoDi = (s) => { let m = String(s || "").match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return m[0]; m = String(s || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0") : ""; };
  const dIt = (s, breve) => { const m = isoDi(s).match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? +m[3] + " " + (breve ? MESI[+m[2] - 1].slice(0, 3) : MESI[+m[2] - 1]) + (breve && m[1] === oggi().slice(0, 4) ? "" : " " + m[1]) : ""; };
  const dire = (e) => /azione sconosciuta|non prevista|unknown/i.test(e && e.message) ? "I progetti funzionano dopo l'aggiornamento dell'archivio alla versione 2.19 (file Code.gs)." : (e && e.message) || String(e);
  const err = (e) => H.toast(dire(e), "warn");
  const fase = (f) => h("span", { class: "prj-f " + (TONO[f] || "id") }, f);
  const COL = ["#24457f", "#1f7a4d", "#8b1e1e", "#4b2a7b", "#8a5200", "#0f6674"], av = (n, g) => { const p = String(n || "?").trim().split(/\s+/), s = [...String(n || "")].reduce((a, c) => a + c.charCodeAt(0), 0); return h("span", { class: "prj-av" + (g ? " g" : ""), "aria-hidden": "true", style: "background:" + COL[s % COL.length] }, (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase()); };
  const chi = (n) => h("span", { class: "prj-chi" }, av(n), h("span", {}, n));
  const barra = (a, b, testo) => h("span", { class: "prj-br" }, h("span", { class: "prj-bt", role: "img", "aria-label": testo }, h("i", { style: "width:" + (b ? Math.round(a / b * 100) : 0) + "%" })), h("span", {}, testo));
  const btn = (t, cls, fn, o) => h("button", Object.assign({ type: "button", class: "prj-b " + (cls || ""), onclick: fn }, o || {}), t);
  const attesa = (t) => h("p", { class: "prj-att" }, h("span", { class: "prj-sp" }), t);
  const val = (v) => v && typeof v === "object" ? [].concat(v.sel || [], v.other ? [v.other] : []).join(", ") : String(v || "").replace(/^'(?=[=+@-])/, "");
  const uno = (v) => v && typeof v === "object" ? (v.sel || [])[0] || "" : v || "";
  /* bozze di ciò che si sta scrivendo: restano sul dispositivo se cade la rete o si chiude l'app */
  const bz = { k: (id, n) => "prj_" + id + "_" + n, get(id, n) { try { return JSON.parse(localStorage.getItem(this.k(id, n)) || "null"); } catch (e) { return null; } }, set(id, n, v) { try { v ? localStorage.setItem(this.k(id, n), JSON.stringify(v)) : localStorage.removeItem(this.k(id, n)); } catch (e) { } } };

  function finestra(titolo, ...k) {
    const prima = document.activeElement, via = () => { o.remove(); document.removeEventListener("keydown", tasto, true); if (prima && prima.isConnected) prima.focus(); }, tasto = (e) => { if (e.key === "Escape") { e.stopPropagation(); via(); } };
    const o = h("div", { class: "prj prj-ov", role: "dialog", "aria-modal": "true", "aria-label": titolo, onclick: e => { if (e.target === o) via(); } }, h("div", { class: "prj-dl" }, h("div", { class: "prj-dh" }, h("h2", {}, titolo), h("button", { type: "button", class: "prj-x", "aria-label": "Chiudi", onclick: via }, ic("x", 20))), ...k));
    document.body.append(o); document.addEventListener("keydown", tasto, true); const f = o.querySelector("textarea,input,select,.prj-b"); if (f) f.focus(); o.via = via; return o;
  }
  const chiedi = (titolo, testo, si) => new Promise(ok => { const o = finestra(titolo, h("p", {}, testo), h("div", { class: "prj-az" }, btn(si, "pri", () => { ok(true); o.via(); }), btn("Annulla", "", () => { ok(false); o.via(); }))); });
  async function occupa(b, fn) { if (b) { if (b.disabled) return; b.disabled = true; b.classList.add("occ"); } try { return await fn(); } catch (e) { err(e); } finally { if (b) { b.disabled = false; b.classList.remove("occ"); } } }

  /* ================= elenco dei progetti ================= */
  const stretto = () => !box || box.clientWidth < 720;
  async function render(b, tav, id) {
    RELPAG.chiudi(); const sotto = /\/relazione$/.test(id || ""); if (sotto) id = id.replace(/\/relazione$/, "");
    box = b; T = tav; P = null; const g = ++giro; b.innerHTML = ""; b.classList.add("prj"); chiudiFinestre();
    if (id === "nuovo") { nuovo(); return; }
    if (id) { b.append(attesa("Apro il progetto…")); aperte = new Set(); prima1 = true; try { const p = await H.leggi(id, tav.id); if (g !== giro || !b.isConnected) return; P = p; if (sotto) paginaRel(); else { subito = null; pagina(); } } catch (e) { if (g !== giro) return; b.innerHTML = ""; b.append(torna(), h("p", { class: "prj-att" }, dire(e))); } return; }
    L = CH[tav.id] || null; if (L) elenco(); else b.append(attesa("Apro i progetti…"));
    try { const n = await H.lista(tav.id); if (g !== giro || !b.isConnected) return; const uguale = JSON.stringify(n) === JSON.stringify(L); CH[tav.id] = L = n; if (!uguale || !b.querySelector(".prj-vs")) elenco(); }
    catch (e) { if (g === giro && !L) { b.innerHTML = ""; b.append(h("p", { class: "prj-att" }, dire(e))); } }
  }
  const chiudiFinestre = () => document.querySelectorAll(".prj-ov").forEach(x => x.via ? x.via() : x.remove());
  const vaiA = (id) => { if (H.vai) H.vai(T.id, id); else render(box, T, id); };
  const puoNuovo = () => T.nuovo !== false;
  /* dall'elenco di tutti i Tavoli si sceglie prima il Tavolo */
  function creaNuovo() { if (!T.tutti) { vaiA("nuovo"); return; } const V = T.tutti; if (V.length === 1) { H.vai(V[0].id, "nuovo"); return; } const o = finestra("Per quale Tavolo?", h("div", { class: "prj-es" }, V.map(t => h("button", { type: "button", onclick: () => { o.via(); H.vai(t.id, "nuovo"); } }, h("span", {}, h("b", {}, t.nome)))))); }
  const seguo = (x) => x.mie.length || x.puo.gestisci && x.fase !== "Concluso";
  function elenco() {
    const b = box, st = stretto(), V = st ? ["Elenco", "Calendario"] : ["Per fase", "Elenco", "Calendario"]; if (!V.includes(vista)) vista = V[0]; b.innerHTML = "";
    const mie = L.flatMap(x => x.mie.map(c => ({ x, c }))).sort((a, c) => String(a.c.entro || "9").localeCompare(String(c.c.entro || "9")));
    mie.slice(0, 3).forEach(({ x, c }) => b.append(h("div", { class: "prj-call co" }, h("span", { class: "prj-e", "aria-hidden": "true" }, "👉"), h("div", {}, h("small", {}, "Tocca a te"), h("b", {}, c.testo), h("span", {}, x.titolo + (c.entro ? ", entro il " + dIt(c.entro) : ""))), btn("Apri", "ver", () => vaiA(x.id)))));
    b.append(h("div", { class: "prj-vs" }, h("div", { class: "prj-vt", role: "tablist", "aria-label": "Come vedere i progetti" }, V.map(v => h("button", { type: "button", role: "tab", "aria-selected": v === vista ? "true" : "false", onclick: () => { vista = v; elenco(); } }, ic({ "Per fase": "board", Elenco: "lista", Calendario: "data" }[v], 16), v))),
      L.some(seguo) && L.some(x => !seguo(x)) ? h("label", { class: "prj-mi" }, h("input", { type: "checkbox", checked: miei, onchange: e => { miei = e.target.checked; elenco(); } }), "Solo i miei") : null,
      puoNuovo() ? btn([ic("piu", 16), "Nuovo progetto"], "pri", creaNuovo, { id: "prj-nuovo" }) : null));
    const S = L.filter(x => !miei || seguo(x)), corpo = h("div", { class: "prj-corpo" }); b.append(corpo);
    if (!L.length) { corpo.append(h("div", { class: "prj-nulla" }, h("span", { class: "prj-e", "aria-hidden": "true" }, "🌱"), h("b", {}, "Nessun progetto, per ora"), h("p", {}, puoNuovo() ? "Si comincia da un'idea: che cosa vorresti migliorare, dove e perché." : "Quando il Tavolo ne propone uno, lo trovi qui."), puoNuovo() ? btn("Scrivi la prima idea", "pri", creaNuovo) : null)); }
    else if (vista === "Per fase") bacheca(corpo, S); else if (vista === "Calendario") calendario(corpo, S); else tabella(corpo, S);
    b.append(h("button", { type: "button", class: "prj-lk", onclick: comeFunziona }, "Come funziona"));
  }
  const dove = (x) => T.tutti ? h("small", { class: "prj-dv" }, x.tavoli.map(t => t.nome).join(", ")) : null;      // elenco di tutti i Tavoli: sotto il titolo c'è il Tavolo
  const manca = (x) => x.fase === "Idea" ? h("em", { class: "prj-ro" }, "Manca il responsabile") : null;
  const riga2 = (x) => x.fase === "Scheda" ? barra(x.parti, 7, x.parti + (x.parti === 1 ? " parte su 7" : " parti su 7")) : x.fase === "In corso" ? (x.relazione ? h("span", {}, "Risultati consegnati") : x.cose ? barra(x.fatte, x.cose, x.fatte + " su " + x.cose) : h("span", {}, "Cose da fare da scrivere")) : null;
  const quando = (x) => x.prossimo && x.prossimo.entro ? h("span", { class: "prj-q" + (x.prossimo.entro < oggi() ? " scad" : "") }, ic("data", 14), dIt(x.prossimo.entro)) : x.concluso ? h("span", { class: "prj-q" }, ic("data", 14), dIt(x.concluso)) : null;
  function bacheca(c, S) {
    const F = S.some(x => x.fase === "Non approvato") ? FASI.concat("Non approvato") : FASI;
    c.append(h("div", { class: "prj-bo" + (F.length > 5 ? " sei" : "") }, F.map(f => { const Q = S.filter(x => x.fase === f); return h("section", { class: "prj-co " + TONO[f], "aria-label": f }, h("header", {}, fase(f), h("span", {}, Q.length)), h("p", {}, AIUTO[f] || "Restano in archivio"),
      Q.map(x => h("button", { type: "button", class: "prj-ca", "data-id": x.id, onclick: () => vaiA(x.id) }, h("span", { class: "prj-e", "aria-hidden": "true" }, x.icona), h("b", {}, x.titolo, dove(x)), x.resp ? chi(x.resp) : x.autore ? chi(x.autore) : null, manca(x), x.rinviato && f === "Scheda" ? h("em", { class: "prj-ro" }, "Rinviato dal Direttivo") : null, riga2(x), quando(x))),
      f === "Idea" && puoNuovo() ? h("button", { type: "button", class: "prj-ag", onclick: creaNuovo }, ic("piu", 15), "Nuova idea") : null); })));
  }
  function tabella(c, S) {
    const O = { Decisione: 1, "In corso": 0, Scheda: 2, Idea: 3, Concluso: 4, "Non approvato": 5 }, Q = S.slice().sort((a, b) => O[a.fase] - O[b.fase]);
    c.append(h("div", { class: "prj-tb", role: "list" }, h("div", { class: "prj-tr th", "aria-hidden": "true" }, [["Progetto", "pag"], ["Fase", "fase"], ["Responsabile", "user"], ["Prossimo passo", "ok"], ["Entro", "data"]].map(([t, i]) => h("span", {}, ic(i, 15), t))),
      Q.map(x => h("button", { type: "button", role: "listitem", class: "prj-tr", "data-id": x.id, onclick: () => vaiA(x.id) }, h("span", { class: "c1" }, h("i", { class: "prj-e", "aria-hidden": "true" }, x.icona), h("b", {}, x.titolo, dove(x))), h("span", { class: "c2" }, fase(x.fase), h("small", {}, x.fase === "Scheda" ? x.parti + " su 7" : x.fase === "In corso" && x.cose ? x.fatte + " su " + x.cose : x.fase === "Idea" ? "Manca il responsabile" : "")),
        h("span", { class: "c3" }, x.resp ? chi(x.resp) : h("em", { class: "prj-ro" }, "Da scegliere")), h("span", { class: "c4" }, x.prossimo ? x.prossimo.testo : "Nessuno"), h("span", { class: "c5" }, x.prossimo && x.prossimo.entro ? dIt(x.prossimo.entro) : x.concluso ? "Finito" : "Da fissare"), h("span", { class: "c6" }, ic("next", 17))))));
    if (!Q.length) c.append(h("p", { class: "prj-no" }, "Nessun progetto tra quelli che segui."));
  }
  function calendario(c, S) {
    const E = S.flatMap(x => x.scadenze.map(s => ({ d: isoDi(s.data), t: s.testo, x }))).filter(e => e.d).sort((a, b) => a.d.localeCompare(b.d));
    if (!mese) mese = oggi().slice(0, 7); const [y, m] = mese.split("-").map(Number), sposta = (n) => { const d = new Date(y, m - 1 + n, 1); mese = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); c.innerHTML = ""; calendario(c, S); };
    c.append(h("div", { class: "prj-cm" }, h("b", { "aria-live": "polite" }, MESI[m - 1][0].toUpperCase() + MESI[m - 1].slice(1) + " " + y), h("span", {}, h("button", { type: "button", class: "prj-b q", "aria-label": "Mese precedente", onclick: () => sposta(-1) }, ic("back")), btn("Oggi", "q", () => { mese = null; c.innerHTML = ""; calendario(c, S); }), h("button", { type: "button", class: "prj-b q", "aria-label": "Mese successivo", onclick: () => sposta(1) }, ic("next")))));
    const ev = (e) => h("button", { type: "button", class: "prj-ev " + TONO[e.x.fase], title: e.x.titolo, onclick: () => vaiA(e.x.id) }, h("span", { "aria-hidden": "true" }, e.x.icona + " "), e.t);
    if (stretto()) { const Q = E.filter(e => e.d.slice(0, 7) === mese); c.append(Q.length ? h("div", { class: "prj-cl" }, Q.map(e => h("div", {}, h("b", {}, dIt(e.d, true)), ev(e)))) : h("p", { class: "prj-no" }, "Nessuna scadenza in questo mese.")); return; }
    const primo = new Date(y, m - 1, 1), via = (primo.getDay() + 6) % 7, n = new Date(y, m, 0).getDate(), g = h("div", { class: "prj-cg" }, ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"].map(d => h("span", { class: "gg" }, d)));
    for (let i = 0; i < Math.ceil((via + n) / 7) * 7; i++) { const d = new Date(y, m - 1, 1 - via + i), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); g.append(h("div", { class: (d.getMonth() !== m - 1 ? "fuori" : "") + (k === oggi() ? " oggi" : "") + (i % 7 > 4 ? " we" : "") }, h("span", {}, d.getDate()), E.filter(e => e.d === k).map(ev))); }
    c.append(g);
  }
  function comeFunziona() {
    const o = finestra("Come funziona", h("ol", { class: "prj-cf" }, [["Idea", "Si parte da un'idea", "Scrivi che cosa vorresti migliorare, dove e perché."], ["Scheda", "Il Tavolo prepara la scheda", "La compilano il Referente e chi ha delegato. Tutti possono aggiungere appunti. L'app dice che cosa manca."], ["Decisione", "Il Direttivo decide", "Finché non approva, il progetto non parte."], ["In corso", "Si fanno le cose da fare", "Ognuna ha una persona e una data. Quando hai finito tocchi «È fatto»."], ["Concluso", "Si chiude con i risultati", "Che cosa è stato fatto e chi se ne prende cura."]].map(([f, t, s], i) => h("li", { class: TONO[f] }, h("span", { "aria-hidden": "true" }, i + 1), h("div", {}, h("b", {}, t), h("p", {}, s))))), h("div", { class: "prj-az" }, btn("Ho capito", "pri", () => o.via())));
  }
  const torna = (t) => h("button", { type: "button", class: "prj-b tr", id: "prj-torna", onclick: () => vaiA(null) }, ic("back"), t || "Progetti");

  /* ================= nuovo progetto: tre domande ================= */
  function nuovo() {
    const b = box, B = bz.get("nuovo", T.id) || {}, tok = B.tok || "prg" + Date.now().toString(36) + Math.random().toString(36).slice(2, 14); let icona = B.icona || "📋";
    const salva = () => bz.set("nuovo", T.id, { titolo: t.value, luogo: lu.value, problema: pr.value, zona: z.leggi(), icona, tok });
    const t = h("input", { type: "text", id: "prj-n-t", maxlength: 160, oninput: () => salva() }), lu = h("input", { type: "text", id: "prj-n-l", maxlength: 300, oninput: () => salva() }), pr = h("textarea", { id: "prj-n-p", rows: 4, maxlength: 4000, oninput: () => salva() }), z = scegliLista(H.zone(), B.zona, () => salva());
    t.value = B.titolo || ""; lu.value = B.luogo || ""; pr.value = B.problema || "";
    const ii = h("div", { class: "prj-ii", role: "group", "aria-label": "Icona" }, ICONE.map(x => h("button", { type: "button", "aria-pressed": x === icona ? "true" : "false", "aria-label": "Icona " + x, onclick: e => { icona = x; ii.querySelectorAll("button").forEach(y => y.setAttribute("aria-pressed", y === e.currentTarget)); salva(); } }, x)));
    const camp = (id, l, c, a) => h("div", { class: "prj-cp" }, h("label", { for: id }, l), a ? h("small", {}, a) : null, c);
    b.append(torna(), h("div", { class: "prj-pg prj-nv" }, h("h1", {}, "Nuovo progetto"), h("p", { class: "prj-so" }, "Tavolo " + T.nome + ". Bastano tre risposte."),
      camp("prj-n-t", "Che cosa vorresti migliorare?", t, "Diventa il titolo del progetto"), camp("prj-n-l", "Dove?", lu, "Via, piazza, giardino"), h("div", { class: "prj-cp" }, h("b", { class: "lb" }, "In quale zona?"), h("small", {}, "Facoltativo"), z), camp("prj-n-p", "Perché serve?", pr), h("div", { class: "prj-cp" }, h("b", { class: "lb" }, "Scegli un'icona"), ii),
      h("p", { class: "prj-nt" }, "Il resto della scheda si compila dopo, insieme al Tavolo."),
      h("div", { class: "prj-az" }, btn("Crea il progetto", "pri", e => occupa(e.currentTarget, async () => {
        const v = { titolo: t.value.trim(), luogo: lu.value.trim(), problema: pr.value.trim(), zona: z.leggi() }; const m = !v.titolo ? t : !v.luogo ? lu : !v.problema ? pr : null; if (m) { m.focus(); throw new Error("Rispondi alle tre domande: che cosa, dove e perché."); }
        const r = await H.fai("nuovo", { tavolo: T.id, valori: v, icona, token: tok }, T.id); bz.set("nuovo", T.id, null); delete CH[T.id]; H.toast("Progetto creato.", "ok"); vaiA(r.progetto.id); }), { id: "prj-crea" }))));
    if (!B.titolo) t.focus();
  }

  /* ================= pagina del progetto ================= */
  async function fai(azione, dati, ok) {
    const id = P.id, r = await H.fai(azione, Object.assign({ id }, dati), T.id); delete CH[T.id];
    if (r.progetto && P && P.id === id) { P = r.progetto; pagina(true); } if (ok) H.toast(ok, "ok"); return r;
  }
  const sezione = (id, t, ...k) => h("section", { class: "prj-se", id }, h("h2", {}, t), ...k);
  function pagina(resta) {
    const b = box, p = P, y = window.scrollY, pu = p.puo; b.innerHTML = "";
    const chiuso = ["Concluso", "Non approvato"].includes(p.fase), idx = FASI.indexOf(p.fase);
    const prop = (i, l, ...v) => h("div", { class: "prj-pr" }, h("span", {}, ic(i, 16), l), h("div", {}, ...v));
    const appr = (p.decisioni || []).filter(d => /^Approvat/.test(d.esito)).slice(-1)[0] || (/^Approvat/.test(uno(p.valori.esito)) ? { esito: uno(p.valori.esito), data: p.valori.appr_data, verbale: p.valori.appr_verbale } : null);
    const ico = pu.gestisci && !chiuso ? h("button", { type: "button", class: "prj-ico", "aria-label": "Cambia l'icona del progetto", title: "Cambia icona", onclick: cambiaIcona }, p.icona) : h("span", { class: "prj-ico", "aria-hidden": "true" }, p.icona);
    b.append(h("div", { class: "prj-tt" }, torna(), H.modulo ? h("button", { type: "button", class: "prj-b tr", id: "prj-modulo", onclick: () => H.modulo(p.id) }, ic("pag"), "Modulo completo e stampa") : null),
      h("article", { class: "prj-pg" }, h("div", { class: "prj-fa " + (TONO[p.fase] || "") }), ico, h("h1", {}, p.titolo),
        h("div", { class: "prj-ps" },
          prop("fase", "Fase", idx < 0 ? fase(p.fase) : h("ol", { class: "prj-pf", "aria-label": "Percorso del progetto" }, FASI.map((f, i) => h("li", { class: i < idx ? "ok" : i === idx ? "qui" : "", "aria-current": i === idx ? "step" : null }, i === idx ? fase(f) : [i < idx ? ic("ok", 14) : null, f]))), idx < 0 ? null : h("small", { class: "prj-di" }, (idx + 1) + " di 5")),
          prop("user", "Responsabile", p.resp ? chi(p.resp) : h("em", { class: "prj-ro" }, "Da scegliere"), p.vice ? [h("span", { class: "prj-m" }, "con"), chi(p.vice)] : null, pu.nomina && !chiuso ? btn(p.resp ? "Cambia" : "Scegli", "q", nomina, { id: "prj-resp" }) : null),
          p.autore ? prop("idea", "Proposto da", p.autore) : null, p.scrivono && !chiuso ? prop("penna", "Scrivono", h("span", { class: "prj-sv" }, p.scrivono.length ? p.scrivono.map((x, i) => [i ? ", " : "", x.nome, x.come === "Delega" ? h("small", {}, " (delega)") : ""]) : h("em", { class: "prj-ro" }, "Il Tavolo non ha un Referente")), pu.rel ? btn("Delega", "q", delega, { id: "prj-delega" }) : null) : null, prop("luogo", "Dove", [val(p.valori.luogo), p.zona].filter(Boolean).join(" · ") || "—"),
          appr ? prop("dir", "Approvato", dIt(appr.data) + (appr.verbale ? ", verbale n. " + appr.verbale : "") + (appr.esito === "Approvato con modifiche" ? ", con modifiche" : "")) : null,
          idx < 2 && idx >= 0 ? prop("ok", "Scheda", barra(p.parti, 7, p.parti + (p.parti === 1 ? " parte pronta su 7" : " parti pronte su 7"))) : p.cose ? prop("ok", "Avanzamento", barra(p.fatte, p.cose, p.fatte + (p.fatte === 1 ? " cosa fatta su " : " cose fatte su ") + p.cose)) : null,
          prop("pag", "Numero", p.id)),
        avvisi(), passo(), archivio(), cose(), schedaP(), relazione(), appunti(), diario()));
    if (resta) window.scrollTo(0, y); else window.scrollTo(0, 0);
    if (p.archivio && H.arch) PRGARCH.prepara(arcO());
  }
  function avvisi() {
    const u = (P.decisioni || []).slice(-1)[0], out = [];
    if (u && u.motivo && (u.esito === "Rinviato" && P.fase === "Scheda" || u.esito === "Approvato con modifiche" && P.fase === "In corso" || u.esito === "Non approvato")) out.push(h("div", { class: "prj-call de" }, h("span", { class: "prj-e", "aria-hidden": "true" }, u.esito === "Non approvato" ? "🚫" : u.esito === "Rinviato" ? "⏳" : "✏️"), h("div", {}, h("small", {}, u.esito + " dal Direttivo il " + dIt(u.data) + ", verbale n. " + u.verbale), h("span", { class: "gr" }, u.motivo))));
    return out;
  }
  const chiamata = (tono, emo, sopra, titolo, sotto, ...az) => h("div", { class: "prj-call " + tono, "data-passo": "1" }, h("span", { class: "prj-e", "aria-hidden": "true" }, emo), h("div", {}, h("small", {}, sopra), h("b", {}, titolo), sotto ? h("span", {}, sotto) : null), az.flat().filter(Boolean).length ? h("div", { class: "prj-ca2" }, az) : null);
  function azioniCosa(c) {
    const pu = P.puo; if (c.fatto || !(c.mia || pu.gestisci)) return [];
    const bl = c.genere === "pratico" && (P.fase !== "In corso" || !P.sicuro);
    return c.genere === "parere" ? [c.mia ? btn("Rispondi", "vio", () => testoCosa(c, "parere")) : null] : [c.mia && c.risposta !== "Non posso" ? btn(c.risposta === "Ci sono" ? "Non posso più" : "Non posso", "", () => testoCosa(c, "Non posso")) : null, c.mia && c.genere === "pratico" && !c.risposta ? btn("Ci sono", "ver", e => occupa(e.currentTarget, () => fai("cosa", { fa: "Ci sono", cosa: { id: c.id } }, "Grazie: il Tavolo lo sa."))) : null,
      c.mia ? btn("Serve aiuto", "", () => testoCosa(c, "aiuto")) : null, bl ? null : btn("È fatto", "ver", e => occupa(e.currentTarget, () => fai("cosa", { fa: "fatto", cosa: { id: c.id } }, "Segnato come fatto.")))];
  }
  const blocco = (c) => c.genere === "pratico" && !c.fatto ? (P.fase !== "In corso" ? "Si potrà fare solo dopo l'approvazione del Direttivo." : !P.sicuro ? "Manca l'assicurazione: il lavoro non può partire (scheda, parte 6)." : "") : "";
  function passo() {
    const n = P.prossimo, pu = P.puo, out = []; if (!n) return out;
    const apri = (k) => () => { aperte.add(k); pagina(true); const e = box.querySelector("#prj-p" + k); if (e) { e.scrollIntoView({ block: "start" }); const f = e.querySelector("input,textarea,select"); if (f) f.focus({ preventScroll: true }); } };
    const cs = n.tipo === "cosa" && P.lista.find(c => c.id === n.cosa), mie = P.lista.filter(c => c.mia && !c.fatto && c !== cs), K = "Prossimo passo";
    if (n.tipo === "responsabile") out.push(chiamata("id", "👉", K, n.testo, pu.nomina ? "Sono due componenti del Direttivo: seguono il progetto fino alla fine." : "Li scelgono i Coordinatori, il Referente o il vice del Tavolo.", pu.nomina ? btn("Scegli", "pri", nomina) : null));
    else if (n.tipo === "parte") out.push(chiamata("sc", "👉", K, n.testo, pu.scheda ? "La compilano il Referente e chi ha delegato." : "La compilano il Referente e chi ha delegato: tu puoi aggiungere appunti.", pu.scheda ? btn("Compila", "pri", apri(n.parte)) : null));
    else if (n.tipo === "manda") out.push(chiamata("sc", "👉", K, n.testo, "La scheda è completa.", pu.gestisci ? btn("Manda al Direttivo", "pri", async e => { const b = e.currentTarget; if (await chiedi("Mandare la scheda al Direttivo?", "La scheda si blocca finché il Direttivo non decide. Coordinatori e Segretario ricevono un avviso.", "Manda")) occupa(b, () => fai("manda", {}, "Scheda mandata al Direttivo.")); }, { id: "prj-manda" }) : null));
    else if (n.tipo === "decisione") out.push(chiamata("de", "🗳️", K, n.testo, "Mandata il " + dIt(P.mandata) + (P.mandata_da ? " da " + P.mandata_da : "") + ". Per ora la scheda è bloccata.", pu.gestisci ? btn("Riprendi la scheda", "", async e => { const b = e.currentTarget; if (await chiedi("Riprendere la scheda?", "Torna al Tavolo per modificarla. Poi va mandata di nuovo.", "Riprendi")) occupa(b, () => fai("ritira", {}, "La scheda è di nuovo del Tavolo.")); }) : null, pu.decidi ? btn("Registra la decisione", "pri", decidi, { id: "prj-decidi" }) : null));
    else if (n.tipo === "aggiungi") out.push(chiamata("co", "👉", K, n.testo, pu.gestisci ? "Per ognuna indica chi se ne occupa ed entro quando." : "Le scrive il responsabile.", pu.gestisci ? btn("Aggiungi", "ver", () => formCosa()) : null));
    else if (n.tipo === "chiudi") out.push(chiamata("co", "🎉", "Tutte le cose da fare sono fatte", n.testo, "Tre domande, poi la relazione va al Direttivo.", pu.gestisci ? btn("Scrivi i risultati", "ver", chiudi, { id: "prj-chiudi" }) : null));
    else if (n.tipo === "presa") out.push(chiamata("de", "🗳️", K, n.testo, "I risultati sono stati consegnati il " + dIt(P.valori.chiusura_data) + ".", pu.decidi ? btn("Registra la presa d'atto", "pri", presa, { id: "prj-presa" }) : null));
    else if (cs) out.push(chiamata(cs.genere === "parere" ? "pa" : "co", cs.genere === "parere" ? "💬" : "👉", cs.mia ? (cs.genere === "parere" ? "Ti chiedono un parere" : "Tocca a te") : K, cs.testo, [cs.mia ? "" : cs.chi.nome, cs.entro ? "entro il " + dIt(cs.entro) : "", blocco(cs)].filter(Boolean).join(". ").replace(/\. entro/, ", entro"), azioniCosa(cs), blocco(cs) && P.fase === "In corso" && pu.gestisci ? btn("Completa l'assicurazione", "", apri(6)) : null));
    mie.forEach(c => out.push(chiamata(c.genere === "parere" ? "pa" : "co", c.genere === "parere" ? "💬" : "👉", c.genere === "parere" ? "Ti chiedono un parere" : "Tocca a te", c.testo, [c.entro ? "Entro il " + dIt(c.entro) : "", blocco(c)].filter(Boolean).join(". "), azioniCosa(c))));
    return out;
  }
  /* ---------------- cose da fare */
  function cose() {
    const p = P, pu = p.puo, ap = !["Concluso", "Non approvato"].includes(p.fase) && !p.relazione; if (!p.lista.length && !(pu.gestisci && ap)) return null;
    const O = p.lista.slice().sort((a, b) => (a.fatto ? 0 : 1) - (b.fatto ? 0 : 1) || String(a.fatto || a.entro || "9").localeCompare(String(b.fatto || b.entro || "9")));
    return sezione("prj-cose", "Cose da fare", h("ul", { class: "prj-cd" }, O.map(c => { const puo = ap && (c.mia || pu.gestisci), bl = blocco(c), sc = !c.fatto && c.entro && c.entro < oggi();
      const ck = h("button", { type: "button", class: "prj-ck", role: "checkbox", "aria-checked": c.fatto ? "true" : "false", "aria-label": c.testo, disabled: !puo || (!c.fatto && !!bl) || (c.genere === "parere" && !c.fatto && !c.mia), title: bl || null, onclick: e => c.genere === "parere" && !c.fatto ? testoCosa(c, "parere") : occupa(e.currentTarget, () => fai("cosa", { fa: c.fatto ? "riapri" : "fatto", cosa: { id: c.id } })) }, c.fatto ? ic("ok", 15) : null);
      return h("li", { class: c.fatto ? "ok" : "", "data-c": c.id }, ck, h("div", { class: "t" }, pu.gestisci && ap ? h("button", { type: "button", class: "prj-tx", title: "Modifica", onclick: () => formCosa(c) }, c.testo) : h("span", {}, c.testo),
        h("small", {}, [c.chi.nome, c.genere === "pratico" ? "lavoro pratico" : c.genere === "parere" ? "parere" : "", c.risposta && !c.fatto ? (c.risposta === "Ci sono" ? "ha confermato" : "non può") : ""].filter(Boolean).join(" · "))), av(c.chi.nome), h("time", { class: sc ? "scad" : "" }, c.fatto ? dIt(c.fatto, true) : c.entro ? dIt(c.entro, true) : "")); })),
      pu.gestisci && ap ? h("button", { type: "button", class: "prj-ag", id: "prj-cosa", onclick: () => formCosa() }, ic("piu", 16), "Aggiungi una cosa da fare") : null);
  }
  function formCosa(c) {
    c = c || { testo: "", entro: "", genere: "fare", chi: {} };
    const te = h("input", { type: "text", id: "prj-ct", maxlength: 200, value: c.testo }), en = h("input", { type: "date", id: "prj-ce", value: c.entro }); let ge = c.genere;
    const kp = (x) => x.tipo + "|" + (x.rif || x.nome), sc = kp(c.chi), pe = h("div", { class: "prj-pe", role: "radiogroup", "aria-label": "Chi se ne occupa" }, P.persone.map((x, i) => h("label", {}, av(x.nome, true), h("span", {}, h("b", {}, x.nome), h("small", {}, x.nota)), h("input", { type: "radio", name: "prj-chi", value: i, checked: kp(x) === sc || (c.id && x.nome === c.chi.nome && x.tipo === c.chi.tipo) }))));
    const gg = gruppo([["fare", "Una cosa da fare"], ["pratico", "Un lavoro pratico sul posto"], ["parere", "Un parere da dare"]], ge, v => { ge = v; av2.hidden = v !== "pratico"; }), av2 = h("p", { class: "prj-nt", hidden: ge !== "pratico" }, "I lavori pratici partono solo dopo l'approvazione del Direttivo e con l'assicurazione.");
    const o = finestra(c.id ? "Modifica" : "Che cosa c'è da fare?", h("div", { class: "prj-cp" }, h("label", { for: "prj-ct" }, "Scrivilo in poche parole"), te), h("div", { class: "prj-cp" }, h("b", { class: "lb" }, "Che cos'è?"), gg, av2), h("div", { class: "prj-cp" }, h("b", { class: "lb" }, "Chi se ne occupa?"), pe), h("div", { class: "prj-cp" }, h("label", { for: "prj-ce" }, "Entro quando?"), h("small", {}, "Facoltativo"), en),
      h("div", { class: "prj-az" }, btn(c.id ? "Salva" : "Aggiungi e avvisa", "pri", e => occupa(e.currentTarget, async () => { const i = pe.querySelector("input:checked"); if (!te.value.trim()) { te.focus(); throw new Error("Scrivi che cosa c'è da fare."); } if (!i) throw new Error("Scegli chi se ne occupa."); const x = P.persone[+i.value];
        const r = await fai("cosa", { fa: "salva", cosa: { id: c.id, testo: te.value.trim(), entro: en.value, genere: ge, chi: { nome: x.nome, tipo: x.tipo, rif: x.rif } } }); o.via(); H.toast(r.email === false ? "Salvato. Avvisa tu " + x.nome + ": non abbiamo un indirizzo e-mail." : r.email ? "Salvato: " + x.nome + " riceve un'e-mail." : "Salvato.", "ok"); }), { id: "prj-cok" }),
        c.id ? btn("Elimina", "ros", async e => { const b = e.currentTarget; o.via(); if (await chiedi("Eliminare questa cosa da fare?", "«" + c.testo + "»", "Elimina")) occupa(b, () => fai("cosa", { fa: "togli", cosa: { id: c.id } }, "Eliminata.")); }) : null));
  }
  function testoCosa(c, fa) {
    const X = { parere: ["Il tuo parere", c.testo, "Invia il parere"], aiuto: ["Che aiuto ti serve?", "Lo leggono il responsabile e il Referente del Tavolo. Resta nel diario.", "Chiedi aiuto"], "Non posso": ["Non puoi occupartene?", "Avvisiamo il responsabile, che la affida a un'altra persona.", "Avvisa"] }[fa], t = h("textarea", { rows: 4, maxlength: 2000, "aria-label": X[0], placeholder: fa === "Non posso" ? "Motivo (facoltativo)" : "" });
    const o = finestra(X[0], h("p", {}, X[1]), t, h("div", { class: "prj-az" }, btn(X[2], "pri", e => occupa(e.currentTarget, async () => { if (fa === "parere" && !t.value.trim()) throw new Error("Scrivi il tuo parere."); await fai("cosa", { fa, cosa: { id: c.id }, testo: t.value.trim() }, "Inviato."); o.via(); })), btn("Annulla", "", () => o.via())));
  }
  /* ---------------- scheda: le parti si aprono una alla volta */
  function gruppo(opz, sel, fn, vert) { const g = h("div", { class: "prj-gr" + (vert ? " v" : ""), role: "radiogroup" }, opz.map(([v, l]) => h("button", { type: "button", role: "radio", "aria-checked": v === sel ? "true" : "false", onclick: e => { g.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", x === e.currentTarget)); fn(v); } }, l))); return g; }
  function scegliLista(opz, v0, fn) {
    const o0 = v0 && typeof v0 === "object" ? v0 : { sel: v0 ? [v0] : [], other: "" }, S = new Set(o0.sel || []), O = [...new Set([...opz, ...S])], al = h("input", { type: "text", class: "alt", "aria-label": "Altro", placeholder: "Altro", maxlength: 200, value: o0.other || "", oninput: () => fn() });
    const g = h("div", { class: "prj-gr m" }, O.map(x => h("button", { type: "button", "aria-pressed": S.has(x) ? "true" : "false", onclick: e => { S.has(x) ? S.delete(x) : S.add(x); e.currentTarget.setAttribute("aria-pressed", S.has(x)); fn(); } }, x)), al); g.leggi = () => ({ sel: O.filter(x => S.has(x)), other: al.value.trim() }); return g;
  }
  function schedaP() {
    const p = P, pu = p.puo, ap = p.aperto, corso = p.fase === "In corso" && !p.relazione && pu.gestisci;
    if (p.prossimo && p.prossimo.tipo === "parte" && pu.scheda && prima1 && p.fase === "Scheda") aperte.add(p.prossimo.parte); prima1 = false;
    const riga = (n, t, stato, tono, corpo) => { const k = String(n), on = aperte.has(n), id = "prj-c" + n; return h("div", { class: "prj-pt" + (on ? " on" : ""), id: "prj-p" + n }, h("button", { type: "button", class: "prj-ph", "aria-expanded": on ? "true" : "false", "aria-controls": id, onclick: () => { on ? aperte.delete(n) : aperte.add(n); pagina(true); } }, ic("next", 16), h("b", {}, k + ". " + t), h("small", { class: tono || "" }, tono === "ok" ? ic("ok", 14) : null, stato)), on ? h("div", { class: "prj-pc", id }, corpo()) : null); };
    const S = h("div", { class: "prj-sc" }, p.elenco.map(x => riga(x.n, x.titolo, bz.get(p.id, x.n) && (ap ? pu.scheda : corso) ? "Da salvare" : x.ok ? "Fatta" : "Da compilare", x.ok ? "ok" : ap ? "da" : "", () => parte(x, ap && pu.scheda, corso))));
    const D = p.decisioni.length ? p.decisioni : uno(p.valori.esito) ? [{ esito: uno(p.valori.esito), data: p.valori.appr_data, verbale: p.valori.appr_verbale, motivo: p.valori.appr_modifiche }] : [];
    S.append(riga(8, "Approvazione del Direttivo", D.length ? D[D.length - 1].esito : "Nella fase 3", /^Approvat/.test(D.length ? D[D.length - 1].esito : "") ? "ok" : "", () => D.length ? h("dl", { class: "prj-dl2" }, D.map(d => [h("dt", {}, dIt(d.data) + (d.verbale ? ", verbale n. " + d.verbale : "")), h("dd", {}, d.esito + (d.motivo ? ": " + d.motivo : ""))])) : h("p", { class: "prj-no" }, "La registrano i Coordinatori e il Segretario quando il Direttivo ha deciso.")));
    const R = [["risultati", "Che cosa è stato fatto"], ["n_volontari", "Volontari"], ["ore", "Ore in tutto"], ["risposte", "Risposte del Comune o degli enti"], ["criticita", "Difficoltà e suggerimenti"], ["mantenimento", "Chi se ne prende cura"]].filter(([k]) => val(p.valori[k]));
    S.append(riga(9, "Chiusura e risultati", p.relazione ? "Consegnati" : "A fine progetto", p.relazione ? "ok" : "", () => p.relazione ? h("dl", { class: "prj-dl2" }, R.map(([k, l]) => [h("dt", {}, l), h("dd", {}, val(p.valori[k]))]), p.concluso ? [h("dt", {}, "Presa d'atto del Direttivo"), h("dd", {}, dIt(p.concluso) + (p.valori.presa_verbale ? ", verbale n. " + p.valori.presa_verbale : ""))] : null) : h("p", { class: "prj-no" }, "Si compila quando le cose da fare sono finite.")));
    return sezione("prj-scheda", "Scheda del progetto", h("p", { class: "prj-so" }, ap ? (pu.scheda ? "Si compila un pezzo alla volta, anche in più persone." : "La scrivono il Referente e chi ha delegato. Tu puoi leggerla, aggiungere appunti e scrivere nel diario.") : p.fase === "Decisione" ? "Bloccata: il Direttivo decide su questo testo." : "In sola lettura" + (corso ? ", tranne assicurazione e aggiornamenti." : ".")), S);
  }
  function parte(x, scrivi, corso) {
    const n = x.n, C = PARTI[n].c, W = C.filter(c => c[1] !== "dir" && (scrivi || (corso && DOPO.includes(c[0])))), v0 = P.valori, dz = W.length ? bz.get(P.id, n) : null, out = h("div", {}), V = {}, prima = dz ? dz.prima : {};
    W.forEach(([k]) => { V[k] = dz && k in dz.v ? dz.v[k] : v0[k]; if (!dz) prima[k] = v0[k] == null ? "" : v0[k]; });
    const tocca = () => { bz.set(P.id, n, { v: V, prima }); vedi(); }, F = [];
    const leggi = (c) => { const k = c[0], w = val(v0[k]); if (!w) return null; const o = Array.isArray(c[4]) && Array.isArray(c[4][0]) ? c[4].find(z => z[0] === uno(v0[k])) : null; return h("div", { class: "prj-lt" }, h("small", {}, c[2]), h("p", {}, c[1] === "data" ? dIt(w) : o ? o[1] : w)); };
    C.forEach(c => { const [k, tipo, dom, aiuto, opz, se] = c, id = "prj-f-" + k;
      if (!W.includes(c) || (tipo === "dir" && !P.puo.gestisci)) { const l = leggi(c); if (l) out.append(l); else if (tipo === "dir") out.append(h("div", { class: "prj-lt" }, h("small", {}, dom), h("p", { class: "prj-ro" }, "Da scegliere: lo fanno i Coordinatori, il Referente o il vice del Tavolo"))); return; }
      let i, gr = false; const cur = V[k];
      if (tipo === "area") { i = h("textarea", { id, rows: 3, maxlength: 4000, oninput: e => { V[k] = e.target.value; tocca(); } }); i.value = val(cur); }
      else if (tipo === "testo" || tipo === "data") i = h("input", { id, type: tipo === "data" ? "date" : "text", maxlength: tipo === "data" ? null : 300, value: tipo === "data" ? isoDi(cur) : val(cur), oninput: e => { V[k] = e.target.value; tocca(); } });
      else if (tipo === "dir") i = h("select", { id, onchange: e => { V[k] = e.target.value; tocca(); } }, h("option", { value: "" }, "Scegli…"), [...new Set([...P.direttivo, ...(val(cur) ? [val(cur)] : [])])].map(d => h("option", { value: d, selected: d === val(cur) }, d)));
      else if (tipo === "scelta" || tipo === "uno") { gr = true; i = gruppo(opz, uno(cur), v => { V[k] = v; tocca(); }, tipo === "uno"); }
      else { gr = true; i = scegliLista(tipo === "zone" ? H.zone() : opz, cur, () => { V[k] = i.leggi(); tocca(); }); }
      if (gr) i.setAttribute("aria-label", dom);
      const w = h("div", { class: "prj-cp" }, gr ? h("b", { class: "lb" }, dom) : h("label", { for: id }, dom), aiuto ? h("small", {}, aiuto) : null, i); F.push([w, se]); out.append(w); });
    if (n === 3 && P.puo.nomina && !["Concluso", "Non approvato"].includes(P.fase)) out.prepend(h("div", { class: "prj-az", style: "margin-bottom:14px" }, btn(P.resp ? "Cambia responsabile o vice" : "Scegli responsabile e vice", "", nomina)));
    const ck = (k) => uno(k in V ? V[k] : v0[k]), al = n === 6 ? h("p", { class: "prj-al" }, h("span", { "aria-hidden": "true" }, "⚠️ "), "Senza assicurazione i lavori non possono partire. Puoi comunque finire la scheda.") : null;
    const vedi = () => { F.forEach(([w, se]) => { w.hidden = !!se && (ck(se[0]) !== se[1] || (se[0] === "sic_ass" && ck("sic_lavori") !== "Sì")); }); if (al) al.hidden = !(ck("sic_lavori") === "Sì" && ck("sic_ass") === ASS_NO); };
    if (al && W.length) out.append(al); vedi();
    if (!out.childNodes.length) out.append(h("p", { class: "prj-no" }, "Ancora niente."));
    if (W.length) { const succ = P.elenco.find(y => y.n > n && !y.ok) || P.elenco.find(y => y.n !== n && !y.ok);
      out.append(h("div", { class: "prj-az" }, btn("Salva questa parte", "pri", e => occupa(e.currentTarget, async () => { const m = {}, pr = {}; W.forEach(([k, tp]) => { if (tp === "dir" && !P.puo.gestisci) return; m[k] = V[k] == null ? "" : V[k]; pr[k] = prima[k]; }); const t = P.id; await H.fai("scheda", { id: t, parte: n, valori: m, prima: pr }, T.id).then(r => { bz.set(t, n, null); delete CH[T.id]; if (!P || P.id !== t) return; P = r.progetto; const ok = P.elenco.find(y => y.n === n).ok; if (ok) { aperte.delete(n); if (scrivi && succ) aperte.add(succ.n); } pagina(true); H.toast(ok || !scrivi ? "Salvato." : "Salvato. In questa parte manca ancora qualcosa.", "ok"); const y = box.querySelector("#prj-p" + (ok && scrivi && succ ? succ.n : n)); if (y && y.getBoundingClientRect().top < 60) y.scrollIntoView({ block: "start" }); }); }), { "data-salva": n }),
        dz ? btn("Scarta le modifiche", "tr", () => { bz.set(P.id, n, null); pagina(true); }) : null, x.da ? h("small", { class: "prj-m" }, "Ultima modifica: " + x.da + ", " + dIt(x.t, true)) : null)); }
    else if (x.da) out.append(h("small", { class: "prj-m" }, "Scritta da " + x.da + ", " + dIt(x.t, true)));
    return out;
  }
  /* ---------------- 2.20 relazione di progetto: Word e PDF, da scaricare o allegare alla scheda (contenuto e impaginazione in relprog.js) */
  const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const scarica = (nome, bytes, mime) => { const u = URL.createObjectURL(new Blob([bytes], { type: mime })), a = h("a", { href: u, download: nome }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
  const inB64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const daB64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  /* immagine pronta per il documento: JPEG ridotto (i loghi restano PNG) */
  async function perDoc(src, lato, png) { const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error("Immagine non leggibile.")); i.src = src; }), k = Math.min(1, lato / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const g = c.getContext("2d"); if (!png) { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0, c.width, c.height); return { bytes: daB64(c.toDataURL(png ? "image/png" : "image/jpeg", .8).split(",")[1]), est: png ? "png" : "jpg", w: c.width, h: c.height }; }
  /* 2.23: la pagina la scrivono Referente, vice e delegati (p.relScrivi); tutto il Tavolo vede l'anteprima; Word e PDF li crea, scarica e allega solo il Referente o il vice (p.puo.rel) */
  const testoRel = async (p) => (await H.rel({ id: p.id, fa: "apri", sola: true }, T.id)).testo;
  function relazione() {
    const p = P, L = p.relazioni || [], pg = p.pagina || { ver: 0 }, crea = !!H.relazione && pg.ver > 0, sc = !!p.puo.rel, ap = () => vaiA(p.id + "/relazione"); if (!L.length && !pg.ver && !p.relScrivi) return null;
    return sezione("prj-rel", "Relazione di progetto",
      h("button", { type: "button", class: "prj-rc", id: "prj-rela", onclick: ap }, h("span", { class: "prj-e", "aria-hidden": "true" }, "📝"), h("span", {}, h("b", {}, pg.ver ? (p.relScrivi ? "Apri e continua a scrivere" : "Leggi la relazione") : p.relScrivi ? "Scrivi la relazione" : "Relazione non ancora scritta"), h("small", {}, pg.ver ? "Ultima modifica: " + pg.da + ", " + dIt(pg.t, true) : "Una pagina con titoli, testo, tabelle e foto. Si può partire dalla scheda.")), ic("next", 17)),
      p.relScrivi ? importaF() : null,
      L.length ? h("p", { class: "prj-so rl" }, "Documenti allegati alla scheda") : null,
      L.length ? h("ul", { class: "prj-cd" }, L.map(r => { const w = r.mime !== "application/pdf", tit = "Revisione " + r.rev + (w ? ", Word" : ", PDF"), so = h("small", {}, [r.fase ? "Fase " + r.fase : "", r.da, dIt(r.quando, true)].filter(Boolean).join(" · ")); return h("li", {}, ic("pag", 19), h("div", { class: "t" },
          !sc && w ? h("span", {}, tit) : h("button", { type: "button", class: "prj-tx", title: sc ? "Scarica " + r.nome : "Vedi l'anteprima", onclick: e => occupa(e.currentTarget, async () => { const f = await H.file(p.id, r.id, T.id, !sc); if (sc) scarica(r.nome, daB64(f.b64), r.mime); else await mostraPdf("Relazione, revisione " + r.rev, daB64(f.b64)); }) }, tit), so),
        sc ? h("button", { type: "button", class: "prj-x s", "aria-label": "Togli dalla scheda la revisione " + r.rev + (w ? " in Word" : " in PDF"), onclick: async e => { const b = e.currentTarget; if (await chiedi("Togliere questo file dalla scheda?", "«" + r.nome + "». Resta 30 giorni nel cestino di Drive.", "Togli")) occupa(b, () => fai("relazione_togli", { file: r.id }, "File tolto dalla scheda.")); } }, ic("x", 15)) : null); })) : null,
      crea ? h("div", { class: "prj-az" }, btn("Anteprima PDF", "", e => occupa(e.currentTarget, async () => anteprima(await testoRel(p))), { id: "prj-relv" }), sc ? btn("Crea Word e PDF", "", e => occupa(e.currentTarget, async () => formRel(await testoRel(p))), { id: "prj-relb" }) : null) : null,
      (crea || L.length) && !sc ? h("p", { class: "prj-so" }, "Word e PDF li crea e li scarica il Referente del Tavolo o il vice.") : null);
  }
  /* 2.23 – importa una relazione già fatta: il Word diventa la pagina da modificare; il PDF resta un documento allegato alla scheda (solo Referente e vice) */
  function importaF() {
    const p = P, sc = !!p.puo.rel, fi = h("input", { type: "file", id: "prj-if", hidden: true, accept: ".docx," + DOCX + (sc ? ",.pdf,application/pdf" : ""), onchange: () => { const f = fi.files[0]; fi.value = ""; if (!f) return; if (/\.pdf$/i.test(f.name)) { if (sc) pdfGia(f); else H.toast("Un PDF lo allega il Referente del Tavolo. Per scriverci dentro importa il documento Word.", "warn"); return; } if (!/\.docx$/i.test(f.name)) { H.toast(/\.doc$/i.test(f.name) ? "È un vecchio file .doc: aprilo in Word e salvalo come .docx." : "Scegli un documento Word (.docx)" + (sc ? " o PDF." : "."), "warn"); return; } scegliDove(f); } });
    return [h("button", { type: "button", class: "prj-ag", id: "prj-imp", onclick: () => fi.click() }, ic("file", 16), "Importa una relazione già fatta " + (sc ? "(Word o PDF)" : "(Word)")), fi];
  }
  const vaiRel = (x) => { subito = x; vaiA(P.id + "/relazione"); };
  function scegliDove(f) {
    if (!(P.pagina && P.pagina.ver)) { vaiRel({ file: f, dove: "sostituisci" }); return; }
    const o = finestra("La relazione è già iniziata", h("p", {}, "Dove metto il testo di «" + f.name + "»?"), h("div", { class: "prj-es" }, [["fondo", "➕", "In fondo", "Il testo di adesso resta"], ["sostituisci", "🔁", "Al posto del testo di adesso", "Il testo che c'è ora si perde"]].map(([k, e, t, x]) => h("button", { type: "button", "data-dove": k, onclick: () => { o.via(); vaiRel({ file: f, dove: k }); } }, h("span", { "aria-hidden": "true" }, e), h("span", {}, h("b", {}, t), h("small", {}, x))))), h("div", { class: "prj-az" }, btn("Annulla", "", () => o.via())));
  }
  async function pdfGia(f) {
    if (f.size > 8 * 1048576) { H.toast("File troppo grande: massimo 8 MB.", "warn"); return; } const L = (P.relazioni || []).length;
    if (!await chiedi("Allegare questo PDF alla scheda?", "«" + f.name + "» diventa la relazione allegata al progetto. Il testo di un PDF non si modifica nella pagina: per quello importa il documento Word." + (L ? " Se il Direttivo non ha ancora deciso, prende il posto di quella allegata adesso." : ""), "Allega")) return;
    occupa(box.querySelector("#prj-imp"), async () => fai("relazione", { files: [{ name: f.name, mime: "application/pdf", b64: inB64(new Uint8Array(await f.arrayBuffer())) }] }, "PDF allegato alla scheda."));
  }
  /* ---------------- 2.23.1 responsabile e vice del progetto: li scelgono e li cambiano i Coordinatori, il Referente o il vice del Tavolo */
  function nomina() {
    const p = P, S = (id, v) => h("select", { id }, h("option", { value: "" }, "Scegli…"), [...new Set([...(p.direttivo || []), ...(v ? [v] : [])])].map(d => h("option", { value: d, selected: d === v }, d))), a = S("prj-rs", p.resp), b = S("prj-vs2", p.vice);
    const o = finestra("Chi segue il progetto?", h("p", {}, "Sono due componenti del Direttivo. Si possono cambiare finché il progetto è aperto."), campoV("prj-rs", "Responsabile", a), campoV("prj-vs2", "Vice, che lo sostituisce", b), h("p", { class: "prj-so" }, "Chi entra e chi esce riceve un avviso. Per scrivere scheda e relazione serve la delega."),
      h("div", { class: "prj-az" }, btn("Salva", "pri", e => occupa(e.currentTarget, async () => { if (!a.value) { a.focus(); throw new Error("Scegli il responsabile."); } if (a.value === b.value) { b.focus(); throw new Error("Responsabile e vice devono essere due persone diverse."); } await fai("responsabili", { resp: a.value, vice: b.value }, "Salvato."); o.via(); }), { id: "prj-rsok" }), btn("Annulla", "", () => o.via())));
  }
  /* ---------------- 2.23 deleghe: chi altro scrive scheda e relazione di questo progetto */
  function delega() {
    const L = P.delegabili || [], k = (x) => x.tipo + "|" + (x.rif || x.nome), D = new Set((P.delegati || []).map(k)), pe = h("div", { class: "prj-pe" }, L.map((x, i) => h("label", {}, av(x.nome, true), h("span", {}, h("b", {}, x.nome), h("small", {}, x.nota)), h("input", { type: "checkbox", value: i, checked: D.has(k(x)) }))));
    const o = finestra("Chi scrive in questo progetto?", h("p", {}, "Scegli chi può compilare la scheda e scrivere la relazione insieme al Referente e al vice. Vale solo per questo progetto."), L.length ? pe : h("p", { class: "prj-no" }, "Nel Tavolo non ci sono altre persone da delegare."), h("p", { class: "prj-so" }, "Word e PDF restano al Referente e al vice."),
      h("div", { class: "prj-az" }, L.length ? btn("Salva", "pri", e => occupa(e.currentTarget, async () => { const r = await fai("delega", { persone: [...pe.querySelectorAll("input:checked")].map(i => { const x = L[+i.value]; return { nome: x.nome, tipo: x.tipo, rif: x.rif }; }) }); o.via(); H.toast((r.senza || []).length ? "Salvato. Avvisa tu " + r.senza.join(", ") + ": non abbiamo un indirizzo e-mail." : "Salvato.", "ok"); }), { id: "prj-dlok" }) : null, btn("Annulla", "", () => o.via())));
  }
  /* ---------------- 2.23 appunti del progetto */
  const accorcia = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
  function appunti() {
    const p = P, L = p.appunti, vivo = !["Concluso", "Non approvato"].includes(p.fase); if (!L || (!L.length && !(p.puo.note && vivo))) return null; const puoi = p.puo.note && vivo;
    return sezione("prj-app", "Appunti del progetto", h("p", { class: "prj-so" }, p.relScrivi ? "Li aggiunge chiunque nel Tavolo. Da qui si mettono nella relazione." : "Li aggiunge chiunque nel Tavolo. Chi scrive la relazione può usarli."),
      puoi ? h("div", { class: "prj-az" }, btn([ic("piu", 16), "Nuovo appunto"], "", nuovoAppunto, { id: "prj-an" }), H.appunto ? btn("Collega un mio appunto", "", collega, { id: "prj-ac" }) : null) : null,
      L.length ? h("div", { class: "prj-apl" }, L.map(a => h("article", { class: "prj-ap", "data-ap": a.id }, h("header", {}, h("b", {}, a.titolo), a.togli && vivo ? h("button", { type: "button", class: "prj-x s", "data-togli": a.id, "aria-label": "Togli dal progetto l'appunto " + a.titolo, onclick: async e => { const b = e.currentTarget; if (await chiedi("Togliere questo appunto dal progetto?", "«" + a.titolo + "». " + (a.app ? "Resta nei tuoi Appunti." : a.come === "Aderente" || a.come === "Volontario" || a.come === "Esterno" ? "Si elimina con le sue foto." : "Resta negli Appunti di " + a.autore + ".") + (a.usato ? " Quello che è già nella relazione non cambia." : ""), "Togli")) occupa(b, () => fai("appunto", { fa: "togli", appunto: a.id }, "Appunto tolto dal progetto.")); } }, ic("x", 15)) : null),
          h("small", {}, [a.autore, dIt(a.quando, true), a.files.length ? a.files.length + " file" : ""].filter(Boolean).join(" · "), a.usato ? h("span", { class: "prj-us" }, ic("ok", 13), "Già usato") : null), a.estratto ? h("p", {}, accorcia(a.estratto, 220)) : null,
          h("div", { class: "prj-apz" }, a.lungo || a.files.length ? btn("Leggi tutto", "q", e => occupa(e.currentTarget, () => leggiAppunto(a)), { "data-leggi": a.id }) : null, p.relScrivi ? btn(a.usato ? "Aggiungi di nuovo" : "Aggiungi alla relazione", "q", () => vaiRel({ appunto: a.id }), { "data-usa": a.id }) : null, a.app && H.appunto ? btn("Modifica negli Appunti", "q", () => H.appunto(a.app)) : null)))) : h("p", { class: "prj-no" }, "Ancora nessun appunto."));
  }
  const apriUrl = (u) => { const a = h("a", { href: u, target: "_blank", rel: "noopener" }); document.body.append(a); a.click(); a.remove(); };
  async function leggiAppunto(a) {
    const r = (await H.rel({ id: P.id, fa: "appunto_leggi", appunto: a.id }, T.id)).appunto, F = Object.fromEntries(r.files.map(f => [f.id, f])), c = h("div", { class: "prj-lg" }), im = (f) => /^image\//.test(f.mime), foto = (f) => { const b = h("button", { type: "button", class: "prj-ft", "aria-label": "Apri la foto " + f.nome }, h("span", { class: "prj-sp" })); blobDi({ file: f }).then(u => { b.replaceChildren(h("img", { src: u, alt: f.nome })); b.onclick = () => apriUrl(u); }).catch(() => { b.textContent = "Foto non disponibile"; }); return b; };
    c.append(...RELPAG.pulisci(r.testo).childNodes); const viste = new Set(); c.querySelectorAll("figure").forEach(g => { const f = F[g.getAttribute("data-f")]; if (f && im(f)) { viste.add(f.id); g.replaceWith(foto(f)); } else g.remove(); });
    r.files.filter(f => !viste.has(f.id)).forEach(f => c.append(im(f) ? foto(f) : btn([ic("file", 16), f.nome], "", e => occupa(e.currentTarget, async () => apriUrl(await blobDi({ file: f }))))));
    finestra(r.titolo, h("p", { class: "prj-m" }, r.autore + ", " + dIt(r.quando)), c.childNodes.length ? c : h("p", { class: "prj-no" }, "Senza testo."));
  }
  function nuovoAppunto() {
    const p = P, B = bz.get(p.id, "app") || {}, tok = B.tok || "pap" + Date.now().toString(36) + Math.random().toString(36).slice(2, 14); let F = [];
    const salva = () => bz.set(p.id, "app", t.value || x.value ? { t: t.value, x: x.value, tok } : null), t = h("input", { type: "text", id: "prj-at", maxlength: 160, oninput: salva }), x = h("textarea", { id: "prj-ax", rows: 6, maxlength: 10000, oninput: salva }); t.value = B.t || ""; x.value = B.x || "";
    const li = h("div", { class: "prj-af2" }), mostra = () => li.replaceChildren(...F.map(f => h("span", {}, f.name, h("button", { type: "button", "aria-label": "Togli " + f.name, onclick: () => { F = F.filter(y => y !== f); mostra(); } }, ic("x", 13)))));
    const inp = h("input", { type: "file", id: "prj-af", accept: "image/*,application/pdf", multiple: true, hidden: true, onchange: async () => { const L = [...inp.files]; inp.value = ""; bf.disabled = true; for (const f of L) { if (F.length >= 6) { H.toast("Massimo 6 file per appunto.", "warn"); break; } try { F.push(await prepara(f)); } catch (e) { err(e); } } bf.disabled = false; mostra(); } }), bf = btn([ic("foto", 17), "Foto o PDF"], "", () => inp.click());
    const o = finestra("Nuovo appunto", h("div", { class: "prj-cp" }, h("label", { for: "prj-at" }, "Titolo"), t), h("div", { class: "prj-cp" }, h("label", { for: "prj-ax" }, "Testo"), h("small", {}, "Per un elenco comincia le righe con «-»"), x), bf, inp, li, h("p", { class: "prj-so" }, "Lo leggono le persone del Tavolo e il Direttivo" + (H.appunto ? "; lo ritrovi anche nei tuoi Appunti" : "") + ". Non scrivere dati di altri cittadini né dati sulla salute; nelle foto evita volti e targhe."),
      h("div", { class: "prj-az" }, btn("Aggiungi al progetto", "pri", e => occupa(e.currentTarget, async () => { if (!t.value.trim()) { t.focus(); throw new Error("Scrivi un titolo per l'appunto."); } if (!x.value.trim() && !F.length) { x.focus(); throw new Error("Scrivi il testo dell'appunto o aggiungi una foto."); } if (bf.disabled) throw new Error("Aspetta che i file siano pronti."); await fai("appunto", { fa: "crea", titolo: t.value.trim(), testo: x.value.trim(), files: F, token: tok }); bz.set(p.id, "app", null); o.via(); H.toast("Appunto aggiunto al progetto.", "ok"); }), { id: "prj-aok" }), btn("Annulla", "", () => o.via()))); if (!B.t) t.focus();
  }
  async function collega() {
    const b = box.querySelector("#prj-ac"); await occupa(b, async () => {
      const L = (await H.rel({ id: P.id, fa: "appunti" }, T.id)).appunti; if (!L.length) { H.toast("Non hai altri appunti da collegare: scrivine uno nuovo.", "warn"); return; }
      const al = h("p", { class: "prj-al", hidden: true }, "Un appunto personale collegato si può leggere, con i suoi allegati: lo vedono il Tavolo, aderenti ed esterni compresi, e il Direttivo."), pe = h("div", { class: "prj-pe", onchange: () => { al.hidden = ![...pe.querySelectorAll("input:checked")].some(i => !L[+i.dataset.i].pubblicato); } }, L.map((a, i) => h("label", {}, h("span", { class: "prj-e", "aria-hidden": "true" }, "🗒️"), h("span", {}, h("b", {}, a.titolo || "Senza titolo"), h("small", {}, (a.pubblicato ? "Pubblicato al Direttivo" : "Personale") + " · " + dIt(a.quando, true))), h("input", { type: "checkbox", value: a.id, "data-i": i }))));
      const o = finestra("Collega i tuoi appunti", h("p", {}, "Il testo resta uno solo: se lo cambi negli Appunti, cambia anche qui."), pe, al, h("div", { class: "prj-az" }, btn("Collega", "pri", e => occupa(e.currentTarget, async () => { const S = [...pe.querySelectorAll("input:checked")].map(i => i.value); if (!S.length) throw new Error("Scegli almeno un appunto."); await fai("appunto", { fa: "collega", appunti: S }, S.length === 1 ? "Appunto collegato." : "Appunti collegati."); o.via(); }), { id: "prj-acok" }), btn("Annulla", "", () => o.via())));
    });
  }
  /* pagina della relazione (relpagina.js) */
  function paginaRel() {
    const p = P, t = T, w = subito; subito = null; RELPAG.apri(box, { subito: w, appunti: () => p.appunti || [], id: p.id, progetto: p, toast: H.toast, dire, torna: () => vaiA(p.id), prepara, rel: (d) => H.rel(d, t.id), file: (id) => H.file(p.id, id, t.id), anteprima: H.relazione ? anteprima : null, esporta: H.relazione && p.puo.rel ? formRel : null });
  }
  async function documento(p, testo) {
    const A = await H.relazione(T.id, p.id), foto = {}; let no = 0;
    for (const id of RELPROG.fotoIn(testo)) if (!foto[id]) try { const f = await H.file(p.id, id, T.id); foto[id] = await perDoc("data:" + f.mime + ";base64," + f.b64, 1100); } catch (e) { no++; }
    if (no) H.toast(no === 1 ? "Una foto non si apre: nel documento manca." : no + " foto non si aprono: nel documento mancano.", "warn");
    const d = RELPROG.daPagina(testo, p, { foto, marchio: A.marchio }); if (A.logo) try { d.logo = await perDoc(A.logo, 500, true); } catch (e) { }
    return { d, A };
  }
  async function anteprima(testo) {
    if (RELPAG.vuoto(testo)) { H.toast("La relazione è ancora vuota.", "warn"); return; }
    const x = await documento(P, testo); await mostraPdf("Anteprima della relazione", await RELPROG.pdf(x.d, x.A));
  }
  /* le pagine del PDF disegnate a schermo, con la scritta «ANTEPRIMA»: nessun file da scaricare o stampare. Il lettore (pdf.js, Apache-2.0) sta nella cartella «anteprima» e si carica solo qui */
  let lettore = null;
  async function apriPdf(bytes) {
    const base = new URL("anteprima/", document.baseURI).href;
    try { lettore = lettore || await import(base + "pdf.min.mjs"); } catch (e) { throw new Error(location.protocol === "file:" ? "L'anteprima si vede nell'app installata, non nel file aperto dal computer." : "Per la prima anteprima serve la rete: riprova."); }
    lettore.GlobalWorkerOptions.workerSrc = base + "pdf.worker.min.mjs"; return lettore.getDocument({ data: bytes, isEvalSupported: false, enableXfa: false }).promise;
  }
  /* pagine del PDF dentro un elemento già a schermo; marca = scritta di traverso. Restituisce la funzione dello zoom */
  async function paginePdf(el, doc, marca) {
    let zoom = 1, oss = null; const p1 = await doc.getPage(1), v1 = p1.getViewport({ scale: 1 });
    async function pagina1(c) {
      const n = +c.dataset.n, pg = await doc.getPage(n), dpr = Math.min(2, window.devicePixelRatio || 1), v = pg.getViewport({ scale: c.clientWidth / pg.getViewport({ scale: 1 }).width * dpr }); if (!c.isConnected || !c.clientWidth) return; c.width = Math.round(v.width); c.height = Math.round(v.height); c.style.aspectRatio = v.width + "/" + v.height;
      const g = c.getContext("2d"); await pg.render({ canvasContext: g, viewport: v }).promise; if (marca) { g.save(); g.translate(c.width / 2, c.height / 2); g.rotate(-Math.PI / 4); g.textAlign = "center"; g.font = "700 " + Math.round(c.width / 7) + "px sans-serif"; g.fillStyle = "rgba(140,30,30,.10)"; g.fillText(marca, 0, 0); g.restore(); } c.dataset.ok = "1";
    }
    function disegna() { if (oss) oss.disconnect(); const su = el.scrollHeight ? el.scrollTop / el.scrollHeight : 0; el.replaceChildren(...Array.from({ length: doc.numPages }, (x, i) => h("canvas", { "data-n": i + 1, role: "img", "aria-label": "Pagina " + (i + 1), style: "width:" + Math.round(zoom * 100) + "%;aspect-ratio:" + v1.width + "/" + v1.height })));
      oss = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { oss.unobserve(x.target); pagina1(x.target).catch(() => { }); } }), { root: el, rootMargin: "600px" }); el.querySelectorAll("canvas").forEach(c => oss.observe(c)); el.scrollTop = su * el.scrollHeight; }
    disegna(); el.focus({ preventScroll: true }); return (d) => { const z = Math.min(2.5, Math.max(.5, zoom + d)); if (z !== zoom) { zoom = z; disegna(); } };
  }
  const tastiZoom = (fn) => [h("button", { type: "button", class: "prj-x", "aria-label": "Rimpicciolisci", onclick: () => fn(-.25) }, "−"), h("button", { type: "button", class: "prj-x", "aria-label": "Ingrandisci", onclick: () => fn(.25) }, "+")];
  async function mostraPdf(titolo, bytes) {
    const doc = await apriPdf(bytes); let scala = () => { };
    const el = h("div", { class: "prj-pv", tabindex: "0", "aria-label": titolo + ", " + doc.numPages + " pagine", oncontextmenu: e => e.preventDefault() }), o = finestra(titolo, h("div", { class: "prj-pz" }, h("small", {}, doc.numPages + (doc.numPages === 1 ? " pagina" : " pagine") + " · solo da leggere"), tastiZoom(d => scala(d))), el);
    o.classList.add("prj-pvo"); scala = await paginePdf(el, doc, "ANTEPRIMA");
  }
  /* ---------------- 2.24 archivio del progetto: file di Google Drive (finestra in archivio.js) */
  const arcO = () => { const p = P, t = T; return { id: p.id, archivio: p.archivio, arch: (d) => H.arch(d, t.id), file: (d) => H.archFile(d), toast: H.toast, dire, pdf: async (el, bytes, pronto) => { const doc = await apriPdf(bytes); let scala = () => { }; pronto(); el.before(h("div", { class: "prj-pz arc-pz" }, h("small", {}, doc.numPages + (doc.numPages === 1 ? " pagina" : " pagine")), tastiZoom(d => scala(d)))); scala = await paginePdf(el, doc); } }; };
  function archivio() {
    const p = P, a = p.archivio; if (!a || !H.arch) return null; const no = p.puo.nomina, chiuso = ["Concluso", "Non approvato"].includes(p.fase); if (!a.v.length && !no) return null;
    if (!a.v.length) return chiuso ? null : h("button", { type: "button", class: "prj-rc prj-arn", id: "prj-arcc", onclick: gestisciArc }, h("span", { class: "prj-e", "aria-hidden": "true" }, "🗂️"), h("span", {}, h("b", {}, "Collega una cartella di Google Drive"), h("small", {}, "Il Tavolo vedrà i file da qui, senza account Google.")), ic("next", 17));
    return h("div", { class: "prj-arr" }, h("button", { type: "button", class: "prj-rc", id: "prj-arc", onclick: () => PRGARCH.apri(arcO()) }, h("span", { class: "prj-e", "aria-hidden": "true" }, "🗂️"), h("span", {}, h("b", {}, "Archivio del progetto"), h("small", {}, a.v.map(x => x.nome).join(", "))), ic("next", 17)), no ? btn("Gestisci", "", gestisciArc, { id: "prj-arcg" }) : null);
  }
  function gestisciArc() {
    const p = P, a = p.archivio, li = h("ul", { class: "prj-cd" }, a.v.map(x => h("li", {}, h("span", { class: "prj-e", "aria-hidden": "true" }, x.tipo === "file" ? "📄" : "📁"), h("div", { class: "t" }, h("span", {}, x.nome)), h("button", { type: "button", class: "prj-x s", "aria-label": "Scollega " + x.nome, onclick: async e => { const b = e.currentTarget; if (await chiedi("Scollegare «" + x.nome + "»?", "Il Tavolo non la vede più da qui. In Google Drive non cambia niente.", "Scollega")) occupa(b, async () => { await fai("archivio", { fa: "togli", voce: x.id }, "Scollegata."); o.via(); }); } }, ic("x", 15)))));
    const lk = h("input", { type: "text", id: "prj-al", inputmode: "url", autocomplete: "off", spellcheck: "false", placeholder: "https://drive.google.com/drive/folders/…", oninput: () => { es.replaceChildren(); bc.hidden = false; } }), es = h("div", { role: "status" }), sc = h("input", { type: "checkbox", id: "prj-asc", checked: a.sc, onchange: () => { if (a.v.length) occupa(null, async () => { await fai("archivio", { fa: "scarica", si: sc.checked }, sc.checked ? "Il Tavolo può scaricare i file." : "Il Tavolo può solo vedere i file."); }); } });
    const bc = btn("Controlla", "pri", e => occupa(e.currentTarget, async () => {
      if (!lk.value.trim()) { lk.focus(); throw new Error("Incolla il link della cartella."); } const l = lk.value.trim(), r = await H.arch({ id: p.id, fa: "verifica", link: l }, T.id), n = r.persone.length; bc.hidden = true;
      es.replaceChildren(h("div", { class: "prj-call sc arc-ve" }, h("span", { class: "prj-e", "aria-hidden": "true" }, r.tipo === "file" ? "📄" : "📁"), h("div", {}, h("small", {}, r.tipo === "file" ? "File" : r.file + " file" + (r.cartelle ? ", " + r.cartelle + (r.cartelle === 1 ? " sottocartella" : " sottocartelle") : "") + (r.tagliato ? " (o più)" : "")), h("b", {}, r.nome), r.esempi.length && r.tipo !== "file" ? h("span", {}, r.esempi.join(", ") + (r.file > r.esempi.length ? "…" : "")) : null)),
        h("p", { class: "prj-al" }, "Potranno aprire tutti questi file: " + r.persone.join(", ") + (n ? ", " : "") + "i Coordinatori e il Segretario. Controlla che non ci siano dati personali di cittadini."),
        h("div", { class: "prj-az" }, btn("Collega", "pri", x => occupa(x.currentTarget, async () => { await fai("archivio", { fa: "collega", link: l, scarica: sc.checked }, "Collegata: il Tavolo la trova nel progetto."); o.via(); }), { id: "prj-aok" }), btn("Annulla", "", () => o.via()))); es.querySelector("#prj-aok").focus();
    }), { id: "prj-ack" });
    const o = finestra("Archivio del progetto", a.v.length ? li : null, h("div", { class: "prj-cp" }, h("label", { for: "prj-al" }, a.v.length ? "Aggiungi un'altra cartella o un file" : "Link della cartella o del file"), h("small", {}, "In Google Drive: tasto destro sulla cartella › Condividi › Copia link"), lk), a.conto ? h("p", { class: "prj-so" }, "La cartella deve essere condivisa almeno in lettura con ", h("b", {}, a.conto), ", se non è già di quell'account.") : null, h("label", { class: "prj-op" }, sc, h("span", {}, h("b", {}, "Il Tavolo può anche scaricare i file"), h("small", {}, "Se lo togli, i file si vedono soltanto nell'app"))), h("div", { class: "prj-az" }, bc), es); lk.focus();
  }
  function formRel(testo) {
    const p = P; let pronta = null; if (RELPAG.vuoto(testo)) { H.toast("La relazione è ancora vuota.", "warn"); return; }
    const st = h("p", { class: "prj-m", role: "status" }), prepara2 = async () => { if (pronta) return pronta; st.textContent = "Preparo il documento…"; try { return pronta = await documento(p, testo); } finally { st.textContent = ""; } };
    const word = async () => { const x = await prepara2(); return x.w = x.w || RELPROG.docx(x.d, x.A.modello); }, pdf = async () => { const x = await prepara2(); return x.p = x.p || await RELPROG.pdf(x.d, x.A); };
    const allega = async (files) => { const r = await H.fai("relazione", { id: p.id, files }, T.id); o.via(); H.toast("Relazione allegata alla scheda.", "ok"); if (P && P.id === p.id) { P = r.progetto; if (box.querySelector("#prj-rel")) pagina(true); } };
    const fi = h("input", { type: "file", id: "prj-rfile", hidden: true, accept: ".docx,.pdf,application/pdf," + DOCX, onchange: () => { const f = fi.files[0]; fi.value = ""; if (!f) return; occupa(bm, async () => { const w = /\.docx$/i.test(f.name); if (!w && !/\.pdf$/i.test(f.name)) throw new Error("Scegli un file Word (.docx) o PDF."); if (f.size > 8 * 1048576) throw new Error("File troppo grande: massimo 8 MB."); await allega([{ name: f.name, mime: w ? DOCX : "application/pdf", b64: inB64(new Uint8Array(await f.arrayBuffer())) }]); }); } });
    const bm = btn("Allega un file modificato", "tr", () => fi.click(), { id: "prj-rm" });
    const o = finestra("Crea Word e PDF", h("p", {}, "La relazione prende copertina, indice, intestazioni e piè di pagina del modello Relazione. I capitoli si numerano da soli."), h("p", { class: "prj-so" }, "Rileggi prima il testo: controlla che non ci siano nomi o dati di altri cittadini."),
      h("div", { class: "prj-az" }, btn("Scarica Word", "", e => occupa(e.currentTarget, async () => { const b = await word(); scarica(RELPROG.nome(pronta.d, "docx"), b, DOCX); }), { id: "prj-rw" }), btn("Scarica PDF", "", e => occupa(e.currentTarget, async () => { const b = await pdf(); scarica(RELPROG.nome(pronta.d, "pdf"), b, "application/pdf"); }), { id: "prj-rp" }),
        p.puo.rel ? btn("Allega alla scheda", "pri", e => occupa(e.currentTarget, async () => { const w = await word(), f = await pdf(); await allega([{ name: RELPROG.nome(pronta.d, "docx"), mime: DOCX, b64: inB64(w) }, { name: RELPROG.nome(pronta.d, "pdf"), mime: "application/pdf", b64: inB64(f) }]); }), { id: "prj-ra" }) : null), st,
      p.puo.rel ? h("div", { class: "prj-rm" }, h("small", {}, "Hai corretto il Word scaricato? Allega la tua versione."), bm, fi) : null);
  }
  /* foto ridotte sul dispositivo (via anche posizione e altri dati nascosti nella foto); i PDF restano come sono */
  async function prepara(f) {
    if (f.type === "application/pdf") { if (f.size > 5.5 * 1048576) throw new Error("Il PDF è troppo grande: massimo 5 MB."); return { name: f.name, mime: f.type, b64: await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = () => ko(new Error("File non leggibile.")); r.readAsDataURL(f); }) }; }
    const u = URL.createObjectURL(f);
    try { const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error("Questo file non si può aggiungere: scegli una foto o un PDF.")); i.src = u; }), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return { name: f.name.replace(/\.[^.]*$/, "") + ".jpg", mime: "image/jpeg", b64: c.toDataURL("image/jpeg", .8).split(",")[1] }; } finally { URL.revokeObjectURL(u); }
  }
  /* ---------------- diario */
  const FC = new Map(), blobDi = async (n) => { if (!FC.has(n.file.id)) FC.set(n.file.id, H.file(P.id, n.file.id, T.id).then(f => { const b = atob(f.b64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: n.file.mime })); }).catch(e => { FC.delete(n.file.id); throw e; })); return FC.get(n.file.id); };
  function diario() {
    const p = P, vivo = !["Concluso", "Non approvato"].includes(p.fase), out = h("div", { class: "prj-dr" }); let f = null;
    if (p.puo.note && vivo) { const t = h("textarea", { id: "prj-nota", rows: 2, maxlength: 3000, placeholder: "Scrivi una nota al Tavolo", "aria-label": "Scrivi una nota al Tavolo", oninput: () => bz.set(p.id, "nota", t.value || null) }), nf = h("span", { class: "prj-m" }), inp = h("input", { type: "file", accept: "image/*,application/pdf", hidden: true, onchange: async () => { const x = inp.files[0]; if (!x) return; try { nf.textContent = "Preparo il file…"; f = await prepara(x); nf.textContent = f.name; } catch (e) { f = null; nf.textContent = ""; err(e); } inp.value = ""; } });
      t.value = bz.get(p.id, "nota") || "";
      out.append(h("div", { class: "prj-sn" }, t, h("div", {}, btn([ic("foto", 17), "Foto o PDF"], "", () => inp.click()), inp, nf, btn("Pubblica", "pri", e => occupa(e.currentTarget, async () => { if (!t.value.trim() && !f) { t.focus(); throw new Error("Scrivi una nota o aggiungi una foto."); } const tx = t.value.trim(), ff = f; await H.fai("nota", { id: p.id, testo: tx, file: ff }, T.id).then(r => { bz.set(p.id, "nota", null); if (P && P.id === p.id) { P = r.progetto; pagina(true); } H.toast("Pubblicato nel diario.", "ok"); }); }), { id: "prj-pub" }))),
        h("p", { class: "prj-so" }, "Lo leggono le persone del Tavolo e il Direttivo. Non scrivere dati di altri cittadini né dati sulla salute; nelle foto evita volti e targhe.")); }
    if (!p.diario.length) out.append(h("p", { class: "prj-no" }, "Nessuna nota."));
    p.diario.forEach(n => { const im = n.file && /^image\//.test(n.file.mime), fo = n.file ? (im ? h("button", { type: "button", class: "prj-ft", "aria-label": "Apri la foto " + n.file.nome }, h("span", { class: "prj-sp" })) : h("button", { type: "button", class: "prj-b" }, ic("file", 16), n.file.nome)) : null;
      if (fo) { fo.onclick = async () => { try { const u = await blobDi(n), a = h("a", { href: u, target: "_blank", rel: "noopener" }); document.body.append(a); a.click(); a.remove(); } catch (e) { err(e); } }; if (im) blobDi(n).then(u => { fo.replaceChildren(h("img", { src: u, alt: "Foto di " + n.autore })); }).catch(() => { fo.textContent = "Foto non disponibile"; }); }
      out.append(h("article", { class: "prj-no2" + (n.tipo === "aiuto" ? " ai" : n.tipo === "parere" ? " pa" : "") }, av(n.autore, true), h("div", {}, h("header", {}, h("b", {}, n.autore), h("small", {}, [/^(Aderente|Volontario|Esterno)$/.test(n.come) ? n.come : "", dIt(n.quando, true)].filter(Boolean).join(" · ")), (n.mia || p.puo.gestisci) && vivo ? h("button", { type: "button", class: "prj-x s", "aria-label": "Togli questa nota", onclick: async e => { const b = e.currentTarget; if (await chiedi("Togliere questa nota?", "Si toglie anche l'eventuale foto.", "Togli")) occupa(b, () => fai("nota_togli", { nota: n.id }, "Nota tolta.")); } }, ic("x", 15)) : null), n.testo ? h("p", {}, n.testo.replace(/^'(?=[=+@-])/, "")) : null, fo))); });
    return sezione("prj-diario", "Diario", out);
  }
  /* ---------------- decisione, chiusura, icona */
  const campoV = (id, l, i, a) => h("div", { class: "prj-cp" }, h("label", { for: id }, l), a ? h("small", {}, a) : null, i);
  function decidi() {
    let es = ""; const d = h("input", { type: "date", id: "prj-dd", max: oggi(), value: oggi() }), v = h("input", { type: "text", id: "prj-dv", maxlength: 60, placeholder: "Per esempio 7/2026" }), m = h("textarea", { id: "prj-dm", rows: 3, maxlength: 2000 }), lm = h("label", { for: "prj-dm" }, "Motivo"), w = h("div", { class: "prj-cp", hidden: true }, lm, m);
    const g = h("div", { class: "prj-es", role: "radiogroup", "aria-label": "Decisione" }, [["✅", "Approvato", "Il progetto passa a «In corso»"], ["✏️", "Approvato con modifiche", "Scrivi quali: il Tavolo le vede"], ["⏳", "Rinviato", "Torna al Tavolo con il motivo"], ["🚫", "Non approvato", "Resta in archivio con il motivo"]].map(([e, t, s]) => h("button", { type: "button", role: "radio", "aria-checked": "false", "data-es": t, onclick: x => { es = t; g.querySelectorAll("button").forEach(y => y.setAttribute("aria-checked", y === x.currentTarget)); w.hidden = t === "Approvato"; lm.textContent = t === "Approvato con modifiche" ? "Quali modifiche?" : "Motivo"; } }, h("span", { "aria-hidden": "true" }, e), h("span", {}, h("b", {}, t), h("small", {}, s)))));
    const o = finestra("Che cosa ha deciso il Direttivo?", h("p", {}, P.titolo), g, w, h("div", { class: "prj-du" }, campoV("prj-dd", "Seduta del", d), campoV("prj-dv", "Verbale n.", v)), h("div", { class: "prj-az" }, btn("Registra la decisione", "pri", e => occupa(e.currentTarget, async () => { if (!es) throw new Error("Scegli che cosa ha deciso il Direttivo."); await fai("decidi", { esito: es, data: d.value, verbale: v.value.trim(), motivo: es === "Approvato" ? "" : m.value.trim() }, "Decisione registrata."); o.via(); }), { id: "prj-dok" }), btn("Annulla", "", () => o.via())));
  }
  function presa() {
    const d = h("input", { type: "date", id: "prj-dd", max: oggi(), value: oggi() }), v = h("input", { type: "text", id: "prj-dv", maxlength: 60, placeholder: "Per esempio 8/2026" });
    const o = finestra("Presa d'atto del Direttivo", h("p", {}, "Il Direttivo ha visto i risultati: il progetto si chiude e resta in archivio."), h("div", { class: "prj-du" }, campoV("prj-dd", "Seduta del", d), campoV("prj-dv", "Verbale n.", v)), h("div", { class: "prj-az" }, btn("Concludi il progetto", "pri", e => occupa(e.currentTarget, async () => { await fai("presa", { data: d.value, verbale: v.value.trim() }, "Progetto concluso."); o.via(); }), { id: "prj-dok" }), btn("Annulla", "", () => o.via())));
  }
  function chiudi() {
    const V = P.valori, A = (id, k, r) => { const e = h("textarea", { id, rows: r || 3, maxlength: 4000 }); e.value = val(V[k]); return e; }, ri = A("prj-r1", "risultati"), ma = A("prj-r2", "mantenimento", 2), cr = A("prj-r3", "criticita", 2), rs = A("prj-r4", "risposte", 2), nv = h("input", { type: "text", inputmode: "numeric", id: "prj-r5", maxlength: 20, value: val(V.n_volontari) }), or = h("input", { type: "text", id: "prj-r6", maxlength: 20, value: val(V.ore) });
    const o = finestra("Concludi il progetto", h("p", {}, "È l'ultima parte della scheda. Il progetto si chiude quando il Direttivo ne prende atto."), campoV("prj-r1", "Che cosa è stato fatto?", ri), campoV("prj-r2", "Chi se ne prende cura da adesso?", ma), h("div", { class: "prj-du" }, campoV("prj-r5", "Quanti volontari?", nv, "Facoltativo"), campoV("prj-r6", "Quante ore in tutto?", or, "Facoltativo")), campoV("prj-r4", "Che cosa hanno risposto Comune o enti?", rs, "Facoltativo"), campoV("prj-r3", "Difficoltà e suggerimenti", cr, "Facoltativo"),
      h("p", { class: "prj-nt" }, "Le foto del dopo si aggiungono nel diario."), h("div", { class: "prj-az" }, btn("Invia al Direttivo", "pri", e => occupa(e.currentTarget, async () => { const d = { valori: { risultati: ri.value, mantenimento: ma.value, n_volontari: nv.value, ore: or.value, risposte: rs.value, criticita: cr.value } }; await fai("chiudi", d, "Risultati mandati al Direttivo."); o.via(); }), { id: "prj-dok" }), btn("Annulla", "", () => o.via())));
  }
  function cambiaIcona() { const o = finestra("Scegli un'icona", h("div", { class: "prj-ii" }, ICONE.map(x => h("button", { type: "button", "aria-label": "Icona " + x, "aria-pressed": x === P.icona ? "true" : "false", onclick: e => occupa(e.currentTarget, async () => { await fai("icona", { icona: x }); o.via(); }) }, x)))); }
  return { init: (o) => { H = o; }, render, chiudi: () => { RELPAG.chiudi(); PRGARCH.chiudi(); giro++; P = null; box = null; chiudiFinestre(); }, scorda: () => { PRGARCH.scorda(); for (const k in CH) delete CH[k]; }, comeFunziona };
})();

/* ================= 1.8 ATTIVITÀ COMITATO: volontari e Tavoli tematici =================
   Due parti: «Volontario» (Albo) e «Tavoli tematici» (aderenti, volontari e partecipanti esterni con la tessera).
   Senza tessera i Tavoli si vedono con logo e riepilogo, SENZA nomi (…/exec?tavoli=1). Con la tessera attiva l'archivio manda anche
   referente e vice, le riunioni in programma e lo stato della richiesta di partecipare (azione «tavoli_mie»).
   1.9: nell'elenco dei Tavoli solo titolo e sottotitolo; nuova parte «Consiglio Direttivo» con i referenti di zona. */
const tesOk = () => tessere().filter(t => t.stato === "Attiva");
const tavC = () => ls.get("tavoliTes", null) || { tavoli: [], t: 0, con: "" };
const tesTav = () => { const l = tesOk(); return l.find(t => t.tipo === "esterno") && !l.find(t => t.tipo !== "esterno") ? l.find(t => t.tipo === "esterno") : l.find(t => t.tipo === "aderente") || l[0] || null; };
async function tavoliScarica() {
  const L = tesOk(), c = tavC();
  if (!API || navigator.onLine === false) return Object.assign({}, c, { rete: false });
  try {
    if (L.length) {                                            // più tessere: per ogni Tavolo vale quella con cui si partecipa già
      const m = new Map(); let ok = false, ult = null;
      for (const t of L) try { const r = await pubblica("tavoli_mie", { codice: t.codice }); ok = true; r.tavoli.forEach(v => { v.con = t.codice; const p = m.get(v.id); if (!p || (!p.dentro && (v.dentro || (!p.richiesta && v.richiesta)))) { if (p && !v.riunioni.length) v.riunioni = p.riunioni; m.set(v.id, v); } }); } catch (e) { ult = e; }
      if (!ok) { if (ult && !ult.rete) aggiornaTessere(); throw ult; }
      const n = { tavoli: [...m.values()], t: Date.now(), con: "tessera" }; ls.set("tavoliTes", n); return n;
    }
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(API + (API.includes("?") ? "&" : "?") + "tavoli=1&t=" + Date.now(), { cache: "no-store", signal: ctl.signal }).then(x => x.json()).finally(() => clearTimeout(to));
    if (r && r.ok && r.tavoli) { const n = { tavoli: r.tavoli, t: Date.now(), con: "" }; ls.set("tavoliTes", n); return n; }
  } catch (e) { }
  return Object.assign({}, c, { rete: false });
}
/* senza tessera i nomi non si mostrano mai, nemmeno se restano nella copia sul telefono */
const tavoliVista = (c) => (c.tavoli || []).map(v => tesOk().length ? v : { id: v.id, nome: v.nome, materia: v.materia, obiettivi: v.obiettivi, logo: v.logo, dal: v.dal });
const tavLogo = (v, g) => `<img class="tvp-l${g ? " g" : ""}" src="${/^data:image\/(png|jpeg|webp);base64,/.test(v.logo || "") ? esc(v.logo) : "logo-tavoli.png"}" alt="">`;      // 1.11 senza logo proprio: quello dei Tavoli tematici
const quandoR = (r) => { const g = new Date(r.data + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); return g.charAt(0).toUpperCase() + g.slice(1) + (r.ora ? ", ore " + r.ora : ""); };
/* 1.9 nell'elenco solo titolo e sottotitolo: referenti, riunioni e stato della richiesta si leggono aprendo il Tavolo */
const tavCard = (v) => `<a class="tvp" href="#tavolo/${encodeURIComponent(v.id)}">${tavLogo(v)}<span class="tvp-t"><b>${esc(v.nome)}</b>${v.materia ? `<small>${esc(v.materia)}</small>` : ""}</span>${ic("next", "prch")}</a>`;
/* ---------- 1.9 Consiglio Direttivo: referenti di zona e contatti (azione «direttivo_citt», solo con una tessera attiva) ----------
   Senza tessera i nomi non arrivano dall'archivio. I contatti personali sono solo quelli che ciascun componente ha accettato di mostrare: per gli altri c'è l'e-mail del Comitato. */
const dirC = () => tesOk().length ? ls.get("direttivoTes", null) : null;
async function dirScarica() {
  if (!tesOk().length) { ls.del("direttivoTes"); return null; } if (!API || navigator.onLine === false) return dirC();
  for (const t of tesOk()) try { const r = await pubblica("direttivo_citt", { codice: t.codice }), n = { componenti: r.componenti || [], email: r.email || "", messaggi: !!r.messaggi, t: Date.now() }; ls.set("direttivoTes", n); return n; } catch (e) { }
  return dirC();
}
const zonaDue = (x) => { const m = String(x).match(/^([^(–]+?)\s*(?:\(([^)]*)\))?\s*(?:–\s*(.*))?$/) || []; return [String(m[1] || x).trim(), [m[2], m[3]].filter(Boolean).join(" · ")]; };
const telP = (t) => String(t || "").replace(/[^\d+]/g, "");
/* ---------- 1.13 pagina «Consiglio Direttivo» (#direttivo), nello stesso ordine dell'App Direttivo: referenti di zona, zone libere, componenti.
   Ogni componente si contatta con telefono (se ha scelto di mostrarlo), messaggio nell'app (azioni «msg_citt_…») ed e-mail (la sua o quella del Comitato). ---------- */
const msgC = () => tesOk().length ? ls.get("msgDir", []) || [] : [];
const msgNuovi = () => msgC().reduce((n, c) => n + (c.nuovi ? 1 : 0), 0);
let MSG_T = 0;
async function msgScarica(letta, n) {
  if (!tesOk().length) { ls.del("msgDir"); return false; } if (!API || navigator.onLine === false) return false;
  let ok = false; const L = [];
  for (const t of tesOk()) try { const r = await pubblica("msg_citt_mie", { codice: t.codice, letta: letta || "", n: n || 0 }); ok = true; (r.conversazioni || []).forEach(c => L.push(Object.assign(c, { con: t.codice }))); } catch (e) { }
  if (ok) { ls.set("msgDir", L); MSG_T = Date.now(); } return ok;
}
const inizD = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map(x => x[0] || "").join("").toUpperCase();
const avD = (c, n) => `<span class="dc-av${c.coord ? " co" : ""}" style="width:${n}px;height:${n}px;font-size:${Math.round(n * .36)}px" aria-hidden="true">${esc(inizD(c.nome))}</span>`;
const mailD = (c) => { const em = c.email || (dirC() || {}).email || EMAIL; return "mailto:" + em + (c.email ? "" : "?subject=" + encodeURIComponent("Per " + c.nome)); };
const msgH = (c) => "#direttivo-msg/" + encodeURIComponent(c.nome);
const msgPuo = () => !!(dirC() || {}).messaggi;          // l'archivio non ancora aggiornato non ha i messaggi
const conN = (c) => msgC().filter(m => m.per === c.nome).reduce((n, m) => n + m.nuovi, 0);
function parteDirettivo() {
  const n = msgNuovi(), con = tesOk().length;
  return `<section class="atv dirz" id="atv-dir"><div class="atv-h"><img class="atv-lg" src="logo-direttivo.png" alt=""><div><h2>Consiglio Direttivo</h2><p>${con ? "Referenti della tua zona e componenti: chiama, manda un messaggio o scrivi un'e-mail" : "Con una tessera del Comitato vedi chi è il referente della tua zona e come contattarlo."}</p></div>${n ? `<em>${n === 1 ? "1 risposta" : n + " risposte"}</em>` : ""}</div>
    ${con ? `<a class="pbt" id="atv-dirv" href="#direttivo">Vedi i componenti</a>` : ""}</section>` + (con || !EMAIL ? "" : righe([{ h: "mailto:" + EMAIL, i: "mail", t: "Scrivi al Comitato", s: EMAIL }]));
}
function scrDirettivoC(letto) {
  const testa = testata("Consiglio Direttivo", "Referenti di zona e componenti", "#attivita"), logo = `<img class="dir-lg" src="logo-direttivo.png" alt="Logo del Consiglio Direttivo">`;
  if (!tesOk().length) { pagina(`${testa}${logo}${porteTavoli().replace("i referenti e le riunioni e per partecipare", "i componenti del Direttivo e contattarli")}${EMAIL ? righe([{ h: "mailto:" + EMAIL, i: "mail", t: "Scrivi al Comitato", s: EMAIL }]) : ""}`, "#home", true); return; }
  const d = dirC(), C = (d && d.componenti) || [], z = {}, M = msgC();
  C.forEach(c => (c.zone || []).forEach(x => (z[x] = z[x] || []).push(c)));
  const zon = [...ZONE.filter(x => z[x] || !/^fuori dal/i.test(x)), ...Object.keys(z).filter(x => !ZONE.includes(x))], conR = zon.filter(x => z[x]), lib = zon.filter(x => !z[x]);
  const tondi = (c) => `${c.telefono ? `<a href="tel:${esc(telP(c.telefono))}" aria-label="Chiama ${esc(c.nome)}">${ic("tel")}</a>` : ""}${msgPuo() ? `<a href="${msgH(c)}" aria-label="Manda un messaggio a ${esc(c.nome)}">${ic("chat")}</a>` : ""}<a href="${esc(mailD(c))}" aria-label="${c.email ? "Scrivi un'e-mail a " + esc(c.nome) : "Scrivi al Comitato per " + esc(c.nome)}">${ic("mail")}</a>`;
  const tz = (x, k) => { const [b, s] = zonaDue(x); return k ? "" : `<b>${esc(b)}</b>${s ? `<small>${esc(s)}</small>` : ""}`; };
  pagina(`${testa}${logo}
    ${!C.length ? `<p class="phint">${letto ? (navigator.onLine === false ? "Componenti non disponibili: controlla la connessione e riprova." : "I componenti non sono ancora disponibili: riprova più tardi.") : "Carico i componenti…"}</p>` : `
    ${M.length ? `${sez("I tuoi messaggi")}<div class="tvps">${M.map(m => { const u = m.scambi[m.scambi.length - 1] || {}; return `<a class="tvp" href="#direttivo-msg/${encodeURIComponent(m.per)}">${avD(C.find(c => c.nome === m.per) || { nome: m.per }, 44)}<span class="tvp-t"><b>${esc(m.per)}</b><small class="un">${u.da === "c" ? "Tu: " : ""}${esc(u.x)}</small></span>${m.nuovi ? `<em class="msg-n" aria-label="${m.nuovi} da leggere">${m.nuovi}</em>` : ""}${ic("next", "prch")}</a>`; }).join("")}</div>` : ""}
    ${sez("Referenti di zona · " + conR.length + " su " + zon.length)}
    <div class="dcz-w"><table class="dcz"><thead><tr><th scope="col">Zona</th><th scope="col">Referente</th><th scope="col">Contatti</th></tr></thead><tbody>
      ${conR.map(x => z[x].map((c, k) => `<tr class="${k ? "seg" : ""}"><td class="z">${tz(x, k)}</td><td class="r"><span>${avD(c, 32)}<span><b>${esc(c.nome)}</b><small>${esc(c.ruolo || "Componente")}</small></span></span></td><td class="c"><div>${tondi(c)}</div></td></tr>`).join("")).join("")}
      ${lib.map(x => `<tr class="lib"><td class="z">${tz(x, 0)}</td><td class="r">Senza referente</td><td></td></tr>`).join("")}</tbody></table></div>
    ${sez("Componenti · " + C.length)}
    <div class="dcg">${C.map(c => `<div class="dcc" data-comp="${esc(c.nome)}"><div class="dcc-h">${avD(c, 46)}<span><b>${esc(c.nome)}</b><small>${esc(c.ruolo || "Componente")}</small></span></div>
      ${(c.zone || []).length ? `<div class="dcc-r"><small>Referente di zona</small><div>${c.zone.map(x => pill(zonaDue(x)[0], "v")).join("")}</div></div>` : ""}
      ${c.incarichi ? `<div class="dcc-r"><small>Incarichi</small><p>${esc(c.incarichi)}</p></div>` : ""}
      ${(c.tavoli || []).length ? `<div class="dcc-r"><small>Tavoli tematici</small><div>${c.tavoli.map(t => `<a class="ppl b" href="#tavolo/${encodeURIComponent(t.id)}">${esc(t.nome)} · ${esc(t.ruolo)}</a>`).join("")}</div></div>` : ""}
      <div class="dcc-c">${c.telefono ? `<a href="tel:${esc(telP(c.telefono))}">${ic("tel")}Chiama</a>` : ""}${msgPuo() ? `<a href="${msgH(c)}">${ic("chat")}Messaggio${conN(c) ? `<em class="msg-n">${conN(c)}</em>` : ""}</a>` : ""}<a href="${esc(mailD(c))}">${ic("mail")}E-mail</a></div>
      ${c.email ? "" : `<p class="dcc-n">L'e-mail arriva alla casella del Comitato, con il suo nome nell'oggetto.</p>`}</div>`).join("")}</div>
    ${nota("Il telefono compare solo per i componenti che hanno scelto di mostrarlo. Per segnalare un problema del quartiere usa il modulo: riceve un numero e puoi seguirlo.")}<a class="pbt ps" href="#modulo/segnalazione">Segnala un problema</a>`}`, "#home", true);
  if (!letto) { const p = JSON.stringify([dirC(), msgC()]).replace(/"t":\d+/, ""); Promise.all([dirScarica(), msgScarica()]).then(() => { if (location.hash === "#direttivo" && (!C.length || JSON.stringify([dirC(), msgC()]).replace(/"t":\d+/, "") !== p)) { const y = window.scrollY; scrDirettivoC(true); window.scrollTo(0, y); } }); }
}
function scrMsgDir(nome, letto) {
  const d = dirC(), c = ((d && d.componenti) || []).find(x => x.nome === nome), qui = "#direttivo-msg/" + encodeURIComponent(nome), sono = () => location.hash === qui || decodeURIComponent(location.hash) === "#direttivo-msg/" + nome;
  if (!tesOk().length) { location.replace("#direttivo"); return; }
  const S = msgC().filter(m => m.per === nome), L = tesOk(), m0 = S[0];
  if (!c && !m0) { pagina(`${testata("Messaggio", "Consiglio Direttivo", "#direttivo")}<p class="phint">${letto ? "Componente non trovato: torna all'elenco." : "Carico…"}</p>`, "#home", true); if (!letto) Promise.all([dirScarica(), msgScarica()]).then(() => { if (sono()) scrMsgDir(nome, true); }); return; }
  pagina(`${testata(nome, c ? c.ruolo || "Componente" : "Non fa più parte del Direttivo", "#direttivo")}
    ${S.map(m => `${S.length > 1 ? `<p class="atv-k">${esc(tt(L.find(t => t.codice === m.con) || L[0]).tit)}</p>` : ""}<div class="msg-f">${m.scambi.map(x => `<div class="msg-b ${x.da === "c" ? "io" : ""}"><p>${esc(x.x)}</p><small>${x.da === "c" ? "Tu" : esc(nome)} · ${esc(x.t)}</small></div>`).join("")}${(m.scambi[m.scambi.length - 1] || {}).da === "c" ? `<small class="msg-v">${m.letto ? "Letto" : "Inviato"}</small>` : ""}</div>`).join("")}
    ${c ? `${L.length > 1 ? `<div class="f"><label for="ms-t">Con quale tessera</label><select class="in" id="ms-t">${L.map(t => `<option value="${esc(t.codice)}" ${m0 && m0.con === t.codice ? "selected" : ""}>${esc(tt(t).tit)} · ${esc(t.codice)}</option>`).join("")}</select></div>` : ""}
    <div class="f"><label for="ms-x">Il tuo messaggio</label><textarea class="in" id="ms-x" rows="5" maxlength="1000"></textarea></div><p class="perr" id="ms-e" role="alert" hidden></p>
    <button type="button" class="pbt pb" id="ms-ok">Invia il messaggio</button>
    ${nota("Nell'app lo vede solo " + esc(nome) + ", con il nome della tua tessera; resta nell'archivio del Comitato finché non viene eliminato. La risposta arriva in questa pagina. Non scrivere dati sulla salute o altri dati delicati. In caso di pericolo chiama il 112.")}
    ${c.telefono ? `<a class="pbt ps" href="tel:${esc(telP(c.telefono))}">${ic("tel")} Chiama ${esc(c.telefono)}</a>` : ""}<a class="pbt ps" href="${esc(mailD(c))}">${ic("mail")} ${c.email ? "Scrivi un'e-mail" : "Scrivi un'e-mail al Comitato"}</a>` : ""}`, "#home", true);
  const b = $("#ms-ok"); if (b) b.onclick = async () => {
    const x = $("#ms-x").value.trim(), er = $("#ms-e"); er.hidden = true; if (x.length < 2) { er.textContent = "Scrivi il messaggio."; er.hidden = false; $("#ms-x").focus(); return; }
    b.disabled = true; b.textContent = "Invio…"; const con = L.length > 1 ? $("#ms-t").value : L[0].codice;
    try { const r = await pubblica("msg_citt_invia", { codice: con, per: nome, testo: x }); ls.set("msgDir", [Object.assign(r.conversazione, { con }), ...msgC().filter(y => y.id !== r.conversazione.id)]); toast("Messaggio inviato a " + nome + "."); if (sono()) scrMsgDir(nome, true); }
    catch (e) { b.disabled = false; b.textContent = "Invia il messaggio"; er.textContent = e.rete ? "Senza rete il messaggio non parte: riprova quando sei connesso." : e.message; er.hidden = false; } };
  const nuovi = S.filter(m => m.nuovi); if (nuovi.length) (async () => { for (const m of nuovi) await msgScarica(m.id, m.scambi.length); })();
  else if (!letto) { const p = JSON.stringify(S); msgScarica().then(() => { if (sono() && !($("#ms-x") || {}).value && JSON.stringify(msgC().filter(m => m.per === nome)) !== p) scrMsgDir(nome, true); }); }
}
const VUOLE = "Iscriviti come volontario per partecipare o proporre attività nel quartiere";
function parteVolontario() {
  const v = tesVol(), att = volAttivita(volCache()).prossime, p = att[0], n = volNuovi();
  if (v || sonoVolontario()) return `<section class="atv vol" id="atv-vol"><div class="atv-h"><span class="atv-i">${ic("volontari")}</span><div><h2>Volontario</h2><p>${v ? "Sei nell'Albo dei Volontari" : "Iscrizione all'Albo inviata"}</p></div>${n ? `<em>${n} ${n === 1 ? "novità" : "novità"}</em>` : ""}</div>
    ${p ? `<a class="atv-p" href="#volontari"><small>PROSSIMA ATTIVITÀ</small><b>${esc(p.titolo)}</b><span>${esc(volQuando(p.att))}${p.att.ritrovo ? " · " + esc(p.att.ritrovo) : ""}</span></a>` : `<p class="atv-v">Per ora nessuna attività in programma.</p>`}
    <a class="pbt" href="#volontari" id="atv-apri">Attività e comunicazioni</a><a class="atv-l" href="#modulo/proposte">Proponi un'attività nel quartiere</a></section>`;
  return `<section class="atv vol" id="atv-vol"><div class="atv-h"><span class="atv-i">${ic("volontari")}</span><div><h2>Volontario</h2></div></div>
    <p class="atv-x">${VUOLE}</p><a class="pbt" href="#modulo/albo" id="atv-iscr">Iscriviti all'Albo dei Volontari</a></section>`;
}
function porteTavoli() {          // come si entra nei Tavoli, per chi non ha una tessera
  return `${sez("Vuoi partecipare?")}${nota("Per vedere i referenti e le riunioni e per partecipare serve una tessera del Comitato: aderente, volontario o partecipante esterno.")}
    ${righe([{ h: "#modulo/adesione", i: "adesione", bg: "#FDF0EF", col: "#8B1E1E", t: "Aderisci al Comitato", s: "Per chi vive, lavora o studia nel quartiere" }, sonoVolontario() ? null : { h: "#modulo/albo", i: "volontari", bg: "#ECFDF3", col: "#0B4D2E", t: "Diventa volontario", s: "Iscriviti all'Albo dei Volontari" },
      { h: "#esterno", i: "user", bg: "#F1ECF7", col: "#4B2E6B", t: "Partecipante esterno", s: ls.get("esterno", null) ? "Richiesta " + ls.get("esterno").id + " inviata" : "Esperti e associazioni: chiedi la tessera per i Tavoli" }, { h: "#tessera-aggiungi", i: "tessera", bg: "#EEF2FF", col: "#254EDB", t: "Ho già una tessera", s: "Scrivi il codice di attivazione" }].filter(Boolean))}`;
}
function scrAttivita() {
  const L = tesOk();
  const disegna = (c) => {
    const T = tavoliVista(c), miei = T.filter(v => v.dentro), altri = T.filter(v => !v.dentro);
    pagina(`${testata("Attività Comitato", "Volontari, Tavoli tematici e Direttivo", "#home")}
      ${L.length ? `<div class="atv-ts">${L.map(t => `<a href="#tessera-qr/${tessere().indexOf(t)}"><i style="background:${tt(t).sw}"></i><span><b>${esc(tt(t).tit)}</b><small>${esc(t.codice)}</small></span><em>QR</em></a>`).join("")}</div>` : ""}
      ${parteVolontario()}
      <section class="atv tav" id="atv-tav"><div class="atv-h"><img class="atv-lg" src="logo-tavoli.png" alt=""><div><h2>Tavoli Tematici</h2><p>Gruppi di lavoro che studiano un tema e preparano proposte per il Direttivo</p></div></div></section>
      ${miei.length ? `<p class="atv-k">I tuoi Tavoli</p><div class="tvps">${miei.map(tavCard).join("")}</div>` : ""}
      ${altri.length ? `${miei.length ? `<p class="atv-k">Altri Tavoli</p>` : ""}<div class="tvps">${altri.map(tavCard).join("")}</div>` : ""}
      ${T.length ? "" : `<p class="phint" id="atv-n">${c.t ? "Per ora non ci sono Tavoli attivi." : c.rete === false ? "Tavoli non disponibili: controlla la connessione e riprova." : "Carico i Tavoli…"}</p>`}
      ${parteDirettivo()}
      ${L.length ? "" : porteTavoli()}`, "#home", true);
  };
  const c0 = tavC(); disegna(c0);
  Promise.all([tavoliScarica(), sonoVolontario() ? volScarica(false) : null, dirScarica(), msgScarica()]).then(([c]) => { if (/^#attivita/.test(location.hash) && !$("#ov")) { const y = window.scrollY; disegna(c); window.scrollTo(0, y); } });
}
/* ---------- 1.10 appunti inoltrati al Tavolo: li legge solo chi vi partecipa (azione «tavolo_appunto») ---------- */
const oggiT = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function testoT(html) {                      // ricostruito da un elenco chiuso di elementi: nessun attributo e nessun codice da altri
  const src = new DOMParser().parseFromString("<body>" + String(html || "") + "</body>", "text/html").body, out = document.createElement("div"), OK = /^(P|BR|H2|H3|B|I|U|S|UL|OL|LI|BLOCKQUOTE)$/;
  const giro = (da, a) => da.childNodes.forEach(n => { if (n.nodeType === 3) { a.append(document.createTextNode(n.nodeValue)); return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|FIGURE|SVG|MATH)$/i.test(n.nodeName)) return;
    if (!OK.test(n.nodeName)) { giro(n, a); return; } const e = document.createElement(n.nodeName); if (n.nodeName === "LI" && n.getAttribute("data-c") === "1") e.append("✓ "); a.append(e); giro(n, e); });
  giro(src, out); return out;
}
async function fileT(v, file, b) {
  if (b) b.disabled = true; toast("Apro il file…");
  try { const f = (await pubblica("tavolo_appunto", { codice: v.con, tavolo: v.id, file })).file, x = atob(f.b64), u = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) u[i] = x.charCodeAt(i);
    const sic = /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/.test(f.mime), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([u], { type: sic ? f.mime : "application/octet-stream" })); if (sic) a.target = "_blank"; else a.download = f.name; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); }
  catch (e) { toast(e.message); } finally { if (b) b.disabled = false; }
}
async function apriAppuntoT(v, id) {
  const o = modale(`<h2>Appunto</h2><p class="sub">Carico…</p><button type="button" class="btn t" id="ta-x">Chiudi</button>`); o.querySelector("#ta-x").onclick = chiudiModale;
  try { const a = (await pubblica("tavolo_appunto", { codice: v.con, tavolo: v.id, id })).appunto; if (!o.isConnected) return;
    const d = o.firstElementChild; d.innerHTML = `<h2>${esc(a.titolo)}</h2><p class="sub">${esc(a.autore)} · ${esc(a.categoria)} · inoltrato il ${esc(String(a.t).slice(0, 10))}</p>${a.nota ? `<p><b>Messaggio al Tavolo:</b> ${esc(a.nota)}</p>` : ""}<div class="tat"></div>
      ${a.allegati.length ? `<div class="tva-f">${a.allegati.map(f => `<button type="button" data-tf="${esc(f.id)}">${ic("doc")} ${esc(f.nome)}</button>`).join("")}</div>` : ""}<button type="button" class="btn p" id="ta-x">Chiudi</button>`;
    const t = testoT(a.testo); d.querySelector(".tat").append(t.textContent.trim() ? t : "Nessun testo."); d.querySelectorAll("[data-tf]").forEach(x => x.onclick = () => fileT(v, x.dataset.tf, x)); d.querySelector("#ta-x").onclick = chiudiModale; }
  catch (e) { const p = o.querySelector(".sub"); if (p) p.textContent = e.message; }
}
function scrTavoloC(id, giaLetto) {
  const v = tavoliVista(tavC()).find(x => x.id === id), con = tesOk().length;
  if (!v) { pagina(`${testata("Tavolo tematico", "", "#attivita")}<p class="phint">${giaLetto ? "Tavolo non trovato: forse è stato chiuso." : "Carico il Tavolo…"}</p>`, "#home", true); if (!giaLetto) tavoliScarica().then(() => { if (location.hash.startsWith("#tavolo/")) scrTavoloC(id, true); }); return; }
  const rq = v.richiesta, att = rq && rq.stato === "In attesa";
  pagina(`${testata(v.nome, "Tavolo tematico", "#attivita")}
    <div class="tvp-h">${tavLogo(v, true)}<div><h1>${esc(v.nome)}</h1>${v.materia ? `<p>${esc(v.materia)}</p>` : ""}${v.dentro ? pill("Partecipi a questo Tavolo", "v") : ""}</div></div>
    ${v.obiettivi ? `${sez("Di cosa si occupa")}<p class="tvp-o">${esc(v.obiettivi)}</p>` : ""}
    ${con ? `${sez("Referenti")}${dati([["Referente", v.referente || "—"], ["Vice", v.vice]])}
      ${sez("Prossime riunioni")}${(v.riunioni || []).length ? `<div class="tvr">${v.riunioni.map(r => `<div><span class="vol-d" aria-hidden="true"><small>${esc(new Date(r.data + "T12:00").toLocaleDateString("it-IT", { month: "short" }).replace(".", "").toUpperCase())}</small><b>${+r.data.slice(8)}</b></span><span><b>${esc(quandoR(r))}</b><small>${esc([r.luogo, r.modalita && r.modalita !== "In presenza" ? r.modalita : ""].filter(Boolean).join(" · ") || "Luogo da definire")}</small>${/^https:\/\//.test(r.link || "") ? `<a href="${esc(r.link)}" target="_blank" rel="noopener">Collegati alla riunione</a>` : ""}${(r.odg || []).length ? `<details class="tvo"><summary>Ordine del giorno${(r.appunti || []).length ? " e allegati" : ""}</summary><ol>${r.odg.map(p => `<li>${esc(p)}</li>`).join("")}</ol>${(r.appunti || []).map(p => `<div class="tva-f">${p.pdf ? `<button type="button" data-tf="${esc(p.pdf)}">${ic("doc")} ${esc(p.titolo)} (PDF)</button>` : ""}${(p.files || []).map(f => `<button type="button" data-tf="${esc(f.id)}">${ic("doc")} ${esc(f.nome)}</button>`).join("")}</div>`).join("")}</details>` : ""}</span></div>`).join("")}</div>` : `<p class="phint">${tesTav() && tesTav().tipo === "esterno" && !v.dentro ? "Le riunioni le vedi quando partecipi a questo Tavolo." : "Nessuna riunione in programma."}</p>`}
      ${v.dentro ? `${sez("Progetti")}<div class="tvps"><a class="tvp" id="tvp-prg" href="#progetti/${encodeURIComponent(v.id)}"><span class="tvp-t"><b>Progetti del Tavolo</b><small id="tvp-prs">Che cosa si sta facendo e chi se ne occupa</small></span>${ic("next", "prch")}</a></div>` : ""}
      ${v.dentro && (v.appunti || []).length ? `${sez("Appunti da discutere")}<div class="tvps">${v.appunti.map(p => `<button type="button" class="tvp tap" data-tapp="${esc(p.id)}"><span class="tvp-t"><b>${esc(p.titolo)}</b><small>${esc(p.autore)} · ${esc(p.seduta ? (p.seduta.data < oggiT() ? "discusso il " : "all'ordine del giorno del ") + dIt(p.seduta.data) : "nella prossima riunione")}</small></span>${ic("next", "prch")}</button>`).join("")}</div>` : ""}
      ${v.dentro ? nota("Alle riunioni partecipi con funzione consultiva: le proposte del Tavolo le decide il Direttivo.") : att ? nota("Hai chiesto di partecipare il " + esc(rq.t) + ": decide il Referente del Tavolo.", "am")
        : `${rq && rq.stato === "Non accolta" ? nota("La richiesta precedente non è stata accolta" + (rq.nota ? ": " + esc(rq.nota) : "") + ".", "am") : ""}<button type="button" class="pbt pb" id="tvp-p">Chiedi di partecipare</button>`}
      <a class="pbt ps" href="#modulo/proposte">Invia una proposta al Comitato</a>` : porteTavoli()}`, "#home", true);
  if (v.dentro && con) prgSunto(v);
  $$("[data-tapp]").forEach(x => x.onclick = () => apriAppuntoT(v, x.dataset.tapp)); $$("[data-tf]").forEach(x => x.onclick = () => fileT(v, x.dataset.tf, x));
  const b = $("#tvp-p"); if (b) b.onclick = () => {
    const L = tesOk(), o = modale(`<h2>Chiedi di partecipare</h2><p class="sub">Tavolo «${esc(v.nome)}». La richiesta arriva al Referente con il nome della tua tessera.</p>
      ${L.length > 1 ? `<label class="vr-l" for="tp-t">Con quale tessera</label><select class="in" id="tp-t">${L.map(t => `<option value="${esc(t.codice)}">${esc(tt(t).tit)} · ${esc(t.codice)}</option>`).join("")}</select>` : ""}
      <label class="vr-l" for="tp-m">Perché vuoi partecipare (facoltativo)</label><textarea class="in" id="tp-m" rows="3" maxlength="500" placeholder="Competenze, zona che conosci, idee"></textarea>
      <button type="button" class="btn p" id="tp-ok">Invia la richiesta</button><button type="button" class="btn s" id="tp-no">Annulla</button>`);
    o.querySelector("#tp-no").onclick = chiudiModale;
    o.querySelector("#tp-ok").onclick = async (e) => { e.target.disabled = true; e.target.textContent = "Invio…";
      try { await pubblica("tavolo_partecipa", { codice: L.length > 1 ? o.querySelector("#tp-t").value : L[0].codice, tavolo: v.id, motivo: o.querySelector("#tp-m").value.trim() }); chiudiModale(); toast("Richiesta inviata al Referente del Tavolo."); await tavoliScarica(); scrTavoloC(id, true); }
      catch (x) { e.target.disabled = false; e.target.textContent = "Invia la richiesta"; toast(x.message); } };
  };
  if (!giaLetto) { const prima = JSON.stringify(v); tavoliScarica().then(() => { if (location.hash === "#tavolo/" + encodeURIComponent(id) && !$("#ov") && JSON.stringify(tavoliVista(tavC()).find(x => x.id === id)) !== prima) scrTavoloC(id, true); }); }
}
/* ---------- 1.15 Progetti del Tavolo (modulo comune progetti.js): solo per chi partecipa al Tavolo, con la sua tessera ---------- */
const prgTav = (id) => (tavC().tavoli || []).find(x => x.id === id), prgTes = (tav) => { const v = prgTav(tav), L = tesOk(); return (L.find(t => v && t.codice === v.con) || L[0] || {}); };
const PRG_ZONE = ["Lavagnola", "Santuario", "Montemoro", "Marmorassi", "Cantagalletto e zone collinari"];      // come nella scheda progetto
/* 1.18 anteprima PDF della relazione: il generatore (relazione.js) e caratteri e loghi del Comitato si scaricano solo al primo uso. Word e PDF li crea solo il Referente del Tavolo */
let relLibC = null, relModC = {};
const relCaricaC = () => relLibC = relLibC || new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "relazione.js?v=" + VERSIONE; s.onload = () => ok(); s.onerror = () => { relLibC = null; s.remove(); ko(new Error("Per la prima anteprima serve la rete.")); }; document.head.append(s); });
PROGETTI.init({ relazione: async (tav, id) => { await relCaricaC(); return relModC[id] = relModC[id] || await pubblica("prg_citt_rel", { codice: prgTes(tav).codice, id, fa: "modello" }); }, toast: (t) => toast(t), zone: () => PRG_ZONE,
  lista: async (tavolo) => (await pubblica("prg_citt_leggi", { codice: prgTes(tavolo).codice, tavolo })).progetti, leggi: async (id, tav) => (await pubblica("prg_citt_leggi", { codice: prgTes(tav).codice, id })).progetto,
  arch: (d, tav) => pubblica("prg_citt_arch", Object.assign({ codice: prgTes(tav).codice }, d)), archFile: (d) => pubblica("prg_arch_f", d), rel: (dati, tav) => pubblica("prg_citt_rel", Object.assign({ codice: prgTes(tav).codice }, dati)), fai: (azione, dati, tav) => pubblica("prg_citt", Object.assign({ codice: prgTes(tav).codice, azione }, dati)), file: async (id, file, tav, ante) => (await pubblica("prg_citt_leggi", { codice: prgTes(tav).codice, id, file, anteprima: !!ante })).file,
  vai: (tav, id) => { const h = "#progetti/" + encodeURIComponent(tav) + (id ? "/" + String(id).split("/").map(encodeURIComponent).join("/") : ""); if (location.hash === h) route(); else if (/\/nuovo$/.test(location.hash) && id) location.replace(h); else location.hash = h; } });
function scrProgettiC(tav, id, letto) {
  const sch = String(id || "").replace(/\/relazione$/, ""), rel = sch !== String(id || "");
  const v = tesOk().length && prgTav(tav), tn = "#tavolo/" + encodeURIComponent(tav);
  if (!v || !v.dentro) { pagina(`${testata("Progetti", "", "#attivita")}<p class="phint">${letto || !tesOk().length ? "I progetti li vede chi partecipa al Tavolo con la sua tessera." : "Carico i progetti…"}</p>`, "#home", true); if (!letto && tesOk().length) tavoliScarica().then(() => { if (location.hash.startsWith("#progetti/")) scrProgettiC(tav, id, true); }); return; }
  pagina(`${testata(id === "nuovo" ? "Nuovo progetto" : rel ? "Relazione" : id ? "Progetto" : "Progetti", v.nome, rel ? "#progetti/" + encodeURIComponent(tav) + "/" + encodeURIComponent(sch) : id ? "#progetti/" + encodeURIComponent(tav) : tn)}<div id="prj-box"></div>`, "#home", true);
  PROGETTI.render($("#prj-box"), { id: v.id, nome: v.nome, nuovo: true }, id || null);
}
/* nella pagina del Tavolo: quanti progetti e che cosa tocca a me */
async function prgSunto(v) { try { const L = (await pubblica("prg_citt_leggi", { codice: prgTes(v.id).codice, tavolo: v.id })).progetti, n = L.filter(x => !["Concluso", "Non approvato"].includes(x.fase)).length, m = L.reduce((a, x) => a + x.mie.length, 0), e = $("#tvp-prs"); if (e) { e.textContent = n ? n + (n === 1 ? " progetto aperto" : " progetti aperti") : L.length ? "Nessun progetto aperto" : "Ancora nessun progetto"; if (m) e.append(" · ", Object.assign(document.createElement("strong"), { textContent: m === 1 ? "1 cosa tocca a te" : m + " cose toccano a te" })); } } catch (e) { } }
/* ---------- richiesta della tessera «Partecipante esterno» ---------- */
function scrEsterno(sub) {
  const gia = ls.get("esterno", null);
  if (gia && sub !== "nuova") { pagina(`${testata("Partecipante esterno", "Tavoli tematici", "#attivita")}${pFatto("Richiesta inviata", "Il Comitato la esamina con il Referente del Tavolo e ti risponde per e-mail. Se è accolta ricevi il codice per attivare la tessera.")}
      ${ricevuta([["Numero", gia.id], ["Inviata il", gia.t], ["E-mail", gia.email]])}<a class="pbt pb" href="#tessera-aggiungi">Ho ricevuto il codice</a><a class="pbt ps" href="#attivita">Torna alle attività</a><a class="pbt ps" href="#esterno/nuova">Invia un'altra richiesta</a>`, "#home"); return; }
  const p = profilo(), nn = String(p.nome || "").trim().split(/\s+/), T = tavoliVista(tavC());
  const c = (id, l, t, req, ph, v, ac) => `<div class="f"><label for="es_${id}">${esc(l)}${req ? ' <span class="req">*</span>' : ""}</label><input class="in" id="es_${id}" type="${t}" maxlength="120" ${ac ? `autocomplete="${ac}"` : ""} placeholder="${esc(ph || "")}" value="${esc(v || "")}"></div>`;
  pagina(`${testata("Partecipante esterno", "Chiedi la tessera per i Tavoli tematici", "#attivita")}
    ${nota("Per esperti e rappresentanti di associazioni che non sono aderenti. La tessera vale solo per i Tavoli tematici: partecipi alle riunioni su invito del Referente, con funzione consultiva e senza voto.")}
    <div class="es-f">${c("nome", "Nome", "text", true, "", nn.length > 1 ? nn.slice(0, -1).join(" ") : "", "given-name")}${c("cognome", "Cognome", "text", true, "", nn.length > 1 ? nn[nn.length - 1] : "", "family-name")}${c("email", "E-mail", "email", true, "", p.email, "email")}${c("telefono", "Telefono", "tel", false, "Facoltativo", p.telefono, "tel")}
      ${c("ente", "Ente o associazione", "text", false, "Se rappresenti un'associazione o un ente", "", "organization")}${c("qualifica", "Competenza o professione", "text", false, "es. agronomo, insegnante, ingegnere")}
      <div class="f"><span class="lb">A quali Tavoli vuoi partecipare</span><div class="es-t" id="es_tav">${T.length ? T.map(v => `<label>${tavLogo(v)}<span>${esc(v.nome)}</span><input type="checkbox" value="${esc(v.id)}"></label>`).join("") : `<p class="phint">Carico i Tavoli…</p>`}</div></div>
      <div class="f"><label for="es_motivo">Perché vuoi partecipare</label><textarea class="in" id="es_motivo" rows="3" maxlength="800"></textarea></div>
      <input id="es_website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      <div class="es-i"><p>${esc(INFO("gestire la partecipazione ai Tavoli tematici"))}</p><button type="button" class="link" id="es-inf">Leggi l'informativa completa</button></div>
      <label class="pck"><input type="checkbox" id="es-ok"><i>✓</i><span>Ho letto l'informativa sui dati personali</span></label></div>
    <p class="perr" id="es-e" role="alert" hidden></p><button type="button" class="pbt pb" id="es-inv">Invia la richiesta</button><a class="pbt ps" href="#attivita">Annulla</a>`, false);
  if (!T.length) tavoliScarica().then(k => { const b = $("#es_tav"); if (b) b.innerHTML = tavoliVista(k).map(v => `<label>${tavLogo(v)}<span>${esc(v.nome)}</span><input type="checkbox" value="${esc(v.id)}"></label>`).join("") || `<p class="phint">Nessun Tavolo disponibile ora: puoi inviare lo stesso la richiesta.</p>`; });
  $(".es-f").addEventListener("input", () => { $("#es-e").hidden = true; });
  $("#es-inf").onclick = () => informativaCompleta();
  $("#es-inv").onclick = async () => {
    const g = (k) => $("#es_" + k).value.trim(), er = $("#es-e"), ko = (m, k) => { er.textContent = m; er.hidden = false; const x = k && $("#es_" + k); (x || er).scrollIntoView({ block: "center" }); if (x) x.focus(); };
    er.hidden = true;
    if (g("nome").length < 2) return ko("Scrivi il nome.", "nome"); if (g("cognome").length < 2) return ko("Scrivi il cognome.", "cognome");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g("email"))) return ko("Scrivi un indirizzo e-mail valido: serve per ricevere il codice della tessera.", "email");
    if (!g("ente") && !g("qualifica")) return ko("Scrivi l'ente o l'associazione, oppure la tua competenza.", "ente");
    if (!$("#es-ok").checked) return ko("Conferma di aver letto l'informativa.");
    const b = $("#es-inv"); b.disabled = true; b.textContent = "Invio…";
    try { const r = await pubblica("esterno_richiesta", { richiesta: { nome: g("nome"), cognome: g("cognome"), email: g("email"), telefono: g("telefono"), ente: g("ente"), qualifica: g("qualifica"), motivo: g("motivo"), website: g("website"), consenso: true, tavoli: $$("#es_tav input:checked").map(x => x.value) } });
      ls.set("esterno", { id: r.id, t: pOra(), email: g("email") }); if (location.hash === "#esterno") scrEsterno(); else location.hash = "#esterno"; }
    catch (x) { b.disabled = false; b.textContent = "Invia la richiesta"; ko(x.rete ? "Senza rete la richiesta non parte: riprova quando sei connesso." : x.message); }
  };
}

function route() {
  chiudiModale(); if (!PORT) PROGETTI.chiudi();
  const h = PORT ? HASH : location.hash.replace(/^#/, "");
  const q = PORT ? null : new URLSearchParams(location.search).get("modulo");
  if (!h && q && FORMS[q]) { location.replace("#modulo/" + q); return; }
  app.classList.toggle("larga", PORT && (!h || h === "home"));
  app.classList.toggle("modpc", PORT && /^modulo\//.test(h || ""));
  if (PORT && (!h || ["home", "inviate", "allerta", "benvenuto"].includes(h))) { scrPortale(); return; }
  if (PORT && h === "profilo") { scrPortale(); informativaCompleta(); return; }
  if (!h) { if (!ls.get("visto") && !standalone()) scrBenvenuto(); else scrHome(); return; }
  const [a, b, c] = h.split("/");
  if (a === "home") scrHome();
  else if (a === "benvenuto") scrBenvenuto();
  else if (a === "modulo") scrModulo(b, c != null ? +c : null);
  else if (a === "ok") scrOk();
  else if (a === "inviate") scrInviate();
  else if (a === "allerta") scrAllerta();
  else if (a === "avvisi") scrAvvisi();
  else if (a === "profilo") scrProfilo(b);
  else if (!PORT && a === "tessere") scrTessere();
  else if (!PORT && a === "tessera-aggiungi") scrTesseraAggiungi();
  else if (!PORT && a === "tessera") scrTessera(b);
  else if (!PORT && a === "tessera-qr") scrTesseraQr(b);
  else if (!PORT && a === "lascia") scrLascia(b);
  else if (!PORT && a === "lasciato") scrLasciato(b);
  else if (a === "volontari" && !PORT) scrVolontari(b === "benvenuto");
  else if (!PORT && (a === "attivita" || a === "tavoli")) scrAttivita();
  else if (!PORT && a === "progetti") scrProgettiC(decodeURIComponent(b || ""), c ? decodeURIComponent(c) + (/\/relazione$/.test(location.hash) ? "/relazione" : "") : "");
  else if (!PORT && a === "tavolo") scrTavoloC(decodeURIComponent(b || ""));
  else if (!PORT && a === "direttivo") scrDirettivoC();
  else if (!PORT && a === "direttivo-msg") scrMsgDir(decodeURIComponent(b || ""));
  else if (!PORT && a === "esterno") scrEsterno(b);
  else scrHome();
}
if (PORT) {
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; const h = a.getAttribute("href"); if (h === "#" || a.classList.contains("inf-link")) return; e.preventDefault(); if (h === "#profilo") { informativaCompleta(); return; } go(h); });
  document.body.classList.add("port");
  const avvio = (m) => { HASH = m && FORMS[m] ? "modulo/" + m : ""; route(); };
  try { if (window.google && google.script && google.script.url) google.script.url.getLocation(l => avvio((l.parameter || {}).modulo)); else avvio(new URLSearchParams(location.search).get("modulo")); } catch (e) { avvio(""); }
} else { window.addEventListener("hashchange", route); route(); }
caricaStato();
if (!PORT && "serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
}
