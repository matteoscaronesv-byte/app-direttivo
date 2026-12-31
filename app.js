/*! ver-app:1.26.0 */
/* App Direttivo – app pubblica e neutra per il Consiglio Direttivo di un Comitato di quartiere (1.9).
   Nome, logo, zone, confini e recapiti del Comitato NON sono nel codice: arrivano dall'archivio dopo l'accesso (marchio).
   Funzioni secondo il ruolo: Coordinatori e Segretario completi; eletti senza comunicazioni ufficiali; invitati e consiglieri in lettura. Stessa grafica dell'App Cittadino.
   Collegata all'archivio del Comitato (app web Apps Script) con la chiave personale CT-… del Gestionale.
   Le limitazioni (pratiche assegnate, documenti in sola lettura) valgono solo in questa app: l'archivio non cambia. */
"use strict";
{
const CFG = window.APP_DIRETTIVO || {};
let API = CFG.archivio || (() => { try { return JSON.parse(localStorage.getItem("ctdir_api")) || ""; } catch (e) { return ""; } })();
const GSR = () => false;                       // le parti riprese dall'App Cittadino lo usano per il Portale: qui mai
const HS = "https:" + "/" + "/";
let LOGO = "logo.png";
const VERSIONE = "1.26.0";
const LS = "ctdir_";
/* 1.9 marchio del Comitato (dall'archivio, conservato sul dispositivo) */
const M0 = { ver: "", nome: "Comitato", breve: "Comitato", nomeEsteso: "Comitato di quartiere", etichetta: "Comitato", territorio: "", email: "", citta: "", comune: "Comune",
  zone: [], logo: "", logoApp: "", logoBianco: "", appCittadino: "", gestionale: "", allerta: null, mappa: { centro: [41.9, 12.5], zoom: 6 }, confini: null, stampa: [] };
let M = Object.assign({}, M0, (() => { try { return JSON.parse(localStorage.getItem("ctdir_marchio")) || {}; } catch (e) { return {}; } })());
let EMAIL = M.email;
const ZONE = (M.zone || []).slice();
const MAX_FOTO = 3, MAX_TOT = 6 * 1024 * 1024;
const CITTADINI = ["segnalazione", "proposte", "rifiuti", "adesione", "albo"];
const INTERNI = ["verbale_assemblea", "verbale_direttivo", "verbale_tavolo", "scheda", "patto", "comunicazione"];
const TIPO = { segnalazione: ["Segnalazione problema", "segnala", "c-blu"], proposte: ["Proposta", "proposta", "c-ver"], rifiuti: ["Rifiuti e igiene urbana", "rifiuti", "c-ara"],
  adesione: ["Dichiarazione di adesione", "adesione", "c-vio"], albo: ["Albo dei Volontari", "volontari", "c-ros"],
  verbale_assemblea: ["Verbale dell'Assemblea", "doc", "c-vio"], verbale_direttivo: ["Verbale del Direttivo", "doc", "c-vio"], verbale_tavolo: ["Resoconto del Tavolo", "doc", "c-blu"],
  scheda: ["Scheda progetto", "doc", "c-ver"], patto: ["Patto di collaborazione", "patto", "c-ara"], comunicazione: ["Comunicazione ufficiale", "invio", "c-ros"] };
const CHIUSI = ["Respinto", "Chiuso"], NUOVI = ["Nuovo"];
const LABELS = {"segnalazione":[["nome","Nome e cognome","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["zona","Zona del quartiere","radio"],["luogo","Indirizzo o luogo preciso","area"],["posizione","Punto sulla mappa","geo"],["tema","Tema","check"],["descrizione","Descrizione del problema","area"],["da_quando","Da quando si presenta","text"],["gravita","Gravità","radio"],["gia_segnalato","Già segnalato ad altri?","radio"],["gia_dettagli","Se sì: a chi, data e n. pratica","text"],["data_firma","Data","date"]],"proposte":[["nome","Nome e cognome","text"],["ente","Associazione o ente","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["zona","Zona interessata","radio"],["luogo","Luogo preciso","area"],["posizione","Punto sulla mappa","geo"],["titolo","Titolo (sintetizza l'argomento)","text"],["ambito","Ambito","check"],["descrizione","Descrizione dettagliata","area"],["benefici","Benefici per il quartiere","area"],["realizzazione","Come si potrebbe realizzare","area"],["partecipa","Vuoi partecipare allo sviluppo della proposta?","radio"],["come","Se sì, come","check"],["competenze","Competenze che metto a disposizione","text"],["data_firma","Data","date"]],"albo":[["nome","Nome","text"],["cognome","Cognome","text"],["nascita","Data di nascita","date"],["cellulare","Cellulare","tel"],["email","E-mail","email"],["zona","Zona di riferimento","radio"],["legame","Rapporto con il quartiere","check"],["attivita","Per quali attività","check"],["giorni","Giorni","check"],["fasce","Fasce orarie","check"],["frequenza","Frequenza indicativa","radio"],["competenze","Competenze o abilitazioni utili","area"],["limitazioni","Limitazioni da segnalare per la sicurezza","text"],["gen_nome","Genitore o tutore: nome e cognome","text"],["gen_recapito","Recapito del genitore","text"],["data_firma","Data","date"]],"rifiuti":[["nome","Nome e cognome","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["zona","Zona","radio"],["luogo","Via, civico o punto di raccolta","area"],["posizione","Punto sulla mappa","geo"],["tipo","Tipo","check"],["argomento","Argomento","check"],["descrizione","Descrizione","area"],["soluzione","Proposta di soluzione","area"],["data_firma","Data","date"]],"scheda":[["prog_numero","Progetto n. (assegnato dal Segretario)","text"],["titolo","Titolo del progetto","text"],["tavolo","Tavolo tematico proponente","check"],["origine","Origine della proposta","check"],["origine_n","N. segnalazione / proposta","text"],["zona","Zona interessata","check"],["luogo","Luogo o bene interessato","area"],["posizione","Punto sulla mappa","geo"],["data_presentazione","Data di presentazione","date"],["importato","Importato dal file","text"],["problema","Problema o bisogno da affrontare","area"],["obiettivo","Obiettivo","area"],["interventi","Interventi e attività previsti","area"],["beneficiari","Destinatari / beneficiari","area"],["risultato_atteso","Risultato atteso e come si misura","area"],["resp_nome","Responsabile del progetto (componente del Direttivo)","text"],["resp_contatti","Responsabile: telefono / e-mail","text"],["vice_nome","Vice responsabile","text"],["vice_contatti","Vice: telefono / e-mail","text"],["volontari","Volontari coinvolti e ruoli","area"],["soggetti","Altri soggetti coinvolti","check"],["soggetti_det","Dettaglio (ufficio comunale, nome associazione…)","text"],["fasi","Cronoprogramma","grid"],["data_inizio","Data di inizio prevista","date"],["durata","Durata stimata","text"],["strumento","Come si realizza","radio"],["strumento_ente","Quale ente","text"],["beni","Beni e servizi richiesti al Comune","check"],["spese_descr","Spese da far autorizzare dal Comune","area"],["spese_importo","Importo stimato (€)","text"],["lettere","Lettere ufficiali necessarie","area"],["sic_lavori","Il progetto prevede lavori pratici sul territorio?","radio"],["sic_ass","Coperto da patto o iniziativa comunale con assicurazione dei volontari?","radio"],["sic_ass_estremi","Estremi del patto / iniziativa","text"],["sic_elenco","Elenco partecipanti comunicato al Comune il","date"],["sic_rischi","Rischi principali individuati","area"],["dpi","Dispositivi di protezione necessari","check"],["sic_info","Informazione sui rischi: data e a cura di","text"],["minori","Minorenni partecipanti","radio"],["min_adulto","Adulto di riferimento (consenso dei genitori raccolto)","text"],["com","Come si informano i cittadini","check"],["prossimo_aggiornamento","Prossimo aggiornamento al Direttivo (almeno ogni due mesi)","date"],["mantenimento","Mantenimento dopo la conclusione","area"],["appr_data","Seduta del","date"],["appr_verbale","Verbale n.","text"],["esito","Esito","radio"],["appr_modifiche","Modifiche o prescrizioni","area"],["conflitti","Conflitti di interessi dichiarati","radio"],["conflitti_det","Chi si è astenuto","text"],["chiusura_data","Data di conclusione","date"],["risultati","Risultati raggiunti","area"],["n_volontari","N. volontari che hanno partecipato","text"],["ore","Ore complessive","text"],["risposte","Risposte ottenute dal Comune o dagli enti","area"],["criticita","Criticità e suggerimenti","area"],["presa_data","Presa d'atto del Direttivo, seduta del","date"],["presa_verbale","Verbale n.","text"],["data_firma","Data","date"],["testo_originale","Testo del documento originale","area"]],"adesione":[["cognome","Cognome","text"],["nome","Nome","text"],["luogo_nascita","Nato/a a","text"],["nascita","Il","date"],["comune_residenza","Residente in (Comune)","text"],["indirizzo","Via e numero civico","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["doc_tipo","Documento di identità","radio"],["doc_numero","Numero del documento","text"],["motivo","Motivo di iscrizione","check"],["motivo_indirizzo","Indirizzo di residenza, lavoro, studio o sede dell'associazione nel quartiere","text"],["data_firma","Luogo e data","date"]],"verbale_assemblea":[["importato","Importato dal file","text"],["numero","Verbale n.","text"],["tipo","Tipo di Assemblea","radio"],["data","Data","date"],["ora_inizio","Ora di inizio","text"],["ora_fine","Ora di chiusura","text"],["modalita","Modalità","radio"],["luogo","Luogo","text"],["convocazione","Convocazione pubblicata il / con","text"],["presidente","Presiede (Coordinatore)","text"],["verbalizzante","Segretario verbalizzante","text"],["n_aderenti","Aderenti al Comitato (n.)","text"],["n_aderenti_presenti","Aderenti presenti (n.)","text"],["n_cittadini","Altri cittadini presenti (n.)","text"],["direttivo_presenti","Componenti del Direttivo presenti","area"],["direttivo_assenti","Componenti del Direttivo assenti (giustificati)","area"],["ospiti","Amministratori comunali, ospiti e invitati","area"],["numero_legale","Numero legale","radio"],["odg","Punto","items",[["titolo","Argomento"],["discussione","Sintesi della discussione"],["decisione","Decisione"],["esito","Esito"],["voti","Voti: favorevoli / contrari / astenuti"]]],["svolgimento","Svolgimento della seduta","area"],["decisioni","Deliberazioni assunte","area"],["interventi","Intervento","items",[["chi","Chi interviene"],["tema","Tema o zona"],["sintesi","Segnalazione o proposta"],["seguito","Seguito"]]],["impegni","Impegni del Direttivo","area"],["varie","Varie ed eventuali","area"],["data_firma","Data","date"],["pubblicato_il","Verbale pubblicato il","date"],["testo_originale","Testo del documento originale","area"]],"verbale_direttivo":[["importato","Importato dal file","text"],["numero","Verbale n.","text"],["data","Data della seduta","date"],["ora_inizio","Ora di inizio","text"],["ora_fine","Ora di chiusura","text"],["modalita","Modalità","radio"],["luogo","Luogo","text"],["convocata_da","Convocata da","radio"],["convocazione","Convocazione inviata il / con","text"],["presidente","Presiede (Coordinatore)","text"],["verbalizzante","Segretario verbalizzante","text"],["n_componenti","Componenti in carica (n.)","text"],["n_presenti","Componenti presenti (n.)","text"],["presenti","Componenti presenti","area"],["assenti_giust","Assenti giustificati","area"],["assenti_ingiust","Assenti non giustificati","area"],["altri","Altri partecipanti senza diritto di voto","area"],["odg","Punto","items",[["titolo","Argomento"],["discussione","Sintesi della discussione"],["decisione","Decisione"],["esito","Esito"],["voti","Voti: favorevoli / contrari / astenuti"],["conflitti","Astenuti per conflitto di interessi"]]],["svolgimento","Svolgimento della seduta (dal verbale originale)","area"],["comunicazioni","Comunicazioni formali autorizzate","area"],["incarichi","Incarichi assegnati","area"],["varie","Varie ed eventuali","area"],["prossima","Prossima seduta","date"],["data_firma","Data","date"],["approvato_il","Verbale approvato nella seduta del","date"],["testo_originale","Testo del documento originale","area"]],"verbale_tavolo":[["importato","Importato dal file","text"],["tavolo","Tavolo","radio"],["tavolo_altro","Quale","text"],["numero","Riunione n.","text"],["data","Data","date"],["orario","Orario","text"],["modalita","Modalità","radio"],["luogo","Luogo","text"],["referente","Referente che coordina","text"],["componenti","Componenti del Direttivo","area"],["aderenti","Aderenti e volontari dell'Albo","area"],["ospiti","Ospiti ed esperti (funzione consultiva)","area"],["argomenti","Argomento","items",[["titolo","Argomento"],["riferimento","Riferimento"],["sintesi","Sintesi"],["proposta","Proposta da sottoporre al Direttivo"]]],["svolgimento","Svolgimento della seduta (dal verbale originale)","area"],["azioni","Azione","items",[["cosa","Che cosa"],["chi","Chi"],["entro","Entro"]]],["prossima","Prossima riunione","date"],["trasmesso","Resoconto trasmesso al Segretario il","date"],["data_firma","Data","date"],["testo_originale","Testo del documento originale","area"]],"comunicazione":[["numero","Comunicazione n. (protocollo)","text"],["data","Data della lettera","date"],["luogo","Luogo","text"],["dest_lettera","Destinatari come compaiono nella lettera","area"],["dest_email","E-mail dei destinatari","area"],["epc_lettera","Per conoscenza (e p.c.) nella lettera","area"],["epc_email","E-mail per conoscenza","area"],["oggetto","Oggetto","area"],["testo","Testo della lettera","area"],["allegati_elenco","Elenco degli allegati citati nella lettera","area"],["pratica","N. della pratica collegata","text"],["modo","Modo di invio","radio"],["mittente","Casella da cui parte la PEC","text"]],"patto":[["prop_formula","Formula","radio"],["prop_nome","Coordinatore proponente (nome e cognome)","text"],["prop_nascita_luogo","Nato/a a","text"],["prop_nascita_data","Il","date"],["prop_residenza","Residente a","text"],["prop_email","Indirizzo di posta elettronica","email"],["prop_tel","Cell.","text"],["prop_qualita","In qualità di","area"],["cf","Codice fiscale / Partita IVA","area"],["sede_comune","Con sede a","text"],["sede_cap","CAP","text"],["sede_indirizzo","In via","text"],["sede_email","Indirizzo di posta elettronica","email"],["premessa","PROPONE","area"],["beni","Bene materiale o bene immateriale (specificare)","area"],["localizzazione","Localizzazione dell'area","area"],["obiettivi","Obiettivi della proposta","area"],["attivita","Attività che si intendono realizzare","area"],["cittadini","Cittadini attivi coinvolti","area"],["durata","Durata del patto","text"],["risorse","Risorse che il proponente intende mettere a disposizione","area"],["sostegno","Forme di sostegno richieste al Comune","check"],["sostegno_det","Specificare","area"],["finalita","La presente proposta di Patto è funzionale a…","area"],["luogo_firma","Luogo","text"],["data_proposta","Data (li)","date"],["titolo","Titolo breve del patto","text"],["numero","Patto n.","text"],["zona","Zona interessata","check"],["posizione","Punto sulla mappa","geo"],["scheda_n","Scheda progetto collegata","text"],["importato","Importato dal file","text"],["appr_data","Approvato dal Consiglio Direttivo nella seduta del","date"],["appr_verbale","Verbale n.","text"],["invio_data","Inviato al Comune il","date"],["invio_modo","Mezzo di invio","text"],["invio_oggetto","Oggetto del messaggio PEC","text"],["prot_comune","Protocollo del Comune","text"],["esito","Esito","radio"],["firma_data","Sottoscritto con il Comune il","date"],["scadenza","Scadenza del patto","date"],["esito_note","Note sull'esito","area"],["testo_originale","Testo del documento originale","area"]]};

/* ---------------- utilità ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ls = {
  get(k, d = null) { try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(LS + k); } catch (e) { } },
};
const oggi = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const token = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return "D" + Array.from(a, b => b.toString(16).padStart(2, "0")).join(""); };
function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3600); }
/* date dell'archivio: «11/12/2026 00:57» oppure ISO */
const tms = (s) => { s = String(s || ""); const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,T]+(\d{1,2})[:.](\d{2}))?/); if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime(); const t = Date.parse(s); return isFinite(t) ? t : 0; };
const dataIt = (s, o) => { const t = tms(s); return t ? new Date(t).toLocaleString("it-IT", o || { day: "numeric", month: "short", year: "numeric" }) : String(s || ""); };
const piuRecenti = (a, b) => tms(b.ricevuto) - tms(a.ricevuto);
const giorno = (s) => { const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]); const m2 = String(s || "").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m2 ? new Date(+m2[3], +m2[2] - 1, +m2[1]) : null; };
const iniziali = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map(x => x[0] || "").join("").toUpperCase();

const P = {
  back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  list: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  avvisi: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  meteo: '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  segnala: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  nota: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  proposta: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  rifiuti: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  adesione: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  volontari: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  emergenza: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  foto: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  loc: '<path d="M2 12h3"/><path d="M19 12h3"/><path d="M12 2v3"/><path d="M12 19v3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  tel: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  share: '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M8 11H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/>',
  install: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 7v7"/><path d="m9 11 3 3 3-3"/><path d="M10 18h4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13h4"/><path d="M10 17h4"/><path d="M8 9h2"/>',
  patto: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  invio: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  map: '<path d="M14.1 6 9.9 4.1a2 2 0 0 0-1.8 0L3.6 6.3A1 1 0 0 0 3 7.2v12.6a1 1 0 0 0 1.4.9l3.7-1.8a2 2 0 0 1 1.8 0l4.2 1.9a2 2 0 0 0 1.8 0l4.5-2.2a1 1 0 0 0 .6-.9V5.1a1 1 0 0 0-1.4-.9L15.9 6a2 2 0 0 1-1.8 0Z"/><path d="M15 6v15"/><path d="M9 3v15"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  tessera: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  copia: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  cestino: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>',
  direttivo: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  griglia: '<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>',
  persone: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
};
const ic = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------------- archivio ---------------- */
let KEY = ls.get("chiave", "");
let OP = ls.get("operatore", null);
let ISTR_APERTA = false;
class ErrRete extends Error { }
/* 1.24 le letture fatte all'apertura arrivano tutte insieme; gli elenchi già scaricati si riusano per qualche minuto e si buttano a ogni modifica */
const PRONTE = new Map(), INVOLO = new Map(), ELENCHI = { prg_list: 1, reg_elenco: 1, appunti_list: 1, vol_attivita: 1 }, SOLOLETT = /^(ass_elenco|list|get|file|insieme|whoami|notifiche|marchio|marchio_file|tavoli_list|dir_componenti|mdir_list|msg_citt_list|evt_stato|vol_attivita|appunti_list|appunto_leggi|appunto_pdf|prg_list|prg_leggi|prg_file|prg_arch|prg_rel|reg_elenco|reg_file|tessera_mia|ocr_testo|privacy_istruzioni|tavolo_cerca|avvisi_list|avviso_foto)$/;
const chiaveC = (a, d) => a + JSON.stringify(d || {});
document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('[id$="-agg"],[aria-label="Aggiorna"]')) PRONTE.clear(); }, true);
async function call(action, data, ms) {
  const k = chiaveC(action, data), p = PRONTE.get(k); if (p) { if (Date.now() - p.t < p.ms) { if (p.una) PRONTE.delete(k); return JSON.parse(p.j); } PRONTE.delete(k); }
  if (!SOLOLETT.test(action)) PRONTE.clear(); else if (INVOLO.has(k)) return INVOLO.get(k);
  const w = chiama(action, data, ms).then(j => { if (ELENCHI[action]) PRONTE.set(k, { j: JSON.stringify(j), t: Date.now(), ms: 180000 }); if (!SOLOLETT.test(action)) PRONTE.clear(); return j; });
  if (SOLOLETT.test(action)) { INVOLO.set(k, w); const via = () => INVOLO.delete(k); w.then(via, via); } return w;
}
let senzaInsieme = false;
async function insieme(az) {
  if (senzaInsieme) return null; let j; try { j = await chiama("insieme", { azioni: az }, 60000); } catch (e) { if (/non riconosciuta/i.test(e.message)) { senzaInsieme = true; return null; } if (e instanceof ErrRete || e.istruzioni) throw e; return null; }
  az.forEach((a, i) => { const r = (j.esiti || [])[i]; if (!r) return; if (r.istruzioni) { mostraIstruzioni(r.istruzioni); return; } if (!r.ok) return; const d = Object.assign({}, a); delete d.action; PRONTE.set(chiaveC(a.action, d), { j: JSON.stringify(r), t: Date.now(), ms: ELENCHI[a.action] ? 180000 : 15000, una: !ELENCHI[a.action] }); });
  return j;
}
async function chiama(action, data, ms) {
  if (!API) throw new Error("Manca l'indirizzo dell'archivio del Comitato.");
  let r;
  try {
    r = await fT(API, ms || 45000, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign({ action, key: KEY }, data || {})) });
  } catch (e) { throw new ErrRete("Connessione non disponibile."); }
  let j; try { j = await r.json(); } catch (e) { throw new ErrRete("L'archivio non ha risposto correttamente."); }
  if (!j.ok) {
    if (j.istruzioni) mostraIstruzioni(j.istruzioni);
    const e = new Error(j.error || "Operazione non riuscita."); e.forbidden = !!j.forbidden; e.istruzioni = !!j.istruzioni; throw e;
  }
  return j;
}
const mio = (it) => OP && (String(it.assegnato || "").includes(OP.nome) || String(it.inserito || "") === OP.nome
  || mieiTavoli().some(t => String(it.assegnato || "").toLowerCase().includes(String(t.assegna || "").toLowerCase())));
const assegnata = (it) => OP && String(it.assegnato || "").includes(OP.nome);
/* 1.8.1 consigliere comunale: ospite (segnala, legge pratiche e Tavoli senza dati personali, riceve in incarico le segnalazioni) */
const OSPITE = () => !!(OP && OP.permessi && OP.permessi.consigliere);
/* 1.9 moduli cartacei: schema neutro con segnaposto «…» completati con il marchio del Comitato */
const TOKM = { NOME: () => M.nome, BREVE: () => M.breve, NOME_MEDIO: () => M.nomeMedio || M.nome, NOME_ESTESO: () => M.nomeEsteso, TERRITORIO: () => M.territorio,
  COMUNE: () => M.comune || "il Comune", COMUNE_DI: () => M.comuneDi || "il Comune", EMAIL: () => M.email || "l'indirizzo e-mail del Comitato", PEC: () => M.pec || "",
  PUNTO: () => M.punto || "il punto di ascolto del Comitato", PATTO_CF: () => M.pattoCf || "", PEC_COMUNE: () => M.pecComune || "la PEC del Comune", SEDE: () => (M.sede || []).join(", "),
  SEDE_BREVE: () => M.sedeBreve || "", PATTO_RIF: () => M.pattoRif || "", PATTO_DEST: () => M.pattoDest || "", PATTO_SEDE: () => M.pattoSede || "" };
let cartaMc = null;
function cartaM() {
  if (cartaMc && cartaMc.v === M.ver) return cartaMc.m;
  const el = { "«ZONE»": M.zone || [], "«ZONE_BREVI»": M.zoneBrevi || [], "«COMITATI_SV»": M.comitatiVicini || [] };
  const giro = (o) => Array.isArray(o) ? o.flatMap(x => typeof x === "string" && el[x] ? el[x] : [giro(x)])
    : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, giro(v)]))
    : typeof o === "string" ? o.replace(/«([A-Z_]+)»/g, (x, k) => TOKM[k] ? String(TOKM[k]() || "") : x) : o;
  const m = Object.assign(giro(CARTA_M0), { email: M.email || "", logo: M.logoCarta || M.logo || "", nome: M.nome, nomeEsteso: M.nomeEsteso, etichetta: M.etichetta, territorio: M.territorio, territorioEsteso: M.territorioEsteso });
  cartaMc = { v: M.ver, m }; return m;
}
/* 1.9 allerta: zona, torrente e canali del territorio dal marchio; senza marchio.allerta la funzione non compare */
const MA = () => M.allerta || {};
const livTx = (l) => /^nessun/i.test(l) ? "Nessuna allerta" : /allerta/i.test(l) ? String(l) : "Allerta " + String(l).toLowerCase();
const fiumiU = () => { if (!AL.fiumi) throw new Error("Servizio dei livelli non impostato."); return AL.fiumi; };
const AL_SUB = () => [MA().ente ? "Livelli " + MA().ente.split(" ")[0] : "Livelli di allerta", MA().fiume, "pioggia"].filter(Boolean).join(", ");
/* 1.9 ruoli (le stesse regole le applica l'archivio): guida = Coordinatori e Segretario; eletti; invitati e consiglieri in lettura */
const PERM = () => (OP && OP.permessi) || {};
const LIVELLO = () => PERM().livello || (PERM().coordinatore ? "coordinatore" : PERM().consigliere ? "consigliere" : "eletto");
const GUIDA = () => !!(PERM().guida || PERM().coordinatore);
const LETTURA = () => ["invitato", "consigliere"].includes(LIVELLO());
const PUO_DOC = (t) => !!((PERM().interni || {})[t]);
const RUOLO_TXT = { coordinatore: "Coordinatore: accesso completo", segretario: "Segretario/a: accesso completo", eletto: "Componente eletto: leggi tutto, lavori sugli incarichi",
  invitato: "Invitato senza voto: sola lettura, segnali e registri moduli cartacei", consigliere: "Consigliere comunale: sola lettura, prendi in carico le segnalazioni per il Comune" };
/* 1.9 marchio: si applica a zone, confini, loghi e testi; arriva con l'accesso e si aggiorna quando l'archivio ne ha uno nuovo */
/* 1.9.2 collegamento all'archivio con un link: indirizzo /exec oppure link d'invito «…#collega?a=<indirizzo>&k=<chiave>» */
function leggiLink(t) {
  t = String(t || "").trim(); if (!t) return null;
  let a = "", k = "";
  const h = t.match(/#collega\??(.*)$/);
  if (h) { const q = new URLSearchParams(h[1]); a = q.get("a") || ""; k = q.get("k") || ""; }
  else { const mk = t.match(/[#?&]k(?:ey)?=(CT-[A-Za-z0-9-]+)/); if (mk) k = mk[1]; a = t.replace(/[#?].*$/, ""); }
  a = a.trim(); if (!/^https:\/\/\S+\/exec$/.test(a) && !/^http:\/\/localhost[:\/]\S*\/exec$/.test(a)) return { errore: true };
  return { api: a, k: /^CT-/.test(k) ? k : "" };
}
const linkInvito = () => location.origin + location.pathname + "#collega?a=" + encodeURIComponent(API);
async function provaArchivio(a) {
  const r = await fetch(a + (a.indexOf("?") < 0 ? "?" : "&") + "ping=1", { cache: "no-store" }); const j = await r.json();
  if (!j || !j.ok) throw new Error("L'indirizzo risponde ma non è l'archivio di un Comitato."); return j;
}
async function cambiaArchivio(nuovo, chiave) {
  if (nuovo === API) { toast("Sei già collegato a questo archivio."); return; }
  if (KEY && !await conferma("Collegare un altro archivio?", "Questo dispositivo viene scollegato dall'archivio attuale: per entrare nel nuovo serve la chiave personale di quel Comitato. Le segnalazioni non ancora inviate vanno perse.", "Collega il nuovo archivio")) return;
  if (KEY) await esci(true);
  API = nuovo; ls.set("api", API); if (chiave) ls.set("chiavePronta", chiave);
  location.hash = ""; route(); toast("Archivio collegato: inserisci la tua chiave personale.");
}
/* 1.9.5 logo «App Direttivo» sulla pagina di accesso: arriva dall'archivio (basta il link, non la chiave), resta sul dispositivo
   anche dopo l'uscita ed è disegnato su tela: niente «Salva immagine», trascinamento o copia (una schermata resta possibile) */
const LOGO_ACC = "ctlogo_direttivo";
const logoAcc = () => M.logoApp || (() => { try { return localStorage.getItem(LOGO_ACC); } catch (e) { return null; } })();
function telaLogo(c, du) {
  if (!c) return; ["contextmenu", "dragstart", "selectstart", "copy"].forEach(ev => c.addEventListener(ev, e => e.preventDefault()));
  if (!du) return; const im = new Image(); im.onload = () => { const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height);
    const r = Math.min(c.width / im.width, c.height / im.height), w = im.width * r, h = im.height * r; x.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
    const box = c.closest(".acc-logo"); if (box) box.classList.add("on"); }; im.src = du;
}
async function prendiLogoAcc(api) {
  if (window.ICONE_APP) window.ICONE_APP(api);
  try { const r = await fetch(api + "?logo=direttivo", { cache: "no-store" }); const j = await r.json();
    if (j && j.logo) { try { localStorage.setItem(LOGO_ACC, j.logo); } catch (e) { } telaLogo($("#acc-tela"), j.logo); } } catch (e) { }
}
function applicaMarchio(m) {
  if (m !== undefined) { M = Object.assign({}, M0, m || {}); try { localStorage.setItem("ctdir_marchio", JSON.stringify(m || {})); } catch (e) { } }
  if (M.logoApp) try { localStorage.setItem(LOGO_ACC, M.logoApp); } catch (e) { }
  EMAIL = M.email || ""; ZONE.splice(0, ZONE.length, ...(M.zone || []));
  LOGO = M.crest || M.logo || "logo.png"; LOGO_APP = M.logoApp || M.logo || "logo-app.png";
  try { if (typeof CONFINI_SET === "function") CONFINI_SET(M.confini); } catch (e) { }
  document.title = "App Direttivo" + (M.ver ? " – " + M.breve : "");
}
async function aggiornaMarchio(ver) {
  if (ver !== undefined && ver === M.ver) return false;
  try { const j = await call("marchio"); if (!j.marchio) return false; applicaMarchio(j.marchio); return true; } catch (e) { return false; }
}
let PRAT_FILE = "";
/* dall'elenco dell'archivio si tengono sul telefono solo le pratiche assegnate o inserite da sé, i documenti interni
   e le comunicazioni ufficiali: i dati degli altri cittadini non vengono salvati */
function filtra(items) {
  return (items || []).filter(it => INTERNI.includes(it.type) || CITTADINI.includes(it.type)).map(it => {
    const o = { id: it.id, type: it.type, ricevuto: it.ricevuto, stato: it.stato, origine: it.origine, zona: it.zona, oggetto: it.oggetto, estratto: it.estratto,
      assegnato: it.assegnato, inserito: it.inserito, aggiornato: it.aggiornato, pdf: it.pdf, version: it.version, firme: it.firme, collegata: it.collegata };
    if (CITTADINI.includes(it.type)) o.nome = it.nome;
    if (it.pos) o.pos = it.pos; if (it.punti) o.punti = it.punti;
    return o;
  });
}
let ITEMS = ls.get("items", []);
let SYNC = ls.get("sync", { rev: "", t: 0 });
let VOL = ls.get("volAtt", null);            // 1.10 attività dei volontari
let sincronizzando = null;
async function sincronizza(forza) {
  if (sincronizzando) return sincronizzando;
  sincronizzando = (async () => {
    try {
      await svuotaCoda();
      const rev0 = forza ? "" : SYNC.rev;
      await insieme([{ action: "tavoli_list" }, { action: "list", rev: rev0 }, { action: "evt_stato" }].concat(OSPITE() ? [] : [{ action: "dir_componenti" }, { action: "mdir_list" }, { action: "msg_citt_list" }, { action: "vol_attivita" }, { action: "prg_list", tavolo: "" }, { action: "appunti_list" }, { action: "reg_elenco" }]));
      const tPrima = JSON.stringify(mieiTavoli().map(t => t.assegna)); await tavoliScarica(); (OSPITE() ? Promise.resolve() : scaricaDirettivo()).then(() => { const h = location.hash || "#home"; if ((h === "#home" || h === "#") && !$(".ov")) scrHome(); });
      const j = await call("list", { rev: forza || JSON.stringify(mieiTavoli().map(t => t.assegna)) !== tPrima ? "" : SYNC.rev }, 60000);
      if (j.operatore) { OP = Object.assign({}, OP, j.operatore); ls.set("operatore", OP); }
      if ((j.marchioVer !== undefined && j.marchioVer !== M.ver) || (j.marchioVer === undefined && !M.ver)) aggiornaMarchio(j.marchioVer).then(n => { if (n) route(); });
      if (!j.unchanged) { ITEMS = filtra(j.items); ls.set("items", ITEMS); const tieni = new Set(ITEMS.map(i => i.id));   // solo notifiche su pratiche e documenti visibili nell'app, o generali
        ls.set("notifiche", (j.notifiche || []).filter(importante).slice(0, 40)); }
      SYNC = { rev: j.rev || "", t: Date.now() }; ls.set("sync", SYNC); if (window.ICONE_APP) window.ICONE_APP(API);
      await riunione();
      if (!OSPITE() && (!VOL || Date.now() - (VOL.t || 0) > 10 * 60000)) volScaricaDir();
      return true;
    } catch (e) { if (!(e instanceof ErrRete)) toast(e.message); return false; }
    finally { sincronizzando = null; }
  })();
  return sincronizzando;
}
/* prossima riunione: campo «Prossima seduta» dell'ultimo verbale del Direttivo */
async function riunione() {
  const v = ITEMS.filter(i => i.type === "verbale_direttivo").sort(piuRecenti)[0];
  if (!v) { ls.del("riunione"); return; }
  const c = ls.get("riunione", null); if (c && c.id === v.id && c.version === v.version) return;
  try { const r = (await call("get", { id: v.id })).record || {}, x = r.values || {};
    ls.set("riunione", { id: v.id, version: v.version, prossima: x.prossima || "", numero: x.numero || "", data: x.data || "", luogo: x.luogo || "" }); } catch (e) { }
}
/* ---------------- coda senza rete (IndexedDB: le foto non stanno nella memoria semplice) ---------------- */
const IDB = { db: null,
  open() { return this.db || (this.db = new Promise((ok, ko) => { const r = indexedDB.open("ctdir", 1); r.onupgradeneeded = () => r.result.createObjectStore("coda", { keyPath: "token" }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); })); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((ok, ko) => { const t = db.transaction("coda", mode), s = t.objectStore("coda"), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }); },
  put(v) { return this.tx("readwrite", s => s.put(v)); }, del(k) { return this.tx("readwrite", s => s.delete(k)); }, all() { return this.tx("readonly", s => s.getAll()); },
  clear() { return this.tx("readwrite", s => s.clear()); } };
let CODA = [];
async function leggiCoda() { try { CODA = (await IDB.all()) || []; } catch (e) { CODA = []; } return CODA; }
async function svuotaCoda() {
  await leggiCoda();
  for (const q of CODA) {
    try { const r = await call("create", { payload: q.payload, origine: q.origine || "Direttivo" }, 90000);
      if (q.collega && r.id) { try { await call("collega", { id: r.id, a: q.collega }); } catch (e) { } }
      if ((q.tavoli || []).length && r.id) { try { await call("inoltra_tavoli", { id: r.id, tavoli: q.tavoli }); } catch (e) { } }
      await IDB.del(q.token); toast("Inviato dalla coda: " + r.id);
    } catch (e) { if (e instanceof ErrRete) break; q.errore = e.message; try { await IDB.put(q); } catch (x) { } }
  }
  return leggiCoda();
}
/* ---------------- evento aperto (criticità) ---------------- */
let EVT = ls.get("evento", null);
async function eventoStato() {
  try { const j = await call("evt_stato", {}, 30000); EVT = { attivo: j.attivo || null, criticita: j.criticita || [], categorie: j.categorie || [], evoluzioni: j.evoluzioni || [], t: Date.now() }; ls.set("evento", EVT); }
  catch (e) { if (!(e instanceof ErrRete)) EVT = EVT || null; }
  return EVT;
}

/* ---------------- interfaccia comune ---------------- */
const app = $("#app");
/* 1.14 loghi di Consiglio Direttivo e Tavoli tematici dal marchio dell'archivio; senza loghi restano le icone */
const icL = (i) => { const l = i === "@dir" ? M.logoDirettivo : i === "@tav" ? M.logoTavoli : ""; return l ? `<img class="lg-o" src="${esc(l)}" alt="">` : ic(i === "@dir" || i === "@tav" ? "persone" : i); };
const lgTop = (k) => M[k] ? `<img class="lg-top" src="${esc(M[k])}" alt="${k === "logoTavoli" ? "Logo dei Tavoli tematici" : "Logo del Consiglio Direttivo"}">` : "";
function topbar(titolo, back, azione, sotto) {
  return `<header class="top">${back ? `<a class="ib" href="${back}" aria-label="Indietro">${ic("back")}</a>` : `<span class="ib"></span>`}<div class="tt"><h1>${esc(titolo)}</h1>${sotto ? `<small>${esc(sotto)}</small>` : ""}</div>${azione || '<span class="ib"></span>'}</header>`;
}
/* 1.7 menu riorganizzato: 5 schede in basso (Home, Assegnate, Segnala, Direttivo, Menu); ogni pagina accende la sua scheda */
const SEZ = { "#cittadini": "#direttivo", "#pratica": "#assegnate", "#collega": "#assegnate", "#mappa": "#menu", "#cartaceo": "#segnala", "#criticita": "#segnala",
  "#riunioni": "#direttivo", "#riunione": "#direttivo", "#tavolo": "#direttivo", "#tavoli": "#direttivo", "#progetti": "#direttivo", "#progetto": "#direttivo", "#stampa": "#segnala", "#messaggi": "#direttivo", "#componenti": "#direttivo", "#documenti": "#direttivo", "#appunti": "#direttivo",
  "#allerta": "#menu", "#condividi": "#menu", "#volontari": "#menu", "#profilo": "#menu", "#tessera": "#menu", "#qr": "#menu", "#avvisi": "#menu" };
const nonLetti = () => (MDIR || []).filter(m => !m.letto).length;
const notifNuove = () => (ls.get("notifiche", []) || []).filter(n => tms(n.t) > (ls.get("notifVisteT", 0) || 0)).length;
function nav(on) {
  on = on || "#" + (location.hash.replace(/^#/, "").split("/")[0] || "home");
  if (OSPITE()) { const io = [["home", "Home", "#home"], ["list", "Affidate", "#assegnate"], ["segnala", "Segnala", "#segnala"], ["persone", "Tavoli", "#tavoli"], ["griglia", "Menu", "#menu"]], at = SEZ[on] || on;
    return laterale(on) + `<nav class="nav" aria-label="Menu">${io.map(([i, l, h]) => `<a href="${h}" class="${h === at ? "on" : ""}" ${h === at ? 'aria-current="page"' : ""}><span class="nav-i">${ic(i)}</span><span>${l}</span></a>`).join("")}</nav>`; }
  const it = [["home", "Home", "#home"], ["list", "Pratiche", "#assegnate"], ["segnala", "Segnala", "#segnala"], ["direttivo", "Direttivo", "#direttivo"], ["griglia", "Menu", "#menu"]];
  const att = SEZ[on] || on, n = { "#assegnate": daVedere().length, "#direttivo": nonLetti() + mctNuovi() + daFare().filter(d => /^#riun/.test(d.h)).length, "#menu": notifNuove() };
  // 1.10: il menu laterale del PC accende la voce della pagina aperta (prima seguiva la scheda in basso: «Dai Coordinatori»,
  // «Riunioni» e «Componenti» accendevano «Panoramica»)
  return laterale("#" + (location.hash.replace(/^#/, "").split("/")[0] || "home")) + `<nav class="nav" aria-label="Menu">${it.map(([i, l, h]) => `<a href="${h}" class="${h === att ? "on" : ""}" ${h === att ? 'aria-current="page"' : ""}><span class="nav-i">${ic(i)}${n[h] && att !== h ? `<span class="dot" aria-label="${n[h]} da vedere"></span>` : ""}</span>${l}</a>`).join("")}</nav>`;
}
function modale(html) {
  chiudiModale();
  const o = document.createElement("div"); o.className = "ov"; o.id = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = `<div class="d">${html}</div>`; document.body.append(o);
  const f = o.querySelector("input,button,a"); if (f) f.focus();
  return o;
}
function chiudiModale() { const o = $("#ov"); if (o && !o.dataset.fisso) o.remove(); }
function conferma(titolo, testo, si, no) {
  return new Promise(ok => { const o = modale(`<h2>${esc(titolo)}</h2><p>${esc(testo)}</p><button type="button" class="btn p" id="cf-si">${esc(si)}</button><button type="button" class="btn t" id="cf-no">${esc(no || "Annulla")}</button>`);
    o.querySelector("#cf-si").onclick = () => { chiudiModale(); ok(true); }; o.querySelector("#cf-no").onclick = () => { chiudiModale(); ok(false); }; });
}
const daVedere = () => ITEMS.filter(i => CITTADINI.includes(i.type) && assegnata(i) && !(ls.get("viste", {}) || {})[i.id + "@" + i.version] && !CHIUSI.includes(i.stato));
function segnaVista(it) { const v = ls.get("viste", {}) || {}; v[it.id + "@" + it.version] = 1; ls.set("viste", v); }
function pill(stato) { const c = NUOVI.includes(stato) ? "pb" : CHIUSI.includes(stato) ? "pg" : /Approvat|Sottoscritt|Inviat|Consegnat|Riscontrat/.test(stato) ? "pv" : /Bozza/.test(stato) ? "pg" : "pa"; return `<span class="pl ${c}">${esc(stato || "")}</span>`; }
function riga(it, extra) {
  const [lab, ico, col] = TIPO[it.type] || ["Pratica", "doc", "c-blu"];
  return `<a class="li pr" href="#pratica/${encodeURIComponent(it.id)}"><span class="ic ${col}">${ic(ico)}</span><span style="flex:1;min-width:0"><small>${esc(it.id)}</small><b>${esc(it.oggetto || lab)}</b>
    <span class="meta"><em>${esc(lab)}</em>${pill(it.stato)}<span>${esc(dataIt(it.ricevuto, { day: "numeric", month: "short" }))}</span>${extra || ""}</span></span>${ic("next")}</a>`;
}

/* ---------------- installazione ---------------- */
let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; const b = $("#inst-btn"); if (b) b.hidden = false; });
const standalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function boxInstalla() {
  if (standalone()) return "";
  const ios = isIOS();
  /* 1.7 sul computer: istruzioni per Chrome o Edge, non per il telefono */
  if (matchMedia("(min-width:1024px) and (pointer:fine)").matches) return `<section class="inst" aria-label="Installa l'app sul computer">
    <div class="hd"><span class="ic">${ic("install")}</span><div><b>Installa l'app sul computer</b><div class="hint">Si apre in una finestra sua, con l'icona nella barra delle applicazioni.</div></div></div>
    <ol class="steps"><li>Apri questa pagina con Chrome o Microsoft Edge.</li><li>Clicca l'icona ${ic("install")} a destra nella barra dell'indirizzo, oppure «Installa l'app» qui sotto.</li><li>Conferma con «Installa».</li></ol>
    <button type="button" class="btn s" id="inst-btn" ${deferredPrompt ? "" : "hidden"}>${ic("install")} Installa l'app</button></section>`;
  return `<section class="inst" aria-label="Installa l'app">
    <div class="hd"><span class="ic">${ic("install")}</span><div><b>Aggiungi l'app alla schermata Home</b><div class="hint">Si apre come un'app normale e funziona anche senza rete.</div></div></div>
    <div class="seg" role="group" aria-label="Il tuo telefono"><button type="button" data-os="ios" aria-pressed="${ios}">iPhone · Safari</button><button type="button" data-os="and" aria-pressed="${!ios}">Android · Chrome</button></div>
    <ol class="steps" id="st-ios" ${ios ? "" : "hidden"}><li>Apri questa pagina con Safari.</li><li>Tocca Condividi ${ic("share")}.</li><li>Scegli «Aggiungi alla schermata Home» e poi «Aggiungi».</li></ol>
    <ol class="steps" id="st-and" ${ios ? "hidden" : ""}><li>Apri questa pagina con Chrome.</li><li>Tocca «Installa l'app» qui sotto, oppure il menu con i tre puntini.</li><li>Scegli «Installa app» o «Aggiungi a schermata Home».</li></ol>
    <button type="button" class="btn s" id="inst-btn" ${deferredPrompt && !ios ? "" : "hidden"}>${ic("install")} Installa l'app</button></section>`;
}
function legaInstalla(root) {
  $$(".seg button", root).forEach(b => b.onclick = () => {
    $$(".seg button", root).forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    $("#st-ios", root).hidden = b.dataset.os !== "ios"; $("#st-and", root).hidden = b.dataset.os !== "and";
    const ib = $("#inst-btn", root); if (ib) ib.hidden = !(b.dataset.os === "and" && deferredPrompt); });
  const ib = $("#inst-btn", root);
  if (ib) ib.onclick = async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) { } deferredPrompt = null; ib.hidden = true; };
}

/* ---------------- accesso con la chiave personale ---------------- */
function scrAccesso() {
  app.innerHTML = `<main class="scr"><div class="cnt acc">
    <div class="acc-logo${logoAcc() ? " on" : ""}" id="acc-logo"><canvas class="logo-prot" id="acc-tela" width="420" height="420" role="img" aria-label="Logo App Direttivo"></canvas><img class="acc-neutro" src="logo-app.png" alt="App Direttivo"></div>
    <div style="text-align:center"><h2 class="h2">Accedi all'App Direttivo</h2><p class="sub">Per i componenti del Consiglio Direttivo</p></div>
    ${CFG.archivio ? "" : `<div class="f" data-f="a"><label for="a">Link dell'archivio del Comitato</label>
      <div class="inw inw-b">${ic("doc")}<input class="in" id="a" type="url" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(API)}"><button type="button" class="btn t sm" id="a-inc">Incolla</button></div>
      <span class="hint">${API ? "Archivio già collegato: controlla e inserisci la chiave." : "Incolla il link che ti ha mandato un Coordinatore (o l'indirizzo che termina con /exec). Se hai aperto il link d'invito, è già scritto qui."}</span></div>`}
    <div class="f" data-f="k"><label for="k">Chiave personale</label>
      <div class="inw">${ic("key")}<input class="in" id="k" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CT-…" value="${esc(ls.get("chiavePronta", "") || "")}"></div>
      <span class="hint">Te l'ha consegnata un Coordinatore. Vale solo per te: non condividerla.</span></div>
    <button type="button" class="btn p" id="entra">Entra</button>
    <div class="note">${ic("info")}<span>Leggi i documenti interni, vedi le comunicazioni dei cittadini che ti assegnano i Coordinatori, la mappa e l'allerta, e invia segnalazioni e criticità.</span></div>
    ${boxInstalla()}
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE}${M.ver ? " · " + esc(M.breve) : ""}</p>
  </div></main>`;
  legaInstalla(app);
  const k = $("#k"), b = $("#entra");
  telaLogo($("#acc-tela"), logoAcc()); if (API) prendiLogoAcc(API);
  const ai0 = $("#a"); if (ai0) ai0.addEventListener("change", () => { const L = leggiLink(ai0.value); if (L && !L.errore) prendiLogoAcc(L.api); });
  const inc = $("#a-inc"); if (inc) inc.onclick = async () => { try { const t = await navigator.clipboard.readText(); const L = leggiLink(t);
      if (!L || L.errore) { toast("Negli appunti non c'è un link dell'archivio."); return; } $("#a").value = L.api; if (L.k && !k.value) k.value = L.k; toast("Link incollato."); }
    catch (e) { toast("Tieni premuto nel campo e scegli «Incolla»."); $("#a").focus(); } };
  k.onkeydown = (e) => { if (e.key === "Enter") b.click(); };
  b.onclick = async () => {
    const ai = $("#a"); let v = k.value.trim(); const f = k.closest(".f"); f.classList.remove("err"); $$(".em", app).forEach(x => x.remove()); $$(".f.err", app).forEach(x => x.classList.remove("err"));
    if (ai) { const L = leggiLink(ai.value); if (L && L.k && !v) { v = L.k; k.value = v; }
      if (!L || L.errore) { const fa = ai.closest(".f"); fa.classList.add("err"); fa.insertAdjacentHTML("beforeend", `<span class="em">Il link non è giusto: deve iniziare con https:// e contenere l'indirizzo dell'archivio che termina con /exec.</span>`); ai.focus(); return; }
      API = L.api; ai.value = API; }
    if (!/^CT-[A-Za-z0-9-]{6,}$/.test(v)) { f.classList.add("err"); f.insertAdjacentHTML("beforeend", `<span class="em">Scrivi la chiave completa: inizia con CT-.</span>`); k.focus(); return; }
    b.disabled = true; b.textContent = "Verifica in corso…";
    KEY = v;
    try {
      const j = await call("whoami");
      const p = (j.operatore || {}).permessi || {};
      if (p.ente || p.comune) { KEY = ""; throw new Error("Questa è una chiave per gli uffici o per l'ente: l'App Direttivo è per i componenti del Consiglio Direttivo."); }
      OP = j.operatore; ls.set("chiave", KEY); ls.set("operatore", OP); ls.set("api", API); ls.del("chiavePronta");
      await aggiornaMarchio();
      if (j.istruzioni) { mostraIstruzioni(j.istruzioni, () => dopoAccesso()); return; }
      dopoAccesso();
    } catch (e) {
      KEY = ""; b.disabled = false; b.textContent = "Entra";
      f.classList.add("err"); f.insertAdjacentHTML("beforeend", `<span class="em">${esc(e instanceof ErrRete ? "Serve la connessione per il primo accesso." : e.message)}</span>`);
    }
  };
}
async function dopoAccesso() {
  if (GUIDA() && !ls.get("coordOk")) {
    const GU = CFG.gestionale || M.gestionale || "";
    const o = modale(`<h2>${PERM().coordinatore ? "Sei un Coordinatore" : "Sei il Segretario"}</h2><p>Nell'App Direttivo hai le funzioni principali: tutte le pratiche, stato e affidamenti, avvisi e messaggi al Direttivo. Lettere ufficiali, tessere, chiavi e dati personali restano nel Gestionale.</p>
      ${GU ? `<a class="btn p" href="${esc(GU)}">Apri il Gestionale</a>` : ""}<button type="button" class="btn ${GU ? "t" : "p"}" id="co-ok">Continua con l'App Direttivo</button>`);
    o.querySelector("#co-ok").onclick = () => { ls.set("coordOk", 1); chiudiModale(); dopoAccesso(); };
    return;
  }
  app.innerHTML = `<main class="scr"><div class="cnt" style="align-items:center;justify-content:center;text-align:center"><div class="spin"></div><b>Scarico i tuoi dati…</b><p class="hint">Pratiche assegnate, documenti interni e comunicazioni ufficiali.</p></div></main>`;
  await sincronizza(true); eventoStato();
  location.hash = "#home"; route();
}
/* istruzioni per chi tratta i dati personali: vanno accettate prima di usare l'app */
function mostraIstruzioni(ist, poi) {
  if (ISTR_APERTA) return; ISTR_APERTA = true;
  const o = modale(`<h2>Istruzioni sui dati personali</h2><p class="hint">Versione ${esc(ist.versione)}${ist.vigore ? " · in vigore dal " + esc(dataIt(ist.vigore)) : ""}. Prima di continuare leggile e accettale.</p>
    <div class="inf-t">${esc(ist.testo || "")}</div>
    <div class="f"><label for="ist-n">Il tuo nome e cognome</label><input class="in" id="ist-n" value="${esc(OP ? OP.nome : "")}" autocomplete="name"></div>
    <label class="ck"><input type="checkbox" id="ist-c"> <span>Ho letto e accetto le istruzioni</span></label>
    <span class="em" id="ist-e" hidden></span>
    <button type="button" class="btn p" id="ist-ok">Accetto</button><button type="button" class="btn t" id="ist-no">Esci dall'app</button>`);
  o.dataset.fisso = "1"; o.classList.add("full");
  o.querySelector("#ist-no").onclick = () => { ISTR_APERTA = false; o.remove(); esci(true); };
  o.querySelector("#ist-ok").onclick = async () => {
    const e = o.querySelector("#ist-e"); e.hidden = true;
    if (!o.querySelector("#ist-c").checked) { e.textContent = "Spunta «Ho letto e accetto le istruzioni»."; e.hidden = false; return; }
    try { await call("privacy_accetta", { versione: ist.versione, accetto: true, nome: o.querySelector("#ist-n").value.trim() });
      ISTR_APERTA = false; o.remove(); toast("Istruzioni accettate."); if (poi) poi(); else route(); }
    catch (x) { e.textContent = x.message; e.hidden = false; }
  };
}
async function esci(conferma0) {
  if (!conferma0 && !await conferma("Scollegare questo telefono?", "Vengono cancellati dal telefono la chiave e tutti i dati scaricati. Le segnalazioni non ancora inviate vanno perse.", "Scollega e cancella i dati")) return;
  Object.keys(localStorage).filter(k => k.indexOf(LS) === 0).forEach(k => localStorage.removeItem(k));
  try { await IDB.clear(); } catch (e) { }
  try { const c = await caches.keys(); await Promise.all(c.filter(k => k.indexOf("ctdir-dati") === 0 || k === "ctdir-stampa").map(k => caches.delete(k))); } catch (e) { }
  try { await caches.delete("ctdir-stampa"); } catch (e) { }
  KEY = ""; OP = null; ITEMS = []; SYNC = { rev: "", t: 0 }; EVT = null; CODA = []; TES = null; API = CFG.archivio || ""; stampaMem.clear(); applicaMarchio(null);
  location.hash = ""; route();
}

/* ---------------- Home ---------------- */
function scrHome() {
  const nome = OP ? String(OP.nome).split(" ")[0] : "";
  const ass = ITEMS.filter(i => CITTADINI.includes(i.type) && assegnata(i)), aperte = ass.filter(i => !CHIUSI.includes(i.stato)), nuove = daVedere();
  const nDoc = ITEMS.filter(i => INTERNI.includes(i.type)).length, mie = ITEMS.filter(i => CITTADINI.includes(i.type) && i.inserito === (OP && OP.nome)).length;
  const r = ls.get("riunione", null), gr = r && r.prossima ? giorno(r.prossima) : null, oggi0 = new Date(); oggi0.setHours(0, 0, 0, 0);
  const notif = (ls.get("notifiche", []) || []).filter(n => tms(n.t) > (ls.get("notifVisteT", 0) || 0)).length;
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div class="hello"><div style="flex:1;min-width:0"><h2>Ciao${nome ? " " + esc(nome) : ""}! 👋</h2><div class="sub" style="margin:2px 0 0">${esc(OP ? OP.ruolo || "Componente" : "")} · Consiglio Direttivo</div></div>
      <a class="ib bel" href="#avvisi" aria-label="Notifiche e avvisi${notif ? ": " + notif + " nuove" : ""}">${ic("bell")}${notif ? `<span class="dot"></span>` : ""}</a>
      <a class="av" href="#profilo" aria-label="Profilo">${esc(iniziali(OP && OP.nome))}</a></div>
    <form class="cerca" id="cerca" role="search"><span>${ic("search")}</span><input class="in" id="q" type="search" placeholder="Cerca una pratica o un documento" aria-label="Cerca"></form>
    <div id="cerca-r" class="sec" hidden></div>
    <a class="strip lv-nd" id="strip" href="#allerta">${ic("meteo")}<span style="flex:1"><b>ALLERTA METEO · ZONA B</b><span>Lettura in corso…</span></span>${ic("next")}</a>
    <div id="evt-box"></div>
    ${prossimaSeduta() ? bannerSeduta(prossimaSeduta()) : ""}
    ${(MDIR || []).filter(m => !m.letto).length ? `<a class="li pr msg-h" href="#messaggi" id="home-msg"><span class="ic c-blu">${ic("mail")}</span><span style="flex:1;min-width:0"><small>DAI COORDINATORI · ${(MDIR || []).filter(m => !m.letto).length} DA LEGGERE</small><b>${esc((MDIR || []).filter(m => !m.letto)[0].oggetto)}</b></span>${ic("next")}</a>` : ""}
    <section class="sec"><div class="lbl">Cosa vuoi fare?</div><div class="grid">
      <a class="mc c-blu" href="#assegnate"><span class="ic">${ic("list")}</span><span><b>Pratiche</b><small>${nuove.length ? nuove.length + " affidate a te da vedere · " : ""}${aperte.length} affidate in corso</small></span></a>
      <a class="mc c-ver" href="#segnala/nuova"><span class="ic">${ic("segnala")}</span><span><b>Segnala come Direttivo</b><small>Problemi, proposte, rifiuti${mie ? " · " + mie + " inviate" : ""}</small></span></a>
      <a class="mc c-ara" href="#criticita"><span class="ic">${ic("emergenza")}</span><span><b>Criticità sul territorio</b><small>Allagamenti, frane, alberi</small></span></a>
      <a class="mc c-vio" href="#mappa"><span class="ic">${ic("map")}</span><span><b>Mappa</b><small>Pratiche e criticità</small></span></a>
      <a class="mc c-ros" href="#documenti"><span class="ic">${ic("doc")}</span><span><b>Documenti interni</b><small>${nDoc ? nDoc + " documenti · " : ""}verbali, resoconti, patti</small></span></a>
      <a class="mc c-red" href="#allerta"><span class="ic">${ic("meteo")}</span><span><b>Allerta meteo</b><small>${esc(AL_SUB())}</small></span></a>
      <a class="mc c-ara" href="#cartaceo" id="home-cart"><span class="ic">${ic("pen")}</span><span><b>Modulo cartaceo</b><small>Trascrivi un modulo compilato a mano</small></span></a>
      <a class="mc c-blu" href="#condividi" id="home-cond"><span class="ic">${ic("share")}</span><span><b>Condividi l'App Cittadino</b><small>QR code e link per i cittadini</small></span></a>
    </div></section>
    ${!prossimaSeduta() && gr && gr >= oggi0 ? `<a class="spo" href="#pratica/${encodeURIComponent(r.id)}"><span class="k">RIUNIONE DEL DIRETTIVO · PROSSIMO INCONTRO</span><div class="row"><div class="tile"><small>${esc(gr.toLocaleDateString("it-IT", { weekday: "short" }).toUpperCase())}</small><b>${gr.getDate()}</b><small>${esc(gr.toLocaleDateString("it-IT", { month: "short" }).toUpperCase())}</small></div>
      <div><b style="font-size:18px;line-height:24px;display:block">${esc(gr.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }))}</b><span style="font-size:13px;opacity:.9">Fissata nel verbale${r.numero ? " n. " + esc(r.numero) : ""}${r.data ? " del " + esc(dataIt(r.data, { day: "numeric", month: "long" })) : ""}</span></div></div>
      <div class="ft"><span>Apri il verbale</span><span>${ic("next")}</span></div></a>` : ""}
    ${bloccoTavoli()}
    <a class="pos" href="#riunioni" id="home-riunioni">${ic("cal")}<span style="flex:1">Riunioni del Direttivo e richieste di convocazione</span>${ic("next")}</a>
    <div class="pos2"><a class="pos" href="#messaggi" id="home-mdir">${ic("mail")}<span style="flex:1">Dai Coordinatori${(MDIR || []).filter(m => !m.letto).length ? ` <em class="pos-n">${(MDIR || []).filter(m => !m.letto).length}</em>` : ""}</span>${ic("next")}</a><a class="pos" href="#componenti" id="home-comp">${ic("persone")}<span style="flex:1">Componenti e referenti di zona</span>${ic("next")}</a></div>
    ${ass.length ? `<section class="sec"><div class="lbl" style="display:flex;justify-content:space-between">Ultime assegnate <a href="#assegnate" style="font-size:13px">Tutte</a></div>${ass.sort((a, b) => tms(b.aggiornato || b.ricevuto) - tms(a.aggiornato || a.ricevuto)).slice(0, 3).map(i => riga(i)).join("")}</section>` : ""}
    <p class="hint" style="text-align:center" id="sync-l">${SYNC.t ? "Aggiornato " + esc(new Date(SYNC.t).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : "Mai aggiornato"} · <a href="#" id="sync-a">Aggiorna</a><br>App Direttivo ${VERSIONE}</p>
  </div>${nav("#home")}</main>`;
  striscia(); boxEvento();
  $("#sync-a").onclick = async (e) => { e.preventDefault(); e.target.textContent = "Aggiornamento…"; await sincronizza(true); await eventoStato(); if (location.hash.replace("#", "") === "home" || !location.hash) scrHome(); };
  const q = $("#q"), out = $("#cerca-r");
  q.oninput = () => { const s = q.value.trim().toLowerCase(); if (s.length < 2) { out.hidden = true; return; }
    const hit = ITEMS.filter(i => [i.id, i.oggetto, i.zona, i.nome, i.estratto, (TIPO[i.type] || [""])[0]].join(" ").toLowerCase().includes(s)).slice(0, 12);
    out.hidden = false; out.innerHTML = hit.length ? hit.map(i => riga(i)).join("") : `<p class="hint">Nessun risultato tra le tue pratiche e i documenti interni.</p>`; };
  $("#cerca").onsubmit = (e) => { e.preventDefault(); q.blur(); };
}
function boxEvento() {
  const b = $("#evt-box"); if (!b) return;
  const a = EVT && EVT.attivo;
  b.innerHTML = a ? `<a class="evh" href="#criticita"><span class="evh-k">${ic("emergenza")} ${a.tipo === "Esercitazione" ? "ESERCITAZIONE IN CORSO" : "EVENTO IN CORSO"}${a.livello ? " · " + esc(livTx(a.livello).toUpperCase()) : ""}</span>
    <b style="font-size:17px">${esc(a.titolo || a.id)}</b><span style="font-size:13px">${(EVT.criticita || []).length} criticità registrate · tocca per segnalarne una</span></a>` : "";
}

/* ---------------- pratiche assegnate ---------------- */
let assVista = null, assFiltro = "tutte";
function scrAssegnate() {
  if (!assVista) assVista = GUIDA() || !daVedere().length ? "tutte" : "mie";
  const base = ITEMS.filter(i => CITTADINI.includes(i.type) && (assVista === "tutte" ? true : assVista === "mie" ? assegnata(i) : i.inserito === (OP && OP.nome)));
  const F = { tutte: () => true, nuove: i => NUOVI.includes(i.stato), corso: i => !NUOVI.includes(i.stato) && !CHIUSI.includes(i.stato), chiuse: i => CHIUSI.includes(i.stato) };
  const l = base.filter(F[assFiltro]).sort(piuRecenti);
  const viste = ls.get("viste", {}) || {};
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2">${assVista === "tutte" ? "Pratiche dei cittadini" : assVista === "mie" ? "Assegnate a me" : "Inserite da me"}</h2><p class="sub">${assVista === "tutte" ? (OSPITE() ? "Tutte le pratiche, senza i dati personali dei cittadini." : "Tutte le pratiche del Comitato.") : assVista === "mie" ? "Comunicazioni dei cittadini che i Coordinatori hanno affidato a te." : "Le segnalazioni che hai inviato come componente del Direttivo."}</p></div>
    <div class="seg" role="group" aria-label="Elenco"><button type="button" data-v="tutte" aria-pressed="${assVista === "tutte"}">Tutte</button><button type="button" data-v="mie" aria-pressed="${assVista === "mie"}">Affidate a me</button><button type="button" data-v="inserite" aria-pressed="${assVista === "inserite"}">Inserite da me</button></div>
    <a class="pos" href="#mappa/${assVista === "mie" ? "assegnate" : "direttivo"}">${ic("map")}<span style="flex:1">Vedi le pratiche sulla mappa</span>${ic("next")}</a>
    <div class="tabs" role="group" aria-label="Filtro">${[["tutte", "Tutte"], ["nuove", "Nuove"], ["corso", "In corso"], ["chiuse", "Chiuse"]].map(([k, t]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${k === assFiltro}">${t} · ${base.filter(F[k]).length}</button>`).join("")}</div>
    <div class="sec">${l.length ? l.map(i => riga(i, assVista === "mie" && !viste[i.id + "@" + i.version] && !CHIUSI.includes(i.stato) ? `<span class="pl pr2">Da vedere</span>` : "")).join("") : `<p class="hint">${assVista === "mie" ? "Nessuna pratica assegnata a te in questo elenco." : "Non hai ancora inviato segnalazioni come Direttivo."}</p>`}</div>
    <div class="note">${ic("shield")}<span>${esc(LETTURA() ? (OSPITE() ? "Sola lettura: sulle segnalazioni che ti affidano puoi prenderle in carico e scrivere gli aggiornamenti dal Comune." : "Sola lettura: puoi segnalare come Direttivo e registrare i moduli cartacei.") : GUIDA() ? "Nella scheda di ogni pratica puoi cambiare lo stato, affidarla e scrivere una nota, come nel Gestionale." : "Nella scheda puoi aggiornare lo stato e scrivere una nota. Le comunicazioni ufficiali le firmano Coordinatori e Segretario.")}</span></div>
  </div>${nav("#assegnate")}</main>`;
  $$(".seg button").forEach(b => b.onclick = () => { assVista = b.dataset.v; scrAssegnate(); });
  $$("[data-f]").forEach(b => b.onclick = () => { assFiltro = b.dataset.f; scrAssegnate(); });
}

/* ---------------- scheda di una pratica o di un documento (sola lettura) ---------------- */
const NASCOSTI = ["consenso_dati", "firma", "pericolo", "privacy", "informativa"];
function valore(v, t, sub) {
  if (v == null || v === "") return "";
  if (t === "items" && Array.isArray(v)) return v.filter(x => x && Object.values(x).some(Boolean)).map((x, i) => `<div class="itm"><b>${i + 1}.</b> ${(sub || []).map(([k, l]) => x[k] ? `<div><span class="hint">${esc(l)}:</span> ${esc(x[k])}</div>` : "").join("") || esc(Object.values(x).filter(Boolean).join(" · "))}</div>`).join("");
  if (Array.isArray(v)) return esc(v.join(", "));
  if (typeof v === "object") { if ("sel" in v || "other" in v) return esc([...(v.sel || []), v.other].filter(Boolean).join(", ")); if ("lat" in v) return ""; return esc(JSON.stringify(v)); }
  if (t === "date" || /^\d{4}-\d{2}-\d{2}$/.test(String(v))) return esc(dataIt(v, { day: "numeric", month: "long", year: "numeric" }));
  return esc(String(v));
}
function campiHtml(type, values) {
  const def = LABELS[type] || [], visti = new Set(), out = [];
  def.forEach(([id, lab, t, sub]) => { visti.add(id); if (NASCOSTI.includes(id) || t === "geo") return; const h = valore(values[id], t, sub); if (h) out.push(`<div class="kv${t === "area" || t === "items" ? " lungo" : ""}"><dt>${esc(lab)}</dt><dd>${h}</dd></div>`); });
  Object.keys(values || {}).forEach(k => { if (visti.has(k) || NASCOSTI.includes(k) || k === "posizione" || /^_/.test(k)) return; const h = valore(values[k]); if (h) out.push(`<div class="kv"><dt>${esc(k.replace(/_/g, " "))}</dt><dd>${h}</dd></div>`); });
  return out.join("");
}
const idDrive = (u) => (String(u || "").match(/[-\w]{25,}/) || [""])[0];
const memRec = new Map();
async function scrPratica(id) {
  const it = ITEMS.find(i => i.id === id); PRAT_FILE = id;
  if (!it) { app.innerHTML = `<main class="scr">${topbar("Pratica", "#home")}<div class="cnt"><div class="note w">${ic("info")}<span>Questa pratica non è tra quelle assegnate a te o inserite da te, né tra i documenti interni: nell'App Direttivo non si apre. Se ti serve, chiedi a un Coordinatore di assegnartela.</span></div></div>${nav("")}</main>`; return; }
  const [lab, ico, col] = TIPO[it.type] || ["Pratica", "doc", "c-blu"];
  const cit = CITTADINI.includes(it.type), back = cit ? "#assegnate" : "#documenti";
  app.innerHTML = `<main class="scr">${topbar(it.oggetto || lab, back, "", it.id + " · " + lab)}<div class="cnt" id="pr">
    <div class="chips sm">${pill(it.stato)}${LETTURA() || !CITTADINI.includes(it.type) ? `<span class="pl pg">Sola lettura</span>` : ""}${it.origine === "Direttivo" ? `<span class="pl pv">Inserita dal Direttivo</span>` : ""}</div>
    ${cit && assegnata(it) ? `<div class="note">${ic("info")}<span><b>Assegnata a te</b>${it.aggiornato ? " · aggiornata il " + esc(dataIt(it.aggiornato, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : ""}</span></div>` : ""}
    <div id="pr-b"><div class="spin"></div><p class="hint" style="text-align:center">Carico la scheda dall'archivio…</p></div>
  </div>${nav(cit ? "#assegnate" : "#documenti")}</main>`;
  if (cit) segnaVista(it);
  let r = memRec.get(id + "@" + it.version) || (ls.get("rec_" + id) || {})[it.version];
  try { if (!r) { r = (await call("get", { id })).record; memRec.set(id + "@" + it.version, r); const c = {}; c[it.version] = Object.assign({}, r, { firmeImg: undefined, sigData: undefined }); ls.set("rec_" + id, c); } }
  catch (e) { const b = $("#pr-b"); if (b) b.innerHTML = `<div class="note w">${ic("info")}<span>${esc(e instanceof ErrRete ? "Senza rete la scheda non è disponibile: si apre dopo averla vista almeno una volta con la connessione." : e.message)}</span></div>`; return; }
  const b = $("#pr-b"); if (!b) return;
  const v = r.values || {}, pp = puntiGeo(v.posizione), note = (r.note || []).slice().reverse(), foto = (r.atts || []).filter(a => a.fileId && /^image\//.test(a.mime || "")), file = (r.atts || []).filter(a => a.fileId && !a.rel && !/^image\//.test(a.mime || ""));
  const prima = note.find(n => /assegnat/i.test(n.testo || ""));
  b.innerHTML = `${prima && cit ? `<div class="card" style="background:var(--primary-soft);border:0"><span class="kick" style="color:var(--primary)">${esc(prima.chi || "")} · ${esc(dataIt(prima.quando, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</span><span style="font-size:14px">${esc(prima.testo)}</span></div>` : ""}
    ${it.type === "verbale_tavolo" || it.type === "scheda" ? intestaTavolo((TV && TV.tavoli || []).find(x => x.nome === (typeof v.tavolo === "string" ? v.tavolo : ((v.tavolo || {}).sel || [])[0] || (v.tavolo || {}).other)), it.type === "scheda" ? "Scheda progetto" : "Resoconto della riunione") : ""}
    <section class="card"><span class="kick">${cit ? "Cosa ha scritto il cittadino" : "Contenuto del documento"}</span><dl class="kvl">${campiHtml(it.type, v) || `<p class="hint">Nessun dato.</p>`}</dl></section>
    ${foto.length ? `<section class="sec"><div class="lbl">Foto</div><div class="ph">${foto.map(a => `<button type="button" class="t fo ld" data-fid="${esc(a.fileId)}" data-mime="${esc(a.mime || "image/jpeg")}" aria-label="Apri la foto ${esc(a.title || a.name || "")}"></button>`).join("")}</div></section>` : ""}
    ${pp.length ? `<section class="sec"><div class="lbl">Dove</div><div class="map" id="pr-map"></div><a class="pos" href="#mappa/punto/${encodeURIComponent(it.id)}">${ic("map")}<span style="flex:1">Apri sulla mappa</span>${ic("next")}</a></section>` : ""}
    ${file.length || it.pdf ? `<section class="card"><span class="kick">Allegati e PDF</span>${it.pdf ? `<button type="button" class="btn p" id="pdf">${ic("doc")} Apri il PDF</button>` : ""}${file.map(a => `<button type="button" class="rowl fl" data-fid="${esc(a.fileId)}" data-mime="${esc(a.mime || "")}" data-nome="${esc(a.name || "allegato")}"><span class="fl-ic" aria-hidden="true">${ic("doc")}</span><span style="flex:1;min-width:0"><b>${esc(a.title || a.name || "Allegato")}</b><small>${esc(a.mime || "")}</small></span>${ic("next")}</button>`).join("")}</section>` : ""}
    ${note.length ? `<section class="card"><span class="kick">Storico</span>${note.slice(0, 12).map(n => `<div class="sto"><small>${esc(dataIt(n.quando, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))} · ${esc(n.chi || "")}</small><span>${esc(n.testo || "")}</span></div>`).join("")}</section>` : ""}
    ${cit && OSPITE() ? `<div class="note w">${ic("shield")}<span>Accesso da consigliere comunale: i dati personali del cittadino non sono visibili. Per contattarlo passa dai Coordinatori del Comitato.</span></div>` : cit ? `<div class="note w">${ic("shield")}<span>Dati personali del cittadino: usali solo per gestire questa pratica e non condividerli fuori dal Direttivo.</span></div>
      <a class="btn p" href="#collega/${encodeURIComponent(it.id)}" id="pr-col">${ic("plus")} Collega una comunicazione</a>`
      : `<div class="note">${ic("shield")}<span>Documento interno del Direttivo: non inoltrarlo fuori dal Direttivo e non pubblicarlo. Crearli e modificarli spetta ai Coordinatori, nel Gestionale.</span></div>`}`;
  if (cit) b.insertAdjacentHTML("beforeend", azioniPratica(it, r));
  legaAzioniPratica(it);
  if (pp.length && window.L) { const m = L.map("pr-map", { zoomControl: false, attributionControl: true, dragging: false, scrollWheelZoom: false }); tessere(m);
    pp.forEach((p, i) => L.marker([p.lat, p.lng], { icon: pinIcon(pp.length > 1 ? i + 1 : ""), keyboard: false }).addTo(m));
    if (pp.length > 1) m.fitBounds(L.latLngBounds(pp.map(p => [p.lat, p.lng])).pad(0.3), { maxZoom: 17 }); else m.setView([pp[0].lat, pp[0].lng], 17); }
  $$(".fo", b).forEach(x => fileArchivio(x.dataset.fid).then(f => { x.classList.remove("ld"); if (f) { x.style.backgroundImage = `url("data:${f.mime};base64,${f.b64}")`; x.onclick = () => vediFoto(`data:${f.mime};base64,${f.b64}`, x.getAttribute("aria-label").replace(/^Apri la foto ?/, "")); } else x.classList.add("ko"); }));
  $$(".fl", b).forEach(x => x.onclick = () => apriFile(x.dataset.fid, x.dataset.nome, x));
  const pb = $("#pdf"); if (pb) pb.onclick = () => apriFile(idDrive(it.pdf), it.id + ".pdf", pb, it.pdf);
}
/* 1.9 azioni sulla pratica secondo il ruolo (come nel Gestionale, in forma semplice) */
const STATI_C = ["Nuovo", "In lavorazione", "Accettato", "Inoltrato al Comune / ente", "Respinto", "Chiuso"];
function azioniPratica(it, r) {
  if (OSPITE()) {
    if (!assegnata(it)) return "";
    const presa = r && r.consigliere && r.consigliere.nome === OP.nome;
    return `<section class="card" id="pr-az"><span class="kick">Segnalazione affidata a te</span>
      ${presa ? `<p class="hint">L'hai presa in carico il ${esc(String(r.consigliere.presa || "").slice(0, 10))}.</p>` : `<button type="button" class="btn p" id="az-presa">${ic("check")} Prendi in carico</button>`}
      <div class="f"><label for="az-txt">Aggiornamento dal Comune</label><textarea class="in" id="az-txt" rows="3" maxlength="1500" placeholder="es. L'ufficio ha programmato l'intervento per la prossima settimana"></textarea></div>
      <button type="button" class="btn s2" id="az-agg">${ic("invio")} Invia l'aggiornamento al Comitato</button></section>`;
  }
  if (LETTURA()) return "";
  const comps = (DCOMP || []).map(c => c.nome).filter(Boolean);
  return `<section class="card" id="pr-az"><span class="kick">Gestisci la pratica</span>
    <div class="f"><label for="az-st">Stato</label><select class="in" id="az-st">${STATI_C.map(x => `<option${x === it.stato ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></div>
    ${GUIDA() ? `<div class="f"><label for="az-ass">Affidata a</label><select class="in" id="az-ass"><option value="">— nessuno —</option>${comps.map(n => `<option${String(it.assegnato || "") === n ? " selected" : ""}>${esc(n)}</option>`).join("")}${it.assegnato && !comps.includes(it.assegnato) ? `<option selected>${esc(it.assegnato)}</option>` : ""}</select></div>` : ""}
    <div class="f"><label for="az-nota">Nota nello storico (facoltativa)</label><textarea class="in" id="az-nota" rows="2" maxlength="1500"></textarea></div>
    <button type="button" class="btn p" id="az-salva">${ic("check")} Salva</button></section>`;
}
function legaAzioniPratica(it) {
  const go = async (bt, fn) => { const t = bt.innerHTML; bt.disabled = true; bt.innerHTML = `<span class="spin sm"></span> Invio…`;
    try { await fn(); toast("Fatto: la pratica è aggiornata."); memRec.clear(); await sincronizza(true); scrPratica(it.id); }
    catch (e) { bt.disabled = false; bt.innerHTML = t; toast(e instanceof ErrRete ? "Senza rete: riprova appena c'è connessione." : e.message); } };
  const pr = $("#az-presa"); if (pr) pr.onclick = () => go(pr, () => call("cons_carico", { id: it.id, azione: "presa", testo: ($("#az-txt").value || "").trim() }));
  const ag = $("#az-agg"); if (ag) ag.onclick = () => { const t = ($("#az-txt").value || "").trim(); if (!t) { toast("Scrivi l'aggiornamento."); return; } go(ag, () => call("cons_carico", { id: it.id, azione: "aggiornamento", testo: t })); };
  const sv = $("#az-salva"); if (sv) sv.onclick = () => { const st = $("#az-st").value, as = $("#az-ass"), nota = ($("#az-nota").value || "").trim();
    const d = { id: it.id, soloMeta: true }; if (st !== it.stato) d.stato = st; if (as && as.value !== String(it.assegnato || "")) d.assegnato = as.value; if (nota) d.nota = nota;
    if (!d.stato && d.assegnato === undefined && !d.nota) { toast("Non hai cambiato nulla."); return; }
    go(sv, () => call("update", d)); };
}
/* 1.10 caricamento degli allegati: una riga con la rotellina mentre l'app legge o riduce i file scelti */
function allegaInCorso(box, tot) {
  const r = document.createElement("div"); r.className = "cl-doc cl-load"; r.setAttribute("role", "status"); r.setAttribute("aria-live", "polite");
  const scrivi = (i, nome) => { r.innerHTML = `<span class="spin sm" aria-hidden="true"></span><span><b>Carico ${tot > 1 ? "l'allegato " + i + " di " + tot : "l'allegato"}…</b><small>${esc(nome || "")}</small></span>`; };
  scrivi(1, ""); if (box) box.append(r);
  const lbl = box && box.parentElement ? box.parentElement.querySelectorAll("label.btn, button.btn") : []; lbl.forEach(b => b.classList.add("occ"));
  return { passo: scrivi, fine: () => { r.remove(); lbl.forEach(b => b.classList.remove("occ")); } };
}
const memFile = new Map();
function fileArchivio(fid) {
  if (!fid) return Promise.resolve(null);
  if (!memFile.has(fid)) memFile.set(fid, call("file", { fileId: fid, id: PRAT_FILE }, 60000).then(j => j.file).catch(e => { memFile.delete(fid); return null; }));
  return memFile.get(fid);
}
async function apriFile(fid, nome, btn, link) {
  const t = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin sm"></span> Apertura…`;
  const f = await fileArchivio(fid);
  btn.disabled = false; btn.innerHTML = t;
  if (!f) { if (link) { window.open(link, "_blank", "noopener"); return; } toast("File non disponibile: serve la connessione."); return; }
  const bin = atob(f.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u8], { type: f.mime || "application/octet-stream" }));
  const w = window.open(url, "_blank");
  if (!w) { const a = document.createElement("a"); a.href = url; a.download = f.name || nome || "file"; document.body.append(a); a.click(); a.remove(); }
  setTimeout(() => URL.revokeObjectURL(url), 120000);
}

/* ---------------- documenti interni ---------------- */
let docFiltro = "tutti", docQ = "";
function scrDocumenti() {
  const reg = (location.hash.split("/")[1] || "") === "regolamenti" && !docQ; if (reg) docFiltro = "regolamenti";
  const F = { tutti: INTERNI, regolamenti: [], verbali: ["verbale_assemblea", "verbale_direttivo"], resoconti: ["verbale_tavolo"], schede: ["scheda"], patti: ["patto"], comunicazioni: ["comunicazione"] };
  const base = ITEMS.filter(i => INTERNI.includes(i.type));
  const l = base.filter(i => F[docFiltro].includes(i.type) && (!docQ || [i.id, i.oggetto, i.estratto].join(" ").toLowerCase().includes(docQ))).sort(piuRecenti);
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2">Documenti interni</h2><p class="sub">Tutti i documenti del Direttivo, in sola lettura.</p></div>
    <form class="cerca" id="dq" role="search"><span>${ic("search")}</span><input class="in" type="search" id="dq-i" placeholder="Cerca per titolo o codice" value="${esc(docQ)}" aria-label="Cerca nei documenti"></form>
    <div class="tabs" role="group" aria-label="Tipo">${[["tutti", "Tutti"], ["regolamenti", "Regolamenti"], ["verbali", "Verbali"], ["resoconti", "Resoconti"], ["schede", "Schede"], ["patti", "Patti"], ["comunicazioni", "Comunicazioni"]].map(([k, t]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${k === docFiltro}">${t}</button>`).join("")}</div>
    <div id="dreg"${docQ || !["tutti", "regolamenti"].includes(docFiltro) ? " hidden" : ""}></div>
    <div class="sec" id="dl"${docFiltro === "regolamenti" && !docQ ? " hidden" : ""}>${l.length ? l.map(i => riga(i)).join("") : `<p class="hint">Nessun documento${docQ ? " trovato" : " in questo elenco"}.</p>`}</div>
    <div class="note">${ic("shield")}<span>Puoi leggere e aprire i PDF. Creare e modificare i documenti spetta ai Coordinatori, nel Gestionale.</span></div>
  </div>${nav("#documenti")}</main>`;
  $$("[data-f]").forEach(b => b.onclick = () => { docFiltro = b.dataset.f; if (location.hash !== "#documenti") history.replaceState(null, "", "#documenti"); scrDocumenti(); });
  { const rg = $("#dreg"); if (!rg.hidden) REGOL.render(rg); }
  const q = $("#dq-i"); let t0 = 0; q.oninput = () => { clearTimeout(t0); t0 = setTimeout(() => { docQ = q.value.trim().toLowerCase(); scrDocumenti(); const n = $("#dq-i"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  $("#dq").onsubmit = (e) => e.preventDefault();
}

/* ---------------- mappa ---------------- */
const tessere = (m) => L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 20, maxNativeZoom: 19, attribution: "Mappa © Esri" }).addTo(m);
const pinCol = (col, txt) => L.divIcon({ className: "gpin-w", html: `<span class="gpin" style="background:${col}"><b>${esc(txt || "")}</b></span>`, iconSize: [40, 50], iconAnchor: [20, 48], popupAnchor: [0, -44] });
let mapFiltro = "tutto";
function scrMappa(f, id) {
  if (f && f !== "punto") mapFiltro = f;
  app.innerHTML = `<main class="scr">${topbar("Mappa", "#menu", "", "Pratiche assegnate, segnalazioni del Direttivo e criticità")}<div class="cnt" style="gap:12px">
    <div class="tabs" role="group" aria-label="Cosa vedere">${[["tutto", "Tutto"], ["assegnate", "Assegnate"], ["direttivo", "Direttivo"], ["criticita", "Criticità"], ["documenti", "Documenti"]].map(([k, t]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${k === mapFiltro}">${t}</button>`).join("")}</div>
    <div class="map big" id="mm"></div>
    <div class="leg"><span><i style="background:#254EDB"></i>Assegnate</span><span><i style="background:#16A34A"></i>Del Direttivo</span><span><i style="background:#DC2626"></i>Criticità</span><span><i style="background:#6D4ED8"></i>Documenti</span></div>
    <div id="mm-n" class="hint"></div>
  </div>${nav("")}</main>`;
  $$("[data-f]").forEach(b => b.onclick = () => { mapFiltro = b.dataset.f; scrMappa(); });
  if (!window.L) return;
  const m = L.map("mm", { zoomControl: true }).setView([44.333, 8.44], 13); tessere(m); try { confiniSu(m); } catch (e) { }
  const pts = [], add = (lat, lng, col, txt, html) => { const mk = L.marker([lat, lng], { icon: pinCol(col, txt), keyboard: false }).addTo(m).bindPopup(html); pts.push([lat, lng]); return mk; };
  const vuoi = (k) => mapFiltro === "tutto" || mapFiltro === k;
  let focus = null;
  ITEMS.forEach(it => {
    const pp = it.punti || (it.pos ? [it.pos] : []); if (!pp.length) return;
    const k = INTERNI.includes(it.type) ? "documenti" : assegnata(it) ? "assegnate" : "direttivo";
    if (!vuoi(k) && it.id !== id) return;
    const col = { assegnate: "#254EDB", direttivo: "#16A34A", documenti: "#6D4ED8" }[k];
    const html = `<b>${esc(it.id)}</b><br>${esc(it.oggetto || "")}<br><a href="#pratica/${encodeURIComponent(it.id)}">Apri la scheda</a>`;
    pp.forEach((p, i) => { const mk = add(p.lat, p.lng, col, pp.length > 1 ? i + 1 : "", html); if (it.id === id && !focus) focus = mk; });
  });
  const crit = () => { if (!vuoi("criticita") || !EVT || !EVT.attivo) return; (EVT.criticita || []).forEach(c => { const mm = String(c.pos || "").match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/); if (!mm) return;
    add(+mm[1], +mm[2], "#DC2626", "!", `<b>${esc(c.id)}</b><br>${esc(c.titolo || c.categoria || "")}${c.luogo ? "<br>" + esc(c.luogo) : ""}<br><span style="color:#6B7280">${esc(c.situazione || "")}</span>`); }); };
  crit();
  const fine = () => { $("#mm-n").textContent = pts.length ? pts.length + " punti sulla mappa. Tocca un segnaposto per aprire la scheda." : "Nessun punto da mostrare con questo filtro.";
    if (focus) { m.setView(focus.getLatLng(), 17); focus.openPopup(); } else if (pts.length > 1) m.fitBounds(L.latLngBounds(pts).pad(0.15), { maxZoom: 16 }); else if (pts.length) m.setView(pts[0], 16); };
  fine();
  setTimeout(() => m.invalidateSize(), 200);
  if (vuoi("criticita") && navigator.onLine !== false) eventoStato().then(() => { if ($("#mm")) { crit(); fine(); } });
}

/* ---------------- segnalazioni del Direttivo ---------------- */
async function scrSegnala() {
  await leggiCoda();
  const mie = ITEMS.filter(i => CITTADINI.includes(i.type) && i.inserito === (OP && OP.nome)).sort(piuRecenti);
  const crit = (EVT && EVT.criticita || []).filter(c => c.inserita_da === (OP && OP.nome) || c.fonte === "Direttivo");
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2">Segnala</h2><p class="sub">Come componente del Direttivo</p></div>
    <a class="opt c-ver" href="#segnala/nuova"><span class="ic">${ic("segnala")}</span><span style="flex:1"><b>Segnalazione del Direttivo</b><small>Problema, proposta o rifiuti visti durante un sopralluogo. Con foto e posizione, arriva ai Coordinatori come «Nuova».</small></span>${ic("next")}</a>
    <a class="opt c-blu" href="#cartaceo"><span class="ic">${ic("pen")}</span><span style="flex:1"><b>Modulo cartaceo</b><small>Un cittadino ti ha consegnato un modulo di carta: trascrivilo e fotografa il foglio firmato.</small></span>${ic("next")}</a>
    <a class="opt c-ara" href="#criticita"><span class="ic">${ic("emergenza")}</span><span style="flex:1"><b>Criticità sul territorio</b><small>Durante un'allerta o dopo un evento: allagamenti, frane, alberi caduti, strade interrotte.</small></span>${ic("next")}</a>
    <div class="note d">${ic("tel")}<span><b>Se ci sono persone in pericolo chiama subito il 112</b>: la segnalazione al Comitato non sostituisce i soccorsi.</span></div>
    ${CODA.length ? `<section class="sec"><div class="lbl">In attesa di rete</div>${CODA.map(q => `<div class="li"><span class="ic c-ara">${ic("clock")}</span><span style="flex:1"><small>${esc(dataIt(q.t, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</small><b>${esc(q.titolo)}</b><em>${esc(q.errore ? "Non accettata: " + q.errore : "Parte appena torna la connessione")}</em></span>${q.errore ? `<button type="button" class="gx" data-del="${esc(q.token)}">Elimina</button>` : ""}</div>`).join("")}</section>` : ""}
    <section class="sec"><div class="lbl">Le mie ultime segnalazioni</div>${mie.length ? mie.slice(0, 8).map(i => riga(i)).join("") : `<p class="hint">Non hai ancora inviato segnalazioni.</p>`}</section>
  </div>${nav("#segnala")}</main>`;
  $$("[data-del]").forEach(b => b.onclick = async () => { if (await conferma("Eliminare la segnalazione?", "Non è stata accettata dall'archivio e verrà tolta dal telefono.", "Elimina")) { await IDB.del(b.dataset.del); scrSegnala(); } });
}
const TEMI = {
  segnalazione: ["tema", "Tema", ["Illuminazione pubblica", "Strade, marciapiedi e segnaletica", "Verde pubblico", "Decoro e pulizia", "Rifiuti e contenitori", "Arredo urbano", "Veicoli abbandonati", "Acque, fognature, frane", "Sicurezza"]],
  proposte: ["ambito", "Ambito", ["Verde e beni comuni", "Strade e viabilità", "Ambiente e rifiuti", "Scuole, giovani e socialità", "Cultura ed eventi"]],
  rifiuti: ["argomento", "Argomento", ["Calendario e orari di raccolta", "Posizione o numero dei contenitori", "Contenitori pieni o danneggiati", "Abbandono di rifiuti", "Ingombranti e sfalci", "Raccolta porta a porta", "Centro di raccolta", "Pulizia e spazzamento strade", "Informazione ai cittadini"]] };
let st = null;
function salvaBozza() { if (!st || !st.tipo) return; const c = Object.assign({}, st, { atts: [], docs: [] }); ls.set("bozza", c); }
function scrNuova(collega, urgente) {
  const b = ls.get("bozza", null);
  if (!st || !st.tipo || (collega && st.collega !== collega)) { st = b && b.token && b.tipo ? Object.assign(b, { atts: [], docs: [] }) : { tipo: "segnalazione", values: {}, atts: [], docs: [], token: token(), collega: "", tavoli: [] }; if (collega) st.collega = collega; }
  st.docs = st.docs || []; st.tavoli = st.tavoli || [];
  const TA = OSPITE() ? [] : (TV && TV.tavoli || []).filter(t => t.stato === "Attivo");
  if (urgente) { st.tipo = "segnalazione"; st.values.gravita = "Alta: rischio per persone o cose"; }
  const v = st.values, T = TEMI[st.tipo], sel = (v[T[0]] || {}).sel || [];
  const ass = ITEMS.filter(i => CITTADINI.includes(i.type) && assegnata(i) && !CHIUSI.includes(i.stato));
  app.innerHTML = `<main class="scr">${topbar(OSPITE() ? "Nuova segnalazione" : "Segnalazione del Direttivo", "#segnala", "", "Arriva ai Coordinatori come «Nuova»")}<div class="cnt" id="frm">
    <div class="f"><div class="lb">Tipo</div><div class="chips" role="group" aria-label="Tipo">${[["segnalazione", "Problema"], ["proposte", "Proposta"], ["rifiuti", "Rifiuti"]].map(([k, t]) => `<button type="button" class="chip" data-tipo="${k}" aria-pressed="${k === st.tipo}">${t}</button>`).join("")}</div></div>
    ${st.tipo === "proposte" ? `<div class="f" data-f="titolo"><label for="titolo">Titolo <span class="req">*</span></label><input class="in" id="titolo" data-v="titolo" value="${esc(v.titolo || "")}" maxlength="200"></div>` : ""}
    <div class="f" data-f="descrizione"><label for="descrizione">Descrizione <span class="req">*</span></label><textarea class="in" id="descrizione" data-v="descrizione" rows="5" maxlength="4000" placeholder="Cosa hai visto, da quando, cosa serve">${esc(v.descrizione || "")}</textarea></div>
    <div class="f" data-f="${T[0]}" role="group" aria-label="${esc(T[1])}"><div class="lb">${esc(T[1])}${st.tipo !== "proposte" ? ` <span class="req">*</span>` : ""}</div><div class="chips">${T[2].map(o => `<button type="button" class="chip" data-c="${esc(o)}" aria-pressed="${sel.includes(o)}">${esc(o)}</button>`).join("")}</div></div>
    <div class="f" data-f="zona"><label for="zona">Zona <span class="req">*</span></label><select class="in" id="zona" data-v="zona"><option value="">Scegli la zona</option>${(st.tipo === "proposte" ? [...ZONE, "Tutto il territorio del Comitato"] : ZONE).map(z => `<option ${v.zona === z ? "selected" : ""}>${esc(z)}</option>`).join("")}</select></div>
    <div class="f" data-f="luogo"><label for="luogo">Dove ${st.tipo === "segnalazione" ? `<span class="req">*</span>` : ""}</label><div class="inw">${ic("pin")}<input class="in" id="luogo" data-v="luogo" value="${esc(v.luogo || "")}" placeholder="Via e civico, piazza, punto preciso"></div></div>
    <div class="f" data-f="posizione"><div class="lb">Punti sulla mappa</div><div class="map" id="geo-map"></div><button type="button" class="pos" id="geo-me">${ic("loc")}<span id="geo-txt">Usa la mia posizione</span></button><div id="geo-list"></div><span class="hint">Tocca la mappa per aggiungere un punto (fino a 10); trascina un segnaposto per spostarlo.</span></div>
    ${st.tipo === "segnalazione" ? `<div class="f"><div class="lb">Gravità</div><div class="chips" role="group" aria-label="Gravità">${["Bassa", "Media", "Alta: rischio per persone o cose"].map(o => `<button type="button" class="chip" data-g="${esc(o)}" aria-pressed="${v.gravita === o}">${esc(o)}</button>`).join("")}</div></div>` : ""}
    <div class="f"><div class="lb">Foto (fino a ${MAX_FOTO})</div><div class="ph" id="ph"></div></div>
    <div class="f" data-f="docs"><div class="lb">Documenti</div><div class="cl-docs" id="sn-docs"></div>
      <div class="cl-add"><button type="button" class="btn s2" id="sn-scan">${ic("scan")} Scansiona un documento</button>
        <label class="btn s2" for="sn-file">${ic("doc")} Allega un file<input type="file" id="sn-file" accept=".pdf,application/pdf,.doc,.docx,.odt,.xls,.xlsx,.ods,image/*" multiple hidden></label></div>
      <span class="hint">Verbali, lettere, planimetrie, preventivi: PDF, Word, Excel o foto, fino a 8 MB l'uno. Lo scanner raddrizza le pagine, toglie le ombre e crea un PDF.</span></div>
    ${TA.length ? `<label class="ck" style="font-size:14px"><input type="checkbox" id="sn-tav" ${st.tavoli.length ? "checked" : ""}> <span><b>Inoltra anche ai Tavoli tematici</b><small style="display:block;color:var(--muted)">Il Tavolo la vede «da valutare»; l'assegnazione resta a Coordinatori, Referente e vice.</small></span></label>
      <div class="chips" id="sn-tavl" role="group" aria-label="Tavoli tematici aperti" ${st.tavoli.length ? "" : "hidden"}>${TA.map(t => `<button type="button" class="chip" data-tv="${esc(t.id)}" aria-pressed="${st.tavoli.includes(t.id)}">${esc(t.nome)}</button>`).join("")}</div>` : ""}
    ${ass.length ? `<label class="ck" style="font-size:14px"><input type="checkbox" id="col" ${st.collega ? "checked" : ""}> <span><b>Collega alla pratica assegnata</b></span></label>
      <select class="in" id="col-id" ${st.collega ? "" : "hidden"}>${ass.map(i => `<option value="${esc(i.id)}" ${i.id === st.collega ? "selected" : ""}>${esc(i.id + " · " + (i.oggetto || "")).slice(0, 90)}</option>`).join("")}</select>` : ""}
    <div class="note d">${ic("tel")}<span>Se ci sono persone in pericolo chiama subito il 112: la segnalazione al Comitato non sostituisce i soccorsi.</span></div>
    <div id="frm-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="invia">Invia ai Coordinatori</button></div>${laterale("#segnala")}</main>`;
  const foto = () => { const box = $("#ph"); box.innerHTML = st.atts.map((a, i) => `<div class="t" style="background-image:url('${a.data}')"><button type="button" data-x="${i}" aria-label="Togli la foto">×</button></div>`).join("") + (st.atts.length < MAX_FOTO ? `<label class="add">${ic("foto")}Aggiungi<input type="file" accept="image/*" multiple></label>` : "");
    $$("[data-x]", box).forEach(b => b.onclick = () => { st.atts.splice(+b.dataset.x, 1); foto(); });
    const inp = $("input[type=file]", box); if (inp) inp.onchange = async () => { const FL = Array.from(inp.files).slice(0, MAX_FOTO - st.atts.length), ld = FL.length ? allegaInCorso($("#sn-docs"), FL.length) : null; let k = 0; for (const f of FL) { if (ld) ld.passo(++k, f.name); try { st.atts.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (e) { toast("Impossibile leggere " + f.name); } } if (ld) ld.fine(); foto(); }; };
  foto(); geo();
  const docs = () => { $("#sn-docs").innerHTML = st.docs.map((d, i) => `<div class="cl-doc">${ic("doc")}<span><b>${esc(d.name)}</b><small>${esc(d.desc)} · ${Math.max(1, Math.round(d.b64.length * 0.75 / 1024))} kB</small></span><button type="button" class="gx" data-sdx="${i}" aria-label="Togli ${esc(d.name)}">×</button></div>`).join("");
    $$("[data-sdx]").forEach(b => b.onclick = () => { st.docs.splice(+b.dataset.sdx, 1); docs(); }); };
  docs();
  $("#sn-file").onchange = async (e) => {
    const FL = Array.from(e.target.files), ld = FL.length ? allegaInCorso($("#sn-docs"), FL.length) : null; let k = 0;
    try { for (const f of FL) { ld.passo(++k, f.name);
      if (/^image\//.test(f.type) && st.atts.length < MAX_FOTO) { try { st.atts.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (x) { toast("Impossibile leggere " + f.name); } continue; }
      if (st.docs.length >= MAX_DOC) { toast("Al massimo " + MAX_DOC + " documenti."); break; }
      if (f.size > MAX_DOC_B) { toast(f.name + " è troppo grande (massimo 8 MB)."); continue; }
      const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = ko; r.readAsDataURL(f); });
      st.docs.push({ name: f.name, mime: f.type || "application/octet-stream", kind: /pdf/i.test(f.type || f.name) ? "pdf" : "other", b64, desc: "Documento allegato" });
    } } finally { if (ld) ld.fine(); }
    e.target.value = ""; foto(); docs();
  };
  $("#sn-scan").onclick = () => scanner(pdf => { if (st.docs.length >= MAX_DOC) { toast("Al massimo " + MAX_DOC + " documenti."); return; } st.docs.push(pdf); docs(); });
  const tv = $("#sn-tav");
  if (tv) { tv.onchange = () => { $("#sn-tavl").hidden = !tv.checked; if (!tv.checked) { st.tavoli = []; $$("[data-tv]").forEach(x => x.setAttribute("aria-pressed", "false")); } salvaBozza(); };
    $$("[data-tv]").forEach(b => b.onclick = () => { const s2 = new Set(st.tavoli); s2.has(b.dataset.tv) ? s2.delete(b.dataset.tv) : s2.add(b.dataset.tv); st.tavoli = [...s2]; b.setAttribute("aria-pressed", s2.has(b.dataset.tv)); salvaBozza(); }); }
  $$("[data-tipo]").forEach(b => b.onclick = () => { st.tipo = b.dataset.tipo; salvaBozza(); const y = scrollY; scrNuova(); scrollTo(0, y); });
  $$("[data-v]").forEach(i => i.oninput = i.onchange = () => { st.values[i.dataset.v] = i.value; salvaBozza(); i.closest(".f").classList.remove("err"); });
  $$("[data-c]").forEach(b => b.onclick = () => { const k = TEMI[st.tipo][0], c = st.values[k] || { sel: [], other: "" }, s = new Set(c.sel); s.has(b.dataset.c) ? s.delete(b.dataset.c) : s.add(b.dataset.c); st.values[k] = { sel: [...s], other: "" }; b.setAttribute("aria-pressed", s.has(b.dataset.c)); salvaBozza(); b.closest(".f").classList.remove("err"); });
  $$("[data-g]").forEach(b => b.onclick = () => { st.values.gravita = st.values.gravita === b.dataset.g ? "" : b.dataset.g; $$("[data-g]").forEach(x => x.setAttribute("aria-pressed", x.dataset.g === st.values.gravita)); salvaBozza(); });
  const col = $("#col"), cid = $("#col-id");
  if (col) { col.onchange = () => { cid.hidden = !col.checked; st.collega = col.checked ? cid.value : ""; salvaBozza(); }; cid.onchange = () => { st.collega = cid.value; salvaBozza(); }; }
  $("#invia").onclick = inviaDirettivo;
}
let inviando = false;
async function inviaDirettivo() {
  if (inviando) return;
  const v = st.values, k = TEMI[st.tipo][0], e = $("#frm-e");
  const manca = [];
  if (st.tipo === "proposte" && !String(v.titolo || "").trim()) manca.push(["titolo", "Titolo"]);
  if (!String(v.descrizione || "").trim()) manca.push(["descrizione", "Descrizione"]);
  if (st.tipo !== "proposte" && !((v[k] || {}).sel || []).length) manca.push([k, TEMI[st.tipo][1]]);
  if (!v.zona) manca.push(["zona", "Zona"]);
  if (st.tipo === "segnalazione" && !String(v.luogo || "").trim()) manca.push(["luogo", "Dove"]);
  $$(".f.err").forEach(x => x.classList.remove("err"));
  if (manca.length) { manca.forEach(([id]) => { const f = $(`.f[data-f="${id}"]`); if (f) f.classList.add("err"); }); e.hidden = false; e.innerHTML = `${ic("info")}<span><b>Mancano:</b> ${manca.map(x => esc(x[1])).join(" · ")}</span>`; const f = $(`.f[data-f="${manca[0][0]}"]`); if (f) f.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  e.hidden = true;
  const values = { nome: OP.nome, zona: v.zona, luogo: v.luogo || "", descrizione: String(v.descrizione).trim(), data_firma: oggi() };
  if (v.posizione) values.posizione = v.posizione;
  if (st.tipo === "segnalazione") { values.tema = v.tema; if (v.gravita) values.gravita = v.gravita; }
  if (st.tipo === "proposte") { values.titolo = String(v.titolo).trim(); if (v.ambito && v.ambito.sel.length) values.ambito = v.ambito; }
  if (st.tipo === "rifiuti") { values.tipo = { sel: ["Segnalazione"], other: "" }; values.argomento = v.argomento; }
  const payload = { type: st.tipo, token: st.token, values, riservato: {}, stato: "Nuovo", sigs: {},
    atts: st.atts.map((a, i) => ({ kind: "image", name: a.name || "foto_" + (i + 1) + ".jpg", mime: "image/jpeg", title: "Foto " + (i + 1), desc: "", b64: a.data.split(",")[1] }))
      .concat((st.docs || []).map(d => ({ kind: d.kind, name: d.name, mime: d.mime, title: d.name.replace(/\.[^.]+$/, ""), desc: d.desc, b64: d.b64 }))) };
  const tot = payload.atts.reduce((n, a) => n + a.b64.length * 0.75, 0);
  if (tot > 18 * 1024 * 1024) { e.hidden = false; e.innerHTML = `${ic("info")}<span>Foto e documenti superano 18 MB: togli qualche file.</span>`; return; }
  const titolo = (st.tipo === "proposte" ? values.titolo : values.descrizione).slice(0, 90), collega = st.collega || "", tavoli = (st.tavoli || []).slice();
  const btn = $("#invia"); inviando = true; btn.disabled = true; btn.textContent = "Invio in corso…";
  try {
    const r = await call("create", { payload, origine: "Direttivo" }, 90000);
    let nota = "";
    if (collega) { try { await call("collega", { id: r.id, a: collega }); nota = " e collegata a " + collega; } catch (x) { nota = " (collegamento a " + collega + " non riuscito: chiedilo a un Coordinatore)"; } }
    if (tavoli.length) { try { const j = await call("inoltra_tavoli", { id: r.id, tavoli }); nota += " · inoltrata a: " + j.tavoli.join(", "); } catch (x) { nota += " (inoltro ai Tavoli non riuscito: " + x.message + ")"; } }
    st = null; ls.del("bozza");
    sincronizza(true);
    esito(true, r.id, nota);
  } catch (x) {
    if (x instanceof ErrRete) {
      try { await IDB.put({ token: payload.token, payload, collega, tavoli, titolo, t: new Date().toISOString() }); st = null; ls.del("bozza"); esito(false); }
      catch (y) { toast("Senza rete e senza spazio sul telefono: riprova quando torna la connessione."); }
    } else { e.hidden = false; e.innerHTML = `${ic("info")}<span>${esc(x.message)}</span>`; }
  } finally { inviando = false; const b2 = $("#invia"); if (b2) { b2.disabled = false; b2.textContent = "Invia ai Coordinatori"; } }
}
function esito(ok, id, nota) {
  app.innerHTML = `<main class="scr"><div class="cnt ok" style="justify-content:center">
    <div class="ring"><div>${ic(ok ? "check" : "clock")}</div></div>
    <h2 class="h2">${ok ? (/^(EST|ADE|ALB)-/.test(id || "") ? "Modulo inviato" : "Segnalazione inviata") : "Salvata sul telefono"}</h2>
    ${ok ? `<div class="code"><span class="hint">Numero della pratica</span><b>${esc(id)}</b></div><p class="sub">${/^EST-/.test(id || "") ? "I Coordinatori lo esaminano con il Referente del Tavolo e, se accolto, rilasciano la tessera. Consegna il foglio originale al Segretario." : `Arriva ai Coordinatori come «Nuova»${esc(nota || "")}. La trovi in «Pratiche» › «Inserite da me».`}</p>`
      : `<p class="sub">Manca la connessione: la segnalazione parte da sola appena torna la rete (all'apertura dell'app o con «Aggiorna»).</p>`}
    <a class="btn p" href="#segnala">Fatto</a><a class="btn t" href="#home">Torna alla Home</a></div>${laterale("#segnala")}</main>`;
}

/* ---------------- criticità sul territorio (solo con un evento aperto) ---------------- */
let crSt = null;
async function scrCriticita() {
  app.innerHTML = `<main class="scr">${topbar("Criticità sul territorio", "#segnala", "", "Durante l'allerta · va subito ai Coordinatori")}<div class="cnt" id="cr"><div class="spin"></div><p class="hint" style="text-align:center">Controllo se c'è un evento aperto…</p></div>${nav("#segnala")}</main>`;
  if (navigator.onLine !== false) await eventoStato();
  const b = $("#cr"); if (!b) return;
  const E = EVT && EVT.attivo;
  if (!E) {
    b.innerHTML = `<div class="note d">${ic("tel")}<span><b>Ci sono persone in pericolo? Chiama subito il 112.</b></span></div>
      <div class="card"><b style="font-size:16px">${navigator.onLine === false ? "Senza connessione" : "Nessun evento aperto"}</b><p class="sub" style="margin:0">${navigator.onLine === false ? "Le criticità si inviano solo con la rete, perché vanno subito ai Coordinatori e, se serve, alla Protezione civile." : "Le criticità si inseriscono durante un evento o un'esercitazione aperti dai Coordinatori. Puoi inviare comunque una segnalazione urgente: arriva ai Coordinatori con gravità Alta."}</p></div>
      <a class="btn p" href="#segnala/urgente">Invia come segnalazione urgente</a><a class="btn t" href="#allerta">Vai all'allerta meteo</a>`;
    return;
  }
  crSt = crSt || { categoria: "", evoluzione: "", titolo: "", luogo: "", descrizione: "", urgente: false, posizione: null };
  const es = E.tipo === "Esercitazione";
  b.innerHTML = `<div class="evh" style="box-shadow:none"><span class="evh-k">${ic("emergenza")} ${es ? "ESERCITAZIONE" : "EVENTO IN CORSO"}</span><b>${esc(E.titolo || E.id)}</b><span style="font-size:13px">${esc(E.id)}${E.livello ? " · " + esc(livTx(E.livello)) : ""}</span></div>
    <div class="card" style="border-color:var(--danger);background:var(--danger-soft)"><b style="color:var(--danger)">Ci sono persone in pericolo adesso?</b><div style="display:flex;gap:10px"><a class="btn d" href="tel:112" style="min-height:48px">Sì, chiamo il 112</a><button type="button" class="btn s" id="no112" style="min-height:48px">No, continua</button></div></div>
    <div id="cr-f" ${crSt.ok112 ? "" : "hidden"} style="display:flex;flex-direction:column;gap:18px">
    <div class="f" data-f="categoria"><div class="lb">Tipo di criticità <span class="req">*</span></div><div class="chips red">${(EVT.categorie || []).map(c => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${crSt.categoria === c}">${esc(c)}</button>`).join("")}</div></div>
    <div class="f"><div class="lb">Come sta cambiando?</div><div class="chips">${(EVT.evoluzioni || []).map(c => `<button type="button" class="chip" data-evo="${esc(c)}" aria-pressed="${crSt.evoluzione === c}">${esc(c)}</button>`).join("")}</div></div>
    <div class="f"><label for="cr-t">In breve</label><input class="in" id="cr-t" data-k="titolo" maxlength="140" value="${esc(crSt.titolo)}" placeholder="es. Rio esondato in via alla Strà"></div>
    <div class="f" data-f="luogo"><label for="cr-l">Dove <span class="req">*</span></label><div class="inw">${ic("pin")}<input class="in" id="cr-l" data-k="luogo" maxlength="200" value="${esc(crSt.luogo)}" placeholder="Via, ponte, punto preciso"></div></div>
    <div class="f"><div class="lb">Punto sulla mappa</div><div class="map" id="geo-map"></div><button type="button" class="pos" id="geo-me">${ic("loc")}<span id="geo-txt">Usa la mia posizione</span></button><div id="geo-list"></div></div>
    <div class="f"><label for="cr-d">Cosa vedi</label><textarea class="in" id="cr-d" data-k="descrizione" rows="4" maxlength="2000" placeholder="Cosa succede, quanto è esteso, se la strada è percorribile">${esc(crSt.descrizione)}</textarea></div>
    <label class="ck" style="font-size:14px"><input type="checkbox" id="cr-u" ${crSt.urgente ? "checked" : ""}> <span><b>Da segnalare subito</b><br><span class="hint">Avvisa i Coordinatori anche su Telegram, se attivato.</span></span></label>
    <div id="cr-e" class="note d" hidden></div>
    <button type="button" class="btn d" id="cr-inv">Invia la criticità</button>
    <p class="hint" style="margin:0">Va ai Coordinatori; la Protezione civile la riceve solo se il Comitato la inoltra. Dopo l'invio le foto si mandano ai Coordinatori con una segnalazione collegata, se servono.</p></div>
    ${(EVT.criticita || []).length ? `<section class="sec"><div class="lbl">Criticità dell'evento (${EVT.criticita.length})</div>${EVT.criticita.slice().reverse().slice(0, 10).map(c => `<div class="li"><span class="ic c-red">${ic("emergenza")}</span><span style="flex:1;min-width:0"><small>${esc(c.id)} · ${esc(dataIt(c.inserita, { hour: "2-digit", minute: "2-digit" }))}</small><b>${esc(c.titolo || c.categoria)}</b><em>${esc([c.luogo, c.situazione, c.trasmissione].filter(Boolean).join(" · "))}</em></span></div>`).join("")}</section>` : ""}`;
  st = { values: { posizione: crSt.posizione }, atts: [] };
  const salvaCr = () => { crSt.posizione = st.values.posizione || null; };
  $("#no112").onclick = () => { crSt.ok112 = true; $("#cr-f").hidden = false; $("#cr-f").style.display = "flex"; geo(); $("#cr-f").scrollIntoView({ behavior: "smooth" }); };
  if (crSt.ok112) { $("#cr-f").style.display = "flex"; geo(); } else $("#cr-f").style.display = "none";
  $$("[data-cat]").forEach(x => x.onclick = () => { crSt.categoria = x.dataset.cat; $("#cr-e").hidden = true; $$("[data-cat]").forEach(y => y.setAttribute("aria-pressed", y === x)); x.closest(".f").classList.remove("err"); });
  $$("[data-evo]").forEach(x => x.onclick = () => { crSt.evoluzione = crSt.evoluzione === x.dataset.evo ? "" : x.dataset.evo; $$("[data-evo]").forEach(y => y.setAttribute("aria-pressed", y.dataset.evo === crSt.evoluzione)); });
  $$("[data-k]").forEach(x => x.oninput = () => { crSt[x.dataset.k] = x.value; const f = x.closest(".f"); if (f) f.classList.remove("err"); $("#cr-e").hidden = true; });
  $("#cr-u").onchange = (e) => { crSt.urgente = e.target.checked; };
  $("#cr-inv").onclick = async () => {
    salvaCr(); const er = $("#cr-e"); er.hidden = true;
    const manca = []; if (!crSt.categoria) manca.push(["categoria", "Tipo di criticità"]); if (!crSt.luogo.trim() && !crSt.posizione) manca.push(["luogo", "Dove"]);
    if (manca.length) { manca.forEach(([id]) => { const f = $(`.f[data-f="${id}"]`); if (f) f.classList.add("err"); }); er.hidden = false; er.innerHTML = `${ic("info")}<span><b>Mancano:</b> ${manca.map(x => x[1]).join(" · ")}</span>`; return; }
    const bt = $("#cr-inv"); bt.disabled = true; bt.textContent = "Invio in corso…";
    try {
      const pp = puntiGeo(crSt.posizione);
      const r = await call("cr_nuova", { urgente: !!crSt.urgente, criticita: { evento: E.id, categoria: crSt.categoria, titolo: crSt.titolo.trim() || crSt.categoria, luogo: crSt.luogo.trim(), pos: pp[0] || "", descrizione: crSt.descrizione.trim(), evoluzione: crSt.evoluzione || "Non so", n: 1 } });
      crSt = null; await eventoStato();
      app.innerHTML = `<main class="scr"><div class="cnt ok" style="justify-content:center"><div class="ring"><div>${ic("check")}</div></div><h2 class="h2">Criticità inviata</h2>
        <div class="code"><span class="hint">Codice</span><b>${esc(r.criticita && r.criticita.id || "")}</b></div><p class="sub">È già nel Gestionale dei Coordinatori, nell'evento ${esc(E.titolo || E.id)}.</p>
        <a class="btn p" href="#criticita">Segnala un'altra criticità</a><a class="btn t" href="#allerta">Torna all'allerta</a></div>${laterale("#segnala")}</main>`;
    } catch (x) { bt.disabled = false; bt.textContent = "Invia la criticità"; er.hidden = false; er.innerHTML = `${ic("info")}<span>${esc(x instanceof ErrRete ? "Connessione assente: la criticità non è partita. Riprova appena c'è rete; se c'è pericolo chiama il 112." : x.message)}</span>`; }
  };
}

/* ---------------- allerta ---------------- */
function scrAllerta() {
  app.innerHTML = `<main class="scr"><div class="cnt" style="gap:16px">
    <div class="hello"><img src="${LOGO}" alt=""><div style="flex:1"><h2>Allerta meteo</h2><div class="sub" style="margin:2px 0 0">${[MA().zona ? "Zona " + esc(MA().zona) : "", esc(MA().zonaDescr || ""), "si aggiorna ogni " + AGG_MIN + " minuti"].filter(Boolean).join(" · ").replace(/^s/, "S")}</div></div><button type="button" class="ib" id="agg" aria-label="Aggiorna">${ic("refresh")}</button></div>
    <div class="note d">${ic("tel")}<span><b>Pericolo immediato? Chiama il 112.</b> Fanno fede AllertaLiguria e la Protezione Civile.</span></div>
    <section class="card" id="c-al"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="kick">Protezione Civile · ${esc(MA().ente || "Allerta regionale")}</span><span class="hint" id="al-ts">caricamento…</span></div><div id="al-b"></div></section>
    <section class="card" id="c-fi"${MA().fiume ? "" : " hidden"}><span class="kick">Torrente ${esc(MA().fiume || "")}</span><b style="font-size:18px">${esc(MA().fiume || "")} a ${esc(MA().stazione || "")}</b><div id="fi-b"><span class="hint">Caricamento dati…</span></div></section>
    <a class="btn d" href="#criticita">${ic("emergenza")} Segnala una criticità</a>
    <section class="sec" id="al-cr"></section>
    <section class="card" id="c-pi"><span class="kick">Pluviometri OMIRL</span><b style="font-size:18px">Pioggia nel quartiere</b><div id="pi-b"><span class="hint">Caricamento dati…</span></div></section>
    <section class="card"><span class="kick">Canali ufficiali</span>
      <a class="rowl" href="${AL.fonte}" target="_blank" rel="noopener"><span><b>AllertaLiguria</b><small>allertaliguria.regione.liguria.it · zona B</small></span>${ic("next")}</a>
      ${(MA().canali || []).map(c => c.url ? `<a class="rowl" href="${esc(c.url)}" target="_blank" rel="noopener"><span><b>${esc(c.t)}</b><small>${esc(c.s || "")}</small></span>${ic("next")}</a>` : `<div class="rowl"><span><b>${esc(c.t)}</b><small>${esc(c.s || "")}</small></span></div>`).join("")}</section>
  </div>${nav("#allerta")}</main>`;
  $("#agg").onclick = () => { fiume = null; pioggia = null; caricaAllerta(true); critAllerta(); };
  caricaAllerta(); critAllerta();
}
async function critAllerta() {
  const dis = () => { const b = $("#al-cr"); if (!b) return; const E = EVT && EVT.attivo, l = (EVT && EVT.criticita || []).slice().reverse();
    b.innerHTML = E ? `<div class="lbl">Criticità dell'evento · ${esc(E.titolo || E.id)}</div>${l.length ? l.slice(0, 6).map(c => `<div class="li"><span class="ic c-red">${ic("emergenza")}</span><span style="flex:1;min-width:0"><small>${esc(c.id)} · ${esc(dataIt(c.inserita, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</small><b>${esc(c.titolo || c.categoria)}</b><em>${esc([c.luogo, c.trasmissione].filter(Boolean).join(" · "))}</em></span></div>`).join("") : `<p class="hint">Nessuna criticità registrata finora.</p>`}` : ""; };
  dis(); if (navigator.onLine !== false) { await eventoStato(); dis(); }
}

/* ---------------- notifiche e avvisi ---------------- */
function scrAvvisi() {
  const n = ls.get("notifiche", []) || [], visto = ls.get("notifVisteT", 0) || 0;
  app.innerHTML = `<main class="scr">${topbar("Notifiche e avvisi", "#home", `<button type="button" class="ib" id="avv-agg" aria-label="Aggiorna">${ic("refresh")}</button>`)}<div class="cnt">
    ${daFare().length ? `<section class="sec"><div class="lbl">Da fare</div>${daFare().map(x => `<a class="avv ev" href="${x.h}"><span class="ic" style="background:var(--danger-soft);color:var(--danger)">${ic("clock")}</span><div><small style="color:var(--danger)">${esc(x.k)}</small><p style="color:var(--text);font-weight:700;margin:0">${esc(x.t)}</p><p style="margin:0">${esc(x.s)}</p></div></a>`).join("")}</section>` : ""}
    <div id="avv-al"></div>
    <section class="sec"><div class="lbl">Notifiche importanti</div>${n.length ? n.slice(0, 25).map(x => { const it = ITEMS.find(i => i.id === x.id);
      const hr = x.tipo === "regolamento" ? "#documenti/regolamenti" : it && x.tipo !== "progetto" ? "#pratica/" + encodeURIComponent(x.id) : x.tipo === "convocazione" && x.id ? "#riunione/" + encodeURIComponent(x.id) : x.tipo === "tavolo" && /^TAV-/.test(x.id) ? "#tavolo/" + encodeURIComponent(x.id) : x.tipo === "progetto" && x.id ? "#progetto/" + encodeURIComponent(x.id) : x.tipo === "appunto" && x.id ? "#appunti/" + encodeURIComponent(x.id) : /^(richiesta|tavolo)$/.test(x.tipo) ? "#riunioni" : x.tipo === "direttivo" ? "#messaggi" : x.tipo === "cittadino" ? "#cittadini/" + encodeURIComponent(x.id) : x.tipo === "volontari" ? "#volontari/" + encodeURIComponent(x.id) : "";
      const TN = { assegnata: "PRATICA ASSEGNATA", convocazione: "RIUNIONE", richiesta: /completa/.test(x.testo) ? "RICHIESTA COMPLETA" : "CONVOCAZIONE DA FIRMARE", tavolo: "TAVOLO", direttivo: "DAI COORDINATORI", cittadino: "DA UN CITTADINO", firma: "DOCUMENTO APPROVATO", evento: "EVENTO", volontari: "VOLONTARI", appunto: "APPUNTI", progetto: "PROGETTI", regolamento: "REGOLAMENTI" };
      return `<${hr ? `a href="${hr}"` : "div"} class="avv${tms(x.t) > visto ? " ev" : ""}"><span class="ic" style="background:var(--primary-soft);color:var(--primary)">${ic("bell")}</span><div><small style="color:var(--primary)">${esc(TN[x.tipo] || String(x.tipo || "").toUpperCase())} · ${esc(dataIt(x.t, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</small><p style="color:var(--text)">${esc(x.testo)}</p></div></${hr ? "a" : "div"}>`; }).join("") : `<p class="hint">Nessuna notifica importante.</p>`}</section>
    <div class="note" style="background:#F1F2F4;color:#4B5563">${ic("info")}<span>Ti avvisiamo solo quando devi fare qualcosa o quando una decisione è definitiva: pratica assegnata a te o al tuo Tavolo, convocazioni, richieste da firmare, decisioni sulle proposte del tuo Tavolo, documento approvato da tutti i Coordinatori, allerta arancione o rossa. Non per ogni singola firma o passaggio intermedio.</span></div>
    <section class="sec"><div class="lbl">Avvisi ai cittadini</div><div id="avv-l" class="avvl"><p class="hint">Caricamento…</p></div></section>
  </div>${nav("")}</main>`;
  ls.set("notifVisteT", Date.now());
  allertaDati().then(d => { const b = $("#avv-al"), l = d && d.zone && d.zone.B && String(d.zone.B.livello || ""); if (b && /arancion|ross/i.test(l))
    b.innerHTML = `<a class="avv ev" href="#allerta"><span class="ic" style="background:var(--warning-soft);color:var(--warning)">${ic("meteo")}</span><div><small style="color:var(--warning)">ALLERTA</small><p style="color:var(--text);font-weight:700;margin:0">Allerta ${esc(l.toLowerCase())} – Zona B</p><p style="margin:0">Apri l'allerta meteo per i dettagli</p></div></a>`; }).catch(() => { });
  const dis = (c) => { const b = $("#avv-l"); if (!b) return; const L0 = (c.avvisi || []).slice().sort((x, y) => (y.evidenza ? 1 : 0) - (x.evidenza ? 1 : 0) || String(y.dal || "").localeCompare(String(x.dal || "")));
    b.innerHTML = L0.length ? L0.map(avvisoCard).join("") : `<p class="hint">In questo momento il Comitato non ha avvisi pubblicati.</p>`; caricaFotoAvvisi(b); };
  dis(avvisiCache());
  avvisiScarica(true).then(dis);
  $("#avv-agg").onclick = async () => { await sincronizza(); scrAvvisi(); };
}

/* ---------------- profilo, tessera e QR di contatto ---------------- */
/* la tessera Direttivo è quella rilasciata da un Coordinatore nel Gestionale (pagina «Aderenti, Albo e Direttivo»):
   l'app la scarica dall'archivio e la tiene sul telefono per vederla anche senza connessione */
let TES = ls.get("tessera", null);
async function tesseraAggiorna() {
  try { const j = await call("tessera_mia", {}, 20000); TES = j.tessera || null; ls.set("tessera", TES); } catch (e) { }
  return TES;
}
function ruoloBreve() { return /coordinat/i.test(OP.ruolo) ? "Coordinatore" : /segretar/i.test(OP.ruolo) ? "Segretario" : /^\s*invitat/i.test(OP.ruolo) ? "Invitato" : "Consigliere"; }
/* tessera «mini» 343×215 come su Figma (Tessera/Direttivo – mini): blu notte, logo bianco, ruolo in oro */
function cartaTessera(t) {
  return `<div class="tc dir${t ? "" : " vuota"}"><i class="tc-l"></i><i class="tc-g"></i><img class="tc-logo" src="${esc(M.logoBianco || "logo-bianco.png")}" alt="">
    <span class="tc-k1">${esc(String(M.etichetta || "Comitato").toUpperCase())}</span><span class="tc-k2">${esc([String(M.breve || "").replace(/^Comitato\s+(Territoriale\s+)?/i, ""), M.citta].filter(Boolean).join(" · "))}</span>
    <span class="tc-ruolo">${esc(ruoloBreve().toUpperCase())}</span><b class="tc-cod">${t ? esc(t.codice) : "NON ANCORA RILASCIATA"}</b>
    <span class="tc-n">${esc(OP.nome)}</span><span class="tc-s">${esc(OP.ruolo || "Componente del Consiglio Direttivo")}${t && t.dal ? " · in carica dal " + esc(t.dal) : ""}</span></div>`;
}
const rigaP = (h, i, t, s, chev) => `<${h ? `a href="${h}"` : "div"} class="prr">${ic(i)}<span><b>${esc(t)}</b><small>${esc(s)}</small></span>${chev === false || !h ? "" : ic("next")}</${h ? "a" : "div"}>`;
async function scrProfilo(giaAgg) {
  const t = TES, pr = ls.get("privacyOk", null);
  app.innerHTML = `<main class="scr gr">${topbar("Profilo", "#menu", "", OP.nome + " · " + (OP.ruolo || ""))}<div class="cnt">
    <a href="#tessera" class="tc-a" aria-label="La mia tessera Direttivo">${cartaTessera(t)}</a>
    ${t ? "" : `<div class="note">${ic("info")}<span>La tessera del Consiglio Direttivo la rilascia un Coordinatore dal Gestionale. Appare qui al primo aggiornamento.</span></div>`}
    <div class="prc">
      ${rigaP("", "user", "Ruolo", (OP.ruolo || "Componente") + (OP.permessi && OP.permessi.coordinatore ? " · nel Gestionale hai tutte le funzioni" : ""))}
      ${rigaP("#tessera", "tessera", "La mia tessera Direttivo", "QR tessera e QR contatto")}
      ${rigaP("#componenti", "persone", "Componenti del Direttivo", mieZone().length ? "Sei referente di zona: " + mieZone().join(", ") : "Referenti di zona e incarichi")}
      ${rigaP("#avvisi", "bell", "Notifiche", "Solo quelle importanti: assegnazioni, convocazioni, decisioni")}
      ${rigaP("#condividi", "share", "Condividi l'App Cittadino", "QR code ingrandito e link")}
      <button type="button" class="prr" id="istr">${ic("shield")}<span><b>Istruzioni privacy</b><small>Accettate al primo accesso: rileggile</small></span>${ic("next")}</button>
      ${rigaP("", "shield", "Chiave collegata", KEY.slice(0, 7) + "…–" + KEY.slice(-4) + " · su questo dispositivo")}
      <button type="button" class="prr" id="arch">${ic("doc")}<span><b>Archivio del Comitato</b><small>${esc((API.match(/\/s\/([^/]{6})/) || [])[1] ? "Collegato · …/s/" + API.match(/\/s\/([^/]{6})/)[1] + "…/exec" : API ? "Collegato" : "Non collegato")} · tocca per incollare un altro link</small></span>${ic("next")}</button>
      ${GUIDA() && !CFG.archivio ? `<button type="button" class="prr" id="arch-inv">${ic("share")}<span><b>Link d'invito per un componente</b><small>Apre l'app già collegata all'archivio: la chiave la consegni a parte</small></span>${ic("next")}</button>` : ""}
      <button type="button" class="prr" id="agg-p">${ic("refresh")}<span><b>Aggiorna ora</b><small>${SYNC.t ? "Ultimo aggiornamento " + esc(new Date(SYNC.t).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : "Mai"}</small></span></button>
    </div>
    <button type="button" class="btn s" id="esci">Scollega questo dispositivo</button>
    <div class="note">${ic("info")}<span>Se perdi il telefono o il computer avvisa un Coordinatore: revoca la chiave e l'app smette subito di funzionare.</span></div>
    ${boxInstalla()}
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE} · ${esc(EMAIL)}</p>
  </div>${nav("")}</main>`;
  legaInstalla(app);
  if (!giaAgg) tesseraAggiorna().then(n => { if (JSON.stringify(n) !== JSON.stringify(t) && location.hash === "#profilo") scrProfilo(true); });
  $("#esci").onclick = () => esci();
  $("#arch").onclick = () => {
    const o = modale(`<h2>Archivio del Comitato</h2><p>Indirizzo attuale:</p><p class="hint arch-u">${esc(API || "nessuno")}</p>
      <div class="f"><label for="ar-l">Nuovo link o indirizzo dell'archivio</label><input class="in" id="ar-l" type="url" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec"></div>
      <button type="button" class="btn t" id="ar-inc">Incolla dagli appunti</button>
      <button type="button" class="btn p" id="ar-ok">Collega</button><button type="button" class="btn t" id="ar-no">Annulla</button>`);
    o.querySelector("#ar-no").onclick = () => chiudiModale();
    o.querySelector("#ar-inc").onclick = async () => { try { o.querySelector("#ar-l").value = (await navigator.clipboard.readText()).trim(); } catch (e) { toast("Tieni premuto nel campo e scegli «Incolla»."); } };
    o.querySelector("#ar-ok").onclick = async (e) => { const L = leggiLink(o.querySelector("#ar-l").value);
      if (!L || L.errore) { toast("Il link non è giusto: deve contenere l'indirizzo che termina con /exec."); return; }
      e.target.disabled = true; e.target.innerHTML = `<span class="spin sm"></span> Controllo…`;
      try { await provaArchivio(L.api); chiudiModale(); await cambiaArchivio(L.api, L.k); }
      catch (x) { e.target.disabled = false; e.target.textContent = "Collega"; toast(x instanceof TypeError ? "Non riesco a raggiungere questo indirizzo: controlla il link e la connessione." : x.message); } };
  };
  const inv = $("#arch-inv"); if (inv) inv.onclick = async () => { const u = linkInvito();
    if (navigator.share) { try { await navigator.share({ title: "App Direttivo", text: "Apri questo link per collegare l'App Direttivo all'archivio del " + M.nome + ". La chiave personale te la consegno a parte.", url: u }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(u); toast("Link d'invito copiato: incollalo in un messaggio."); } catch (e) { const o = modale(`<h2>Link d'invito</h2><p class="hint arch-u">${esc(u)}</p><button type="button" class="btn p" id="inv-ok">Chiudi</button>`); o.querySelector("#inv-ok").onclick = () => chiudiModale(); } };
  $("#agg-p").onclick = async () => { toast("Aggiornamento in corso…"); await sincronizza(true); await eventoStato(); await tesseraAggiorna(); scrProfilo(true); };
  $("#istr").onclick = async () => { try { const j = await call("privacy_istruzioni"); const i = j.istruzioni; if (!i) { toast("Nessuna istruzione in vigore."); return; }
    const o = modale(`<h2>Istruzioni sui dati personali</h2><p class="hint">Versione ${esc(i.versione)}</p><div class="inf-t">${esc(i.testo || "")}</div><button type="button" class="btn p" id="i-ok">Chiudi</button>`); o.classList.add("full"); o.querySelector("#i-ok").onclick = chiudiModale; }
    catch (e) { toast(e instanceof ErrRete ? "Serve la connessione." : e.message); } };
}
/* G1 · Tessera Direttivo */
async function scrTessera(giaAgg) {
  const t = TES;
  app.innerHTML = `<main class="scr gr">${topbar("Tessera Direttivo", "#profilo", "", "Consiglio Direttivo · " + M.breve)}<div class="cnt">
    ${cartaTessera(t)}
    ${t && t.qr ? `<div class="pzq"><p>QR tessera: fallo inquadrare per farti riconoscere come componente del Direttivo</p><div class="pzq-c">${QR.svg(t.qr, 4)}</div><b>${esc(t.codice)}</b><a class="btn s2" href="#tessera-qr">Schermo intero</a></div>`
      : `<div class="note">${ic("info")}<span>La tessera non è ancora stata rilasciata: la rilascia un Coordinatore dal Gestionale, pagina «Aderenti, Albo e Direttivo».</span></div>`}
    <div class="lbl">Dati della tessera</div>
    <div class="pdt">${[["Intestatario", OP.nome], ["Ruolo", t ? t.ruolo || OP.ruolo : OP.ruolo], ["In carica dal", t ? t.dal : "—"]].map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v || "—")}</b></div>`).join("")}
      <div><span>Stato</span>${t ? `<em class="ppl v">${esc(t.stato)}</em>` : `<em class="ppl">Non rilasciata</em>`}</div><div><span>Validità</span><b>Fino a fine mandato</b></div></div>
    <div class="lbl">Chiave di accesso</div>
    <div class="pkey"><div class="pkey-r"><b id="pk-v" class="mono">•••• •••• ••••</b><button type="button" class="btn s2" id="pk-m">Mostra la chiave di accesso</button></div>
      <p>È la tua chiave personale per entrare nell'App Direttivo${/coordinat/i.test(OP.ruolo || "") ? " e nel Gestionale" : ""} su un altro telefono. Si vede solo qui: non mostrarla a nessuno. Se l'hai persa su tutti i dispositivi, chiedila a un Coordinatore: te la inoltra per e-mail con il codice della tessera.</p>
      <button type="button" class="btn t" id="pk-c" hidden>Copia la chiave</button></div>
    <div class="note">${ic("info")}<span>Il codice inizia con il ruolo: COO Coordinatore, SEG Segretario, CON Consigliere, INV Invitato al Consiglio. Lo assegna il Gestionale; se il ruolo cambia, il Coordinatore rilascia una nuova tessera e quella vecchia non vale più.</span></div>
    <div class="lbl">Azioni</div>
    <div class="prc">${rigaP("#qr", "qr", "Il mio QR contatto", "Biglietto da visita da far inquadrare")}${rigaP("#qr", "info", "I miei dati di contatto", "Restano solo su questo telefono")}</div>
  </div>${nav("")}</main>`;
  let pkVis = false;
  $("#pk-m").onclick = () => { pkVis = !pkVis; $("#pk-v").textContent = pkVis ? KEY : "•••• •••• ••••"; $("#pk-m").textContent = pkVis ? "Nascondi" : "Mostra la chiave di accesso"; $("#pk-c").hidden = !pkVis; };
  $("#pk-c").onclick = async () => { try { await navigator.clipboard.writeText(KEY); toast("Chiave copiata."); } catch (e) { toast("Copia non riuscita: selezionala a mano."); } };
  if (!giaAgg) tesseraAggiorna().then(n => { if (JSON.stringify(n) !== JSON.stringify(t) && location.hash === "#tessera") scrTessera(true); });
}
function scrTesseraQr() {
  const t = TES; if (!t || !t.qr) { location.hash = "#tessera"; return; }
  app.innerHTML = `<main class="scr pqf"><div class="cnt"><a class="pqf-x" href="#tessera">Chiudi</a>${cartaTessera(t)}<div class="pqf-q">${QR.svg(t.qr, 6)}<b>${esc(t.codice)}</b></div><p class="pqf-l">${ic("info")} Luminosità al massimo finché resti qui</p></div></main>`;
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").catch(() => { }); } catch (e) { }
}
function vcard(c, cod) {
  const e = (s) => String(s || "").replace(/[\\;,]/g, m => "\\" + m).replace(/\n/g, " ");
  const p = String(OP.nome).trim().split(/\s+/), nome = p.slice(0, -1).join(" ") || p[0], cogn = p.length > 1 ? p[p.length - 1] : "";
  return ["BEGIN:VCARD", "VERSION:3.0", `N:${e(cogn)};${e(nome)};;;`, `FN:${e(OP.nome)}`, "ORG:" + e(M.nome), `TITLE:${e(OP.ruolo || "Componente del Consiglio Direttivo")}`,
    c.tel ? `TEL;TYPE=CELL:${e(c.tel)}` : "", c.email ? `EMAIL:${e(c.email)}` : "", cod ? `NOTE:Tessera Direttivo ${cod}` : "", "END:VCARD"].filter(Boolean).join("\n");
}
async function scrQr() {
  const cod = TES ? TES.codice : "", c = ls.get("contatto", {}) || {};
  app.innerHTML = `<main class="scr gr">${topbar("Il mio QR contatto", "#tessera", "", "Da far salvare in rubrica")}<div class="cnt">
    ${cartaTessera(TES)}
    <div class="pzq"><p>QR contatto: chi lo inquadra salva il tuo contatto in rubrica</p><div class="qrw" id="qrw">${c.tel || c.email ? QR.svg(vcard(c, cod), 5) : `<p>Scrivi qui sotto telefono o e-mail per creare il QR.</p>`}</div></div>
    <p class="sub" style="margin:0">Chi inquadra il QR con la fotocamera salva il tuo contatto in rubrica. I dati restano solo su questo telefono: non vengono inviati all'archivio.</p>
    <div class="f"><label for="ct">Telefono</label><input class="in" id="ct" type="tel" inputmode="tel" autocomplete="tel" value="${esc(c.tel || "")}"></div>
    <div class="f"><label for="ce">E-mail</label><input class="in" id="ce" type="email" autocomplete="email" value="${esc(c.email || "")}"></div>
    <button type="button" class="btn p" id="cs">Crea il QR</button>
  </div>${nav("")}</main>`;
  $("#cs").onclick = () => { const n = { tel: $("#ct").value.trim(), email: $("#ce").value.trim() }; ls.set("contatto", n); $("#qrw").innerHTML = n.tel || n.email ? QR.svg(vcard(n, cod), 5) : `<p>Scrivi telefono o e-mail per creare il QR.</p>`; toast(n.tel || n.email ? "QR aggiornato." : "QR tolto."); };
}

/* foto ridotte (dall'App Cittadino) */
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

/* punti sulla mappa (dall'App Cittadino) */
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

/* avvisi ai cittadini (dall'App Cittadino) */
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

/* ---------------- allerta: ARPAL (zona dal marchio), torrente e pioggia OMIRL ----------------
   2.8.1: l'allerta si legge prima dall'archivio del Comitato (?meteo=1: lettura unica ogni 5 minuti, ultimo dato buono se la
   pagina regionale non risponde); se l'archivio non risponde si legge la pagina regionale con il vecchio collegamento.
   Oggi e domani vengono dalle tabelle ora per ora del messaggio regionale. Ogni richiesta ha un tempo massimo; i dati
   del torrente e dei pluviometri più vecchi di 60 minuti sono segnalati come fermi. Tutto si aggiorna da solo ogni 10 minuti. */
const AL = { get proxy() { return CFG.allertaProxy || (M.allerta || {}).proxy || ""; }, get fiumi() { return CFG.fiumiApi || (M.allerta || {}).fiumiApi || ""; }, fonte: "https://allertaliguria.regione.liguria.it/" };
const ZN = { A: ["Ponente", "Imperiese e ponente savonese"], B: ["Savona-Genova", "Savonese e riviera centro (Savona, Varazze, Genova)"], C: ["Levante", "Levante e Spezzino"], D: ["Val Bormida", "Entroterra di ponente e Val Bormida"], E: ["Entroterra levante", "Entroterra di levante"] };
const LIV = { V: "verde", G: "giallo", A: "arancione", R: "rosso" }, PESO = { none: 0, verde: 1, giallo: 2, arancione: 3, rosso: 4 }, AGG = { verde: "verde", giallo: "gialla", arancione: "arancione", rosso: "rossa" };
const FERMO_MIN = 60, AGG_MIN = 10;
let cacheAl = null, cacheAlT = 0, cacheAlErr = null;
const hm = (d) => { try { return new Date(d).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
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
  if (!d || d.vecchio) { try { d = await meteoDiretto(); } catch (e) { if (!d) { cacheAlErr = e; throw err || e; } } }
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
  const [a, h] = await Promise.all([fT(fiumiU() + "/latest?b=" + ((M.allerta || {}).bacino || ""), 15000).then(r => r.json()), fT(fiumiU() + "/history?b=" + ((M.allerta || {}).bacino || "") + "&c=1&hours=168", 15000).then(r => r.json())]);
  const st2 = (a.stations || []).find(s => s.id === (M.allerta || {}).idStazione) || null;
  const hist = (((h.s || {})[(M.allerta || {}).idStazione]) || []).filter(p => p[1] != null).map(p => [new Date(p[0]), p[1]]);
  return { st: st2, hist, t: Date.now() };
}
async function pioggiaDati() { const j = await fT(fiumiU() + "/rain?b=" + ((M.allerta || {}).bacino || "") + "&hours=1", 15000).then(r => r.json()); const g = j.gauges || j || []; return ((M.allerta || {}).pluviometri || []).map(id => g.find(x => x.id === id)).filter(Boolean); }
const nf = (v, d = 2) => v == null ? "–" : v.toLocaleString("it-IT", { minimumFractionDigits: d, maximumFractionDigits: d });
const eta = (ts) => ts ? Date.now() - Date.parse(ts) : Infinity;
/* riga del torrente: livello, posizione rispetto alle soglie idrometriche, ora del dato o «dato fermo» */
function rigaFiume(s) {
  if (!s || s.level == null) return { t: ((M.allerta || {}).fiume || "Torrente") + ": dato non disponibile", fermo: true };
  const e = eta(s.ts);
  if (e > FERMO_MIN * 60000) return { t: ((M.allerta || {}).fiume || "Torrente") + ": dato fermo da " + durata(e) + " (ultimo alle " + hm(s.ts) + ")", fermo: true };
  const pos = s.level >= s.liv2 ? "sopra la 2ª soglia" : s.level >= s.liv1 ? "sopra la 1ª soglia" : "sotto la 1ª soglia";
  return { t: ((M.allerta || {}).fiume || "Torrente") + " a " + ((M.allerta || {}).stazione || "") + " " + nf(s.level) + " m · " + pos + " · ore " + hm(s.ts), fermo: false };
}

/* striscia della Home: sempre presente */
async function striscia() {
  const s = $("#strip"); if (!s) return;
  let d = null; try { d = await allertaDati(); } catch (e) { }
  let f = null; try { f = (await fT(fiumiU() + "/latest?b=" + ((M.allerta || {}).bacino || ""), 15000).then(r => r.json())).stations.find(x => x.id === (M.allerta || {}).idStazione); } catch (e) { }
  if (!$("#strip")) return;
  const rf = rigaFiume(f), info = d && d.zone.B;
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
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Livello del ${esc((M.allerta || {}).fiume || "torrente")} a ${esc((M.allerta || {}).stazione || "")}, ultime ${oreFiume} ore">${g}<path d="${line} L${x(last[0].getTime()).toFixed(1)} ${H - B0} L${x(pts[0][0].getTime()).toFixed(1)} ${H - B0} Z" fill="#CFE3EA" opacity=".7"/><path d="${line}" fill="none" stroke="#1B6E8C" stroke-width="2"/><circle cx="${x(last[0].getTime())}" cy="${y(last[1])}" r="4" fill="#1B6E8C"/></svg>`;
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


/* aggiornamento automatico dell'allerta ogni 10 minuti e dei dati al ritorno nell'app */
setInterval(() => {
  if (document.visibilityState !== "visible" || !KEY) return;
  const h = location.hash.replace("#", "").split("/")[0] || "home";
  if (h === "home" && $("#strip")) { cacheAl = null; striscia(); }
  else if (h === "allerta" && $("#al-b")) { fiume = null; pioggia = null; caricaAllerta(true); critAllerta(); }
}, AGG_MIN * 60000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !KEY) return;
  if (Date.now() - (SYNC.t || 0) > 5 * 60000) sincronizza().then(ok => { const h = location.hash.replace("#", "") || "home"; if (ok && (h === "home" || h === "assegnate" || h === "documenti")) route(); });
});
window.addEventListener("online", () => { if (KEY) sincronizza(); });

/* ---------------- 1.3 riunioni del Direttivo e Tavoli tematici (regole di lavoro: Regolamento interno in bozza) ----------------
   Dall'archivio arrivano le sedute del Direttivo, le richieste di convocazione e i Tavoli. Qui ogni componente risponde alla
   convocazione (Ci sono · In video · Non posso, con il motivo che arriva al Segretario), firma le richieste di convocazione
   (un terzo dei componenti) e vede i propri Tavoli. Referente e vice possono convocare il Tavolo; il resoconto (modulo VTA)
   si scrive dal Gestionale. Convocare il Direttivo, registrare presenze e decisioni resta ai Coordinatori. */
let TV = ls.get("tavoli", null);
async function tavoliScarica() {
  try { const j = await call("tavoli_list", {}, 30000);
    TV = { tavoli: j.tavoli || [], sedute: j.sedute || [], richieste: j.richieste || [], direttivo: j.direttivo || [], soglia: j.soglia || 1, regole: j.regole || {}, coordinatore: !!j.coordinatore, t: Date.now() };
    ls.set("tavoli", TV); } catch (e) { if (!(e instanceof ErrRete)) TV = TV || null; }
  return TV;
}
const mieiTavoli = () => (TV && TV.tavoli || []).filter(t => t.stato !== "Chiuso" && (t.ruolo || t.membro || (OP && String(t.nucleo || "").includes(OP.nome))));
const dtSed = (s) => { const g = giorno(s.data); if (!g) return null; const [h, m] = String(s.ora || "0:0").split(":"); g.setHours(+h || 0, +m || 0); return g; };
const quandoSed = (s) => { const d = dtSed(s); return d ? d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }) + (s.ora ? ", ore " + s.ora : "") : "—"; };
function prossimaSeduta() {
  const ora = Date.now() - 3 * 36e5;
  return (TV && TV.sedute || []).filter(s => s.stato === "Convocata" || s.stato === "In corso").filter(s => (dtSed(s) || 0) >= ora).sort((a, b) => dtSed(a) - dtSed(b))[0] || null;
}
const PL_RISP = { "Ci sono": "pv", "In video": "pb", "Non posso": "pa" };
const PL_SED = { Bozza: "pg", Convocata: "pb", "In corso": "pa", Chiusa: "pv", "Richiesta in firma": "pa", "Richiesta completa": "pr2", "Richiesta evasa": "pv" };
const plx = (t, c) => `<span class="pl ${c || "pg"}">${esc(t)}</span>`;
function bannerSeduta(s) {
  const d = dtSed(s), mia = s.mia;
  return `<a class="spo" href="#riunione/${encodeURIComponent(s.id)}" id="spo-sed"><span class="k">RIUNIONE DEL DIRETTIVO · CONVOCATA${s.tipo === "Urgente" ? " · URGENTE" : ""}</span><div class="row"><div class="tile"><small>${esc(d.toLocaleDateString("it-IT", { weekday: "short" }).toUpperCase())}</small><b>${d.getDate()}</b><small>${esc(d.toLocaleDateString("it-IT", { month: "short" }).toUpperCase())}</small></div>
    <div><b style="font-size:18px;line-height:24px;display:block">${esc(d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }))}</b><span style="font-size:13px;opacity:.9">${s.ora ? "Ore " + esc(s.ora) + " · " : ""}seduta n. ${esc(s.numero)} · ${s.odg.length} ${s.odg.length === 1 ? "punto" : "punti"} all'ordine del giorno</span></div></div>
    <div class="ft"><span>${mia ? "Hai risposto: " + esc(mia.r) : "Rispondi: ci sei?"}</span><span>${ic("next")}</span></div></a>`;
}
function bloccoTavoli(senza) {
  const M = mieiTavoli();
  if (!M.length) return "";
  return `<section class="sec"><div class="lbl" style="display:flex;justify-content:space-between">I miei Tavoli ${senza ? "" : `<a class="lbl-a" href="#riunioni">Riunioni</a>`}</div>${M.map(t => {
    const r = t.relazione || {}, att = (t.pratiche || []).filter(p => !CHIUSI.includes(p.stato)).length;
    return `<a class="li pr" href="#tavolo/${encodeURIComponent(t.id)}">${logoTav(t)}<span style="flex:1;min-width:0"><small>${esc(t.ruolo || "Nucleo stabile")}</small><b>${esc(t.nome)}</b>
      <span class="meta"><em>${att} ${att === 1 ? "pratica aperta" : "pratiche aperte"}</em>${t.stato !== "Attivo" ? plx(t.stato) : r.scaduta ? plx("Relazione scaduta", "pr2") : r.giorni == null ? plx("Nessun resoconto", "pa") : plx("Relazione entro " + r.mancano + " gg", r.mancano <= 7 ? "pa" : "pv")}</span></span>${ic("next")}</a>`; }).join("")}</section>`;
}
/* elenco riunioni del Direttivo e richieste di convocazione */
function scrRiunioni() {
  const S0 = (TV && TV.sedute || []).filter(s => s.stato !== "Bozza"), ora = Date.now() - 3 * 36e5;
  const prossime = S0.filter(s => /Convocata|In corso/.test(s.stato) && (dtSed(s) || 0) >= ora).sort((a, b) => dtSed(a) - dtSed(b));
  const passate = S0.filter(s => !prossime.includes(s)).sort((a, b) => dtSed(b) - dtSed(a)).slice(0, 12);
  const R = (TV && TV.richieste || []).filter(r => r.stato !== "Richiesta evasa");
  const rigaS = (s) => `<a class="li pr" href="#riunione/${encodeURIComponent(s.id)}"><span class="ic c-blu">${ic("cal")}</span><span style="flex:1;min-width:0"><small>Seduta n. ${esc(s.numero)}${s.tipo === "Urgente" ? " · urgente" : ""}</small><b>${esc(quandoSed(s))}</b>
    <span class="meta">${plx(s.stato, PL_SED[s.stato])}${s.mia ? plx("Tu: " + s.mia.r, PL_RISP[s.mia.r]) : /Convocata/.test(s.stato) ? `<span class="pl pr2">Da rispondere</span>` : ""}</span></span>${ic("next")}</a>`;
  app.innerHTML = `<main class="scr">${topbar("Riunioni del Direttivo", "#direttivo", `<button type="button" class="ib" id="rn-agg" aria-label="Aggiorna">${ic("refresh")}</button>`)}<div class="cnt">
    ${lgTop("logoDirettivo")}
    ${!TV ? `<p class="hint">Collegati a Internet e tocca Aggiorna per scaricare le convocazioni.</p>` : ""}
    <section class="sec"><div class="lbl">Prossime sedute</div>${prossime.length ? prossime.map(rigaS).join("") : `<p class="hint">Nessuna seduta convocata. Il Direttivo si riunisce di norma una volta al mese e comunque almeno ogni due mesi.</p>`}</section>
    ${mieiTavoli().length ? bloccoTavoli(true) : ""}
    <section class="sec"><div class="lbl">Richieste di convocazione</div>${R.map(r => { const f = (r.rich_firme || []).some(x => OP && x.nome === OP.nome);
      return `<div class="li" style="display:block"><small>${plx(r.stato, PL_SED[r.stato])} ${(r.rich_firme || []).length} ${(r.rich_firme || []).length === 1 ? "firma" : "firme"} su ${esc(r.soglia)}${r.entro ? " · da convocare entro il " + esc(r.entro) : ""}</small><b style="display:block;margin:4px 0">${esc(r.rich_arg)}</b>${r.motivo ? `<p class="sub" style="margin:0 0 6px">${esc(r.motivo)}</p>` : ""}
        ${r.stato === "Richiesta in firma" ? (f ? `<span class="hint">Hai già firmato.</span>` : `<button type="button" class="btn s2" data-firma="${esc(r.id)}">Firma anch'io</button>`) : ""}</div>`; }).join("")}
      <button type="button" class="btn t" id="rn-chiedi">Chiedi la convocazione del Direttivo</button>
      <span class="hint">Se lo chiede almeno un terzo dei componenti${TV ? " (" + TV.soglia + " su " + TV.direttivo.filter(o => !o.invitato).length + ")" : ""}, i Coordinatori convocano il Direttivo entro 20 giorni (art. 9 del Regolamento comunale).</span></section>
    ${passate.length ? `<section class="sec"><div class="lbl">Sedute passate</div>${passate.map(rigaS).join("")}</section>` : ""}
  </div>${nav("")}</main>`;
  $("#rn-agg").onclick = async () => { await tavoliScarica(); scrRiunioni(); };
  $$("[data-firma]").forEach(b => b.onclick = async () => { b.disabled = true; try { const j = await call("seduta_richiesta", { id: b.dataset.firma }); toast(j.completa ? "Richiesta completa: i Coordinatori sono avvisati." : "Firmata: " + j.firme + (j.firme === 1 ? " firma" : " firme") + " su " + j.soglia + "."); await tavoliScarica(); scrRiunioni(); } catch (e) { b.disabled = false; toast(e.message); } });
  $("#rn-chiedi").onclick = () => {
    const o = modale(`<h2>Chiedi la convocazione</h2><p class="sub">La firmi tu per primo; gli altri componenti la vedono qui e possono firmarla.</p>
      <div class="f"><label for="rc-arg">Argomento da trattare <span class="req">*</span></label><input class="in" id="rc-arg" maxlength="200"></div>
      <div class="f"><label for="rc-mot">Motivo</label><textarea class="in" id="rc-mot" rows="3" maxlength="1000"></textarea></div>
      <button type="button" class="btn p" id="rc-ok">Firma e invia</button><button type="button" class="btn t" id="rc-no">Annulla</button>`);
    o.querySelector("#rc-no").onclick = chiudiModale;
    o.querySelector("#rc-ok").onclick = async (e) => { e.target.disabled = true;
      try { const j = await call("seduta_richiesta", { argomento: $("#rc-arg").value.trim(), motivo: $("#rc-mot").value.trim() }); chiudiModale(); toast(j.completa ? "Richiesta completa: i Coordinatori sono avvisati." : "Richiesta inviata: " + j.firme + (j.firme === 1 ? " firma" : " firme") + " su " + j.soglia + "."); await tavoliScarica(); scrRiunioni(); }
      catch (x) { e.target.disabled = false; toast(x.message); } };
  };
}
/* una seduta (del Direttivo o di un Tavolo): ordine del giorno, risposta, chi c'è */
function trovaSeduta(id) { if (!TV) return null; const s = (TV.sedute || []).find(x => x.id === id); if (s) return s; for (const t of TV.tavoli || []) { const x = (t.sedute || []).find(y => y.id === id); if (x) return Object.assign({ tavolo: t }, x); } return null; }
function scrSeduta(id) {
  const s = trovaSeduta(id);
  if (!s) { app.innerHTML = `<main class="scr">${topbar("Riunione", "#riunioni")}<div class="cnt"><p class="hint">Seduta non trovata. Tocca Aggiorna nella pagina delle riunioni.</p></div>${nav("")}</main>`; return; }
  const tav = s.tavolo, back = tav ? "#tavolo/" + encodeURIComponent(tav.id) : "#riunioni", R = s.risposte || {}, aperta = /Convocata|In corso/.test(s.stato);
  const persone = tav ? [tav.referente, tav.vice].filter(Boolean).map(n => ({ nome: n, ruolo: n === tav.referente ? "Referente" : "Vice" })) : (TV.direttivo || []);
  const cnt = (k) => Object.values(R).filter(x => x.r === k).length;
  app.innerHTML = `<main class="scr">${topbar(tav ? "Riunione del Tavolo" : "Riunione del Direttivo", back, "", tav ? tav.nome : "Seduta n. " + s.numero)}<div class="cnt">
    <div class="spo" style="cursor:default"><span class="k">${tav ? "TAVOLO " + esc(tav.nome.toUpperCase()) : "CONSIGLIO DIRETTIVO"} · ${esc(s.stato.toUpperCase())}${s.tipo === "Urgente" ? " · URGENTE" : ""}</span>
      <b style="font-size:19px;line-height:25px;display:block;margin-top:6px">${esc(quandoSed(s))}</b><span style="font-size:13.5px;opacity:.92">${esc([s.luogo, s.modalita].filter(Boolean).join(" · "))}</span>
      ${s.tipo === "Urgente" && s.motivo ? `<span style="display:block;font-size:13px;margin-top:6px">Motivo dell'urgenza: ${esc(s.motivo)}</span>` : ""}
      ${s.link ? `<div class="ft"><a href="${esc(s.link)}" target="_blank" rel="noopener" style="color:#fff;font-weight:700">Apri il collegamento video</a><span>${ic("next")}</span></div>` : ""}</div>
    <section class="sec"><div class="lbl">Ordine del giorno</div><ol class="odg">${(s.odg || []).map(p => `<li>${esc(p)}</li>`).join("")}</ol>${s.aperta ? `<span class="hint">Seduta aperta: gli aderenti possono assistere senza voto.</span>` : ""}</section>
    <div id="sd-all"></div>
    ${aperta ? `<section class="sec" id="risp"><div class="lbl">Ci sei?</div><div class="chips" role="group" aria-label="La tua risposta">${["Ci sono", "In video", "Non posso"].map(k => `<button type="button" class="chip" data-r="${k}" aria-pressed="${!!(s.mia && s.mia.r === k)}">${k}</button>`).join("")}</div>
      <div class="f" id="mot-f" ${s.mia && s.mia.r === "Non posso" ? "" : "hidden"}><label for="mot">Motivo dell'assenza <span class="req">*</span></label><input class="in" id="mot" maxlength="300" value="${esc(s.mia && s.mia.motivo || "")}" placeholder="Arriva al Segretario"><button type="button" class="btn p" id="mot-ok" style="margin-top:8px">Invia la risposta</button></div>
      ${s.mia ? `<span class="hint">Hai risposto «${esc(s.mia.r)}» il ${esc(String(s.mia.t || "").slice(0, 16))}. Puoi cambiare risposta fino alla seduta.</span>` : `<span class="hint">La risposta arriva ai Coordinatori e serve a sapere se ci sarà il numero legale.</span>`}</section>` : ""}
    <section class="sec"><div class="lbl">${aperta ? `Risposte · ${cnt("Ci sono")} ci sono · ${cnt("In video")} in video · ${cnt("Non posso")} non ${cnt("Non posso") === 1 ? "può" : "possono"}` : "Presenze"}</div>
      ${persone.map(p => { const r = R[p.nome], pr = (s.presenze || {})[p.nome];
        return `<div class="li"><span class="av" style="width:38px;height:38px;font-size:13px">${esc(iniziali(p.nome))}</span><span style="flex:1;min-width:0"><b>${esc(p.nome)}</b><small style="display:block;color:var(--muted)">${esc(p.ruolo || "")}</small></span>${s.stato === "Chiusa" ? plx(pr || "—", /Presente|Collegato/.test(pr) ? "pv" : pr === "Assente" ? "pr2" : "pa") : r ? plx(r.r, PL_RISP[r.r]) : plx("Nessuna risposta")}</div>`; }).join("")}</section>
    <div class="note">${ic("shield")}<span>${tav ? "Aderenti e volontari del nucleo vengono avvisati dal Referente." : "Presenze, numero legale e verbale li registrano i Coordinatori nel Gestionale. La seduta è valida con la maggioranza dei componenti e almeno un Coordinatore."}</span></div>
  </div>${nav("")}</main>`;
  const al = APPUNTI.allegatiSeduta(s); if (al) $("#sd-all").append(al);                                   // 1.13 appunti allegati alla convocazione
  const manda = async (r, b) => { if (b) b.disabled = true;
    try { await call("seduta_risposta", { id: s.id, risposta: r, motivo: r === "Non posso" ? $("#mot").value.trim() : "" }); toast("Risposta inviata: " + r + "."); await tavoliScarica(); scrSeduta(id); }
    catch (e) { if (b) b.disabled = false; toast(e.message); } };
  $$("[data-r]").forEach(b => b.onclick = () => { if (b.dataset.r === "Non posso") { $("#mot-f").hidden = false; $("#mot").focus(); $$("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); return; } manda(b.dataset.r, b); });
  const mo = $("#mot-ok"); if (mo) mo.onclick = () => manda("Non posso", mo);
}
/* 1.23.1 componenti del Tavolo, partecipanti esterni compresi. Gli elenchi si rileggono quando si apre la scheda. */
function componentiTav(t) {
  const M = t.membri || [], gr = [["Direttivo", "Direttivo"], ["Aderente", "Aderenti"], ["Volontario", "Volontari dell'Albo"], ["Esterno", "Partecipanti esterni"]];
  const D0 = [[t.referente, "Referente"], [t.vice, "Vice"]].filter(x => x[0]).map(([nome, ruolo]) => ({ tipo: "Direttivo", nome, ruolo })), T = D0.concat(M);
  const riga = (m) => `<li><span><b>${esc(m.nome)}</b>${m.ente ? `<small>${esc(m.ente)}</small>` : ""}</span>${m.tipo === "Esterno" && m.tessera === false ? plx("Senza tessera", "pa") : m.ruolo ? `<em>${esc(m.ruolo)}</em>` : ""}</li>`;
  return `<section class="sec" id="tv-comp"><div class="lbl">Componenti del Tavolo · ${T.length}</div><div class="tvm">${gr.map(([k, l]) => { const G = T.filter(m => m.tipo === k); return G.length ? `<div class="tvm-g"><h3>${l} · ${G.length}</h3><ul>${G.map(riga).join("")}</ul></div>` : ""; }).join("")}</div>
    ${t.guida ? `<button type="button" class="btn s" id="tv-ass">Associazioni nel Tavolo</button><span class="hint">Per aggiungere o togliere singole persone usa il Gestionale: Tavoli tematici › Gestisci i componenti.</span>` : ""}</section>`;
}
let tavVisto = "";
/* 1.25 associazioni intere nel Tavolo (Referente, vice, Coordinatori): entrano tutte le loro persone con la tessera */
async function assTavolo(t) {
  const o = modale(`<h2>Associazioni nel Tavolo</h2><p class="hint" id="at-p">Carico…</p><button type="button" class="btn s" id="at-x">Chiudi</button>`); o.querySelector("#at-x").onclick = chiudiModale;
  let A; try { A = (await call("ass_elenco", {}, 30000)).associazioni.filter(a => a.stato === "Attiva"); } catch (e) { const p = o.querySelector("#at-p"); if (p) p.textContent = e.message; return; } if (!o.isConnected) return;
  const n = (a) => a.persone.filter(p => p.tessera).length;
  o.querySelector("#at-p").textContent = A.length ? "Entrano tutte le persone dell'associazione con la tessera, anche quelle aggiunte dopo. Per un solo progetto usa «Esterni» nella pagina del progetto." : "Nessuna associazione registrata: le aggiungono i Coordinatori nel Gestionale.";
  if (!A.length) return; o.querySelector("#at-x").insertAdjacentHTML("beforebegin", `<div class="at-l">${A.map(a => `<label><input type="checkbox" value="${esc(a.id)}"${a.tavoli.includes(t.id) ? " checked" : ""}><span><b>${esc(a.nome)}</b><small>${n(a) ? n(a) + (n(a) === 1 ? " persona" : " persone") + " con la tessera" : "Nessuna persona con la tessera"}</small></span></label>`).join("")}</div><button type="button" class="btn p" id="at-ok">Salva</button>`);
  o.querySelector("#at-ok").onclick = async (e) => { const b = e.target; b.disabled = true; try { for (const i of o.querySelectorAll(".at-l input")) { const a = A.find(x => x.id === i.value); if (i.checked !== a.tavoli.includes(t.id)) await call("ass_tavoli", { id: a.id, tavoli: i.checked ? a.tavoli.concat(t.id) : a.tavoli.filter(x => x !== t.id) }); } chiudiModale(); toast("Associazioni aggiornate."); await tavoliScarica(); if (location.hash.startsWith("#tavolo/")) route(); } catch (x) { b.disabled = false; toast(x.message); } };
}
document.addEventListener("click", e => { if (!e.target.closest || !e.target.closest("#tv-ass")) return; const id = decodeURIComponent(location.hash.split("/")[1] || ""), t = ((TV || {}).tavoli || []).find(x => x.id === id); if (t) assTavolo(t); });
function tavRileggi(id) {
  if (!navigator.onLine || tavVisto === id || (TV && Date.now() - (TV.t || 0) < 20000)) { tavVisto = id; return; }
  tavVisto = id; const h = location.hash, F = () => JSON.stringify((TV && TV.tavoli || []).find(x => x.id === id) || null), prima = F();
  tavoliScarica().then(() => { if (location.hash !== h || prima === F() || $(".ov") || (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) return; const y = scrollY; scrTavolo(id); scrollTo(0, y); });
}
/* un Tavolo: pratiche, riunioni, resoconti e proposte; Referente e vice convocano */
function scrTavolo(id) {
  tavRileggi(id);
  const t = (TV && TV.tavoli || []).find(x => x.id === id);
  if (!t) { app.innerHTML = `<main class="scr">${topbar("Tavolo", "#home")}<div class="cnt"><p class="hint">Tavolo non trovato. Tocca Aggiorna nella Home.</p></div>${nav("")}</main>`; return; }
  const r = t.relazione || {}, sed = (t.sedute || []).slice().sort((a, b) => dtSed(b) - dtSed(a));
  const dentro = sonoNelTavolo(t), mr = t.mia_richiesta, RQ = (t.richieste || []).filter(x => x.stato === "In attesa"), INO = t.inoltri || [], SC = t.schede || [];
  app.innerHTML = `<main class="scr">${topbar(t.nome, "#tavoli", "", t.ruolo ? "Sei " + t.ruolo : dentro ? "Fai parte del Tavolo" : "Tavolo tematico")}<div class="cnt">
    <div class="card" style="padding:16px"><div class="tvh">${t.logo ? `<button type="button" class="tvl-z" data-logo-zoom="${esc(t.id)}" aria-label="Ingrandisci il logo del Tavolo">${logoTav(t, "l")}<span class="tvl-zi" aria-hidden="true">${ic("search")}</span></button>` : logoTav(t, "l")}<span><b>${esc(t.nome)}</b><small class="sub">${esc(t.materia || "")}</small></span></div>
      <p style="margin:6px 0 0;font-size:14px">Referente <b>${esc(t.referente || "—")}</b>${t.vice ? " · vice <b>" + esc(t.vice) + "</b>" : ""}</p>
      ${t.nucleo && !(t.membri || []).length ? `<p style="margin:4px 0 0;font-size:13.5px;color:var(--muted)">Nucleo: ${esc(t.nucleo)}</p>` : ""}
      ${t.obiettivi ? `<p style="margin:8px 0 0;font-size:14px">${esc(t.obiettivi)}</p>` : ""}
      <div style="margin-top:10px">${r.scaduta ? plx("Relazione al Direttivo scaduta", "pr2") : r.giorni == null ? plx("Primo resoconto da consegnare", "pa") : plx("Relazione al Direttivo entro " + r.mancano + " giorni", r.mancano <= 7 ? "pa" : "pv")}</div></div>
    ${!OSPITE() && !dentro && t.stato === "Attivo" ? (mr && mr.stato === "In attesa" ? `<div class="note">${ic("clock")}<span>Hai chiesto di entrare il ${esc(String(mr.t || "").slice(0, 10))}: decidono il Referente o il vice.</span></div>` : `<button type="button" class="btn p" id="tv-entra">${ic("persone")} Chiedi di entrare nel Tavolo</button>${mr && mr.stato === "Non accolta" ? `<span class="hint">La richiesta precedente non è stata accolta${mr.nota ? ": " + esc(mr.nota) : ""}.</span>` : ""}`) : ""}
    ${t.guida && t.stato === "Attivo" ? `<div class="tva"><button type="button" class="btn p" id="tv-conv">${ic("cal")} Convoca una riunione</button><a class="btn s2" href="#tavolo/${encodeURIComponent(t.id)}/resoconto">${ic("doc")} Scrivi il resoconto</a><a class="btn s2" href="#progetti/${encodeURIComponent(t.id)}/nuovo">${ic("proposta")} Nuovo progetto</a></div>` : ""}
    ${t.guida && RQ.length ? `<section class="sec"><div class="lbl">Chiedono di entrare · ${RQ.length}</div>${RQ.map(r => `<div class="li" style="display:block"><b>${esc(r.nome)}</b><span class="meta"><em>${esc({ Aderente: "Aderente", Volontario: "Volontario dell'Albo", Esterno: "Partecipante esterno" + (r.ente ? " (" + r.ente + ")" : "") }[r.tipo] || r.ruolo || "Nucleo stabile")} · ${esc(String(r.t || "").slice(0, 10))}</em></span>${r.motivo ? `<p style="margin:6px 0 0;font-size:13.5px">${esc(r.motivo)}</p>` : ""}
      <div class="tva" style="margin-top:10px"><button type="button" class="btn p" data-acc="${esc(r.nome)}" data-tp="${esc(r.tipo || "Direttivo")}">Accogli</button><button type="button" class="btn t" data-rif="${esc(r.nome)}" data-tp="${esc(r.tipo || "Direttivo")}">Non accogliere</button></div></div>`).join("")}</section>` : ""}
    ${t.guida && INO.length ? `<section class="sec"><div class="lbl">Inoltrate dai componenti · da valutare</div>${INO.map(x => `<div class="li" style="display:block"><a href="#pratica/${encodeURIComponent(x.id)}" style="text-decoration:none;color:inherit"><small>${esc(x.id)} · da ${esc(x.da)}</small><b style="display:block">${esc(x.oggetto || "(senza oggetto)")}</b></a>
      ${t.stato === "Attivo" ? `<button type="button" class="btn s2" style="margin-top:8px" data-prendi="${esc(x.id)}">Assegna al Tavolo</button>` : ""}</div>`).join("")}</section>` : ""}
    ${componentiTav(t)}
    <section class="sec"><div class="lbl">Pratiche assegnate al Tavolo · ${(t.pratiche || []).length}</div>${(t.pratiche || []).length ? t.pratiche.map(p => riga({ id: p.id, type: p.type || "segnalazione", oggetto: p.oggetto, stato: p.stato, ricevuto: p.ricevuto || "" })).join("") : `<p class="hint">Nessuna pratica assegnata al Tavolo.</p>`}</section>
    <section class="sec"><div class="lbl">Riunioni</div>${sed.length ? sed.map(s => `<a class="li pr" href="#riunione/${encodeURIComponent(s.id)}"><span class="ic c-blu">${ic("cal")}</span><span style="flex:1;min-width:0"><small>Riunione n. ${esc(s.numero)}</small><b>${esc(quandoSed(s))}</b><span class="meta">${plx(s.stato, PL_SED[s.stato])}${s.mia ? plx("Tu: " + s.mia.r, PL_RISP[s.mia.r]) : ""}</span></span>${ic("next")}</a>`).join("") : `<p class="hint">Nessuna riunione convocata.</p>`}</section>
    <section class="sec"><div class="lbl">Resoconti</div>${(t.resoconti || []).length ? t.resoconti.map(v => `<a class="li pr" href="#pratica/${encodeURIComponent(v.id)}"><span class="ic c-blu">${ic("doc")}</span><span style="flex:1;min-width:0"><small>${esc(v.id)}</small><b>Riunione${v.numero ? " n. " + esc(v.numero) : ""} del ${esc(dataIt(v.data, { day: "numeric", month: "long" }))}</b><span class="meta">${plx(v.firmato ? "Firmato" : "Da firmare", v.firmato ? "pv" : "pa")}${v.proposte ? "<em>" + v.proposte + (v.proposte === 1 ? " proposta" : " proposte") + "</em>" : ""}</span></span>${ic("next")}</a>`).join("") : `<p class="hint">Nessun resoconto.</p>`}
      ${t.guida ? `<span class="hint">Le proposte scritte nel resoconto vanno da sole al Direttivo. Firma e trasmissione al Segretario dal Gestionale.</span>` : ""}</section>
    <section class="sec"><div class="lbl">Progetti del Tavolo · ${SC.length}</div>${OSPITE() ? (SC.length ? SC.map(x => `<a class="li pr" href="#pratica/${encodeURIComponent(x.id)}"><span class="ic c-ver">${ic("proposta")}</span><span style="flex:1;min-width:0"><small>${esc(x.id)}${x.zona ? " · " + esc(x.zona) : ""}</small><b>${esc(x.titolo)}</b></span>${ic("next")}</a>`).join("") : `<p class="hint">Nessun progetto.</p>`)
      : `<a class="li pr" id="tv-prg" href="#progetti/${encodeURIComponent(t.id)}"><span class="ic c-ver">${ic("proposta")}</span><span style="flex:1;min-width:0"><b>Apri i progetti</b><span class="meta"><em>Dall'idea ai risultati: chi fa che cosa, ed entro quando</em></span></span>${ic("next")}</a>`}</section>
    ${OSPITE() ? "" : `<div id="tv-app"></div>`}
    <section class="sec"><div class="lbl">Proposte al Direttivo</div>${(t.proposte || []).length ? t.proposte.map(p => `<div class="li" style="display:block"><small>${plx(p.stato, { Approvata: "pv", Respinta: "pr2", Rinviata: "pb" }[p.stato] || "pa")}</small><b style="display:block;margin-top:4px">${esc(p.titolo)}</b>${p.motivo ? `<span class="sub">${esc(p.motivo)}</span>` : ""}</div>`).join("") : `<p class="hint">Nessuna proposta. Decide il Direttivo; il Tavolo non scrive al Comune.</p>`}</section>
  </div>${nav("")}</main>`;
  const ta = $("#tv-app"); if (ta) ta.append(APPUNTI.perTavolo(t, t.guida && t.stato === "Attivo", async () => { await tavoliScarica(); scrTavolo(t.id); }));
  const b = $("#tv-conv"); if (b) b.onclick = () => convocaTavolo(t);
  const be = $("#tv-entra"); if (be) be.onclick = () => chiediIngresso(t, () => scrTavolo(t.id));
  $$("[data-acc]").forEach(x => x.onclick = () => decidiIngresso(t, x.dataset.acc, true, x.dataset.tp));
  $$("[data-rif]").forEach(x => x.onclick = () => decidiIngresso(t, x.dataset.rif, false, x.dataset.tp));
  $$("[data-prendi]").forEach(x => x.onclick = () => { x.disabled = true; prendiInoltro(t, x.dataset.prendi); });
}
function convocaTavolo(t) {
  const d = new Date(Date.now() + 3 * 864e5), iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const odg = (t.pratiche || []).filter(p => !CHIUSI.includes(p.stato)).map(p => p.id + " · " + (p.oggetto || "")), attesa = (t.appunti || []).filter(p => p.attesa);
  odg.push(...attesa.map(p => p.punto));                                                                   // 1.13 gli appunti inoltrati entrano da soli
  const o = modale(`<h2>Convoca il Tavolo</h2><p class="sub">${esc(t.nome)}: l'e-mail arriva a Referente, vice e componenti del Direttivo nel nucleo.</p>
    <div class="f"><label for="cv-d">Giorno</label><input class="in" type="date" id="cv-d" value="${iso}"></div>
    <div class="f"><label for="cv-o">Ora</label><input class="in" type="time" id="cv-o" value="18:00"></div>
    <div class="f"><label for="cv-l">Luogo</label><input class="in" id="cv-l" value="${esc(M.luogoSedute || "")}"></div>
    <div class="f"><label for="cv-g">Ordine del giorno (un punto per riga)</label><textarea class="in" id="cv-g" rows="${attesa.length ? 7 : 4}">${esc(odg.concat("Varie ed eventuali").join("\n"))}</textarea>${attesa.length ? `<span class="hint">${attesa.length === 1 ? "L'appunto inoltrato parte allegato in PDF. Se cancelli la sua riga resta" : "I " + attesa.length + " appunti inoltrati partono allegati in PDF. Se cancelli la riga di un appunto, resta"} in attesa per la prossima riunione.</span>` : ""}</div>
    <button type="button" class="btn p" id="cv-ok">Invia la convocazione</button><button type="button" class="btn t" id="cv-no">Annulla</button>`);
  o.querySelector("#cv-no").onclick = chiudiModale;
  o.querySelector("#cv-ok").onclick = async (e) => { e.target.disabled = true;
    try { const j = await call("seduta_salva", { invia: true, seduta: { organo: "Tavolo " + t.id, tipo: "Ordinaria", data: $("#cv-d").value, ora: $("#cv-o").value, luogo: $("#cv-l").value.trim(), modalita: "In presenza", odg: $("#cv-g").value.split("\n").map(x => x.trim()).filter(Boolean), appunti_no: attesa.filter(p => !$("#cv-g").value.includes(p.id)).map(p => p.id) } }, 120000);
      chiudiModale(); toast("Riunione n. " + j.numero + " convocata" + (j.appunti ? ", con " + j.appunti + (j.appunti === 1 ? " appunto allegato" : " appunti allegati") : "") + "."); await tavoliScarica(); scrTavolo(t.id); }
    catch (x) { e.target.disabled = false; toast(x.message); } };
}

/* ---------------- 1.5 condividere l'App Cittadino: QR ingrandito, link e messaggio pronto ---------------- */
const APP_CIT_ = () => CFG.appCittadino || M.appCittadino || "";
const MSG_CIT_ = () => "Ciao! Il " + M.nome + " ha un'app per segnalare i problemi del quartiere, fare proposte e ricevere gli avvisi e l'allerta meteo. Si installa da qui:";
async function copiaLink() { try { await navigator.clipboard.writeText(APP_CIT_()); toast("Link copiato."); } catch (e) { toast("Copia non riuscita: tieni premuto sul link per copiarlo."); } }
function senzaCit() {
  app.innerHTML = `<main class="scr">${topbar("Condividi l'App Cittadino", "#menu", "", "Fai installare l'app ai cittadini")}<div class="cnt"><div class="note">${ic("info")}<span>L'indirizzo dell'App Cittadino non è ancora impostato nell'archivio: chiedi a un Coordinatore.</span></div></div>${nav("#condividi")}</main>`;
}
function scrCondividi() {
  if (!APP_CIT_()) { senzaCit(); return; }
  const q = QR.svg(APP_CIT_(), 8), m = encodeURIComponent(MSG_CIT_() + " " + APP_CIT_());
  app.innerHTML = `<main class="scr">${topbar("Condividi l'App Cittadino", "#menu", "", "Fai installare l'app ai cittadini")}<div class="cnt cnd">
    <div class="cnd-a">
      <div class="cnd-qr"><span class="k">APP CITTADINO · ${esc(String(M.breve).toUpperCase())}</span><div class="qrbig" id="cnd-qr">${q}</div>
        <div class="cnd-link"><span id="cnd-url">${esc(APP_CIT_())}</span><button type="button" class="ib" id="cnd-cp" aria-label="Copia il link">${ic("copia")}</button></div>
        <p class="hint" style="text-align:center;margin:0">Inquadra con la fotocamera: si apre l'App Cittadino, da installare sul telefono.</p></div>
      <a class="btn p" href="#condividi-qr" id="cnd-full">Mostra il QR a schermo intero</a>
      ${navigator.share ? `<button type="button" class="btn s2" id="cnd-share">${ic("share")} Condividi il link…</button>` : ""}
    </div>
    <div class="cnd-b">
      <div class="lbl">Altri modi per condividerla</div>
      <a class="li pr" href="https://wa.me/?text=${m}" target="_blank" rel="noopener" id="cnd-wa"><span class="ic c-ver">${ic("invio")}</span><span style="flex:1"><b>WhatsApp</b><span class="meta">Messaggio pronto con il link</span></span>${ic("next")}</a>
      <a class="li pr" href="sms:?&body=${m}" id="cnd-sms"><span class="ic c-blu">${ic("tel")}</span><span style="flex:1"><b>SMS</b><span class="meta">Per chi non usa WhatsApp</span></span>${ic("next")}</a>
      <a class="li pr" href="mailto:?subject=${encodeURIComponent("App Cittadino del " + M.breve)}&body=${m}" id="cnd-mail"><span class="ic c-ara">${ic("mail")}</span><span style="flex:1"><b>E-mail</b><span class="meta">Oggetto e testo già scritti</span></span>${ic("next")}</a>
      <button type="button" class="li pr" id="cnd-cp2"><span class="ic c-vio">${ic("copia")}</span><span style="flex:1;text-align:left"><b>Copia il link</b><span class="meta">Da incollare in gruppi, social o sul sito</span></span>${ic("next")}</button>
      <button type="button" class="li pr" id="cnd-loc"><span class="ic c-ros">${ic("doc")}</span><span style="flex:1;text-align:left"><b>Locandina A4 con il QR</b><span class="meta">Da stampare o salvare in PDF per bacheche e negozi</span></span>${ic("next")}</button>
      <div class="cnd-msg"><small>MESSAGGIO PRONTO</small><p>${esc(MSG_CIT_())} ${esc(APP_CIT_())}</p></div>
      <div class="note ok2">${ic("shield")}<span>Il QR e il link aprono solo l'App Cittadino: non contengono dati personali e si possono condividere con tutti.</span></div>
    </div>
  </div>${nav("#condividi")}</main>`;
  $("#cnd-cp").onclick = copiaLink; $("#cnd-cp2").onclick = copiaLink;
  const sh = $("#cnd-share"); if (sh) sh.onclick = async () => { try { await navigator.share({ title: "App Cittadino – " + M.breve, text: MSG_CIT_(), url: APP_CIT_() }); } catch (e) { } };
  $("#cnd-loc").onclick = () => { location.hash = "#stampa/locandina-app-cittadino"; };
}
function scrCondividiQr() {
  if (!APP_CIT_()) { senzaCit(); return; }
  app.innerHTML = `<main class="scr qrfull"><div class="qf">
    <a class="qf-x" href="#condividi" aria-label="Chiudi">${ic("close")}</a>
    ${M.logoAppCittadino ? `<img class="qf-logo" src="${esc(M.logoAppCittadino)}" alt="App Cittadino">` : ""}<h2>Scarica l'App Cittadino</h2><p class="qf-s">${esc(M.nome)}</p>
    <div class="qf-q">${QR.svg(APP_CIT_(), 10)}</div>
    <b>Inquadra con la fotocamera del telefono</b><span>${esc(APP_CIT_().replace(/^https:\/\//, "").replace(/\/$/, ""))}</span>
    <small>Tieni la luminosità al massimo. Tocca × per tornare.</small></div></main>`;
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").catch(() => { }); } catch (e) { }
}

/* ---------------- 1.5 modulo cartaceo: trascrizione di un modulo compilato a mano, con la foto del foglio firmato ----------------
   Arriva ai Coordinatori come pratica «Nuova» con origine «Cartaceo / punto di ascolto». Il foglio originale va consegnato
   al Segretario: i dati del documento d'identità (adesione) restano solo sul foglio. */
const CART = { segnalazione: ["Segnalazione di un problema", "segnala", "c-blu", "Strade, illuminazione, verde, sicurezza…"], proposte: ["Proposta", "proposta", "c-ver", "Un'idea per il quartiere"],
  rifiuti: ["Rifiuti e igiene urbana", "rifiuti", "c-ara", "Cassonetti, abbandoni, pulizia"], adesione: ["Dichiarazione di adesione", "adesione", "c-vio", "Diventare aderente al Comitato"],
  albo: ["Iscrizione all'Albo dei Volontari", "volontari", "c-ros", "Disponibilità per attività e progetti"],
  esterno: ["Partecipante esterno ai Tavoli", "persone", "c-vio", "Esperti e associazioni per i Tavoli tematici"] };
const tavAttivi = () => ((TV && TV.tavoli) || []).filter(t => t.stato === "Attivo");
const ORIG_CART = "Cartaceo / punto di ascolto", MAX_FOGLI = 4;
let cs = null;
function scrCartaceo() {
  const mie = ITEMS.filter(i => CITTADINI.includes(i.type) && i.inserito === (OP && OP.nome) && i.origine === ORIG_CART).sort(piuRecenti);
  app.innerHTML = `<main class="scr">${topbar("Modulo cartaceo", "#segnala", "", "Trascrivi un modulo compilato a mano")}<div class="cnt">
    <div class="note">${ic("info")}<span>Quando un cittadino ti consegna un modulo di carta, lo scansioni con la fotocamera, controlli le voci lette e lo invii. Arriva ai Coordinatori come pratica «Nuova» con origine «Modulo cartaceo». L'originale va consegnato al Segretario.</span></div>
    <section class="sec"><div class="lbl">Che modulo hai ricevuto?</div>
      ${Object.entries(CART).filter(([k]) => k !== "esterno" || !OSPITE()).map(([k, [t, i, c, s]]) => `<a class="li pr" href="#cartaceo/${k}" data-cart="${k}"><span class="ic ${c}">${ic(i)}</span><span style="flex:1"><b>${esc(t)}</b><span class="meta">${esc(s)}</span></span>${ic("next")}</a>`).join("")}</section>
    <section class="sec"><div class="lbl">Moduli vuoti da stampare</div>
      ${CARTA.elenco(cartaM()).map(m => `<button type="button" class="li pr" data-vuoto="${m.tipo}"><span class="ic c-gri">${ic("pen")}</span><span style="flex:1;text-align:left;min-width:0"><b>${esc(m.titolo)}</b><span class="meta">Da compilare a penna · A4</span></span>${ic("doc")}</button>`).join("")}
      <span class="hint">Versione per la penna: riquadri, righe per scrivere, caselle da barrare e firma. Si apre il PDF A4: lo stampi, lo scarichi o lo condividi.</span></section>
    <section class="sec"><div class="lbl">Trascritti da te</div>${mie.length ? mie.slice(0, 8).map(i => riga(i)).join("") : `<p class="hint">Non hai ancora trascritto moduli di carta.</p>`}</section>
    <div class="note" style="background:#F1F2F4;color:#4B5563">${ic("clock")}<span>Senza rete la trascrizione resta sul telefono e parte da sola appena torna la connessione.</span></div>
  </div>${nav("#cartaceo")}</main>`;
  $$("[data-vuoto]").forEach(b => b.onclick = () => { location.hash = "#stampa/modulo-" + b.dataset.vuoto; });
}
function fC(k, lab, req, tipo, ph, alto) {
  const v = cs.v[k] || "";
  const inp = alto ? `<textarea class="in" id="c_${k}" data-k="${k}" rows="4" maxlength="4000" placeholder="${esc(ph || "")}">${esc(v)}</textarea>`
    : tipo === "zona" ? `<select class="in" id="c_${k}" data-k="${k}"><option value="">Scegli la zona</option>${ZONE.map(z => `<option ${v === z ? "selected" : ""}>${esc(z)}</option>`).join("")}</select>`
    : `<input class="in" id="c_${k}" data-k="${k}" type="${tipo || "text"}" value="${esc(v)}" placeholder="${esc(ph || "")}">`;
  return `<div class="f" data-f="${k}"><label for="c_${k}">${esc(lab)}${req ? ` <span class="req">*</span>` : ""}</label>${inp}</div>`;
}
function scrCartaceoForm(tipo) {
  if (!CART[tipo]) { nav("#cartaceo"); scrCartaceo(); return; }
  if (!cs || cs.tipo !== tipo) cs = { tipo, v: { ricevuto: oggi() }, atts: [], token: token(), ok: false };
  const pers = tipo === "adesione" || tipo === "albo";
  app.innerHTML = `<main class="scr">${topbar(CART[tipo][0], "#cartaceo", "", "Da modulo cartaceo · arriva ai Coordinatori")}<div class="cnt cart" id="frm">
    <div class="card cart-f" id="cart-scan"></div>
    <div class="card cart-d"><b>Dati del modulo (come scritti sul foglio)</b>
      ${fC("ricevuto", "Ricevuto il", true, "date")}
      ${fC("nome", "Nome", true)}${fC("cognome", "Cognome", true)}
      ${pers ? fC("nascita", "Data di nascita", true, "date") : ""}
      ${tipo === "adesione" ? fC("luogo_nascita", "Nato/a a") + fC("comune_residenza", "Residente in (Comune)", true) + fC("indirizzo", "Via e numero civico", true) : ""}
      ${fC("telefono", tipo === "albo" ? "Cellulare" : "Telefono", tipo === "albo", "tel")}${fC("email", "E-mail", false, "email")}
      ${tipo === "esterno" ? fC("ente", "Ente o associazione") + fC("qualifica", "Competenza o professione") + `<div class="f" data-f="tavoli"><span class="lb2">A quali Tavoli vuole partecipare</span>${tavAttivi().map(t => `<label class="ck tv-ck"><input type="checkbox" data-tav="${esc(t.id)}" ${(cs.v.tavoli || []).includes(t.id) ? "checked" : ""}> <span>${esc(t.nome)}</span></label>`).join("") || `<span class="hint">Elenco dei Tavoli non disponibile: li scelgono i Coordinatori.</span>`}</div>` + fC("motivo", "Perché vuole partecipare", false, "", "", true) + `<span class="hint">Serve almeno una voce tra ente e competenza, e almeno un recapito.</span>` : ""}
      ${tipo !== "adesione" && tipo !== "esterno" ? fC("zona", tipo === "albo" ? "Zona di riferimento" : "Zona", true, "zona") : ""}
      ${["segnalazione", "rifiuti", "proposte"].includes(tipo) ? fC("luogo", "Dove (via, civico, punto preciso)", tipo === "segnalazione") : ""}
      ${tipo === "proposte" ? fC("titolo", "Titolo della proposta", true) : ""}
      ${["segnalazione", "rifiuti", "proposte"].includes(tipo) ? fC("descrizione", "Descrizione (come scritta sul foglio)", true, "", "Riporta il testo del cittadino", true) : ""}
      ${tipo === "albo" ? fC("attivita", "Attività, giorni e orari indicati", true, "", "Es. pulizia giardini, sabato mattina", true) + fC("competenze", "Competenze o limitazioni scritte sul foglio", false, "", "", true) : ""}
      ${tipo === "adesione" ? `<span class="hint">Il numero del documento d'identità resta solo sul foglio: non va trascritto.</span>` : ""}</div>
    <label class="ck cart-ck" id="ck-l"><input type="checkbox" id="c_ok" ${cs.ok ? "checked" : ""}> <span><b>Ho controllato il foglio</b>: è firmato dal cittadino${tipo === "adesione" ? ", con le dichiarazioni spuntate," : ""} e c'è il consenso al trattamento dei dati.</span></label>
    <div id="frm-e" class="note d" hidden></div>
    <div class="note" style="background:#F1F2F4;color:#4B5563">${ic("shield")}<span>I dati del cittadino restano sul telefono solo fino all'invio. Dopo li vedono i Coordinatori e, se la pratica ti viene assegnata, anche tu.</span></div>
  </div><div class="foot"><button type="button" class="btn p" id="c-invia">Invia ai Coordinatori</button></div>${laterale("#cartaceo")}</main>`;
  const CAMPI = $$("[data-k]").map(i => i.dataset.k).filter(k => k !== "ricevuto" && k !== "zona");
  $("#cart-scan").append(SCANNER.riquadro({ pagine: cs.atts, max: MAX_FOGLI, obbligo: true, titolo: "Scansiona il modulo firmato", b1: "btn p", b2: "btn s2", toast, letto: cs.letto,
    vedi: (a, i) => vediFoto(a.data, "Pagina " + (i + 1)), cambia: () => { $(".cart-f").classList.remove("err"); },
    leggi: async (b64) => { const j = await call("ocr_testo", { mime: "application/pdf", b64, nome: "modulo" }, 180000); return j.testo; },
    campi: CAMPI.concat(tipo === "albo" ? ["cellulare"] : [], ["nome", "cognome"].filter(k => !CAMPI.includes(k))),
    riempi: (v, testo) => { cs.letto = testo; if (v.cellulare && !v.telefono) v.telefono = v.cellulare; let n = 0; Object.keys(v).forEach(k => { const i = $("#c_" + k); if (!i || i.value.trim()) return; i.value = v[k]; if (!i.value) return; cs.v[k] = i.value; const f = i.closest(".f"); f.classList.add("scr-letto"); f.classList.remove("err"); i.addEventListener("input", () => f.classList.remove("scr-letto"), { once: true }); n++; }); return n; } }));
  $$("[data-k]").forEach(i => i.oninput = i.onchange = () => { cs.v[i.dataset.k] = i.value; i.closest(".f").classList.remove("err"); if (tipo === "esterno") $$(`.f[data-f="ente"],.f[data-f="email"]`).forEach(f => f.classList.remove("err")); });
  $$("[data-tav]").forEach(i => i.onchange = () => { cs.v.tavoli = $$("[data-tav]").filter(x => x.checked).map(x => x.dataset.tav); });
  $("#c_ok").onchange = (e) => { cs.ok = e.target.checked; $("#ck-l").classList.remove("err"); };
  $("#c-invia").onclick = inviaCartaceo;
}
let inviandoC = false;
async function inviaCartaceo() {
  if (inviandoC) return;
  const t = cs.tipo, v = cs.v, e = $("#frm-e"), man = [];
  const req = ["ricevuto", "nome", "cognome"].concat(t === "adesione" ? ["nascita", "comune_residenza", "indirizzo"] : t === "albo" ? ["nascita", "telefono", "zona", "attivita"] : t === "proposte" ? ["zona", "titolo", "descrizione"] : t === "segnalazione" ? ["zona", "luogo", "descrizione"] : t === "esterno" ? [] : ["zona", "descrizione"]);
  req.forEach(k => { if (!String(v[k] || "").trim()) man.push(k); });
  $$(".err").forEach(x => x.classList.remove("err"));
  const lab = (k) => { const l = $(`label[for="c_${k}"]`); return l ? l.textContent.replace("*", "").trim() : k; };
  const vuoti = man.map(lab);
  if (!cs.atts.length) { vuoti.unshift("Scansione del modulo firmato"); $(".cart-f").classList.add("err"); }
  if (!cs.ok) { vuoti.push("Controllo di firma e consenso"); $("#ck-l").classList.add("err"); }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) vuoti.push("E-mail non valida");
  if (t === "esterno" && !String(v.ente || "").trim() && !String(v.qualifica || "").trim()) { vuoti.push("Ente o competenza"); $(`.f[data-f="ente"]`).classList.add("err"); }
  if (t === "esterno" && !String(v.email || "").trim() && !String(v.telefono || "").trim()) { vuoti.push("E-mail o telefono"); $(`.f[data-f="email"]`).classList.add("err"); }
  man.forEach(k => { const f = $(`.f[data-f="${k}"]`); if (f) f.classList.add("err"); });
  if (vuoti.length) { e.hidden = false; e.innerHTML = `${ic("info")}<span><b>Mancano:</b> ${vuoti.map(esc).join(" · ")}</span>`; e.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
  e.hidden = true;
  const nome = (String(v.nome).trim() + " " + String(v.cognome).trim()).trim(), tel = String(v.telefono || "").trim(), em = String(v.email || "").trim();
  let values;
  if (t === "adesione") values = { nome: v.nome.trim(), cognome: v.cognome.trim(), luogo_nascita: v.luogo_nascita || "", nascita: v.nascita, comune_residenza: v.comune_residenza.trim(), indirizzo: v.indirizzo.trim(), email: em, telefono: tel,
    chiede_adesione: true, dic_eta: true, dic_unico: true, dic_445: true, consenso_dati: true, data_firma: v.ricevuto };
  else if (t === "albo") values = { nome: v.nome.trim(), cognome: v.cognome.trim(), nascita: v.nascita, cellulare: tel, email: em, zona: v.zona, attivita: { sel: [], other: String(v.attivita).trim() }, competenze: v.competenze || "", consenso_dati: true, data_firma: v.ricevuto };
  else if (t === "esterno") values = { nome: v.nome.trim(), cognome: v.cognome.trim(), email: em, telefono: tel, ente: String(v.ente || "").trim(), qualifica: String(v.qualifica || "").trim(), motivo: String(v.motivo || "").trim(), tavoli: v.tavoli || [], ricevuto: v.ricevuto, consenso: true };
  else { values = { nome, email: em, telefono: tel, zona: v.zona, luogo: v.luogo || "", descrizione: String(v.descrizione).trim(), consenso_dati: true, data_firma: v.ricevuto };
    if (t === "proposte") values.titolo = String(v.titolo).trim();
    if (t === "rifiuti") values.tipo = { sel: ["Segnalazione"], other: "" }; }
  const payload = { type: t, token: cs.token, values, riservato: {}, stato: "Nuovo", sigs: {},
    atts: cs.atts.map((a, i) => ({ kind: "image", name: a.name, mime: "image/jpeg", title: "Modulo cartaceo firmato – pagina " + (i + 1), desc: "Ricevuto il " + v.ricevuto + " da " + OP.nome, b64: a.data.split(",")[1] })),
    nota: "Trascritto da modulo cartaceo da " + OP.nome + " (ricevuto il " + v.ricevuto + "). L'originale va consegnato al Segretario." };
  const titolo = CART[t][0] + " · " + nome, btn = $("#c-invia"); inviandoC = true; btn.disabled = true; btn.textContent = "Invio in corso…";
  try {
    const r = await call("create", { payload, origine: ORIG_CART }, 90000);
    cs = null; sincronizza(true); esito(true, r.id, " come modulo cartaceo. Ricordati di consegnare il foglio originale al Segretario");
  } catch (x) {
    if (x instanceof ErrRete) {
      try { await IDB.put({ token: payload.token, payload, origine: ORIG_CART, collega: "", titolo, t: new Date().toISOString() }); cs = null; esito(false); }
      catch (y) { toast("Senza rete e senza spazio sul telefono: riprova quando torna la connessione."); }
    } else { e.hidden = false; e.innerHTML = `${ic("info")}<span>${esc(x.message)}</span>`; }
  } finally { inviandoC = false; const b2 = $("#c-invia"); if (b2) { b2.disabled = false; b2.textContent = "Invia ai Coordinatori"; } }
}

/* ---------------- 1.5 notifiche: solo quelle importanti ----------------
   Sì: pratica assegnata a te o al tuo Tavolo, convocazioni, richieste di convocazione da firmare, decisioni sulle proposte del
   tuo Tavolo, documento approvato (una sola volta, a firme complete), evento o esercitazione avviati.
   No: le singole firme dei Coordinatori, cambi di stato intermedi, modifiche, nuove pratiche non tue, PEC, Comune, ente. */
function importante(n) {
  const t = n.tipo, x = String(n.testo || "");
  if (["assegnata", "convocazione", "richiesta", "tavolo", "direttivo", "cittadino", "volontari", "appunto", "progetto", "esterno", "regolamento"].includes(t)) return true;
  if (t === "firma") return /^Firmato da tutti|^Firmato dal Coordinatore proponente|è in vigore/.test(x);
  if (t === "evento") return /MODALITÀ CRITICITÀ|avviata|programmata/i.test(x);
  return false;
}
/* cose da fare ricavate dalle riunioni e dalle richieste (non sono notifiche dell'archivio) */
function daFare() {
  const out = [], s = prossimaSeduta();
  if (s && !s.mia) out.push({ h: "#riunione/" + encodeURIComponent(s.id), k: "DA RISPONDERE", t: "Ci sei alla riunione del Direttivo?", s: "Seduta n. " + s.numero + " · " + quandoSed(s) });
  ((TV && TV.richieste) || []).filter(r => r.stato === "Richiesta in firma" && !(r.rich_firme || []).some(f => OP && f.nome === OP.nome))
    .forEach(r => out.push({ h: "#riunioni", k: "DA FIRMARE", t: "Richiesta di convocazione del Direttivo", s: "«" + r.rich_arg + "» · " + (r.rich_firme || []).length + " firme su " + r.soglia }));
  ((MCT && MCT.c) || []).filter(c => c.nuovi).slice(0, 3).forEach(c => out.push({ h: "#cittadini/" + encodeURIComponent(c.id), k: "DA UN CITTADINO", t: "Messaggio da " + c.nome, s: c.tipo }));
  (MDIR || []).filter(m => !m.letto).slice(0, 3).forEach(m => out.push({ h: "#messaggi", k: "DAI COORDINATORI · " + String(m.tipo || "").toUpperCase(), t: m.oggetto, s: m.da }));
  mieiTavoli().filter(t => t.guida && t.relazione && (t.relazione.scaduta || (t.relazione.mancano != null && t.relazione.mancano <= 7)))
    .forEach(t => out.push({ h: "#tavolo/" + encodeURIComponent(t.id), k: "TAVOLO", t: "Relazione del Tavolo «" + t.nome + "» " + (t.relazione.scaduta ? "scaduta" : "in scadenza"), s: t.relazione.scaduta ? "Scrivi il resoconto del Tavolo" : "Entro " + t.relazione.mancano + " giorni" }));
  return out;
}

/* ---------------- 1.5 versione PC: menu laterale (sopra i 1024 px di larghezza) ---------------- */
let LOGO_APP = "logo-app.png";
function laterale(on) {
  const h = on || "#" + (location.hash.replace(/^#/, "").split("/")[0] || "home");
  const map = { "#collega": "#assegnate", "#pratica": "#assegnate", "#riunione": "#riunioni", "#tavolo": "#tavoli", "#qr": "#tessera", "#criticita": "#segnala", "#tessera-qr": "#tessera", "#condividi-qr": "#condividi" };
  if (h === "#stampa") map["#stampa"] = /locandina/.test(location.hash) ? "#condividi" : "#cartaceo";
  if (h === "#pratica") { const it = ITEMS.find(i => i.id === decodeURIComponent(location.hash.split("/")[1] || "")); if (it && INTERNI.includes(it.type)) map["#pratica"] = "#documenti"; }
  const att = map[h] || h, nn = notifNuove() + daFare().length;
  if (OSPITE()) { const G2 = [["", [["#home", "home", "Home"]]], ["Il mio lavoro", [["#assegnate", "list", "Affidate a me", daVedere().length], ["#mappa", "map", "Mappa"], ["#segnala", "segnala", "Segnala"]]],
      ["Comitato", [["#tavoli", "persone", "Tavoli tematici"], ["#allerta", "meteo", "Allerta meteo"], ["#condividi", "share", "Condividi l'App Cittadino"]]]];
    const a2 = ([hh, i, l, b]) => `<a href="${hh}" class="${hh === att ? "on" : ""}" ${hh === att ? 'aria-current="page"' : ""}>${ic(i)}<span>${esc(l)}</span>${b ? `<em>${b}</em>` : ""}</a>`;
    return `<aside class="side" aria-label="Menu laterale"><img class="side-logo" src="${LOGO_APP}" alt="App Direttivo" draggable="false" oncontextmenu="return false">
      <a class="side-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span><b>${esc(OP ? OP.nome : "")}</b><small>Consigliere comunale · ospite</small></span></a>
      ${G2.map(([t, V]) => `${t ? `<div class="side-g">${esc(t)}</div>` : ""}<nav class="side-n">${V.map(a2).join("")}</nav>`).join("")}<span style="flex:1"></span>
      <nav class="side-n side-f">${a2(["#avvisi", "bell", "Notifiche", nn])}</nav></aside>`; }
  const G = [["", [["#home", "home", "Home"]]],
    ["Il mio lavoro", [["#assegnate", "list", "Pratiche", daVedere().length], ["#mappa", "map", "Mappa"], ["#segnala", "segnala", "Segnala"], ["#cartaceo", "pen", "Modulo cartaceo"]]],
    ["Consiglio Direttivo", [["#direttivo", "direttivo", "Panoramica"], ["#messaggi", "mail", "Dai Coordinatori", nonLetti()], ["#cittadini", "chat", "Messaggi dai cittadini", mctNuovi()], ["#riunioni", "cal", "Riunioni"], ["#appunti", "nota", "Appunti"], ["#tavoli", "persone", "Tavoli tematici", (TV && TV.tavoli || []).filter(t => t.ruolo && (t.richieste || []).length).reduce((n, t) => n + t.richieste.length, 0)], ["#componenti", "persone", "Componenti e zone"], ["#documenti", "doc", "Documenti interni"]]],
    ["Territorio", [["#volontari", "volontari", "Attività dei volontari", volDaVedere()], ["#allerta", "meteo", "Allerta meteo"], ["#condividi", "share", "Condividi l'App Cittadino"], ["#menu", "griglia", "Tutte le funzioni"]]]];
  const a = ([hh, i, l, b], cl = "") => `<a href="${hh}" class="${hh === att ? "on" : ""}${cl}" ${hh === att ? 'aria-current="page"' : ""}>${ic(i)}<span>${esc(l)}</span>${b ? `<em${cl ? ' class="b"' : ""}>${b}</em>` : ""}</a>`;
  return `<aside class="side" aria-label="Menu laterale"><img class="side-logo" src="${LOGO_APP}" alt="App Direttivo" draggable="false" oncontextmenu="return false">
    <a class="side-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span><b>${esc(OP ? OP.nome : "")}</b><small>${esc(OP ? OP.ruolo || "Componente" : "")}</small></span></a>
    ${G.map(([t, V]) => `${t ? `<div class="side-g">${esc(t)}</div>` : ""}<nav class="side-n">${V.map(v => a(v)).join("")}</nav>`).join("")}
    <span style="flex:1"></span>
    <nav class="side-n side-f">${a(["#tessera", "tessera", "La mia tessera"])}${a(["#avvisi", "bell", "Notifiche", nn], " nb")}</nav>
    <small class="side-v">App Direttivo ${VERSIONE} · versione PC</small></aside>`;
}

/* ---------------- 1.7 scheda «Direttivo» e scheda «Menu» ---------------- */
function vce(h, i, c, t, d, b) {
  return `<a class="li pr vce" href="${h}"><span class="ic ${c}">${icL(i)}</span><span style="flex:1;min-width:0"><b>${esc(t)}</b><em>${esc(d)}</em></span>${b ? `<span class="vce-n">${b}</span>` : ""}${ic("next")}</a>`;
}
function scrDirettivo() {
  const ps = prossimaSeduta(), nDoc = ITEMS.filter(i => INTERNI.includes(i.type)).length, M = mieiTavoli(), z = mieZone(), nl = nonLetti();
  const firme = daFare().filter(d => /^#riun/.test(d.h)).length;
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div class="lg-h">${lgTop("logoDirettivo")}<div><h2 class="h2">Consiglio Direttivo</h2><p class="sub">Messaggi, riunioni, Tavoli, componenti e documenti</p></div></div>
    ${ps ? bannerSeduta(ps) : ""}
    <section class="sec"><div class="lbl">Comunicazioni e riunioni</div>
      ${vce("#messaggi", "mail", "c-blu", "Dai Coordinatori", nl ? nl + (nl === 1 ? " messaggio da leggere" : " messaggi da leggere") : "Comunicazioni interne al Direttivo", nl)}
      ${vce("#cittadini", "chat", "c-ver", "Messaggi dai cittadini", mctNuovi() ? mctNuovi() + (mctNuovi() === 1 ? " conversazione da leggere" : " conversazioni da leggere") : "Scritti a te dall'App Cittadino", mctNuovi())}
      ${vce("#riunioni", "cal", "c-vio", "Riunioni del Direttivo", ps ? "Prossima: " + quandoSed(ps) : firme ? firme + " richieste da firmare" : "Convocazioni, presenze e richieste di convocazione", firme)}
      ${vce("#tavoli", "@tav", "c-ver", "Tavoli tematici", M.length ? "I tuoi Tavoli: " + M.map(t => t.nome).join(", ") : "Chiedi di entrare in un Tavolo", (TV && TV.tavoli || []).filter(t => t.ruolo).reduce((n, t) => n + (t.richieste || []).length + (t.inoltri || []).length, 0))}
    </section>
    ${M.length ? bloccoTavoli() : ""}
    <section class="sec"><div class="lbl">Persone e documenti</div>
      ${vce("#appunti", "nota", "c-ara", "Appunti", "Idee, problemi e cose da fare: personali o del Direttivo")}
      ${vce("#componenti", "@dir", "c-ver", "Componenti e zone", z.length ? "Sei referente di zona: " + z.join(", ") : "Referenti di zona e incarichi")}
      ${vce("#documenti", "doc", "c-ros", "Documenti interni", (nDoc ? nDoc + " documenti · " : "") + "verbali, resoconti, schede, patti")}
    </section>
  </div>${nav("#direttivo")}</main>`;
}
function scrHomeOspite() {
  const nome = OP ? String(OP.nome).split(" ")[0] : "", ass = ITEMS.filter(i => CITTADINI.includes(i.type) && assegnata(i)), aperte = ass.filter(i => !CHIUSI.includes(i.stato));
  const mie = ITEMS.filter(i => CITTADINI.includes(i.type) && (i.inserito === (OP && OP.nome) || i.nome === (OP && OP.nome))).length;
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div class="hello"><div style="flex:1;min-width:0"><h2>Buongiorno${nome ? " " + esc(nome) : ""}!</h2><div class="sub" style="margin:2px 0 0">${esc(OP ? OP.ruolo : "")} · ospite del Comitato</div></div>
      <a class="ib bel" href="#avvisi" aria-label="Notifiche">${ic("bell")}</a><a class="av" href="#profilo" aria-label="Profilo">${esc(iniziali(OP && OP.nome))}</a></div>
    <div class="note">${ic("shield")}<span>Accesso da consigliere comunale: puoi inviare segnalazioni come i cittadini, leggere pratiche e Tavoli <b>senza i dati personali dei cittadini</b> e seguire le segnalazioni che il Comitato ti affida per portarle al ${esc(M.comune || "Comune")}.</span></div>
    <section class="sec"><div class="lbl">Cosa vuoi fare?</div><div class="grid">
      <a class="mc c-blu" href="#assegnate"><span class="ic">${ic("list")}</span><span><b>Affidate a me</b><small>${aperte.length} in corso</small></span></a>
      <a class="mc c-ver" href="#segnala/nuova"><span class="ic">${ic("segnala")}</span><span><b>Invia una segnalazione</b><small>Problemi, proposte, rifiuti${mie ? " · " + mie + " inviate" : ""}</small></span></a>
      <a class="mc c-vio" href="#mappa"><span class="ic">${ic("map")}</span><span><b>Mappa</b><small>Pratiche e confini dei comitati</small></span></a>
      <a class="mc c-ara" href="#tavoli"><span class="ic">${icL("@tav")}</span><span><b>Tavoli tematici</b><small>Lavori e proposte del Comitato</small></span></a>
    </div></section>
    ${ass.length ? `<section class="sec"><div class="lbl">Affidate a me</div>${ass.sort((x, y) => tms(y.aggiornato || y.ricevuto) - tms(x.aggiornato || x.ricevuto)).slice(0, 6).map(i => riga(i)).join("")}</section>` : ""}
  </div>${nav("#home")}</main>`;
}
function scrMenu() {
  if (OSPITE()) { app.innerHTML = `<main class="scr"><div class="cnt"><a class="side-u menu-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span style="flex:1"><b>${esc(OP ? OP.nome : "")}</b><small>Consigliere comunale · ospite</small></span>${ic("next")}</a>
    <section class="sec"><div class="lbl">Funzioni</div><div class="mgr">${[["#assegnate", "list", "c-blu", "Affidate a me", "Segnalazioni da portare al Comune"], ["#segnala/nuova", "segnala", "c-ver", "Invia una segnalazione", "Come i cittadini"], ["#mappa", "map", "c-vio", "Mappa", "Pratiche e confini"], ["#tavoli", "@tav", "c-ver", "Tavoli tematici", "Sola lettura"], ["#allerta", "meteo", "c-red", "Allerta meteo", AL_SUB()], ["#condividi", "share", "c-blu", "Condividi l'App Cittadino", "QR e link"], ["#avvisi", "bell", "c-ara", "Notifiche", "Incarichi e aggiornamenti"], ["#profilo", "key", "c-vio", "Profilo", "Chiave e dispositivo"]].map(([h, i, c, l, d]) => `<a class="mvo" href="${h}"><span class="ic ${c}">${icL(i)}</span><b>${esc(l)}</b><small>${esc(d)}</small></a>`).join("")}</div></section>
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE} · accesso ospite</p></div>${nav("#menu")}</main>`; return; }
  const nn = notifNuove(), nd = daVedere().length, nl = nonLetti();
  const G = [["Il mio lavoro", [["#assegnate", "list", "c-blu", "Pratiche dei cittadini", nd ? nd + " affidate a te da vedere" : "Tutte le pratiche e quelle affidate a te", nd], ["#mappa", "map", "c-vio", "Mappa", "Pratiche, segnalazioni e criticità"], ["#segnala/nuova", "segnala", "c-ver", "Segnala come Direttivo", "Problema, proposta o rifiuti"], ["#criticita", "emergenza", "c-ara", "Criticità sul territorio", "Durante un'allerta o un evento"], ["#cartaceo", "pen", "c-ara", "Modulo cartaceo", "Moduli vuoti e trascrizione"]]],
    ["Consiglio Direttivo", [["#messaggi", "mail", "c-blu", "Dai Coordinatori", "Comunicazioni interne", nl], ["#cittadini", "chat", "c-ver", "Messaggi dai cittadini", "Scritti a te dall'App Cittadino", mctNuovi()], ["#riunioni", "cal", "c-vio", "Riunioni", "Convocazioni e richieste"], ["#appunti", "nota", "c-ara", "Appunti", "Personali e del Direttivo"], ["#tavoli", "@tav", "c-ver", "Tavoli tematici", "Tavoli e progetti"], ["#componenti", "@dir", "c-ver", "Componenti e zone", "Referenti di zona e incarichi"], ["#documenti", "doc", "c-ros", "Documenti interni", "Verbali, resoconti, patti"]]],
    ["Territorio e cittadini", [["#volontari", "volontari", "c-ver", "Attività dei volontari", volSub(), volDaVedere()], ["#allerta", "meteo", "c-red", "Allerta meteo", AL_SUB()], ["#condividi", "share", "c-blu", "Condividi l'App Cittadino", "QR code e link"]]],
    ["Il mio profilo", [["#tessera", "tessera", "c-blu", "La mia tessera", "QR tessera e QR contatto"], ["#avvisi", "bell", "c-ara", "Notifiche", "Assegnazioni, convocazioni, decisioni", nn], ["#profilo", "key", "c-vio", "Profilo e dispositivo", "Chiave, installazione, scollega"]]]];
  app.innerHTML = `<main class="scr"><div class="cnt">
    <a class="side-u menu-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span style="flex:1"><b>${esc(OP ? OP.nome : "")}</b><small>${esc(OP ? OP.ruolo || "Componente" : "")} · Consiglio Direttivo</small></span>${ic("next")}</a>
    ${G.map(([t, V]) => `<section class="sec"><div class="lbl">${esc(t)}</div><div class="mgr">${V.map(([h, i, c, l, d, b]) => `<a class="mvo" href="${h}"><span class="ic ${c}">${icL(i)}${b ? `<span class="mvo-n">${b}</span>` : ""}</span><b>${esc(l)}</b><small>${esc(d)}</small></a>`).join("")}</div></section>`).join("")}
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE}</p>
  </div>${nav("#menu")}</main>`;
}

/* ---------------- 1.10 attività dei volontari (avvisi «Solo volontari» con una data) ----------------
   Il componente vede le attività in programma, chi ne è referente (1 o 2 del Direttivo) e quanti volontari hanno risposto
   dall'App Cittadino. Può aggiungersi come referente (fino a 2) o togliersi (se ne resta uno), e segnarsi tra i partecipanti.
   Nomi e messaggi dei volontari li vedono i Coordinatori, il Segretario e i referenti dell'attività. */
const volDaVedere = () => ((VOL && VOL.attivita) || []).filter(a => a.sonoRef && ((a.conta || {}).si + (a.conta || {}).forse + (a.conta || {}).msg) > ((ls.get("volVisti", {}) || {})[a.id] || 0)).length;
function volSub() { const p = ((VOL && VOL.attivita) || []).filter(a => a.att && a.att.data).sort((x, y) => x.att.data.localeCompare(y.att.data))[0];
  return p ? "Prossima: " + p.titolo : "Attività con i volontari e referenti"; }
async function volScaricaDir() { try { const j = await call("vol_attivita", {}, 30000); VOL = { attivita: j.attivita || [], puoiRef: !!j.puoiRef, puoiPartecipare: !!j.puoiPartecipare, t: Date.now() }; ls.set("volAtt", VOL); return true; } catch (e) { if (!(e instanceof ErrRete)) toast(e.message); return false; } }
const volQuandoD = (t) => { const g = new Date(t.data + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" }); return g.replace(/^./, x => x.toUpperCase()) + (t.inizio ? ", dalle " + t.inizio + (t.fine ? " alle " + t.fine : "") : ""); };
function volCardDir(a, aperta) {
  const t = a.att || {}, d = t.data ? new Date(t.data + "T12:00") : null, c = a.conta || { si: 0, forse: 0, no: 0, msg: 0 }, R = a.risposte;
  const righe = [["Quando", t.data ? volQuandoD(t) : ""], ["Ritrovo", t.ritrovo], ["Cosa portare", t.portare], ["Servono", +t.posti ? t.posti + " volontari" : ""], ["Ambito", t.ambito], ["Patto di collaborazione", t.patto ? t.pattoTitolo : ""], ["Lavoro previsto", t.voce]].filter(x => x[1]);
  const ref = a.referenti || [], P = VOL || {};
  const azRef = !t.data || !P.puoiRef ? "" : a.sonoRef ? (ref.length > 1 ? `<button type="button" class="btn t" data-vref="0" data-id="${esc(a.id)}">Non sono più referente</button>` : `<p class="hint" style="margin:0">Sei l'unico referente: per toglierti deve prima aggiungersi un altro componente.</p>`)
    : ref.length < 2 ? `<button type="button" class="btn s2" data-vref="1" data-id="${esc(a.id)}">${ic("plus")} Diventa referente</button>` : "";
  const azPar = t.data && P.puoiPartecipare ? `<button type="button" class="btn ${a.partecipo ? "t" : "p"}" data-vpar="${a.partecipo ? 0 : 1}" data-id="${esc(a.id)}">${a.partecipo ? "Non partecipo più" : ic("check") + " Partecipo anch'io"}</button>` : "";
  const DP = { Partecipo: "pv", Forse: "pa", "Non posso": "pr2" };
  return `<article class="vat${a.evidenza ? " ev" : ""}" id="va-${esc(a.id)}">
    <div class="vat-h">${d ? `<div class="vat-d" aria-hidden="true"><small>${d.toLocaleDateString("it-IT", { weekday: "short" }).replace(".", "").toUpperCase()}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("it-IT", { month: "short" }).replace(".", "").toUpperCase()}</small></div>` : `<span class="ic c-ver">${ic("volontari")}</span>`}
      <div style="flex:1;min-width:0"><small class="vat-k">${esc((t.ambito || (t.data ? "Attività" : "Comunicazione")).toUpperCase())}${a.sonoRef ? " · SEI REFERENTE" : a.partecipo ? " · PARTECIPI" : ""}</small><b>${esc(a.titolo)}</b></div></div>
    ${righe.length ? `<dl class="vat-dl">${righe.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
    ${a.testo ? `<p class="vat-t">${esc(a.testo)}</p>` : ""}
    ${t.data ? `<div class="vat-ref"><span>Referenti</span>${ref.length ? ref.map(n => `<span class="cmp-chip${OP && n === OP.nome ? " io" : ""}">${esc(n)}</span>`).join("") : `<em>nessuno</em>`}</div>` : ""}
    <div class="vat-n">${t.data ? `<span class="pl pv">${c.si} partecipano</span><span class="pl pa">${c.forse} forse</span><span class="pl pg">${c.no} non possono</span>` : ""}${c.msg ? `<span class="pl pb">${c.msg} messaggi</span>` : ""}${(a.direttivo || []).length ? `<span class="pl pb">Direttivo: ${esc(a.direttivo.join(", "))}</span>` : ""}</div>
    ${R ? (R.length ? `<details class="vat-r"${aperta ? " open" : ""}><summary>Risposte dei volontari (${R.length})</summary>${R.map(r => `<div class="vat-ri"><div><b>${esc(r.nome)}</b>${r.disp ? `<span class="pl ${DP[r.disp] || "pg"}">${esc(r.disp)}</span>` : ""}</div>${r.testo ? `<p>${esc(r.testo)}</p>` : ""}<small>${esc(r.tessera)} · ${esc(r.agg)}</small></div>`).join("")}</details>` : `<p class="hint" style="margin:0">Nessun volontario ha ancora risposto dall'app.</p>`)
      : t.data ? `<p class="hint" style="margin:0">Nomi e messaggi dei volontari li vedono i Coordinatori, il Segretario e i referenti dell'attività.</p>` : ""}
    ${azRef || azPar ? `<div class="vat-az">${azPar}${azRef}</div>` : ""}
  </article>`;
}
async function scrVolontariDir(id) {
  const disegna = () => {
    const L = (VOL && VOL.attivita) || [], att = L.filter(a => a.att && a.att.data).sort((x, y) => (x.att.data + (x.att.inizio || "")).localeCompare(y.att.data + (y.att.inizio || ""))), com = L.filter(a => !(a.att && a.att.data));
    app.innerHTML = `<main class="scr">${topbar("Attività dei volontari", "#menu", `<button type="button" class="ib" id="va-agg" aria-label="Aggiorna">${ic("refresh")}</button>`)}<div class="cnt">
      <p class="sub" style="margin:0">Le attività che i Coordinatori pubblicano per i volontari dell'Albo. Ogni attività ha 1 o 2 referenti del Direttivo; i volontari con la tessera rispondono dall'App Cittadino.</p>
      ${!VOL ? `<p class="hint">Caricamento…</p>` : ""}
      <section class="sec"><div class="lbl">In programma</div>${att.length ? att.map(a => volCardDir(a, a.id === id)).join("") : VOL ? `<p class="hint">Nessuna attività dei volontari in programma.</p>` : ""}</section>
      ${com.length ? `<section class="sec"><div class="lbl">Comunicazioni ai volontari</div>${com.map(a => volCardDir(a, a.id === id)).join("")}</section>` : ""}
      ${VOL && VOL.t ? `<p class="hint">Aggiornato alle ${esc(new Date(VOL.t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }))}. Le attività le pubblicano i Coordinatori dal Gestionale.</p>` : ""}
    </div>${nav("#menu")}</main>`;
    $("#va-agg").onclick = async () => { toast("Aggiornamento…"); if (await volScaricaDir()) disegna(); };
    $$("[data-vref]").forEach(b => b.onclick = async () => { const on = b.dataset.vref === "1";
      if (!on && !(await conferma("Non essere più referente?", "Resta l'altro referente dell'attività.", "Sì, toglimi"))) return;
      b.disabled = true; try { const j = await call("vol_referente", { id: b.dataset.id, on }); VOL = { attivita: j.attivita || [], puoiRef: !!j.puoiRef, puoiPartecipare: !!j.puoiPartecipare, t: Date.now() }; ls.set("volAtt", VOL); toast(on ? "Sei referente dell'attività." : "Non sei più referente."); disegna(); }
      catch (e) { toast(e.message); b.disabled = false; } });
    $$("[data-vpar]").forEach(b => b.onclick = async () => { const on = b.dataset.vpar === "1"; b.disabled = true;
      try { const j = await call("vol_partecipo", { id: b.dataset.id, on }); VOL = { attivita: j.attivita || [], puoiRef: !!j.puoiRef, puoiPartecipare: !!j.puoiPartecipare, t: Date.now() }; ls.set("volAtt", VOL); toast(on ? "Ti sei segnato tra i partecipanti." : "Non risulti più tra i partecipanti."); disegna(); }
      catch (e) { toast(e.message); b.disabled = false; } });
    const vis = ls.get("volVisti", {}) || {}; L.forEach(a => { if (a.sonoRef) vis[a.id] = (a.conta || {}).si + (a.conta || {}).forse + (a.conta || {}).msg; }); ls.set("volVisti", vis);
    if (id) { const e = $("#va-" + CSS.escape(id)); if (e) e.scrollIntoView({ block: "start" }); }
  };
  disegna();
  if (await volScaricaDir() && /^#volontari/.test(location.hash)) disegna();
}
/* 2.10.1 – confini dei Comitati territoriali, confine comunale e sede (dalle mappe Google My Maps del Comitato, via marchio).
   Si disegnano sulle mappe come strato attivabile: il nostro Comitato in rosso, gli altri in grigio tratteggiato, con il nome. */
let CONFINI = null;                              // 2.11: arrivano dall'archivio con il marchio del Comitato
function CONFINI_SET(g) { CONFINI = g && g.features ? g : null; }
function confiniSu(map, opz) {
  if (!window.L || !CONFINI || !map) return null;
  opz = opz || {};
  const g = L.layerGroup();
  CONFINI.features.forEach(f => {
    const tp = f.properties.tipo;
    if (tp === "sede") { const c = f.geometry.coordinates; g.addLayer(L.circleMarker([c[1], c[0]], { radius: 7, color: "#fff", weight: 2, fillColor: "#B91C1C", fillOpacity: 1 }).bindTooltip(f.properties.nome + (f.properties.testo ? "<br>" + f.properties.testo : ""))); return; }
    if (tp === "comune") { g.addLayer(L.polyline(f.geometry.coordinates.map(c => [c[1], c[0]]), { color: "#1F2937", weight: 2.2, opacity: .7, interactive: false })); return; }
    const ll = f.geometry.coordinates.map(c => [c[1], c[0]]), n = f.properties.nostro;
    const st = n ? { color: "#B91C1C", weight: 3, opacity: .95, fillColor: "#B91C1C", fillOpacity: .05 } : { color: "#475569", weight: 1.6, opacity: .8, dashArray: "6 5", fillColor: "#64748B", fillOpacity: .03 };
    const sh = f.properties.chiuso ? L.polygon(ll, Object.assign({ bubblingMouseEvents: true }, st)) : L.polyline(ll, st);
    if (!window.matchMedia || matchMedia("(hover:hover)").matches) sh.bindTooltip("Comitato " + f.properties.nome, { sticky: true, className: "confini-tt" });
    g.addLayer(sh);
  });
  const KEY = "confiniVisibili"; let vis = true; try { vis = localStorage.getItem(KEY) !== "0"; } catch (e) { }
  if (vis) g.addTo(map);
  if (opz.pulsante !== false && L.Control) {
    const C = L.Control.extend({ options: { position: "topright" }, onAdd() {
      const b = L.DomUtil.create("button", "confini-btn" + (vis ? " on" : "")); b.type = "button"; b.title = "Mostra o nascondi i confini dei Comitati";
      b.innerHTML = "Confini dei comitati"; L.DomEvent.disableClickPropagation(b);
      b.onclick = () => { vis = !vis; vis ? g.addTo(map) : map.removeLayer(g); b.classList.toggle("on", vis); try { localStorage.setItem(KEY, vis ? "1" : "0"); } catch (e) { } };
      return b; } });
    map.addControl(new C());
  }
  return g;
}
function confineNostro() { if (!CONFINI) return null; const f = CONFINI.features.find(x => x.properties.nostro); return f ? f.geometry.coordinates.map(c => [c[1], c[0]]) : null; }

/* 2.13 – Appunti: database personale in stile Notion, uguale nel Gestionale e nell'App Direttivo (stesso file, stile in appunti.css).
   Elenco a colonne (Status, Data inizio, Data fine, Priorità, Categoria) e pagina aperta con le proprietà in alto e il testo libero sotto.
   Una pagina resta personale finché non si pubblica al Direttivo o si inoltra a un Tavolo tematico come «Proposta Direttivo».
   Il programma ospite passa: call(azione, dati), toast(testo), vai(id|null), fissa(id), riduci(file) facoltativo. */
"use strict";
const APPUNTI = (function () {
  let H = {}, D = null, vista = "miei", cat = "", stato = "", q = "", ord = { k: "", v: 1 }, P = null, box = null;
  const STATI = [["Nuovo", "gr"], ["In progress", "bl"], ["Fatto", "vd"]], PRIO = [["Alto", "ro"], ["Medio", "gi"], ["Basso", "vd"]], CAT = [["Idee/Proposte", "vi"], ["Problemi", "ar"], ["Altro", "gr"]];
  const TONO = { stato: Object.fromEntries(STATI), priorita: Object.fromEntries(PRIO), categoria: Object.fromEntries(CAT), esito: { "Da valutare": "gi", "Presa in carico": "bl", "Conclusa": "vd", "Non accolta": "ro" } };
  const h = (tag, a, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n.startsWith("on")) e[n] = v; else if (n === "class") e.className = v; else if (n === "html") e.innerHTML = v; else e.setAttribute(n, v === true ? "" : v); }
    k.flat(Infinity).forEach(x => { if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(String(x))); }); return e; };
  const IC = { pag: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', piu: '<path d="M12 5v14M5 12h14"/>', cerca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', back: '<path d="m15 6-6 6 6 6"/>',
    stato: '<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>', data: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', prio: '<path d="M5 21V4h13l-3 4.5L18 13H5"/>', cat: '<path d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    pub: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 14v5h14v-5"/>', inoltra: '<path d="m21 3-9.5 9.5M21 3l-6 18-3.5-8.5L3 9z"/>', cest: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', foto: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m4 17 5-4 4 3 3-2 4 3"/>', file: '<path d="M20 11.5 12 19.5a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>',
    punti: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>', ck: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', agg: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>', next: '<path d="m9 6 6 6-6 6"/>', num: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14h2.5L4 18h2.5"/>' };
  const ic = (n, s) => { const e = document.createElement("span"); e.className = "apn-i"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ""}</svg>`; return e; };
  const tag = (v, tono) => v ? h("span", { class: "apn-t " + (tono || "gr") }, v) : h("span", { class: "apn-vuoto" }, "Vuoto");
  const dIt = (d) => { const m = String(d || "").match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${+m[3]} ${["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"][+m[2] - 1]} ${m[1]}` : ""; };
  const oggi = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const err = (e) => H.toast(e && e.message || String(e), "warn");
  const bz = { get(id) { try { return JSON.parse(localStorage.getItem("apn_" + id) || "null"); } catch (e) { return null; } }, set(id, v) { try { v ? localStorage.setItem("apn_" + id, JSON.stringify(v)) : localStorage.removeItem("apn_" + id); } catch (e) { } } };

  /* ---------------- testo della pagina: HTML semplice, sempre ricostruito da un elenco chiuso di elementi (niente codice da altri) */
  const OKT = { P: "p", DIV: "p", BR: "br", H1: "h2", H2: "h2", H3: "h3", B: "b", STRONG: "b", I: "i", EM: "i", U: "u", S: "s", UL: "ul", OL: "ol", LI: "li", BLOCKQUOTE: "blockquote", A: "a", FIGURE: "figure" };
  function pulisci(html) {
    const src = new DOMParser().parseFromString("<body>" + String(html || "") + "</body>", "text/html").body, out = document.createElement("div");
    const giro = (da, a) => da.childNodes.forEach(n => {
      if (n.nodeType === 3) { a.append(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|SVG|MATH)$/i.test(n.nodeName)) return;
      const t = OKT[n.nodeName]; if (!t) { giro(n, a); return; }
      const e = document.createElement(t);
      if (t === "figure") { const id = n.getAttribute("data-f") || ""; if (!/^[\w-]{4,80}$/.test(id)) return; e.setAttribute("data-f", id); a.append(e); return; }
      if (t === "ul" && n.classList.contains("apn-ck")) e.className = "apn-ck";
      if (t === "li" && n.getAttribute("data-c") === "1") e.setAttribute("data-c", "1");
      if (t === "a") { const u = n.getAttribute("href") || ""; if (/^(https?:|mailto:|tel:)/i.test(u)) { e.href = u; e.target = "_blank"; e.rel = "noopener noreferrer"; } }
      a.append(e); giro(n, e);
    });
    giro(src, out);
    for (let x; (x = out.querySelector("p ul,p ol,p p,p h2,p h3,p figure,p blockquote"));) { const g = x.closest("p") === x ? x.parentNode.closest("p") : x.closest("p"); g.replaceWith(...g.childNodes); }   // il browser a volte annida elenchi e paragrafi
    while (out.lastChild && out.lastChild.nodeName === "P" && !out.lastChild.textContent && out.childNodes.length > 1 && !out.lastChild.querySelector("br")) out.lastChild.remove();
    return out;
  }
  const serie = (ed) => { const c = pulisci(ed.innerHTML), t = c.textContent.trim(); return t || c.querySelector("figure") ? c.innerHTML : ""; };
  const FC = new Map();
  async function fileDi(id) { if (!FC.has(id)) FC.set(id, H.call("file", { fileId: id }).then(r => { const b = atob(r.file.b64), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return { nome: r.file.name, mime: r.file.mime, url: URL.createObjectURL(new Blob([u], { type: r.file.mime })) }; }).catch(e => { FC.delete(id); throw e; })); return FC.get(id); }
  const peso = (n) => n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " kB";
  async function scarica(a) { try { H.toast("Apro «" + a.nome + "»…"); const f = await fileDi(a.id), l = h("a", { href: f.url, target: "_blank", rel: "noopener" }); if (!/^(image|application\/pdf|text\/plain)/.test(f.mime)) l.download = a.nome; document.body.append(l); l.click(); l.remove(); } catch (e) { err(e); } }
  function figure(ed) {                                     // foto e file dentro il testo
    ed.querySelectorAll("figure[data-f]").forEach(f => {
      if (f.dataset.ok) return; const a = (P.a.allegati || []).find(x => x.id === f.dataset.f);
      f.contentEditable = "false"; f.dataset.ok = "1"; f.innerHTML = "";
      if (!a) { f.remove(); return; }
      if (/^image\//.test(a.mime)) { const im = h("img", { alt: a.nome }); f.className = "apn-fo"; f.append(h("span", { class: "apn-sp" }), im); fileDi(a.id).then(x => { im.src = x.url; f.querySelector(".apn-sp")?.remove(); }).catch(() => { f.textContent = "Foto non disponibile senza connessione"; }); im.onclick = () => scarica(a); }
      else { f.className = "apn-fi"; f.append(ic("file"), h("b", {}, a.nome), h("small", {}, peso(a.dim))); f.onclick = () => scarica(a); }
    });
  }

  /* ---------------- finestra */
  function finestra(titolo, ...k) { const o = h("div", { class: "apn-ov", role: "dialog", "aria-modal": "true", "aria-label": titolo, onclick: e => { if (e.target === o) o.remove(); } }, h("div", { class: "apn-dl" }, h("div", { class: "apn-dh" }, h("h2", {}, titolo), h("button", { type: "button", class: "apn-x", "aria-label": "Chiudi", onclick: () => o.remove() }, ic("x"))), ...k)); o.classList.add("apn"); document.body.append(o); const f = o.querySelector(".apn-dl input,.apn-dl .apn-b"); if (f) f.focus(); return o; }
  function chiedi(titolo, testo, si, rosso) { return new Promise(ok => { let r = false; const o = finestra(titolo, h("p", {}, testo), h("div", { class: "apn-az" }, h("button", { type: "button", class: "apn-b " + (rosso ? "ros" : "pri"), onclick: () => { r = true; o.remove(); } }, si), h("button", { type: "button", class: "apn-b", onclick: () => o.remove() }, "Annulla")));
    const ob = new MutationObserver(() => { if (!o.isConnected) { ob.disconnect(); ok(r); } }); ob.observe(document.body, { childList: true }); }); }
  /* menu a scelta come le proprietà di Notion */
  function scegli(anc, voci, val, fn, vuoto) {
    document.querySelectorAll(".apn-mn").forEach(x => x.remove());
    const m = h("div", { class: "apn apn-mn", role: "menu" }, voci.map(([v, t]) => h("button", { type: "button", role: "menuitemradio", "aria-checked": v === val ? "true" : "false", onclick: () => { via(); fn(v); } }, tag(v, t))), vuoto && val ? h("button", { type: "button", class: "apn-mv", onclick: () => { via(); fn(""); } }, "Togli il valore") : null);
    document.body.append(m); const r = anc.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + "px"; m.style.top = (r.bottom + m.offsetHeight + 8 > innerHeight ? Math.max(8, r.top - m.offsetHeight - 4) : r.bottom + 4) + "px";
    const fuori = (e) => { if (!m.contains(e.target)) via(); }, tasto = (e) => { if (e.key === "Escape") { via(); anc.focus(); } }, via = () => { m.remove(); document.removeEventListener("pointerdown", fuori, true); document.removeEventListener("keydown", tasto); };
    setTimeout(() => document.addEventListener("pointerdown", fuori, true), 0); document.addEventListener("keydown", tasto); m.querySelector("button")?.focus();
  }

  /* ================= elenco ================= */
  async function carica(forza) { if (!D || forza) D = await H.call("appunti_list"); return D; }
  async function render(b, id) {
    box = b; await chiudiPagina();
    b.innerHTML = ""; b.classList.add("apn");
    if (id) { apri(id); return; }
    if (D) elenco(); else b.append(h("p", { class: "apn-att" }, h("span", { class: "apn-sp" }), "Apro gli appunti…"));
    try { const prima = JSON.stringify(D); await carica(true); if (box === b && !P && b.isConnected && JSON.stringify(D) !== prima) elenco(); } catch (e) { if (!D) { b.innerHTML = ""; b.append(h("p", { class: "apn-att" }, e.message)); } }
  }
  const lista = () => { const v = q.toLowerCase(); let L = (vista === "miei" ? D.miei : D.direttivo).filter(x => (!cat || x.categoria === cat) && (!stato || x.stato === stato) && (!v || (x.titolo + " " + x.estratto + " " + x.autore).toLowerCase().includes(v)));
    if (ord.k) { const pr = { Alto: 1, Medio: 2, Basso: 3, "": 4 }, st = { Nuovo: 1, "In progress": 2, Fatto: 3 }, val = (x) => ord.k === "priorita" ? pr[x.priorita] : ord.k === "stato" ? st[x.stato] : String(x[ord.k] || (ord.v > 0 ? "￿" : "")).toLowerCase(); L = L.slice().sort((a, c) => (val(a) > val(c) ? 1 : val(a) < val(c) ? -1 : 0) * ord.v); } return L; };
  function elenco() {
    const b = box; b.innerHTML = "";
    const cerca = h("input", { type: "search", class: "apn-q", placeholder: "Cerca", value: q, "aria-label": "Cerca negli appunti" }); cerca.oninput = () => { q = cerca.value.trim(); corpo(); };
    const tb = h("div", { class: "apn-lista" }), conta = (k) => (vista === "miei" ? D.miei : D.direttivo).filter(x => !k || x.categoria === k).length;
    const st = h("button", { type: "button", class: "apn-f" + (stato ? " on" : ""), onclick: () => scegli(st, STATI, stato, v => { stato = v; elenco(); }, true) }, ic("stato", 15), stato || "Status");
    b.append(h("div", { class: "apn-testa" },
        h("div", { class: "apn-seg", role: "tablist" }, [["miei", "I miei appunti", D.miei.length], ["direttivo", "Direttivo", D.direttivo.length]].map(([k, l, n]) => h("button", { type: "button", role: "tab", "aria-selected": vista === k ? "true" : "false", "data-v": k, onclick: () => { vista = k; elenco(); } }, l, h("em", {}, n)))),
        h("button", { type: "button", class: "apn-b pri", id: "apn-nuovo", onclick: () => vaiA("nuovo") }, ic("piu"), "Nuovo appunto")),
      h("div", { class: "apn-filtri" }, h("div", { class: "apn-ch", role: "group", "aria-label": "Categoria" }, [["", "Tutti"], ...CAT.map(c => [c[0], c[0]])].map(([k, l]) => h("button", { type: "button", class: "apn-c", "aria-pressed": cat === k ? "true" : "false", "data-c": k, onclick: () => { cat = k; elenco(); } }, l, h("em", {}, conta(k))))),
        st, h("label", { class: "apn-ql" }, ic("cerca", 16), cerca)), tb);
    const corpo = () => {
      tb.innerHTML = ""; const L = lista(), dir = vista === "direttivo";
      if (!L.length) { tb.append(h("div", { class: "apn-nulla" }, ic("pag", 30), h("b", {}, q || cat || stato ? "Nessun appunto con questi filtri" : dir ? "Nessun appunto pubblicato" : "Il tuo spazio è vuoto"), h("p", {}, q || cat || stato ? "Cambia i filtri o la ricerca." : dir ? "Qui compaiono le pagine che i componenti pubblicano al Direttivo." : "Segna idee, problemi e cose da fare. Le pagine le vedi solo tu finché non le pubblichi."))); return; }
      const cl = [["titolo", "Nome", "pag"], ["stato", "Status", "stato"], ["inizio", "Data inizio", "data"], ["fine", "Data fine", "data"], ["priorita", "Priorità", "prio"], ["categoria", "Categoria", "cat"]].concat(dir ? [["autore", "Autore", "user"]] : []);
      tb.append(h("div", { class: "apn-tw" }, h("table", { class: "apn-tb" + (dir ? " dir" : "") }, h("thead", {}, h("tr", {}, cl.map(([k, l, i]) => h("th", { "aria-sort": ord.k === k ? (ord.v > 0 ? "ascending" : "descending") : null }, h("button", { type: "button", onclick: () => { ord = ord.k === k ? (ord.v > 0 ? { k, v: -1 } : { k: "", v: 1 }) : { k, v: 1 }; corpo(); } }, ic(i, 15), l, ord.k === k ? h("i", {}, ord.v > 0 ? "↑" : "↓") : null))))),
        h("tbody", {}, L.map(x => {
          const cel = (k, voci, vuoto) => { const td = h("td", { class: "c-" + k, "data-l": { stato: "Status", priorita: "Priorità", categoria: "Categoria" }[k] }), p = () => { td.innerHTML = ""; const t = x[k] ? tag(x[k], TONO[k][x[k]]) : h("span", { class: "apn-vuoto" }, "—");
              td.append(x.mio ? h("button", { type: "button", class: "apn-ce", "aria-label": td.dataset.l + ": " + (x[k] || "vuoto") + ". Cambia", onclick: e => { e.stopPropagation(); scegli(e.currentTarget, voci, x[k], async v => { const old = x[k]; x[k] = v; p(); try { const r = await H.call("appunto_salva", { id: x.id, campi: { [k]: v } }); x.ver = r.appunto.ver; } catch (e2) { x[k] = old; p(); err(e2); } }, vuoto); } }, t) : t); }; p(); return td; };
          const scad = x.fine && x.stato !== "Fatto" && x.fine < oggi();
          return h("tr", { "data-id": x.id, onclick: () => vaiA(x.id) }, h("td", { class: "c-nome" }, h("button", { type: "button", class: "apn-nm" }, ic("pag", 17), h("span", {}, h("b", {}, x.titolo || "Senza titolo"), x.pubblicato && !dir ? h("em", { class: "apn-se" }, "Direttivo") : null, (x.inoltri || []).length ? h("em", { class: "apn-se" }, x.inoltri.length === 1 ? (x.inoltri[0].tavolo === "Direttivo" ? "Inoltrato al Direttivo" : "Tavolo " + x.inoltri[0].nome) : "Inoltrato a " + x.inoltri.length) : null))),
            cel("stato", STATI), h("td", { class: "c-inizio", "data-l": "Inizio" }, dIt(x.inizio) || "—"), h("td", { class: "c-fine" + (scad ? " scad" : ""), "data-l": "Fine" }, dIt(x.fine) || "—"), cel("priorita", PRIO, true), cel("categoria", CAT), dir ? h("td", { class: "c-autore", "data-l": "Autore" }, x.mio ? "Tu" : x.autore) : null); })))));
      if (!dir) tb.append(h("button", { type: "button", class: "apn-agg", onclick: () => vaiA("nuovo") }, ic("piu", 16), "Nuova pagina"));
    };
    corpo();
    b.append(h("p", { class: "apn-nota" }, vista === "miei" ? "Le pagine sono personali. Nelle app le vedi solo tu finché non le pubblichi al Direttivo o le inoltri al Direttivo o a un Tavolo; restano nell'archivio Google del Comitato, quindi non scriverci dati riservati." : "Pagine pubblicate dai componenti. Le modifica solo chi le ha scritte."));
  }
  function vaiA(id) { if (H.vai) H.vai(id); else render(box, id); }

  /* ================= pagina ================= */
  async function apri(id) {
    const b = box, nuovo = id === "nuovo"; b.innerHTML = "";
    let a;
    if (nuovo) a = { id: "", mio: true, titolo: "", stato: "Nuovo", inizio: oggi(), fine: "", priorita: "", categoria: cat || "Idee/Proposte", testo: "", allegati: [], inoltri: [], pubblicato: "", ver: 0 };
    else { b.append(h("p", { class: "apn-att" }, h("span", { class: "apn-sp" }), "Apro la pagina…")); try { a = (await H.call("appunto_leggi", { id })).appunto; } catch (e) { b.innerHTML = ""; b.append(torna(), h("p", { class: "apn-att" }, e.message)); return; } if (box !== b || !b.isConnected) return; }
    P = { a, camp: {}, t: 0, corso: null, token: Math.random().toString(36).slice(2) + Date.now().toString(36), stato: "" };
    const z = !nuovo && bz.get(id); if (z && a.mio) { if (z.ver === a.ver) { Object.assign(a, z.campi); P.camp = z.campi; } else H.toast("C'era una modifica non inviata, ma la pagina è cambiata nel frattempo: vedi l'ultima versione salvata.", "warn"); bz.set(id, null); }
    pagina(); if (Object.keys(P.camp).length) salvaTra(300);
  }
  const torna = () => h("button", { type: "button", class: "apn-b tr", id: "apn-torna", onclick: () => vaiA(null) }, ic("back"), "Appunti");
  function segna(k, v) { P.a[k] = v; P.camp[k] = v; salvaTra(900); }
  function salvaTra(ms) { clearTimeout(P.t); indica("Modifiche da salvare…"); const p = P; P.t = setTimeout(() => salva(p), ms); }
  function indica(t, ko) { const s = box && box.querySelector(".apn-sv"); if (s) { s.textContent = t; s.classList.toggle("ko", !!ko); } }
  async function salva(p) {
    clearTimeout(p.t); if (p.corso) { await p.corso; }
    if (!Object.keys(p.camp).length) return true;
    const campi = p.camp; p.camp = {};
    if (!p.a.id) Object.assign(campi, { stato: p.a.stato, inizio: p.a.inizio, categoria: p.a.categoria }, campi);
    if (P === p) indica("Salvataggio…");
    let ok = false;
    p.corso = (async () => { try {
      const r = await H.call("appunto_salva", p.a.id ? { id: p.a.id, ver: p.a.ver, campi } : { campi, token: p.token }); const nuovo = !p.a.id;
      p.a.ver = r.appunto.ver; p.a.id = r.appunto.id; p.a.aggiornato = r.appunto.aggiornato; p.err = null; bz.set(p.a.id, null); ok = true; if (nuovo && P === p && H.fissa) H.fissa(p.a.id);
      if (P === p) indica(Object.keys(p.camp).length ? "Modifiche da salvare…" : "Salvato");
    } catch (e) { p.camp = Object.assign(campi, p.camp); p.err = e; if (p.a.id) bz.set(p.a.id, { ver: p.a.ver, campi: p.camp }); if (P === p) { indica("Non salvato: " + e.message, true); if (!/modificato da un altro|dopo|troppo lungo|prima della data|non valid/.test(e.message)) { p.t = setTimeout(() => salva(p), 15000); } } } })();
    await p.corso; p.corso = null; return ok;
  }
  async function chiudiPagina() { const p = P; if (!p) return; P = null; clearTimeout(p.t); document.querySelectorAll(".apn-mn,.apn-ov").forEach(x => x.remove()); if (Object.keys(p.camp).length || p.corso) { const ok = await salva(p); if (!ok && p.err) err(p.err); D = null; } else D = null; }
  async function conId() { if (!P.a.id && !Object.keys(P.camp).length) P.camp.titolo = P.a.titolo; const ok = await salva(P); if (!ok || !P.a.id) throw P.err || new Error("Pagina non ancora salvata: controlla la connessione."); return P.a.id; }
  function pagina() {
    const a = P.a, b = box, mio = a.mio; b.innerHTML = "";
    const tit = h("textarea", { class: "apn-tit", rows: "1", placeholder: "Senza titolo", maxlength: "200", "aria-label": "Titolo", readonly: !mio }); tit.value = a.titolo;
    const alt = () => { tit.style.height = "auto"; tit.style.height = tit.scrollHeight + "px"; };
    tit.oninput = () => { tit.value = tit.value.replace(/\n/g, " "); alt(); segna("titolo", tit.value); }; tit.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); ed.focus(); } };
    const prop = (i, l, v) => h("div", { class: "apn-pr" }, h("span", { class: "apn-pl" }, ic(i, 16), l), h("div", { class: "apn-pv" }, v));
    const sel = (k, voci, vuoto) => { const s = h("div", {}), p = () => { s.innerHTML = ""; s.append(mio ? h("button", { type: "button", class: "apn-ce", "data-p": k, onclick: e => scegli(e.currentTarget, voci, a[k], v => { segna(k, v); p(); }, vuoto) }, tag(a[k], TONO[k][a[k]])) : tag(a[k], TONO[k][a[k]])); }; p(); return s; };
    const dt = (k) => mio ? h("input", { type: "date", class: "apn-da", value: a[k] || "", "data-p": k, "aria-label": k === "inizio" ? "Data inizio" : "Data fine", onchange: e => { const v = e.target.value; if (k === "fine" && v && a.inizio && v < a.inizio || k === "inizio" && v && a.fine && v > a.fine) { H.toast("La data di fine non può essere prima dell'inizio.", "warn"); e.target.value = a[k] || ""; return; } segna(k, v); } }) : h("span", {}, dIt(a[k]) || h("span", { class: "apn-vuoto" }, "Vuoto"));
    const ed = h("div", { class: "apn-ed", id: "apn-testo", contenteditable: mio ? "true" : "false", role: "textbox", "aria-multiline": "true", "aria-label": "Testo della pagina", "data-ph": mio ? "Scrivi qui. Con «#» fai un titolo, con «-» un elenco, con «[]» una lista di cose da fare." : "Pagina senza testo" });
    ed.append(...pulisci(a.testo).childNodes);
    const input = h("input", { type: "file", multiple: true, hidden: true }), carica = (acc) => { input.accept = acc; input.value = ""; ricordaPunto(); input.click(); };
    input.onchange = () => aggiungi([...input.files], ed);
    let punto = null; const ricordaPunto = () => { const s = getSelection(); punto = s.rangeCount && ed.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; };
    ed.addEventListener("blur", ricordaPunto); P.punto = () => punto;
    const cmd = (c, v) => { ed.focus(); document.execCommand(c, false, v); cambia(); };
    const barra = mio ? h("div", { class: "apn-ba", role: "toolbar", "aria-label": "Formato del testo" }, [["T", "Titolo", () => blocco("h2")], ["t", "Sottotitolo", () => blocco("h3")], ["B", "Grassetto", () => cmd("bold")], ["I", "Corsivo", () => cmd("italic")]].map(([l, t, f]) => h("button", { type: "button", title: t, "aria-label": t, class: "f-" + l, onmousedown: e => e.preventDefault(), onclick: f }, l)),
      [["punti", "Elenco", () => cmd("insertUnorderedList")], ["num", "Elenco numerato", () => cmd("insertOrderedList")], ["ck", "Cose da fare", () => { cmd("insertUnorderedList"); const u = suSel("ul"); if (u) { u.classList.toggle("apn-ck"); cambia(); } }]].map(([i, t, f]) => h("button", { type: "button", title: t, "aria-label": t, onmousedown: e => e.preventDefault(), onclick: f }, ic(i, 17))),
      h("i"), h("button", { type: "button", class: "l", id: "apn-foto", onmousedown: e => e.preventDefault(), onclick: () => carica("image/*") }, ic("foto", 17), "Foto"), h("button", { type: "button", class: "l", id: "apn-file", onmousedown: e => e.preventDefault(), onclick: () => carica("") }, ic("file", 17), "File o documento")) : null;
    const suSel = (s) => { let n = getSelection().anchorNode; if (n && n.nodeType === 3) n = n.parentNode; const x = n && n.closest && n.closest(s); return x && ed.contains(x) ? x : null; };
    const blocco = (t) => { ed.focus(); const x = suSel(t); document.execCommand("formatBlock", false, x ? "p" : t); cambia(); };
    const cambia = () => { P.a.testo = P.camp.testo = serie(ed); ed.classList.toggle("vuoto", !P.a.testo); salvaTra(1000); };
    if (mio) {
      try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) { }
      ed.onfocus = () => { if (!ed.firstChild) { const v = h("p", {}, h("br")); ed.append(v); const g = document.createRange(); g.setStart(v, 0); const z = getSelection(); z.removeAllRanges(); z.addRange(g); } };
      ed.oninput = (e) => {
        if (e.inputType === "insertText" && e.data === " ") {           // scorciatoie come Notion, all'inizio della riga
          const s = getSelection(), n = s.anchorNode; if (n && n.nodeType === 3 && !suSel("li")) { const pre = n.nodeValue.slice(0, s.anchorOffset).replace(/\u00a0/g, " "), m = { "# ": "h2", "## ": "h3", "### ": "h3", "- ": "ul", "* ": "ul", "1. ": "ol", "[] ": "ck", "[ ] ": "ck", "> ": "blockquote" }[pre];
            if (m && !n.previousSibling) { n.nodeValue = n.nodeValue.slice(pre.length); if (!n.nodeValue && n.parentNode !== ed && !n.parentNode.querySelector("br")) n.parentNode.append(document.createElement("br")); if (m === "ul" || m === "ck") { document.execCommand("insertUnorderedList"); if (m === "ck") { const u = suSel("ul"); if (u) u.className = "apn-ck"; } } else if (m === "ol") document.execCommand("insertOrderedList"); else document.execCommand("formatBlock", false, m); } } }
        if (e.inputType === "insertParagraph") { const li = suSel("ul.apn-ck > li"); if (li && li.dataset.c && !li.textContent.trim()) li.removeAttribute("data-c"); if (!suSel("li") && suSel("h2,h3,blockquote") && !suSel("h2,h3,blockquote").textContent.trim()) document.execCommand("formatBlock", false, "p"); }
        cambia(); };
      ed.onpaste = (e) => { const f = [...(e.clipboardData.files || [])]; e.preventDefault(); if (f.length) { ricordaPunto(); aggiungi(f, ed); return; } const ht = e.clipboardData.getData("text/html"), tx = e.clipboardData.getData("text/plain"); if (ht) { const c = pulisci(ht); c.querySelectorAll("figure").forEach(x => x.remove()); document.execCommand("insertHTML", false, c.innerHTML); } else document.execCommand("insertText", false, tx); };
      ed.ondragover = (e) => { if ([...e.dataTransfer.types].includes("Files")) e.preventDefault(); }; ed.ondrop = (e) => { if (e.dataTransfer.files.length) { e.preventDefault(); punto = null; aggiungi([...e.dataTransfer.files], ed); } };
    }
    ed.addEventListener("click", (e) => { const li = e.target.closest("ul.apn-ck > li"); if (mio && li && e.clientX < li.getBoundingClientRect().left + 24) { if (li.dataset.c) li.removeAttribute("data-c"); else li.dataset.c = "1"; cambia(); return; } const l = e.target.closest("a[href]"); if (l) { e.preventDefault(); window.open(l.href, "_blank", "noopener"); } });
    ed.classList.toggle("vuoto", !a.testo); P.ed = ed; P.cambia = cambia;
    const coord = H.puoInoltrare && H.puoInoltrare(), inol = h("div", { class: "apn-in" }); (a.inoltri || []).forEach(i => inol.append(h("div", {}, ic("inoltra", 15), h("span", {}, i.tavolo === "Direttivo" ? "" : "Tavolo ", h("b", {}, i.nome), " · ", String(i.t || "").slice(0, 10)), i.tavolo === "Direttivo" && i.stato === "Da valutare" ? null : tag(i.stato, TONO.esito[i.stato]), h("em", { class: "apn-od" }, riunione(i)), i.risposta ? h("p", {}, i.risposta) : null)));
    const sch = h("div", { class: "apn-al" });
    P.allegati = () => { sch.innerHTML = ""; const L = P.a.allegati || []; if (!L.length) return; sch.append(h("h3", {}, "Allegati · " + L.length), h("div", { class: "apn-all" }, L.map(x => h("div", {}, h("button", { type: "button", class: "apn-an", onclick: () => scarica(x) }, ic(/^image/.test(x.mime) ? "foto" : "file"), h("span", {}, h("b", {}, x.nome), h("small", {}, peso(x.dim)))), mio ? h("button", { type: "button", class: "apn-x", "aria-label": "Togli " + x.nome, onclick: async () => { if (!await chiedi("Togliere l'allegato?", "«" + x.nome + "» si elimina dalla pagina e dall'archivio.", "Togli", true)) return; try { const r = await H.call("appunto_togli", { id: a.id, file: x.id }); P.a.allegati = r.appunto.allegati; ed.querySelectorAll('figure[data-f="' + x.id + '"]').forEach(f => f.remove()); P.allegati(); cambia(); } catch (e) { err(e); } } }, ic("x", 16)) : null)))); };
    b.append(h("div", { class: "apn-pt" }, torna(), h("span", { class: "apn-sv", role: "status" }, a.id ? (mio ? "Salvato" : "Sola lettura") : ""), h("span", { class: "apn-sx" }),
        mio ? h("button", { type: "button", class: "apn-b" + (a.pubblicato ? " att" : ""), id: "apn-pub", onclick: pubblica }, ic("pub"), h("span", {}, a.pubblicato ? "Pubblicato al Direttivo" : "Pubblica al Direttivo")) : null,
        mio || coord ? h("button", { type: "button", class: "apn-b pri", id: "apn-ino", onclick: inoltra }, ic("inoltra"), h("span", {}, "Inoltra")) : null,
        mio ? h("button", { type: "button", class: "apn-b q", id: "apn-del", "aria-label": "Elimina la pagina", title: "Elimina la pagina", onclick: elimina }, ic("cest")) : null),
      h("article", { class: "apn-pg" }, tit, h("div", { class: "apn-prs" }, mio ? null : prop("user", "Autore", a.autore), prop("stato", "Status", sel("stato", STATI)), prop("data", "Data inizio", dt("inizio")), prop("data", "Data fine", dt("fine")), prop("prio", "Priorità", sel("priorita", PRIO, true)), prop("cat", "Categoria", sel("categoria", CAT))),
        (a.inoltri || []).length ? inol : null, barra, ed, sch, input));
    figure(ed); P.allegati(); requestAnimationFrame(alt); if (!a.id) tit.focus();
  }
  /* foto (ridotte) e file: vanno nell'archivio e compaiono nel punto del testo in cui si stava scrivendo */
  async function aggiungi(files, ed) {
    if (!files.length) return; const p = P, att = h("div", { class: "apn-up", role: "status" }, h("span", { class: "apn-sp" }), h("span", {}, "")); ed.after(att);
    try { for (let i = 0; i < files.length; i++) {
      let f = files[i]; att.lastChild.textContent = "Carico «" + f.name + "»" + (files.length > 1 ? " (" + (i + 1) + " di " + files.length + ")" : "") + "…";
      const id = await conId(); if (P !== p) return;
      let x = { name: f.name, mime: f.type || "application/octet-stream", blob: f };
      if (/^image\/(jpeg|png|webp|heic|heif)/.test(f.type)) { try { x = await riduci(f); } catch (e) { } }
      if (x.blob.size > 15 * 1048576) { H.toast("«" + f.name + "» supera i 15 MB.", "warn"); continue; }
      const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = ko; r.readAsDataURL(x.blob); });
      const r = await H.call("appunto_allega", { id, file: { name: x.name, mime: x.mime, b64 } }, 240000); p.a.allegati = r.appunto.allegati; if (P !== p) return;
      const fg = h("figure", { "data-f": r.allegato.id }), dopo = h("p", {}, h("br")), pt = p.punto && p.punto(); let blk = null;
      if (pt && ed.contains(pt.startContainer)) { blk = pt.startContainer; while (blk && blk.parentNode !== ed) blk = blk.parentNode; }
      if (blk) blk.after(fg, dopo); else ed.append(fg, dopo);
      figure(ed); p.cambia(); p.allegati();
    } } catch (e) { err(e); } finally { att.remove(); }
  }
  async function riduci(f) { const u = URL.createObjectURL(f); try { const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = u; }), k = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)); if (k === 1 && f.size < 700000) return { name: f.name, mime: f.type, blob: f };
    const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const bl = await new Promise(ok => c.toBlob(ok, "image/jpeg", .85)); return { name: f.name.replace(/\.\w+$/, "") + ".jpg", mime: "image/jpeg", blob: bl }; } finally { URL.revokeObjectURL(u); } }
  async function pubblica() {
    const p = P, a = p.a, si = !a.pubblicato;
    if (!a.titolo.trim()) { H.toast("Scrivi il titolo prima di pubblicare.", "warn"); return; }
    if (!await chiedi(si ? "Pubblicare al Direttivo?" : "Togliere dal Direttivo?", si ? "La pagina, con testo e allegati, diventa visibile a tutti i componenti nella scheda «Direttivo» degli Appunti. La modifichi solo tu." : "La pagina torna visibile solo a te.", si ? "Pubblica" : "Rendi personale")) return;
    try { const id = await conId(), r = await H.call("appunto_pubblica", { id, pubblica: si }); if (P !== p) return; a.pubblicato = r.appunto.pubblicato; H.toast(si ? "Pubblicato al Direttivo." : "La pagina è di nuovo personale.", "ok"); pagina(); } catch (e) { err(e); }
  }
  async function inoltra() {
    const p = P, a = p.a; if (!a.titolo.trim()) { H.toast("Scrivi il titolo prima di inoltrare.", "warn"); return; }
    let T; try { T = (await carica(true)).tavoli; } catch (e) { err(e); return; } if (P !== p) return;
    /* 2.15 si può inoltrare di nuovo dopo la riunione che l'ha discusso, o se il Tavolo l'ha già chiuso */
    const gia = new Map((a.inoltri || []).filter(i => i.seduta ? i.seduta.data >= oggi() : ["Da valutare", "Presa in carico"].includes(i.stato)).map(i => [i.tavolo, i]));
    const nota = h("textarea", { rows: "2", maxlength: "300", id: "apn-nota", placeholder: "Cosa chiedi (facoltativo)" }), ok = h("button", { type: "button", class: "apn-b pri", id: "apn-inv", disabled: true }, "Inoltra");
    const dove = [{ id: "Direttivo", nome: "Consiglio Direttivo", materia: "Lo leggono tutti i componenti", logo: lgM("logoDirettivo") }, ...T];
    const L = h("div", { class: "apn-tv" }, dove.map(t => { const g = gia.get(t.id), c = h("input", { type: "checkbox", value: t.id, disabled: !!g, onchange: () => { ok.disabled = !L.querySelector("input:checked"); } }); return h("label", { class: g ? "gia" : "" }, c, t.logo || (t.id !== "Direttivo" && lgM("logoTavoli")) ? h("img", { src: t.logo || lgM("logoTavoli"), alt: "" }) : h("span", { class: "apn-lg" }, t.id === "Direttivo" ? "CD" : t.nome.slice(0, 1)), h("span", {}, h("b", {}, t.nome), h("small", {}, g ? "Già inoltrato. " + riunione(g) : t.materia))); }));
    const o = finestra("Inoltra l'appunto", h("p", {}, "Chi lo riceve lo legge subito, con i suoi allegati. Entra da solo nell'ordine del giorno della prossima convocazione, che lo allega in PDF."), L,
      h("p", { class: "apn-nota" }, "Se lo inoltri a un Tavolo lo leggono anche aderenti, volontari ed esterni che vi partecipano, dall'App Cittadino. L'appunto diventa visibile a tutto il Direttivo: togli prima i dati personali dei cittadini."), h("label", { class: "apn-lb" }, "Messaggio", nota), h("div", { class: "apn-az" }, ok, h("button", { type: "button", class: "apn-b", onclick: () => o.remove() }, "Annulla")));
    ok.onclick = async () => { ok.disabled = true; ok.textContent = "Inoltro…"; try { const id = await conId(), r = await H.call("appunto_inoltra", { id, tavoli: [...L.querySelectorAll("input:checked")].map(x => x.value), nota: nota.value.trim() }); o.remove(); H.toast("Inoltrato: " + r.tavoli.join(", ") + ".", "ok"); if (H.inoltrato) H.inoltrato(); if (P !== p) return; a.inoltri = r.appunto.inoltri; a.pubblicato = r.appunto.pubblicato; pagina(); } catch (e) { ok.disabled = false; ok.textContent = "Inoltra"; err(e); } };
  }
  async function elimina() {
    const p = P, a = p.a; if (!await chiedi("Eliminare la pagina?", "Si eliminano anche gli allegati" + ((a.inoltri || []).length ? " e la proposta sparisce dai Tavoli che l'hanno ricevuta" : "") + ". Non si può annullare.", "Elimina", true)) return;
    try { clearTimeout(p.t); p.camp = {}; if (p.corso) await p.corso; p.camp = {}; if (a.id) await H.call("appunto_elimina", { id: a.id }); bz.set(a.id, null); P = null; D = null; H.toast("Pagina eliminata.", "ok"); vaiA(null); } catch (e) { err(e); }
  }

  const lgM = (k) => { try { return (typeof MARCHIO !== "undefined" ? MARCHIO : M)[k] || ""; } catch (e) { return ""; } };      // 2.16 loghi dal marchio dell'archivio
  /* 2.15 dove si discute l'appunto: riunione già convocata o prossima convocazione */
  const riunione = (i) => i.seduta ? (i.seduta.data < oggi() ? "Discusso nella riunione n. " : "All'ordine del giorno della riunione n. ") + i.seduta.numero + " del " + dIt(i.seduta.data) + "." : ["Da valutare", "Presa in carico"].includes(i.stato) ? "Entra nella prossima convocazione." : "";
  /* appunti allegati a una convocazione: copia PDF e file, come sono stati inviati. Usato nelle pagine delle riunioni delle due app. */
  function allegatiSeduta(s) {
    const L = s.appunti || []; if (!L.length) return null;
    return h("section", { class: "apn apn-sed" }, h("h3", {}, "Allegati alla convocazione · " + L.length), L.map(x => h("div", { class: "apn-sd", "data-sa": x.id }, h("div", { class: "apn-sh" }, ic("pag"), h("span", {}, h("b", {}, x.titolo), h("small", {}, "Appunto di " + x.autore + " · " + x.id))),
      h("div", { class: "apn-sf" }, x.pdf ? h("button", { type: "button", class: "apn-b s pri", onclick: () => scarica({ id: x.pdf, nome: x.nome || x.titolo + ".pdf" }) }, "Leggi il PDF") : h("button", { type: "button", class: "apn-b s pri", onclick: () => vaiA(x.id) }, "Apri l'appunto"), (x.files || []).map(a => h("button", { type: "button", class: "apn-b s", onclick: () => scarica(a) }, ic("file", 14), a.nome))))));
  }

  /* ================= «Proposte Direttivo» nella pagina del Tavolo ================= */
  function perTavolo(t, guida, dopo) {
    const L = t.appunti || [], S = h("section", { class: "apn apn-tvs", id: "tv-appunti" }, h("h3", {}, "Proposte Direttivo · " + L.length));
    if (!L.length) S.append(h("p", { class: "apn-nota" }, "Nessuna proposta. I componenti le inoltrano dagli Appunti con «Inoltra»."));
    const esito = async (x, stato) => { let nota = ""; if (stato === "Non accolta") { nota = prompt("Motivo (lo riceve " + x.autore + "):", ""); if (nota === null) return; } try { await H.call("appunto_esito", { tavolo: t.id, id: x.id, stato, nota }); H.toast("Proposta: " + stato.toLowerCase() + ".", "ok"); dopo(); } catch (e) { err(e); } };
    L.forEach(x => S.append(h("div", { class: "apn-prp" }, h("button", { type: "button", class: "apn-po", "data-app": x.id, onclick: () => vaiA(x.id) }, ic("pag"), h("span", {}, h("b", {}, x.titolo), h("small", {}, x.autore + (x.da !== x.autore ? ", inoltrata da " + x.da : "") + " · " + String(x.t || "").slice(0, 10)), riunione(x) ? h("small", { class: "apn-od" }, riunione(x)) : null, x.nota ? h("small", { class: "n" }, "«" + x.nota + "»") : null, x.risposta ? h("small", { class: "n" }, "Risposta: " + x.risposta) : null)),
      h("div", { class: "apn-pa" }, tag(x.categoria, TONO.categoria[x.categoria]), tag(x.stato, TONO.esito[x.stato]), guida && x.stato === "Da valutare" ? [h("button", { type: "button", class: "apn-b pri s", "data-prendi-app": x.id, onclick: () => esito(x, "Presa in carico") }, "Prendi in carico"), h("button", { type: "button", class: "apn-b s", onclick: () => esito(x, "Non accolta") }, "Non accogliere")] : guida && x.stato === "Presa in carico" ? h("button", { type: "button", class: "apn-b s", onclick: () => esito(x, "Conclusa") }, "Segna conclusa") : null))));
    return S;
  }
  window.addEventListener("pagehide", () => { if (P && P.a.id && Object.keys(P.camp).length) bz.set(P.a.id, { ver: P.a.ver, campi: P.camp }); });
  return { init: (o) => { H = o; }, render, perTavolo, allegatiSeduta, chiudi: chiudiPagina, aperta: () => !!(P && box && box.isConnected), mostra: () => !!(box && box.isConnected), scorda: () => { D = null; } };
})();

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
  return { dati, daPagina, fotoIn, htmlCap, htmlScheda, docx, pdf, nome, rev, zip };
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
   Il programma ospite passa o = { id, archivio, arch(dati) → archivio con chi legge, allega(voce) facoltativo (2.28: usa il file come allegato del progetto), scegli facoltativo (testo: si apre per scegliere un file), file(dati) → archivio con il lasciapassare, toast, dire, pdf(elemento, byte) } */
const PRGARCH = (function () {
  const h = (tag, a, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n.startsWith("on")) e[n] = v; else if (n === "class") e.className = v; else e.setAttribute(n, v === true ? "" : v); } k.flat(Infinity).forEach(x => { if (x != null && x !== false && x !== "") e.append(x.nodeType ? x : document.createTextNode(String(x))); }); return e; };
  const G = "application/vnd.google-apps.", CART = G + "folder", DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const IC = { cart: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', back: '<path d="m15 6-6 6 6 6"/>', next: '<path d="m9 6 6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', cerca: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', griglia: '<rect x="4" y="4" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.500" cy="6" r="1"/><circle cx="4.500" cy="12" r="1"/><circle cx="4.500" cy="18" r="1"/>', agg: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>', su: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', graf: '<path d="M20 11.500 12 19.500a5 5 0 0 1-7-7l8-8a3.500 3.500 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>', giu: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', fuori: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>' };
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
    const fi = h("input", { type: "file", id: "arc-fi", multiple: true, hidden: true, onchange: () => { const F = [...fi.files]; fi.value = ""; carica(F); } }), bc = h("button", { type: "button", class: "prj-b pri arc-up", id: "arc-up", onclick: () => fi.click() }, ic("su", 17), h("span", {}, "Aggiungi file")), ag = () => !!(o.archivio.ag && !o.scegli);
    const barra = h("div", { class: "arc-ba" }, br, h("div", { class: "arc-st" }, h("label", { class: "arc-q" }, ic("cerca", 16), q), bv, ba, ag() ? bc : null, fi)), box = h("div", { class: "prj-dl arc-dl" }, h("div", { class: "prj-dh" }, h("h2", {}, o.scegli || "Archivio del progetto"), h("button", { type: "button", class: "prj-x", "aria-label": "Chiudi", onclick: () => via() }, ic("x", 20))), barra, corpo, pie);
    if (ag()) { box.addEventListener("dragover", e => { if (![...e.dataTransfer.types].includes("Files")) return; e.preventDefault(); corpo.classList.toggle("arc-dr", dove() >= 0); }); box.addEventListener("dragleave", e => { if (!box.contains(e.relatedTarget)) corpo.classList.remove("arc-dr"); }); box.addEventListener("drop", e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); corpo.classList.remove("arc-dr"); carica([...e.dataTransfer.files]); }); }
    const ov = h("div", { class: "prj prj-ov arc-ov", role: "dialog", "aria-modal": "true", "aria-label": "Archivio del progetto", onclick: e => { if (e.target === ov) via(); } }, box);
    const tasto = (e) => { if (e.key === "Escape") { e.stopPropagation(); aperto ? torna() : via(); } else if (aperto && (e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.nodeName !== "INPUT") { e.preventDefault(); scorri(e.key === "ArrowRight" ? 1 : -1); } };
    const via = ov.via = () => { if (oss) oss.disconnect(); giro++; ov.remove(); document.removeEventListener("keydown", tasto, true); if (W && W.ov === ov) W = null; if (prima && prima.isConnected) prima.focus({ preventScroll: true }); };
    const piede = () => { const F = (s.L || []).filter(v => v.m !== CART).length, m = Math.max(0, Math.round((Date.now() - s.t) / 60000)); pie.textContent = !s.L ? "" : F + (F === 1 ? " file" : " file") + " · aggiornato " + (m < 1 ? "adesso" : m === 1 ? "un minuto fa" : m + " minuti fa") + (s.tagliato ? " · sono troppi: qui se ne vede solo una parte" : ""); };
    const radici = () => figli(s, -1), sola = () => { const R = radici(); return R.length === 1 && R[0].m === CART ? R[0] : null; }, vai = (k) => { qui = k; cerca = q.value = ""; aperto = null; disegna(); corpo.scrollTop = 0; };
    const percorso = (k) => { const P = []; for (let v = s.L[k]; v; v = s.L[v.p]) P.unshift(v); return P; };
    /* 2.28 file nuovi: vanno nella cartella aperta, uno alla volta; un doppione prende «(2)», non si sovrascrive nulla */
    const dove = () => !aperto && !cerca && s.L && qui >= 0 && s.L[qui] && s.L[qui].m === CART ? qui : -1;
    let inCorso = false;
    async function carica(F) {
      if (!F.length || inCorso) return; const k = dove(); if (k < 0) { o.toast(s.L ? "Apri prima la cartella dove metterli." : "Aspetta che si apra l'elenco.", "warn"); return; }
      const cart = s.L[k], no = []; let ok = 0; inCorso = true; bc.disabled = true; bc.classList.add("occ");
      for (let i = 0; i < F.length; i++) { const f = F[i]; pie.textContent = "Aggiungo " + (F.length > 1 ? (i + 1) + " di " + F.length + ": " : "") + f.name + "…";
        try { if (f.size > 15 * 1048576) throw new Error("«" + f.name + "» supera i 15 MB: mettilo da Google Drive."); if (!f.size) throw new Error("«" + f.name + "» è vuoto.");
          const b64 = await new Promise((si, ko) => { const r = new FileReader(); r.onload = () => si(String(r.result).split(",")[1]); r.onerror = () => ko(new Error("«" + f.name + "» non si legge.")); r.readAsDataURL(f); }), d = { id: o.id, fa: "carica", cartella: cart.i, token: (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "x" + Math.random()), file: { name: f.name, b64 } };
          try { await o.arch(d); } catch (e) { if (!/rete|connessione|tempo|risponde/i.test(e.message)) throw e; await new Promise(r => setTimeout(r, 1500)); await o.arch(d); } ok++; }
        catch (e) { no.push(o.dire(e)); } }
      inCorso = false; bc.disabled = false; bc.classList.remove("occ"); if (ok) try { await elenco(s, true); } catch (e) { } piede();
      if (ok) o.toast(ok === 1 ? "File aggiunto in «" + cart.n + "»." : ok + " file aggiunti in «" + cart.n + "».", "ok"); if (no.length) { const L = h("p", { class: "prj-al arc-er", role: "alert" }, no.join(" ")); corpo.querySelectorAll(".arc-er").forEach(e => e.remove()); corpo.prepend(L); corpo.scrollTop = 0; }
    }
    function disegna() {
      if (oss) oss.disconnect(); giro++; box.classList.remove("arc-vd"); bv.replaceChildren(ic(vista === "lista" ? "griglia" : "lista")); bv.title = vista === "lista" ? "Vedi le miniature grandi" : "Vedi come elenco"; bv.setAttribute("aria-label", bv.title);
      if (!s.L) { corpo.replaceChildren(h("div", { class: "arc-gr" }, Array.from({ length: 8 }, () => h("div", { class: "arc-sk" })))); return; }
      const rad = sola(); if (qui === -1 && rad) qui = rad.k; const P = qui >= 0 ? percorso(qui) : []; br.replaceChildren(...(rad ? [] : [passo("Tutto", -1, qui === -1)]), ...P.flatMap((v, i) => [i || !rad ? ic("next", 13) : "", passo(v.n, v.k, i === P.length - 1)]).filter(Boolean));
      const Q = cerca ? cerca.toLowerCase().split(/\s+/) : null, V = Q ? s.L.filter(v => v.p !== -1 || v.m !== CART).filter(v => Q.every(x => v.n.toLowerCase().includes(x))).sort((a, b) => a.n.localeCompare(b.n, "it", { numeric: true })).slice(0, 300) : figli(s, qui); s.V = V.filter(v => v.m !== CART);
      oss = osserva(s, corpo); const giu = vista === "lista", el = V.map(v => voce(v, giu, Q));
      corpo.replaceChildren(...(s.persi.length && qui === (rad ? rad.k : -1) ? [h("p", { class: "prj-al" }, "Non si apre più: " + s.persi.join(", ") + ". Il collegamento va controllato.")] : []), V.length ? h("div", { class: giu ? "arc-li" : "arc-gr", role: "list" }, el) : h("p", { class: "prj-no arc-vu" }, Q ? "Nessun file con questo nome." : s.persi.length && !s.L.length ? "" : ag() ? "Questa cartella è vuota: aggiungi il primo file." : "Questa cartella è vuota.")); bc.disabled = inCorso || dove() < 0; bc.title = dove() < 0 ? "Apri prima la cartella dove metterli" : "Aggiungi file in «" + s.L[qui].n + "»"; el.forEach(e => { const m = e.querySelector("[data-mini]"); if (m && !m.querySelector("img")) oss.observe(m); }); piede();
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
      corpo.replaceChildren(h("div", { class: "arc-te" }, h("button", { type: "button", class: "prj-b tr", id: "arc-torna", onclick: torna }, ic("back"), "File"), h("b", { title: v.n }, v.n), h("span", {}, P(-1, "File precedente"), P(1, "File successivo"))), zona, sc || o.allega ? h("div", { class: "arc-az" }, o.allega && !/shortcut$/.test(v.m) ? h("button", { type: "button", class: "prj-b pri", id: "arc-al", onclick: () => { via(); o.allega(v); } }, ic("graf", 16), h("span", {}, o.scegli ? "Usa questo file" : "Allega al progetto")) : null, !sc ? null : /shortcut$/.test(v.m) ? null : sg, !sc ? null : h("a", { class: "prj-b", href: lk + v.i + (v.m.indexOf(G) === 0 ? "" : "/view"), target: "_blank", rel: "noopener" }, ic("fuori", 16), h("span", {}, "Apri in Drive"))) : "");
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
  const IC = { fase: '<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>', persone: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.9c2.2.7 3.5 2.5 3.5 5.1"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', luogo: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', data: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', ok: '<path d="m5 12 4.5 4.5L19 7"/>', dir: '<path d="M4 20h16M5 20V9l7-5 7 5v11M9 20v-6h6v6"/>', pag: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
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
          p.autore ? prop("idea", "Proposto da", p.autore) : null, p.scrivono && !chiuso ? prop("penna", "Scrivono", h("span", { class: "prj-sv" }, p.scrivono.length ? p.scrivono.map((x, i) => [i ? ", " : "", x.nome, x.come === "Delega" ? h("small", {}, " (delega)") : ""]) : h("em", { class: "prj-ro" }, "Il Tavolo non ha un Referente")), (pu.delega === undefined ? pu.rel : pu.delega) ? btn("Scegli chi scrive", "q", delega, { id: "prj-delega" }) : null) : null,
          p.ospiti && (p.ospiti.length || pu.gestisci && !chiuso) ? prop("persone", "Esterni", h("span", { class: "prj-sv" }, p.ospiti.length ? p.ospiti.map((x, i) => [i ? ", " : "", x.nome, x.tipo === "Associazione" ? h("small", {}, " (associazione)") : ""]) : h("em", { class: "prj-ro" }, "Nessuno invitato solo qui")), pu.gestisci && !chiuso ? btn(p.ospiti.length ? "Gestisci" : "Invita", "q", ospiti, { id: "prj-ospiti" }) : null) : null, prop("luogo", "Dove", [val(p.valori.luogo), p.zona].filter(Boolean).join(" · ") || "—"),
          appr ? prop("dir", "Approvato", dIt(appr.data) + (appr.verbale ? ", verbale n. " + appr.verbale : "") + (appr.esito === "Approvato con modifiche" ? ", con modifiche" : "")) : null,
          idx < 2 && idx >= 0 ? prop("ok", "Scheda", barra(p.parti, 7, p.parti + (p.parti === 1 ? " parte pronta su 7" : " parti pronte su 7"))) : p.cose ? prop("ok", "Avanzamento", barra(p.fatte, p.cose, p.fatte + (p.fatte === 1 ? " cosa fatta su " : " cose fatte su ") + p.cose)) : null,
          prop("pag", "Numero", p.id)),
        avvisi(), passo(), archivio(), cose(), schedaP(), relazione(), allegati(), appunti(), diario()));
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
    else if (n.tipo === "manda") out.push(chiamata("sc", "👉", K, n.testo, "La scheda è completa.", pu.gestisci ? btn("Manda al Direttivo", "pri", async e => { const b = e.currentTarget; if (await chiedi("Mandare la scheda al Direttivo?", mancanoAll() + "La scheda e gli allegati si bloccano finché il Direttivo non decide. Coordinatori e Segretario ricevono un avviso.", "Manda")) occupa(b, () => fai("manda", {}, "Scheda mandata al Direttivo.")); }, { id: "prj-manda" }) : null));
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
  /* 2.27 esterni e associazioni invitati in questo progetto; che cosa vedono in più lo decide chi guida il Tavolo */
  const OV = [["file", "File del progetto", "L'archivio su Google Drive"], ["odg", "Ordine del giorno", "Punti, allegati e collegamento video delle riunioni"], ["appunti", "Appunti del Tavolo", "Li legge e ne propone di nuovi"], ["progetti", "Altri progetti del Tavolo", "In sola lettura"]];
  async function ospiti() {
    const p = P; let r; try { r = await H.fai("ospiti_elenco", { id: p.id }, T.id); } catch (e) { err(e); return; } if (P !== p) return;
    const k = (x) => x.tipo + "|" + x.rif, S = new Map(p.ospiti.map(x => [k(x), { tipo: x.tipo, rif: x.rif, nome: x.nome, vede: { ...(x.vede || {}) } }])), L = r.ospitabili.slice(); p.ospiti.forEach(x => { if (!L.some(y => k(y) === k(x))) L.unshift({ ...x, nota: "Già nel Tavolo o senza tessera" }); });
    const q = h("input", { type: "search", id: "prj-oq", placeholder: "Cerca una persona o un'associazione", "aria-label": "Cerca una persona o un'associazione", oninput: () => dis() }), li = h("div", { class: "prj-pe prj-osl" });
    const dis = () => { const t = q.value.trim().toLowerCase(), V = L.filter(x => !t || (x.nome + " " + (x.nota || "")).toLowerCase().includes(t)).sort((a, b) => (S.has(k(b)) - S.has(k(a)))); li.replaceChildren(...V.slice(0, 60).map(x => { const o = S.get(k(x));
      return h("div", { class: "prj-os" }, h("label", {}, av(x.nome, true), h("span", {}, h("b", {}, x.nome), h("small", {}, [x.tipo === "Associazione" ? "Associazione" : "", x.nota].filter(Boolean).join(" · "))), h("input", { type: "checkbox", "data-osp": x.rif, checked: !!o, onchange: e => { if (e.target.checked) S.set(k(x), { tipo: x.tipo, rif: x.rif, nome: x.nome, vede: {} }); else S.delete(k(x)); const f = x.rif; dis(); const n = li.querySelector('[data-osp="' + f + '"]'); if (n) n.focus(); } })),
        o && r.visibilita ? h("div", { class: "prj-ov2", role: "group", "aria-label": "Che cosa vede in più " + x.nome }, h("small", {}, "Può vedere anche:"), OV.map(([c, l, d]) => h("label", { title: d }, h("input", { type: "checkbox", "data-vede": c, checked: !!o.vede[c], onchange: e => { if (e.target.checked) o.vede[c] = 1; else delete o.vede[c]; } }), l))) : null); }), V.length ? "" : h("p", { class: "prj-no" }, L.length ? "Nessun risultato." : "Nessun esterno registrato: li aggiungono i Coordinatori nel Gestionale, in «Partecipanti esterni» e «Associazioni».")); };
    dis();
    const o = finestra("Esterni del progetto", h("p", {}, "Chi inviti qui vede solo questo progetto con i suoi appunti, le date delle riunioni e i resoconti del Tavolo. Chi fa già parte del Tavolo non va invitato."), h("div", { class: "prj-cp" }, q), li,
      h("p", { class: "prj-so" }, r.visibilita ? "Per far scrivere scheda e relazione a una persona usa poi «Scegli chi scrive»." : "Che cosa vedono in più lo decidono il Referente e il vice del Tavolo o i Coordinatori."),
      h("div", { class: "prj-az" }, btn("Salva", "pri", e => occupa(e.currentTarget, async () => { const z = await fai("ospiti", { ospiti: [...S.values()].map(x => ({ tipo: x.tipo, rif: x.rif, vede: x.vede })) }); o.via(); H.toast((z.senza || []).length ? "Salvato. Avvisa tu " + z.senza.join(", ") + ": manca un indirizzo e-mail." : "Salvato.", "ok"); }), { id: "prj-osok" }), btn("Annulla", "", () => o.via())));
  }
  function delega() {
    const L = P.delegabili || [], k = (x) => x.tipo + "|" + (x.rif || x.nome), D = new Set((P.delegati || []).map(k)), pe = h("div", { class: "prj-pe" }, L.map((x, i) => h("label", {}, av(x.nome, true), h("span", {}, h("b", {}, x.nome), h("small", {}, x.nota)), h("input", { type: "checkbox", value: i, checked: D.has(k(x)) }))));
    const o = finestra("Chi scrive in questo progetto?", h("p", {}, P.puo.rel ? "Scegli chi può compilare la scheda e scrivere la relazione insieme al Referente e al vice. Vale solo per questo progetto." : "Scegli quali esterni possono compilare la scheda e scrivere la relazione. Aderenti, volontari e Direttivo li sceglie il Referente del Tavolo."), L.length ? pe : h("p", { class: "prj-no" }, P.puo.rel ? "Nel Tavolo non ci sono altre persone da scegliere." : "Nessun esterno partecipa al progetto: prima invitalo."), h("p", { class: "prj-so" }, "Per le associazioni si scelgono le singole persone. Word e PDF restano al Referente e al vice."),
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
    const o = finestra("Nuovo appunto", h("div", { class: "prj-cp" }, h("label", { for: "prj-at" }, "Titolo"), t), h("div", { class: "prj-cp" }, h("label", { for: "prj-ax" }, "Testo"), h("small", {}, "Per un elenco comincia le righe con «-»"), x), bf, inp, li, h("p", { class: "prj-so" }, "Lo leggono le persone del Tavolo, il Direttivo e gli esterni del progetto" + (H.appunto ? "; lo ritrovi anche nei tuoi Appunti" : "") + ". Non scrivere dati di altri cittadini né dati sulla salute; nelle foto evita volti e targhe."),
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
    const d = RELPROG.daPagina(testo + tabAll(p, testo), p, { foto, marchio: A.marchio }); if (A.logo) try { d.logo = await perDoc(A.logo, 500, true); } catch (e) { }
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
  /* ---------------- 2.28 allegati del progetto da presentare: elenco numerato, un file per voce; una voce senza file è «da preparare» */
  const VEDE = /^(image\/(jpeg|png|webp)|application\/pdf)$/, pesoA = (n) => !n ? "" : n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB";
  const xh = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const mancanoAll = () => { const L = (P.allegati || []).filter(x => !x.file); return L.length ? (L.length === 1 ? "Manca ancora un allegato: " : "Mancano ancora " + L.length + " allegati: ") + L.map(x => "«" + x.titolo + "»").join(", ") + ". " : ""; };
  /* nella relazione in Word e PDF l'elenco si aggiunge da solo, se chi scrive non ha già fatto un capitolo «Allegati» */
  const tabAll = (p, testo) => { const L = (p.allegati || []).filter(x => x.file); return !L.length || /<h2>\s*(\d+(\.\d+)*[.)]?\s*)?allegati\s*<\/h2>/i.test(testo) ? "" : "<h2>Allegati</h2><table><tr><th>N.</th><th>Documento</th><th>Note</th></tr>" + L.map((x) => "<tr><td>" + (p.allegati.indexOf(x) + 1) + "</td><td>" + xh(x.titolo) + "</td><td>" + xh(x.nota) + "</td></tr>").join("") + "</table>"; };
  function allegati() {
    const p = P, L = p.allegati, sc = p.allScrivi; if (!L || (!L.length && !sc)) return null; const con = L.filter(x => x.file).length;
    const apriA = (x) => async (e) => occupa(e.currentTarget, async () => { const im = /^image\//.test(x.file.mime), ve = VEDE.test(x.file.mime), f = await H.file(p.id, x.file.id, T.id, ve); if (!ve) { scarica(x.file.nome, daB64(f.b64), x.file.mime); return; } if (im) { const o = finestra(x.titolo, h("img", { class: "prj-alf", alt: x.titolo, src: "data:" + x.file.mime + ";base64," + f.b64 })); o.classList.add("prj-pvo"); } else { const by = daB64(f.b64), doc = await apriPdf(by.slice()); let z = () => { }; const el = h("div", { class: "prj-pv", tabindex: "0", "aria-label": x.titolo }), o = finestra(x.titolo, h("div", { class: "prj-pz" }, h("small", {}, doc.numPages + (doc.numPages === 1 ? " pagina" : " pagine")), tastiZoom(d => z(d))), el); o.classList.add("prj-pvo"); z = await paginePdf(el, doc); } });
    return sezione("prj-all", "Allegati da presentare",
      h("p", { class: "prj-so" }, sc ? "I documenti che accompagnano il progetto quando si presenta: planimetrie, foto, preventivi, autorizzazioni. I file di lavoro restano nell'archivio Drive." : p.fase === "Decisione" ? "Bloccati: il Direttivo decide su questi documenti." : "I documenti che accompagnano il progetto quando si presenta."),
      L.length ? h("ol", { class: "prj-cd prj-aa" }, L.map((x, i) => h("li", { "data-a": x.id, class: x.file ? "" : "man" }, h("span", { class: "prj-an", "aria-label": "Allegato " + (i + 1) }, i + 1), h("div", { class: "t" }, x.file && (VEDE.test(x.file.mime) || p.allScarica) ? h("button", { type: "button", class: "prj-tx", title: VEDE.test(x.file.mime) ? "Apri" : "Scarica", onclick: apriA(x) }, x.titolo) : h("span", {}, x.titolo),
        h("small", {}, x.nota ? h("span", { class: "nt" }, x.nota) : null, x.file ? [x.file.nome, pesoA(x.file.dim), x.visto ? "visto dal Direttivo" : ""].filter(Boolean).join(" · ") : null)), x.file ? null : h("em", { class: "prj-dp" }, "Da preparare"), sc && !(x.visto && p.fase === "In corso") ? h("button", { type: "button", class: "prj-x s", "aria-label": "Modifica l'allegato " + (i + 1) + ", " + x.titolo, title: "Modifica", onclick: () => formAll(x) }, ic("penna", 16)) : null))) : null,
      sc ? h("button", { type: "button", class: "prj-ag", id: "prj-alln", onclick: () => formAll() }, ic("piu", 16), "Aggiungi un allegato") : null,
      con && p.allScarica && typeof RELPROG !== "undefined" && RELPROG.zip ? h("div", { class: "prj-az" }, btn("Scarica tutto insieme", "", e => occupa(e.currentTarget, () => fascicolo(p)), { id: "prj-allz" })) : null);
  }
  /* fascicolo: la relazione allegata alla scheda (ultima revisione, PDF) e gli allegati numerati, in un solo file ZIP */
  async function fascicolo(p) {
    const Z = {}, no = [], pul = (s) => s.replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, "_").trim().slice(0, 90), r = p.puo.rel ? (p.relazioni || []).filter(x => x.mime === "application/pdf").sort((a, b) => b.rev - a.rev)[0] : null; let i = 0;
    if (r) try { Z["00 - Relazione di progetto.pdf"] = daB64((await H.file(p.id, r.id, T.id)).b64); } catch (e) { no.push("Relazione"); }
    for (const x of p.allegati) { i++; if (!x.file) continue; const est = (x.file.nome.match(/\.[a-z0-9]{2,5}$/i) || [""])[0]; try { Z[String(i).padStart(2, "0") + " - " + pul(x.titolo) + est] = daB64((await H.file(p.id, x.file.id, T.id)).b64); } catch (e) { no.push(x.titolo); } }
    if (!Object.keys(Z).length) throw new Error("Nessun file da scaricare."); scarica(pul(p.id + " - " + p.titolo) + ".zip", RELPROG.zip(Z), "application/zip"); if (no.length) H.toast("Non si aprono e mancano nel file: " + no.join(", ") + ".", "warn");
  }
  const senzaEst = (n) => n.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").trim();
  function formAll(x, da) {
    x = x || {}; let nuovo = da || null; const p = P, i = (p.allegati || []).findIndex(y => y.id === x.id), tok = "a" + Date.now() + Math.random().toString(36).slice(2), ti = h("input", { type: "text", id: "prj-alt", maxlength: 160, value: x.titolo || (da && da.drive ? senzaEst(da.drive.n) : ""), placeholder: "Per esempio: Planimetria della piazza" }), no = h("textarea", { id: "prj-alnt", rows: 2, maxlength: 600 }); no.value = (da && da.nota) || x.nota || ""; if (da && da.titolo) ti.value = da.titolo;
    const st = h("div", { class: "prj-als", role: "status" }), vedi = () => { const f = nuovo ? (nuovo.drive ? { nome: nuovo.drive.n, come: "Dall'archivio Drive: si allega una copia" } : { nome: nuovo.file.name, come: "Dal dispositivo · " + pesoA(nuovo.file.dim) }) : x.file ? { nome: x.file.nome, come: pesoA(x.file.dim) } : null; st.replaceChildren(f ? h("div", {}, h("b", {}, f.nome), h("small", {}, f.come)) : h("small", {}, "Nessun file: resta «Da preparare».")); };
    const inp = h("input", { type: "file", id: "prj-alf", hidden: true, onchange: async () => { const f = inp.files[0]; inp.value = ""; if (!f) return; await occupa(bd, async () => { if (/^image\/(?!vnd)/.test(f.type)) { const q = await prepara(f); nuovo = { file: Object.assign(q, { dim: Math.round(q.b64.length * 3 / 4) }) }; } else { if (f.size > 10 * 1048576) throw new Error("File troppo grande: massimo 10 MB."); nuovo = { file: { name: f.name, dim: f.size, b64: inB64(new Uint8Array(await f.arrayBuffer())) } }; } if (!ti.value.trim()) ti.value = senzaEst(f.name); vedi(); }); } });
    const bd = btn([ic("file", 17), "Dal dispositivo"], "", () => inp.click(), { id: "prj-ald" }), dr = p.archivio && p.archivio.v.length && H.arch && (p.archivio.sc || p.puo.nomina) ? btn([h("span", { "aria-hidden": "true" }, "🗂️"), "Dall'archivio Drive"], "", () => { const t = ti.value.trim(), n = no.value.trim(); o.via(); PRGARCH.apri(Object.assign(arcO(), { scegli: "Scegli il file da allegare", allega: (v) => formAll(x, { drive: v, titolo: t || "", nota: n }) })); }, { id: "prj-alr" }) : null;
    const sposta = (d) => btn(d < 0 ? "Sposta su" : "Sposta giù", "", e => occupa(e.currentTarget, async () => { await fai("allegato", { fa: "sposta", voce: x.id, di: d }); o.via(); }));
    const o = finestra(x.id ? "Allegato " + (i + 1) : "Nuovo allegato", h("div", { class: "prj-cp" }, h("label", { for: "prj-alt" }, "Che documento è?"), ti), h("div", { class: "prj-cp" }, h("b", { class: "lb" }, "File"), h("small", {}, "PDF, foto, Word, Excel, disegni DWG o DXF. Massimo 10 MB."), st, h("div", { class: "prj-gr" }, bd, dr), inp), h("div", { class: "prj-cp" }, h("label", { for: "prj-alnt" }, "Nota"), h("small", {}, "Facoltativa: compare nell'elenco degli allegati"), no),
      h("p", { class: "prj-so" }, "Gli allegati li vede chi vede il progetto, esterni invitati compresi. Controlla che non ci siano dati di altri cittadini, volti o targhe."),
      h("div", { class: "prj-az" }, btn(x.id ? "Salva" : "Aggiungi", "pri", e => occupa(e.currentTarget, async () => { if (!ti.value.trim()) { ti.focus(); throw new Error("Scrivi che documento è."); } await fai("allegato", { fa: "salva", voce: x.id, titolo: ti.value.trim(), nota: no.value.trim(), token: tok + (nuovo ? "f" : ""), drive: nuovo && nuovo.drive ? nuovo.drive.i : undefined, file: nuovo && nuovo.file ? { name: nuovo.file.name, b64: nuovo.file.b64 } : undefined }, x.id ? "Allegato salvato." : "Allegato aggiunto."); o.via(); }), { id: "prj-alo" }), x.id && i > 0 ? sposta(-1) : null, x.id && i < p.allegati.length - 1 ? sposta(1) : null,
        x.id ? btn("Togli", "ros", async e => { const b = e.currentTarget; o.via(); if (await chiedi("Togliere questo allegato?", "«" + x.titolo + "»" + (x.file ? ". La copia resta 30 giorni nel cestino di Drive; l'eventuale originale nell'archivio non cambia." : ""), "Togli")) occupa(b, () => fai("allegato", { fa: "togli", voce: x.id }, "Allegato tolto.")); }, { id: "prj-alx" }) : null)); vedi();
  }
  /* ---------------- 2.24 archivio del progetto: file di Google Drive (finestra in archivio.js) */
  const arcO = () => { const p = P, t = T; return { id: p.id, archivio: p.archivio, arch: (d) => H.arch(d, t.id), file: (d) => H.archFile(d), allega: p.allScrivi && (p.archivio && p.archivio.sc || p.puo.nomina) ? (v) => formAll(null, { drive: v }) : null, toast: H.toast, dire, pdf: async (el, bytes, pronto) => { const doc = await apriPdf(bytes); let scala = () => { }; pronto(); el.before(h("div", { class: "prj-pz arc-pz" }, h("small", {}, doc.numPages + (doc.numPages === 1 ? " pagina" : " pagine")), tastiZoom(d => scala(d)))); scala = await paginePdf(el, doc); } }; };
  function archivio() {
    const p = P, a = p.archivio; if (!a || !H.arch) return null; const no = p.puo.nomina, chiuso = ["Concluso", "Non approvato"].includes(p.fase); if (!a.v.length && !no) return null;
    if (!a.v.length) return chiuso ? null : h("button", { type: "button", class: "prj-rc prj-arn", id: "prj-arcc", onclick: gestisciArc }, h("span", { class: "prj-e", "aria-hidden": "true" }, "🗂️"), h("span", {}, h("b", {}, "Collega una cartella di Google Drive"), h("small", {}, "Da qui il Tavolo consulta i file e ne aggiunge, senza account Google.")), ic("next", 17));
    return h("div", { class: "prj-arr" }, h("button", { type: "button", class: "prj-rc", id: "prj-arc", onclick: () => PRGARCH.apri(arcO()) }, h("span", { class: "prj-e", "aria-hidden": "true" }, "🗂️"), h("span", {}, h("b", {}, "Archivio del progetto"), h("small", {}, (a.ag ? "Consulta e aggiungi file · " : "Consulta i file · ") + a.v.map(x => x.nome).join(", "))), ic("next", 17)), no ? btn("Gestisci", "", gestisciArc, { id: "prj-arcg" }) : null);
  }
  function gestisciArc() {
    const p = P, a = p.archivio, li = h("ul", { class: "prj-cd" }, a.v.map(x => h("li", {}, h("span", { class: "prj-e", "aria-hidden": "true" }, x.tipo === "file" ? "📄" : "📁"), h("div", { class: "t" }, h("span", {}, x.nome)), h("button", { type: "button", class: "prj-x s", "aria-label": "Scollega " + x.nome, onclick: async e => { const b = e.currentTarget; if (await chiedi("Scollegare «" + x.nome + "»?", "Il Tavolo non la vede più da qui. In Google Drive non cambia niente.", "Scollega")) occupa(b, async () => { await fai("archivio", { fa: "togli", voce: x.id }, "Scollegata."); o.via(); }); } }, ic("x", 15)))));
    const lk = h("input", { type: "text", id: "prj-al", inputmode: "url", autocomplete: "off", spellcheck: "false", placeholder: "https://drive.google.com/drive/folders/…", oninput: () => { es.replaceChildren(); bc.hidden = false; } }), es = h("div", { role: "status" }), sc = h("input", { type: "checkbox", id: "prj-asc", checked: a.sc, onchange: () => { if (a.v.length) occupa(null, async () => { await fai("archivio", { fa: "scarica", si: sc.checked }, sc.checked ? "Il Tavolo può scaricare i file." : "Il Tavolo può solo vedere i file."); }); } }), ag = h("input", { type: "checkbox", id: "prj-aag", checked: a.agOn !== false, onchange: () => { if (a.v.length) occupa(null, async () => { await fai("archivio", { fa: "aggiungi", si: ag.checked }, ag.checked ? "Il Tavolo può aggiungere file." : "Il Tavolo può solo consultare i file."); }); } });
    const bc = btn("Controlla", "pri", e => occupa(e.currentTarget, async () => {
      if (!lk.value.trim()) { lk.focus(); throw new Error("Incolla il link della cartella."); } const l = lk.value.trim(), r = await H.arch({ id: p.id, fa: "verifica", link: l }, T.id), n = r.persone.length; bc.hidden = true;
      es.replaceChildren(h("div", { class: "prj-call sc arc-ve" }, h("span", { class: "prj-e", "aria-hidden": "true" }, r.tipo === "file" ? "📄" : "📁"), h("div", {}, h("small", {}, r.tipo === "file" ? "File" : r.file + " file" + (r.cartelle ? ", " + r.cartelle + (r.cartelle === 1 ? " sottocartella" : " sottocartelle") : "") + (r.tagliato ? " (o più)" : "")), h("b", {}, r.nome), r.esempi.length && r.tipo !== "file" ? h("span", {}, r.esempi.join(", ") + (r.file > r.esempi.length ? "…" : "")) : null)),
        h("p", { class: "prj-al" }, "Potranno aprire tutti questi file: " + r.persone.join(", ") + (n ? ", " : "") + "i Coordinatori e il Segretario. Controlla che non ci siano dati personali di cittadini."),
        r.scrive === false ? h("p", { class: "prj-al" }, "Per ora questa cartella si può solo consultare: per aggiungere file dall'app va condivisa come «Editor» con " + (a.conto || "l'account del Comitato") + ".") : null,
        h("div", { class: "prj-az" }, btn("Collega", "pri", x => occupa(x.currentTarget, async () => { await fai("archivio", { fa: "collega", link: l, scarica: sc.checked, aggiungi: ag.checked }, "Collegata: il Tavolo la trova nel progetto."); o.via(); }), { id: "prj-aok" }), btn("Annulla", "", () => o.via()))); es.querySelector("#prj-aok").focus();
    }), { id: "prj-ack" });
    const o = finestra("Archivio del progetto", a.v.length ? li : null, h("div", { class: "prj-cp" }, h("label", { for: "prj-al" }, a.v.length ? "Aggiungi un'altra cartella o un file" : "Link della cartella o del file"), h("small", {}, "In Google Drive: tasto destro sulla cartella › Condividi › Copia link"), lk), a.conto ? h("p", { class: "prj-so" }, "Se la cartella non è di ", h("b", {}, a.conto), ", condividila con quell'account: «Editor» per aggiungere file dall'app, «Visualizzatore» solo per consultarli.") : null, h("label", { class: "prj-op" }, sc, h("span", {}, h("b", {}, "Il Tavolo può anche scaricare i file"), h("small", {}, "Se lo togli, i file si vedono soltanto nell'app"))), h("label", { class: "prj-op" }, ag, h("span", {}, h("b", {}, "Il Tavolo può anche aggiungere file"), h("small", {}, "Dall'app non si elimina e non si sostituisce nulla: quello si fa in Google Drive"))), h("div", { class: "prj-az" }, bc), es); lk.focus();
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
        h("p", { class: "prj-so" }, "Lo leggono le persone del Tavolo, il Direttivo e gli esterni del progetto. Non scrivere dati di altri cittadini né dati sulla salute; nelle foto evita volti e targhe.")); }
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
  /* 2.25 finestre e lettore usati anche dai Regolamenti: PDF a pagine, Word con solo testo e foto */
  async function vedi(titolo, bytes, mime) {
    if (mime === "application/pdf") { const doc = await apriPdf(bytes); let scala = () => { }; const el = h("div", { class: "prj-pv", tabindex: "0", "aria-label": titolo + ", " + doc.numPages + " pagine" }), o = finestra(titolo, h("div", { class: "prj-pz" }, h("small", {}, doc.numPages + (doc.numPages === 1 ? " pagina" : " pagine")), tastiZoom(d => scala(d))), el); o.classList.add("prj-pvo"); scala = await paginePdf(el, doc); return; }
    const r = await RELIMP.leggi(bytes.slice().buffer, true), c = RELPAG.pulisci(r.html), I = Object.fromEntries(r.foto.map(f => [f.k, f]));
    c.querySelectorAll("figure").forEach(f => { const y = I[f.getAttribute("data-f")]; if (!y) { f.remove(); return; } const im = h("img", { alt: "" }); im.src = URL.createObjectURL(new Blob([y.bytes], { type: y.mime })); im.onload = () => URL.revokeObjectURL(im.src); f.replaceChildren(im); });
    const o = finestra(titolo, h("div", { class: "prj-lg arc-tt", tabindex: "0" }, h("p", { class: "prj-so" }, "Solo il testo e le foto: l'impaginazione si vede scaricando il file."), [...c.childNodes])); o.classList.add("prj-pvo");
  }
  return { strumenti: { h, btn, ic, finestra, chiedi, occupa, vedi }, init: (o) => { H = o; }, render, chiudi: () => { RELPAG.chiudi(); PRGARCH.chiudi(); giro++; P = null; box = null; chiudiFinestre(); }, scorda: () => { PRGARCH.scorda(); for (const k in CH) delete CH[k]; }, comeFunziona };
})();
/* 2.25 – Regolamenti nei Documenti interni. Stesso file in Gestionale e App Direttivo.
   Regolamenti del Comune: si leggono. Regolamento interno: bozza → Direttivo → Assemblea → in vigore. Si scrive e si carica solo dal Gestionale (H.gest).
   H = { gest, scrive() → true se c'è l'editor (Gestionale su PC), api(azione, dati, ms), toast, editor(reg, b64, salva, dopo), verbali(organo) → [[id, testo]] } */
const REGOL = (function () {
  const { h, btn, ic, finestra, chiedi, occupa, vedi } = PROGETTI.strumenti;
  let H = {}, D = null, giro = 0;
  const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document", TONO = { "In vigore": "ok", Approvato: "ok", Bozza: "bz", "Al Direttivo": "vo", "All'Assemblea": "vo", Superato: "su" };
  const it = (d) => String(d || "").slice(0, 10).split("-").reverse().join("/"), oggi = () => new Date().toLocaleDateString("sv-SE"), domani = (d) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + 1); return x.toLocaleDateString("sv-SE"); };
  const byte = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const b64 = (f) => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => ko(new Error("Il file non si legge.")); r.readAsDataURL(f); });
  const chip = (t) => h("span", { class: "rgl-ch " + (TONO[t] || "") }, t === "Approvato" ? "Approvato, non ancora in vigore" : t);
  const interno = (x) => x.tipo === "interno", aperta = () => D.regolamenti.find(x => interno(x) && ["Bozza", "Al Direttivo", "All'Assemblea"].includes(x.stato)), vigente = () => D.regolamenti.find(x => interno(x) && x.stato === "In vigore");
  const prendi = (x, n) => H.api("reg_file", n == null ? { id: x.id } : { id: x.id, n }, 180000);
  const leggi = (x, b, n) => occupa(b, async () => { const f = await prendi(x, n); await vedi(x.titolo, byte(f.b64), f.mime); });
  const scarica = (x, b, n) => occupa(b, async () => { const f = await prendi(x, n), a = h("a", { href: URL.createObjectURL(new Blob([byte(f.b64)], { type: f.mime })), download: f.nome }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); });
  const leg = (t, fn, id) => btn(t, "", (e) => fn(e.currentTarget), id ? { id } : {});
  const campo = (l, x, n) => h("label", { class: "rgl-f" }, h("b", {}, l), x, n ? h("small", {}, n) : null);
  const voto = (v) => v ? h("p", { class: "rgl-v" }, h("b", {}, v.esito === "approvato" ? "Approvato" : "Non approvato"), " il " + it(v.data) + (v.prima ? "" : ": " + v.favorevoli + " favorevoli, " + v.contrari + " contrari, " + v.astenuti + " astenuti; " + v.presenti + " presenti su " + v.totale) + ". Verbale: " + v.verbale + ".") : null;

  async function render(box) {
    const g = ++giro; box.classList.add("prj", "rgl"); box.replaceChildren(h("h3", { class: "rgl-h" }, "Regolamenti"), h("p", { class: "rgl-n" }, "Caricamento…"));
    try { D = await H.api("reg_elenco"); } catch (e) { if (g === giro) box.replaceChildren(h("h3", { class: "rgl-h" }, "Regolamenti"), h("p", { class: "rgl-n" }, e.message)); return; }
    if (g === giro) disegna(box);
  }
  function disegna(box) {
    const R = D.regolamenti, com = R.filter(x => !interno(x) && x.stato !== "Superato"), ap = aperta(), vg = vigente(), fut = R.filter(x => interno(x) && x.stato === "Approvato"), ve = R.filter(x => x.stato === "Superato"), rif = () => render(box), guida = D.puo.guida && H.gest;
    box.replaceChildren(h("div", { class: "rgl-t" }, h("h3", { class: "rgl-h" }, "Regolamenti"), guida ? btn("Carica un regolamento", "pri", () => carica(rif), { id: "rgl-carica" }) : null),
      h("h4", {}, "Regolamento interno"),
      vg ? scheda(vg, rif, h("div", { class: "rgl-az" }, leg("Leggi", b => leggi(vg, b)), leg("Scarica", b => scarica(vg, b)), H.gest && D.puo.testo && !ap && !fut.length ? leg("Proponi una modifica", b => proponi(vg, b, rif), "rgl-proponi") : null, copiaB(vg, guida, rif), eliB(vg, rif))) : null, ...fut.map(x => scheda(x, rif, h("div", { class: "rgl-az" }, leg("Leggi", b => leggi(x, b)), leg("Scarica", b => scarica(x, b)), copiaB(x, guida, rif)))),
      ap ? lavoro(ap, rif) : !vg && !fut.length ? h("p", { class: "rgl-n" }, guida ? "Non c'è ancora. Carica la bozza: poi la votano il Direttivo e l'Assemblea." : "Non c'è ancora un Regolamento interno approvato.") : null,
      h("h4", {}, "Regolamenti del Comune"), h("p", { class: "rgl-n" }, "Sono atti del Comune: il Comitato li legge, non li modifica."),
      ...(com.length ? com.map(x => scheda(x, rif, h("div", { class: "rgl-az" }, leg("Leggi", b => leggi(x, b)), leg("Scarica", b => scarica(x, b)), guida ? leg("Carica il testo aggiornato", () => carica(rif, x)) : null, eliB(x, rif)))) : [h("p", { class: "rgl-n" }, guida ? "Nessuno. Carica il Regolamento dei Comitati Territoriali." : "Nessuno.")]),
      ve.length ? h("details", { class: "rgl-ve" }, h("summary", {}, "Testi non più in vigore (" + ve.length + ")"), ...ve.map(x => h("div", { class: "rgl-r" }, h("span", {}, x.titolo, h("small", {}, "in vigore dal " + it(x.dal) + (x.estremi ? " · " + x.estremi : ""))), leg("Leggi", b => leggi(x, b)), leg("Scarica", b => scarica(x, b))))) : null);
    [...box.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); });
  }
  const scheda = (x, rif, az) => h("article", { class: "rgl-c", "data-reg": x.id }, h("div", { class: "rgl-ct" }, h("b", {}, x.titolo), chip(x.stato)), h("p", { class: "rgl-m" }, [x.estremi, (x.stato === "Approvato" ? "In vigore dal " : "Dal ") + it(x.dal), interno(x) && x.rev > 1 ? "revisione " + x.rev : ""].filter(Boolean).join(" · ")), interno(x) && x.assemblea ? voto(x.assemblea) : null, x.copia ? h("p", { class: "rgl-v" }, "Copia inviata all'Assessorato il " + it(x.copia.data) + (x.copia.nota ? " (" + x.copia.nota + ")" : "") + ".") : null, interno(x) && !x.copia && H.gest && D.puo.guida ? h("p", { class: "rgl-av" }, "Manca la copia all'Assessorato competente (art. 15 del Regolamento comunale).") : null, az, interno(x) ? storia(x) : null);
  const copiaB = (x, guida, rif) => guida && !x.copia ? leg("Registra la copia inviata", () => copia(x, rif), "rgl-copia") : null;
  const eliB = (x, rif) => H.gest && D.puo.elimina && (!interno(x) || (x.stato === "Bozza" ? !x.passati.length : x.assemblea && x.assemblea.prima)) ? h("button", { type: "button", class: "rgl-el", onclick: async e => { const b = e.currentTarget; if (await chiedi("Eliminare «" + x.titolo + "»?", "Il file resta 30 giorni nel cestino di Google Drive.", "Elimina")) occupa(b, async () => { await H.api("reg_elimina", { id: x.id }); H.toast("Eliminato."); rif(); }); } }, "Elimina") : null;
  const storia = (x) => x.storico.length ? h("details", { class: "rgl-ve" }, h("summary", {}, "Passaggi"), h("ul", { class: "rgl-s" }, x.storico.slice().reverse().map(s => h("li", {}, s.cosa, h("small", {}, s.t + " · " + s.da)))), ...x.passati.map(p => h("div", { class: "rgl-r" }, h("span", {}, "Testo versione " + p.ver, h("small", {}, p.perche)), leg("Leggi", b => leggi(x, b, p.n)), leg("Scarica", b => scarica(x, b, p.n))))) : null;

  /* modifica aperta: a che punto è e che cosa si può fare adesso */
  function lavoro(x, rif) {
    const P = ["Bozza", "Al Direttivo", "All'Assemblea"], k = P.indexOf(x.stato), guida = H.gest && D.puo.guida, word = x.mime === DOCX;
    const passi = h("ol", { class: "rgl-p" }, ["Bozza", "Direttivo", "Assemblea", "In vigore"].map((t, i) => h("li", { class: i < k ? "si" : i === k ? "ora" : "", "aria-current": i === k ? "step" : null }, h("i", { "aria-hidden": "true" }, i < k ? "✓" : String(i + 1)), t)));
    const az = h("div", { class: "rgl-az" }), agg = (...b) => az.append(...b.filter(Boolean));
    if (!k && H.gest && D.puo.testo) {
      if (word && H.scrive()) agg(btn("Modifica su carta intestata", "pri", e => occupa(e.currentTarget, async () => { const f = await prendi(x); await H.editor(x, f.b64, async (d) => { const r = await H.api("reg_salva", { id: x.id, ver: d.ver, b64: d.b64, carta: d.tipo }, 240000); return r.regolamento; }, rif); }), { id: "rgl-scrivi" }));
      agg(leg(word ? "Sostituisci con un file Word" : "Carica la versione Word", b => sostituisci(x, b, rif), "rgl-sost"), guida ? btn("Porta al Direttivo", word && H.scrive() ? "" : "pri", () => presenta(x, rif), { id: "rgl-presenta" }) : null);
    }
    if (k > 0 && guida) agg(btn(k === 1 ? "Registra il voto del Direttivo" : "Registra il voto dell'Assemblea", "pri", () => esito(x, k === 2, rif), { id: "rgl-esito" }), leg("Riporta in bozza", () => indietro(x, rif), "rgl-bozza"));
    agg(leg("Leggi", b => leggi(x, b)), leg("Scarica", b => scarica(x, b)), eliB(x, rif));
    const nota = !k ? (H.gest ? D.puo.testo && word && !H.scrive() ? "Il testo si scrive dal Gestionale aperto sul computer." : D.puo.testo && !word ? "È un PDF: per modificarlo serve la versione Word." : "" : "Il testo si modifica dal Gestionale.") : k === 1 ? "Il testo è fermo in attesa del voto del Direttivo. Se approva, passa all'Assemblea." : "Il Direttivo ha approvato. Ora vota l'Assemblea, con almeno il 30% degli aderenti presenti (art. 8 del Regolamento comunale).";
    return h("article", { class: "rgl-c ap", "data-reg": x.id }, h("div", { class: "rgl-ct" }, h("b", {}, vigente() ? "Modifica in corso" : "Nuovo Regolamento interno"), chip(x.stato)), h("p", { class: "rgl-m" }, "Revisione " + x.rev + " · testo versione " + x.ver + " · aggiornato il " + x.aggiornato + " da " + x.agg_da), passi, x.riepilogo ? h("div", { class: "rgl-ri" }, h("b", {}, "Che cosa cambia"), h("p", {}, x.riepilogo)) : null, k > 0 ? voto(x.direttivo) : null, nota ? h("p", { class: "rgl-n" }, nota) : null, az, storia(x));
  }

  /* ---------------- finestre (solo Gestionale) */
  const data = (id, v, max) => h("input", { type: "date", id, value: v || "", max: max || null }), num = (id, v) => h("input", { type: "number", id, min: "0", step: "1", inputmode: "numeric", value: v == null ? "" : v }), txt = (id, v, ph) => h("input", { type: "text", id, maxlength: "200", value: v || "", placeholder: ph || "" });
  const verbale = (id, organo) => { const L = (H.verbali && H.verbali(organo)) || [], i = txt(id, "", "es. verbale n. 4 del 12/01/2027"); if (!L.length) return i; i.setAttribute("list", id + "-l"); return h("span", { class: "rgl-dl" }, i, h("datalist", { id: id + "-l" }, L.map(([k, t]) => h("option", { value: k + " – " + t })))); };
  const V = (id) => { const e = document.getElementById(id); return e ? e.value : ""; };
  const invia = (o, b, azione, dati, fatto, rif, ms) => occupa(b, async () => { const d = await dati(); if (!d) return; await H.api(azione, d, ms || 90000); o.via(); H.toast(fatto); rif(); });
  function carica(rif, vecchio) {
    let tipo = vecchio ? "comunale" : "interno", gia = false; const ap = aperta(), corpo = h("div", { class: "rgl-g" }), fi = h("input", { type: "file", id: "rgl-file", accept: ".docx,.pdf,application/pdf," + DOCX });
    const scelta = (n, L, v, fn) => h("div", { class: "rgl-sc", role: "radiogroup", "aria-label": n }, L.map(([k, t, s]) => h("label", {}, h("input", { type: "radio", name: "rgl-" + n, value: k, checked: k === v, onchange: () => fn(k) }), h("span", {}, h("b", {}, t), h("small", {}, s)))));
    const dis = () => { const c = tipo === "comunale"; corpo.replaceChildren(...[
      c ? campo("Titolo", txt("rgl-tit", vecchio ? vecchio.titolo : D.regolamenti.some(x => !interno(x)) ? "" : "Regolamento per l'articolazione dei Comitati Territoriali"), "Con lo stesso titolo, il testo con la data più recente prende il posto di quello prima.") : scelta("stato", [["no", "È da approvare", "Una bozza o una proposta: la votano il Direttivo e poi l'Assemblea"], ["si", "È già approvato", "L'Assemblea l'ha già votato: diventa il testo in vigore"]], gia ? "si" : "no", k => { gia = k === "si"; dis(); }),
      c ? campo("Delibera", txt("rgl-est", "", "es. Delibera C.C. n. 7 del 6 marzo 2025")) : null, !c && gia ? campo("Approvato dall'Assemblea il", data("rgl-ass", "", oggi())) : null, !c && gia ? campo("Verbale dell'Assemblea", verbale("rgl-vb", "assemblea")) : null, c || gia ? campo("In vigore dal", data("rgl-dal")) : null,
      !c && !gia && ap ? h("p", { class: "rgl-av" }, "C'è già una modifica aperta (" + ap.id + "): per cambiare il testo usa «Sostituisci con un file Word» nella sua scheda.") : null, !c && !gia ? campo("Che cosa cambia", h("textarea", { id: "rgl-rie", rows: "3", maxlength: "3000", placeholder: "Facoltativo adesso, serve per portarlo al Direttivo" })) : null].filter(Boolean)); };
    const o = finestra(vecchio ? "Carica il testo aggiornato" : "Carica un regolamento", vecchio ? "" : scelta("tipo", [["interno", "Regolamento interno", "Lo scrive il Direttivo e lo approva l'Assemblea"], ["comunale", "Regolamento del Comune", "Per esempio quello dei Comitati Territoriali. Solo da leggere"]], tipo, k => { tipo = k; dis(); }), corpo, campo("File", fi, "Word (.docx) o PDF, massimo 20 MB. Per modificare il testo qui serve il Word."),
      h("div", { class: "prj-az" }, btn("Carica", "pri", e => invia(o, e.currentTarget, "reg_carica", async () => { const f = fi.files[0]; if (!f) throw new Error("Scegli il file."); if (f.size > 20 * 1048576) throw new Error("File troppo grande: massimo 20 MB."); return { tipo, approvato: tipo === "interno" && gia, titolo: V("rgl-tit"), estremi: V("rgl-est"), dal: V("rgl-dal"), data: V("rgl-ass"), verbale: V("rgl-vb"), riepilogo: V("rgl-rie"), file: { name: f.name, b64: await b64(f) } }; }, "Regolamento caricato.", rif, 240000), { id: "rgl-ok" }), btn("Annulla", "", () => o.via())));
    dis();
  }
  const proponi = async (x, b, rif) => { if (await chiedi("Proporre una modifica?", "Si apre una copia da modificare. Il testo in vigore resta valido finché la modifica non è approvata dal Direttivo e poi dall'Assemblea.", "Apri la modifica")) occupa(b, async () => { await H.api("reg_proponi", { id: x.id }, 120000); H.toast("Modifica aperta."); rif(); }); };
  function sostituisci(x, b, rif) { const i = h("input", { type: "file", accept: ".docx," + DOCX, onchange: () => { const f = i.files[0]; if (!f) return; occupa(b, async () => { if (!/\.docx$/i.test(f.name)) throw new Error("Serve un file Word (.docx)."); if (f.size > 20 * 1048576) throw new Error("File troppo grande: massimo 20 MB."); await H.api("reg_salva", { id: x.id, ver: x.ver, nome: f.name, b64: await b64(f) }, 240000); H.toast("Testo sostituito."); rif(); }); } }); i.click(); }
  function presenta(x, rif) {
    const t = h("textarea", { id: "rgl-rie", rows: "5", maxlength: "3000", placeholder: "Per esempio: art. 14, il responsabile del progetto lo sceglie il Referente del Tavolo" }, x.riepilogo), o = finestra("Porta al Direttivo", campo("Che cosa cambia", t, "Lo leggono il Direttivo e l'Assemblea prima di votare."), h("p", { class: "rgl-n" }, "Da qui il testo non si modifica più, salvo riportarlo in bozza. I componenti del Direttivo ricevono un avviso. Ricorda di mettere il punto all'ordine del giorno."),
      h("div", { class: "prj-az" }, btn("Porta al Direttivo", "pri", e => invia(o, e.currentTarget, "reg_presenta", () => ({ id: x.id, ver: x.ver, riepilogo: t.value }), "Portato al Direttivo.", rif), { id: "rgl-ok" }), btn("Annulla", "", () => o.via())));
  }
  function esito(x, ass, rif) {
    const N = D.numeri || {}, no = h("div", { role: "status", class: "rgl-n" }), dal = data("rgl-dal"), gd = data("rgl-dt", "", oggi()); let si = true;
    const regola = () => { const tot = +V("rgl-tot") || 0, pr = +V("rgl-pr") || 0; no.textContent = !tot ? "" : ass ? "Numero legale: " + Math.ceil(tot * 30 / 100) + " aderenti, il 30%." + (pr ? " Per approvare: almeno " + (Math.floor(pr / 2) + 1) + " favorevoli, la maggioranza dei presenti." : "") : "Seduta valida con almeno " + (Math.floor(tot / 2) + 1) + " componenti e un Coordinatore. Per approvare: più favorevoli che contrari."; };
    gd.onchange = () => { if (ass && gd.value && !dal.value) dal.value = domani(gd.value); };
    const rDal = campo("In vigore dal", dal, "Proposto il giorno dopo l'Assemblea: cambialo se il testo prevede altro."), sc = h("div", { class: "rgl-sc", role: "radiogroup", "aria-label": "Esito" }, [[true, "Approvato"], [false, "Non approvato"]].map(([k, t]) => h("label", {}, h("input", { type: "radio", name: "rgl-es", value: k ? "si" : "no", checked: k, onchange: () => { si = k; if (ass) rDal.hidden = !k; } }), h("span", {}, h("b", {}, t), h("small", {}, k ? (ass ? "Diventa il testo in vigore" : "Passa all'Assemblea") : "Il testo torna in bozza")))));
    const o = finestra(ass ? "Voto dell'Assemblea" : "Voto del Direttivo", sc, h("div", { class: "rgl-2" }, campo("Data della seduta", gd), campo("Verbale", verbale("rgl-vb", ass ? "assemblea" : "direttivo"))), h("div", { class: "rgl-2" }, campo(ass ? "Aderenti al Comitato" : "Componenti del Direttivo", num("rgl-tot", (ass ? N.aderenti : N.direttivo) || ""), ass ? "Contati dalle adesioni in archivio: controlla il numero." : "Con diritto di voto"), campo("Presenti con diritto di voto", num("rgl-pr"))), h("div", { class: "rgl-2 tre" }, campo("Favorevoli", num("rgl-fa")), campo("Contrari", num("rgl-co", 0)), campo("Astenuti", num("rgl-as", 0))), no, ass ? rDal : "",
      h("div", { class: "prj-az" }, btn("Registra il voto", "pri", e => invia(o, e.currentTarget, "reg_esito", () => ({ id: x.id, organo: ass ? "assemblea" : "direttivo", esito: si ? "approvato" : "respinto", data: gd.value, verbale: V("rgl-vb"), totale: V("rgl-tot"), presenti: V("rgl-pr"), favorevoli: V("rgl-fa"), contrari: V("rgl-co"), astenuti: V("rgl-as"), dal: dal.value }), "Voto registrato.", rif), { id: "rgl-ok" }), btn("Annulla", "", () => o.via())));
    o.addEventListener("input", regola); regola();
  }
  function indietro(x, rif) { const t = txt("rgl-mo", "", "es. il Direttivo chiede di riscrivere l'art. 9"), o = finestra("Riportare in bozza?", h("p", {}, "Il testo torna modificabile. Dopo le correzioni serve di nuovo il voto del Direttivo e poi quello dell'Assemblea. La versione attuale resta tra i passaggi."), campo("Perché", t), h("div", { class: "prj-az" }, btn("Riporta in bozza", "pri", e => invia(o, e.currentTarget, "reg_bozza", () => ({ id: x.id, motivo: t.value }), "Il testo è di nuovo in bozza.", rif), { id: "rgl-ok" }), btn("Annulla", "", () => o.via()))); }
  function copia(x, rif) { const d = data("rgl-dt", oggi(), oggi()), t = txt("rgl-no", "", "es. PEC del 20/01/2027, protocollo 1234"), o = finestra("Copia all'Assessorato", h("p", {}, "Una copia del Regolamento interno approvato va all'Assessorato competente (art. 15 del Regolamento comunale). Qui registri l'invio già fatto: il Gestionale non spedisce niente."), campo("Inviata il", d), campo("Riferimento", t, "Facoltativo"), h("div", { class: "prj-az" }, btn("Registra", "pri", e => invia(o, e.currentTarget, "reg_copia", () => ({ id: x.id, data: d.value, nota: t.value }), "Invio registrato.", rif), { id: "rgl-ok" }), btn("Annulla", "", () => o.via()))); }
  return { init: (o) => { H = o; }, render };
})();

/* 2.9.8 – moduli cartacei VUOTI da stampare e compilare a mano (Gestionale e App Direttivo).
   Stessi contenuti dei moduli digitali (src/moduli-carta.json, generato da schema.js con tools/moduli_carta.js), ma impaginati per
   la penna: riquadri ben visibili, righe per scrivere nei testi lunghi, caselle per scelte e date, spazio per la firma e
   «spazio riservato al Comitato». Si stampano dal browser (o si salvano in PDF). */
const CARTA = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const BREVI = ["nome", "cognome", "luogo_nascita", "comune_residenza", "da_quando", "gen_nome", "gen_recapito", "doc_numero", "ente", "qualifica", "competenze_x"];
  const righe = (n, cl) => `<div class="righe ${cl || ""}">${Array.from({ length: n }, () => `<div class="r"></div>`).join("")}</div>`;
  const quadri = (n) => `<span class="cm">${Array.from({ length: n }, () => "<i></i>").join("")}</span>`;
  const lab = (f, extra) => `<div class="lb">${esc(f.label || "")}${f.req ? ` <b class="ob">*</b>` : ""}${extra ? ` <span class="nt">${esc(extra)}</span>` : ""}</div>`;
  const hint = (f) => f.hint ? `<div class="hi">${esc(f.hint)}</div>` : "";
  const se = (f) => f.showIf ? "Solo se «" + f.showIf[1] + "»" : "";
  function campo(f) {
    const t = f.t;
    if (t === "importato") return "";
    if (t === "info") return `<div class="fl full info"><b>${esc(f.label || "")}</b><p>${esc(f.text || "")}</p></div>`;
    if (t === "check1") return `<div class="fl full c1"><span class="bx"></span><span>${esc(f.text || f.label)}${f.req ? ` <b class="ob">*</b>` : ""}</span></div>`;
    if (t === "date") return `<div class="fl"><div class="lb">${esc(f.label)}${f.req ? ` <b class="ob">*</b>` : ""}</div><div class="dt">${quadri(2)}<em>/</em>${quadri(2)}<em>/</em>${quadri(4)}</div></div>`;
    if (t === "sign") return `<div class="fl full sg">${lab(f)}<div class="sgl"></div></div>`;
    if (t === "geo") return `<div class="fl full">${lab({ label: "Punto di riferimento (facoltativo)" })}<div class="hi">Un riferimento per trovare il punto: vicino al civico…, al palo della luce n.…, all'incrocio con…</div><div class="box">${righe(2)}</div></div>`;
    if (t === "area") { const n = Math.max(3, Math.round((f.rows || 3) * 2)); return `<div class="fl full">${lab(f, se(f))}${hint(f)}<div class="box">${righe(n)}</div></div>`; }
    if (t === "radio" || t === "check") {
      const o = (f.opts || []).slice(), molti = o.length > 6 || f.vertical, uno = t === "radio";
      return `<div class="fl full">${lab(f, uno ? "(una sola risposta)" : "(anche più di una)")}${hint(f)}<div class="op${molti ? " op2" : ""}">${o.map(x => `<div class="o"><span class="${uno ? "ci" : "bx"}"></span>${esc(x)}</div>`).join("")}${f.other ? `<div class="o altro"><span class="${uno ? "ci" : "bx"}"></span>Altro:<span class="ln"></span></div>` : ""}</div></div>`;
    }
    if (t === "items" || t === "grid") { const cols = (f.fields || f.cols || []).map(x => typeof x === "string" ? x : x.label || ""); const n = 6;
      return `<div class="fl full">${lab(f)}<table class="tb"><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr>${Array.from({ length: n }, () => `<tr>${cols.map(() => "<td></td>").join("")}</tr>`).join("")}</table></div>`; }
    const breve = t === "tel" || BREVI.includes(f.id);
    return `<div class="fl${breve ? "" : " full"}">${lab(f, se(f))}${hint(f)}<div class="box ln1${t === "email" ? " em" : ""}"></div>${t === "email" ? `<div class="hi">In stampatello, lettera per lettera</div>` : ""}</div>`;
  }
  const CSS = `@page{size:A4;margin:12mm 13mm 16mm;@bottom-left{content:"__NOME__ · __TIT__ – modulo da compilare a mano";font:7.5pt Arial;color:#555}@bottom-right{content:"Pagina " counter(page) " di " counter(pages);font:7.5pt Arial;color:#555}}*{box-sizing:border-box}
    body{margin:0;font:10.5pt/1.35 Arial,Helvetica,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .bar{display:none}@media screen{body{background:#e5e7eb}.pg{background:#fff;width:210mm;margin:12px auto;padding:12mm 13mm 16mm;box-shadow:0 2px 12px rgba(0,0,0,.15)}
      .bar{display:flex;gap:10px;justify-content:center;position:sticky;top:0;background:#14295a;padding:10px;z-index:2}.bar button{font:600 14px Arial;border:0;border-radius:8px;padding:10px 18px;cursor:pointer}.bar .p{background:#fff;color:#14295a}.bar span{color:#c7d2fe;font:13px Arial;align-self:center}}
    .hd{display:flex;gap:12px;align-items:center;border-bottom:2.5pt solid #14295a;padding-bottom:6px}.hd img{height:27mm}
    .hd .org{flex:1;font-size:9pt;color:#333;letter-spacing:.02em}.hd .org b{display:block;font-size:11pt;letter-spacing:.08em;color:#14295a}
    .nr{border:1.2pt solid #333;border-radius:4px;padding:4px 8px;font-size:8.5pt;color:#555;min-width:44mm}.nr b{display:block;height:7mm}
    h1{font-size:17pt;margin:8px 0 2px;letter-spacing:.02em}.sub{margin:0 0 8px;color:#333;font-size:10pt}
    .av{border:1pt solid #9ca3af;background:#f3f4f6;border-radius:4px;padding:6px 10px;margin:6px 0 8px;font-size:9pt}.av b{display:block;font-size:9.5pt;margin-bottom:2px}.av ul{margin:0;padding-left:16px}
    .come{display:flex;gap:16px;font-size:9.5pt;font-weight:bold;margin:4px 0 6px}.come span{border-left:3pt solid #14295a;padding-left:6px}
    h2{font-size:11.5pt;margin:12px 0 6px;padding:3px 8px;background:#14295a;color:#fff;border-radius:3px;break-after:avoid}
    .sez{break-inside:auto}.gr{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px}
    .fl{break-inside:avoid}.fl.full{grid-column:1 / -1}
    .lb{font-weight:bold;font-size:10pt;margin-bottom:2px}.ob{color:#b91c1c}.nt{font-weight:normal;font-size:8.5pt;color:#555}.hi{font-size:8.5pt;color:#444;margin:-1px 0 3px}
    .box{border:1.3pt solid #222;border-radius:3px;background:#fff}.ln1{height:10mm}.box.em{height:11mm}
    .righe{padding:0 3mm}.righe .r{height:8.5mm;border-bottom:0.8pt solid #9ca3af}.righe .r:last-child{border-bottom:0}
    .dt{display:flex;align-items:center;gap:3px}.dt em{font-style:normal;font-weight:bold;font-size:13pt}.cm{display:inline-flex}.cm i{width:7mm;height:9mm;border:1.2pt solid #222;margin-left:-1.2pt;display:block;background:#fff}
    .op{display:flex;flex-wrap:wrap;gap:5px 16px;padding:2px 0}.op2{display:grid;grid-template-columns:1fr 1fr;gap:5px 14px}
    .o{display:flex;align-items:center;gap:7px;font-size:10pt;break-inside:avoid}.o.altro{grid-column:1 / -1}.ln{flex:1;border-bottom:1pt solid #222;height:6mm;min-width:60mm}
    .bx,.ci{width:5mm;height:5mm;border:1.3pt solid #222;display:inline-block;flex:none;background:#fff}.ci{border-radius:50%}
    .c1{display:flex;gap:8px;align-items:flex-start;font-size:10pt}.c1 .bx{margin-top:1px}
    .info{border:0.8pt solid #9ca3af;border-radius:3px;padding:5px 8px;font-size:8.3pt;color:#333;background:#f9fafb}.info p{margin:2px 0 0}
    .sg .sgl{height:16mm;border-bottom:1.3pt solid #222;width:85mm}
    .tb{width:100%;border-collapse:collapse}.tb th,.tb td{border:1pt solid #222;padding:3px;font-size:9pt;text-align:left}.tb td{height:9mm}
    .ris{margin-top:12px;border:1.5pt dashed #555;border-radius:4px;padding:6px 10px;background:#f3f4f6;break-inside:avoid}
    .ris h3{margin:0 0 6px;font-size:9.5pt;letter-spacing:.05em}.ris .gr{grid-template-columns:1fr 1fr 1fr;gap:5px 10px}.ris .lb{font-size:8.5pt}.ris .ln1{height:7mm}.ris .righe .r{height:7mm}.ris .cm i{width:5.5mm;height:7mm}.ris .o{font-size:8.5pt}
    .ft{display:none}@media screen{.ft{display:flex;justify-content:space-between;margin-top:10mm;font-size:7.5pt;color:#555;border-top:0.6pt solid #999;padding-top:2px}}`;
  function html(tipo, M, logo) {
    const m = M.moduli[tipo]; if (!m) throw new Error("Modulo non disponibile: " + tipo);
    const sez = m.sections.map(s => `<section class="sez"><h2>${esc(s.title)}</h2>${s.text ? `<p class="hi">${esc(s.text)}</p>` : ""}<div class="gr">${s.fields.map(campo).join("")}</div></section>`).join("");
    const ris = m.riservato.length ? `<div class="ris"><h3>SPAZIO RISERVATO AL COMITATO – non compilare</h3><div class="gr">${m.riservato.map(f => campo(Object.assign({}, f, { req: false, hint: "", rows: f.t === "area" ? 1 : f.rows }))).join("").replace(/ full/g, "")}</div></div>` : "";
    return `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${esc(m.title)} – modulo da compilare a mano</title><style>${CSS.replace("__NOME__", String(M.nome || "Comitato").replace(/"/g, "")).replace("__TIT__", m.title.charAt(0) + m.title.slice(1).toLowerCase().replace(/"/g, ""))}</style></head><body>
      <div class="bar"><button type="button" class="p" onclick="print()">Stampa o salva in PDF</button><button type="button" onclick="close()">Chiudi</button><span>Formato A4 · in stampa scegli «Dimensioni effettive» (100%)</span></div>
      <div class="pg"><div class="hd">${logo || M.logo ? `<img src="${esc(M.logo || logo)}" alt="${esc(M.nomeEsteso || M.nome || "")}">` : ""}<div class="org">${logo || M.logo ? "" : "<b>" + esc(String(M.etichetta || "Comitato").toUpperCase()) + "</b>" + esc(M.territorioEsteso || M.territorio || "")}</div><div class="nr">N. pratica (a cura del Comitato)<b></b></div></div>
      <h1>${esc(m.title)}</h1>${m.subtitle ? `<p class="sub">${esc(m.subtitle)}</p>` : ""}
      ${m.box ? `<div class="av"><b>${esc(m.box.title)}</b><ul>${m.box.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div>` : ""}
      <div class="come"><span>Scrivere in STAMPATELLO con penna nera o blu</span><span>Le voci con <b class="ob">*</b> sono obbligatorie</span><span>Barrare le caselle con una X</span></div>
      ${sez}${ris}
      <div class="ft"><span>${esc(M.nome || "")}${M.email ? " · " + esc(M.email) : ""}</span><span>${esc(m.title.charAt(0) + m.title.slice(1).toLowerCase())} – modulo da compilare a mano</span></div></div>
      <script>window.onload=function(){if(location.hash==="#stampa")setTimeout(function(){print()},300)}<\/script></body></html>`;
  }
  function stampa(tipo, M, logo) {
    const w = window.open("", "_blank");
    if (!w) return false;
    w.document.open(); w.document.write(html(tipo, M, logo)); w.document.close(); return true;
  }
  /* 2.14 partecipante esterno ai Tavoli tematici: non è una pratica, quindi il modulo sta qui e non in schema.js. Stessi campi della richiesta nell'App Cittadino. */
const ESTERNO = { tipo: "esterno", title: "PARTECIPANTE ESTERNO AI TAVOLI TEMATICI", subtitle: "Per esperti e rappresentanti di associazioni che chiedono di partecipare ai Tavoli del Comitato", prefix: "EST",
  box: { title: "Prima di compilare", lines: ["I Tavoli tematici studiano un tema del quartiere e preparano proposte per il Consiglio Direttivo.", "I partecipanti esterni intervengono su invito del Referente del Tavolo, con funzione consultiva e senza diritto di voto.",
    "Se la richiesta è accolta si riceve una tessera che vale solo per i Tavoli tematici.", "Il modulo si consegna presso «PUNTO» o si invia a «EMAIL». La richiesta si può fare anche dall'App Cittadino."] }, intro: "",
  sections: [
    { title: "1. Chi sei", text: "", fields: [{ id: "nome", t: "text", label: "Nome", req: true }, { id: "cognome", t: "text", label: "Cognome", req: true }, { id: "email", t: "email", label: "E-mail", req: true }, { id: "telefono", t: "tel", label: "Telefono" }] },
    { title: "2. Chi rappresenti o cosa sai fare", text: "Compilare almeno una delle due voci.", fields: [{ id: "ente", t: "text", label: "Ente o associazione" }, { id: "qualifica", t: "text", label: "Competenza o professione" }] },
    { title: "3. Tavoli tematici", text: "", fields: [{ id: "tavoli", t: "area", rows: 1.5, label: "A quali Tavoli vuoi partecipare", req: true }, { id: "motivo", t: "area", rows: 2, label: "Perché vuoi partecipare" }] },
    { title: "Informativa sui dati personali", text: "", fields: [{ t: "info", label: "Informativa", text: "I dati sono raccolti dal Comitato per gestire la partecipazione ai Tavoli tematici e rilasciare la tessera. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a «EMAIL»." },
      { id: "consenso_dati", t: "check1", label: "Informativa", text: "Ho letto l'informativa sui dati personali e chiedo di partecipare ai Tavoli indicati", req: true }, { id: "data_firma", t: "date", label: "Data", req: true }, { id: "firma", t: "sign", label: "Firma" }] }],
  riservato: [{ id: "r_numero", t: "text", label: "Richiesta n." }, { id: "r_esito", t: "radio", label: "Esito", opts: ["Accolta", "Non accolta"] }, { id: "r_data", t: "date", label: "Decisa il" }, { id: "r_ref", t: "text", label: "Sentito il Referente" }, { id: "r_tes", t: "text", label: "Tessera n." }] };
  /* 2.9.9 nomi brevi e uguali in Gestionale e App Direttivo */
  const NOMI = { segnalazione: ["Segnalazione problema", "Problemi del quartiere: strade, luci, verde, sicurezza"], proposte: ["Proposta", "Idee per migliorare il quartiere"],
    rifiuti: ["Rifiuti e igiene urbana", "Cassonetti, abbandoni, pulizia"], adesione: ["Adesione al Comitato", "Dichiarazione di adesione (art. 6 Regolamento)"], albo: ["Albo dei Volontari", "Iscrizione per dare una mano nel quartiere"], esterno: ["Partecipante esterno ai Tavoli", "Esperti e associazioni: richiesta della tessera"] };
  const elenco = (M) => Object.values(M.moduli).map(m => ({ tipo: m.tipo, titolo: (NOMI[m.tipo] || [])[0] || m.title.charAt(0) + m.title.slice(1).toLowerCase(), sotto: (NOMI[m.tipo] || [])[1] || m.subtitle, pagine: m.pagine }));
  return { html, stampa, elenco, ESTERNO };
})();

const CARTA_M0 = {"email":"«EMAIL»","moduli":{"segnalazione":{"tipo":"segnalazione","title":"SEGNALAZIONE PROBLEMA","subtitle":"Per segnalare al Comitato problemi del quartiere, specialmente se gravi o non risolti","prefix":"SEG","box":{"title":"Prima di compilare","lines":["Pericolo immediato per persone o cose: chiamare subito il 112.","Piccoli guasti e disservizi: segnalarli direttamente al Comune con l'app Municipium (sezione «Segnalazioni»).","Illuminazione pubblica: numero verde 800.060.266 o relativa applicazione.","Chi non usa questi canali può consegnare il modulo presso «PUNTO», o inviarlo a «EMAIL»."]},"intro":"","sections":[{"title":"1. Chi segnala","text":"","fields":[{"id":"nome","t":"text","label":"Nome e cognome","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","hint":"Facoltativo: utile per essere ricontattati"}]},{"title":"2. Dove","text":"","fields":[{"id":"zona","t":"radio","label":"Zona del quartiere","req":true,"opts":["«ZONE»"],"vertical":true},{"id":"luogo","t":"area","label":"Indirizzo o luogo preciso","hint":"Via e civico, piazza, nome del giardino, numero del palo della luce…","req":true,"rows":2},{"id":"posizione","t":"geo","label":"Punto sulla mappa","hint":"Facoltativo: tocca la mappa, cerca l'indirizzo o usa la tua posizione per indicare il punto preciso."}]},{"title":"3. Il problema","text":"","fields":[{"id":"tema","t":"check","label":"Tema","req":true,"opts":["Illuminazione pubblica","Strade, marciapiedi e segnaletica","Verde pubblico","Decoro e pulizia","Rifiuti e contenitori","Arredo urbano","Veicoli abbandonati","Acque, fognature, frane","Sicurezza"],"other":true},{"id":"descrizione","t":"area","label":"Descrizione del problema","req":true,"rows":5},{"id":"da_quando","t":"text","label":"Da quando si presenta"},{"id":"gravita","t":"radio","label":"Gravità","opts":["Bassa","Media","Alta: rischio per persone o cose"]},{"id":"gia_segnalato","t":"radio","label":"Già segnalato ad altri?","opts":["No","Sì"]},{"id":"gia_dettagli","t":"text","label":"Se sì: a chi, data e n. pratica","showIf":["gia_segnalato","Sì"]}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per gestire la segnalazione e, se necessario, per trasmetterli al «COMUNE_DI» o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a «EMAIL»."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Segnalazione n."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_seguito","t":"check","label":"Seguito","opts":["Comunicazione al Comune / ente","Indirizzata ai canali diretti del Comune","Non di competenza"]},{"id":"r_prot","t":"text","label":"Comunicazione n. / protocollo"},{"id":"r_riscontro","t":"date","label":"Riscontro al cittadino del"},{"id":"r_esito","t":"text","label":"Esito"},{"id":"r_chiusura","t":"date","label":"Chiusa il"}]},"proposte":{"tipo":"proposte","title":"MODULO PROPOSTE","subtitle":"Idee e proposte dei cittadini e delle associazioni per migliorare il quartiere","prefix":"PRO","box":{"title":"Come funziona","lines":["Ogni proposta è registrata e assegnata al Referente di quartiere o al Tavolo tematico competente.","Il Consiglio Direttivo la esamina e decide se presentarla al Comune o trasformarla in un progetto del Comitato.","Chi propone può partecipare allo sviluppo dell'idea, anche senza essere aderente al Comitato.","Consegna: «PUNTO», oppure via e-mail a «EMAIL»."]},"intro":"","sections":[{"title":"1. Chi propone","text":"","fields":[{"id":"nome","t":"text","label":"Nome e cognome","req":true},{"id":"ente","t":"text","label":"Associazione o ente","hint":"Se proponi a nome di un'organizzazione"},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","hint":"Facoltativo: utile per essere ricontattati"}]},{"title":"2. Dove","text":"","fields":[{"id":"zona","t":"radio","label":"Zona interessata","req":true,"opts":["Tutto il territorio del Comitato"],"vertical":true},{"id":"luogo","t":"area","label":"Luogo preciso","rows":2},{"id":"posizione","t":"geo","label":"Punto sulla mappa","hint":"Facoltativo: tocca la mappa, cerca l'indirizzo o usa la tua posizione per indicare il punto preciso."}]},{"title":"3. La proposta","text":"","fields":[{"id":"titolo","t":"text","label":"Titolo (sintetizza l'argomento)","req":true},{"id":"ambito","t":"check","label":"Ambito","opts":["Verde e beni comuni","Strade e viabilità","Ambiente e rifiuti","Scuole, giovani e socialità","Cultura ed eventi"],"other":true},{"id":"descrizione","t":"area","label":"Descrizione dettagliata","req":true,"rows":6},{"id":"benefici","t":"area","label":"Benefici per il quartiere","hint":"Chi ne trarrebbe vantaggio e perché","rows":2},{"id":"realizzazione","t":"area","label":"Come si potrebbe realizzare","hint":"Facoltativo: chi può occuparsene, risorse, tempi, esempi già realizzati altrove","rows":3}]},{"title":"4. Partecipazione","text":"","fields":[{"id":"partecipa","t":"radio","label":"Vuoi partecipare allo sviluppo della proposta?","req":true,"opts":["Sì","No"]},{"id":"come","t":"check","label":"Se sì, come","opts":["Partecipando al Tavolo tematico","Iscrivendomi all'Albo dei Volontari","Desidero solo essere informato sull'esito"],"showIf":["partecipa","Sì"]},{"id":"competenze","t":"text","label":"Competenze che metto a disposizione","showIf":["partecipa","Sì"]}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per valutare la proposta e ricontattare chi la presenta e, se necessario, per trasmetterli al «COMUNE_DI» o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a «EMAIL»."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Proposta n."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_seduta","t":"date","label":"Esame del Direttivo, seduta del"},{"id":"r_verbale","t":"text","label":"Verbale n."},{"id":"r_esito","t":"radio","label":"Esito","opts":["Presentata al Comune","Diventa progetto del Comitato","Non accolta"]},{"id":"r_esito_det","t":"text","label":"Comunicazione n. / scheda progetto n. / motivo"},{"id":"r_riscontro","t":"date","label":"Riscontro al proponente del"}]},"rifiuti":{"tipo":"rifiuti","title":"RACCOLTA DEI RIFIUTI E IGIENE URBANA","subtitle":"Segnalazioni, suggerimenti e domande da portare al gestore del servizio (SEA-S) e al Comune","prefix":"RIF","box":{"title":"Come funziona","lines":["Il Comitato raccoglie le segnalazioni dei cittadini e le presenta a SEA-S e al Comune, anche negli incontri di quartiere con il gestore.","Data dell'incontro e termine per l'invio del modulo sono comunicati sul sito e sui canali del Comitato.","Rifiuti abbandonati o contenitori danneggiati da sistemare subito: segnalarli anche direttamente con l'app Municipium.","Consegna: «PUNTO», oppure via e-mail a «EMAIL»."]},"intro":"","sections":[{"title":"1. Chi scrive","text":"","fields":[{"id":"nome","t":"text","label":"Nome e cognome","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","hint":"Facoltativo: utile per essere ricontattati"}]},{"title":"2. Dove","text":"","fields":[{"id":"zona","t":"radio","label":"Zona","req":true,"opts":["«ZONE»"],"vertical":true},{"id":"luogo","t":"area","label":"Via, civico o punto di raccolta","rows":2},{"id":"posizione","t":"geo","label":"Punto sulla mappa","hint":"Facoltativo: tocca la mappa, cerca l'indirizzo o usa la tua posizione per indicare il punto preciso."}]},{"title":"3. Contenuto","text":"","fields":[{"id":"tipo","t":"check","label":"Tipo","req":true,"opts":["Segnalazione","Suggerimento","Domanda","Richiesta di modifica"]},{"id":"argomento","t":"check","label":"Argomento","req":true,"opts":["Calendario e orari di raccolta","Posizione o numero dei contenitori","Contenitori pieni o danneggiati","Abbandono di rifiuti","Ingombranti e sfalci","Raccolta porta a porta","Centro di raccolta","Pulizia e spazzamento strade","Informazione ai cittadini"],"other":true},{"id":"descrizione","t":"area","label":"Descrizione","req":true,"rows":6},{"id":"soluzione","t":"area","label":"Proposta di soluzione","hint":"Facoltativo","rows":2}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per presentare la segnalazione a SEA-S e al Comune e, se necessario, per trasmetterli al «COMUNE_DI» o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a «EMAIL»."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"N."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_incontro","t":"date","label":"Presentata all'incontro con SEA-S del"},{"id":"r_prot","t":"text","label":"Comunicazione n."},{"id":"r_risposta","t":"area","label":"Risposta del gestore / Comune","rows":2},{"id":"r_riscontro","t":"date","label":"Riscontro al cittadino del"}]},"adesione":{"tipo":"adesione","title":"DICHIARAZIONE DI ADESIONE AL COMITATO TERRITORIALE","subtitle":"«TERRITORIO» – art. 6 del Regolamento per l'articolazione dei Comitati Territoriali","prefix":"ADE","box":{"title":"Prima di compilare","lines":["Possono aderire coloro che hanno compiuto 16 anni e che risiedono nel quartiere o vi lavorano, studiano o svolgono attività associativa, o hanno altre forme di legame con esso.","Si può aderire a un solo Comitato Territoriale. L'adesione è gratuita.","Gli aderenti votano in Assemblea e possono candidarsi al Consiglio Direttivo.","Il Comitato trasmette la dichiarazione al «COMUNE_DI», che verifica i requisiti. Potrà esserti chiesto di firmarla anche su carta."]},"intro":"","sections":[{"title":"1. Dati del dichiarante","text":"","fields":[{"id":"cognome","t":"text","label":"Cognome","req":true},{"id":"nome","t":"text","label":"Nome","req":true},{"id":"luogo_nascita","t":"text","label":"Nato/a a","req":true},{"id":"nascita","t":"date","label":"Data di nascita","req":true},{"id":"comune_residenza","t":"text","label":"Residente in (Comune)","req":true},{"id":"indirizzo","t":"text","label":"Via e numero civico","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","req":true},{"id":"doc_tipo","t":"radio","label":"Documento di identità","req":true,"opts":["Carta d'identità","Patente","Passaporto","Altro"]},{"id":"doc_numero","t":"text","label":"Numero del documento","req":true}]},{"title":"2. Richiesta","text":"","fields":[{"id":"chiede_adesione","t":"check1","label":"Chiede","text":"di poter aderire al «NOME_MEDIO»","req":true},{"id":"candidatura","t":"check1","label":"Candidatura","text":"offre la propria candidatura ad essere eletto/a quale membro del Consiglio Direttivo del Comitato"}]},{"title":"3. Dichiarazioni","text":"","fields":[{"id":"dic_eta","t":"check1","label":"Età","text":"di avere più di sedici anni di età","req":true},{"id":"motivo","t":"check","label":"Motivo di iscrizione","req":true,"opts":["Residenza","Lavoro","Studio","Associazionismo"],"other":true},{"id":"motivo_indirizzo","t":"text","label":"Indirizzo di residenza, lavoro, studio o sede dell'associazione nel quartiere","req":true},{"id":"dic_unico","t":"check1","label":"Unico Comitato","text":"di non essere iscritto/a in nessun altro Comitato Territoriale del «COMUNE_DI»","req":true},{"id":"dic_445","t":"check1","label":"Sanzioni","text":"di essere consapevole delle sanzioni penali previste dall'art. 76 del D.P.R. 445/2000","req":true}]},{"title":"Informativa sui dati personali e firma","text":"","fields":[{"t":"info","label":"Informativa","text":"Il/la dichiarante è informato/a, ai sensi del D.Lgs. 30 giugno 2003, n. 196, come modificato dal D.Lgs. 10 agosto 2018, n. 101, e del Regolamento UE 2016/679, che i dati personali raccolti saranno trattati e potranno essere comunicati ai soggetti previsti per legge, anche con strumenti informatici, esclusivamente nell'ambito del procedimento per il quale la presente dichiarazione viene resa, e che su di essi è possibile esercitare il diritto di accesso. La dichiarazione è trasmessa al «COMUNE_DI» per la verifica dei requisiti (artt. 6, 9 e 18 del Regolamento comunale)."},{"id":"consenso_dati","t":"check1","label":"Presa visione","text":"Ho letto l'informativa sul trattamento dei dati personali","req":true},{"id":"data_firma","t":"date","label":"«COMUNE», lì","req":true},{"id":"firma","t":"sign","label":"Il/La dichiarante"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Adesione n."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_requisiti","t":"check","label":"Verifiche del Comitato","opts":["Età ≥ 16 anni","Legame con il quartiere","Firma presente","Documento presente"]},{"id":"r_trasmessa","t":"date","label":"Trasmessa al Comune il"},{"id":"r_esito","t":"radio","label":"Esito della verifica del Comune","opts":["Idonea","Non idonea","In attesa"]},{"id":"r_elenco","t":"date","label":"Inserita nell'elenco degli aderenti il"},{"id":"r_note","t":"area","label":"Note","rows":2}]},"albo":{"tipo":"albo","title":"ISCRIZIONE ALL'ALBO DEI VOLONTARI","subtitle":"Per dare una mano nel quartiere, anche senza essere aderenti al Comitato","prefix":"ALB","box":{"title":"Cos'è l'Albo dei Volontari","lines":["Il Consiglio Direttivo ha istituito un Albo a cui possono iscriversi tutti, già aderenti o no al Comitato, residenti o no.","Gli iscritti entrano nel gruppo dei volontari, in cui il Direttivo comunica le iniziative a cui si può partecipare.","L'iscrizione è gratuita, non obbliga a partecipare, non dà diritto di voto in Assemblea e si può cancellare in ogni momento.","I lavori pratici (verde, pulizia, piccola manutenzione) si svolgono solo con patto di collaborazione o iniziativa del Comune con assicurazione dei volontari."]},"intro":"","sections":[{"title":"1. Dati personali","text":"","fields":[{"id":"nome","t":"text","label":"Nome","req":true},{"id":"cognome","t":"text","label":"Cognome","req":true},{"id":"nascita","t":"date","label":"Data di nascita","req":true},{"id":"cellulare","t":"tel","label":"Cellulare","req":true},{"id":"email","t":"email","label":"E-mail","req":true}]},{"title":"2. Legame con il quartiere","text":"","fields":[{"id":"zona","t":"radio","label":"Zona di riferimento","req":true,"opts":["«ZONE»"],"vertical":true},{"id":"legame","t":"check","label":"Rapporto con il quartiere","opts":["Residente","Lavoro o studio","Altro legame","Nessuno in particolare","Sono già aderente al Comitato"]}]},{"title":"3. Disponibilità","text":"","fields":[{"id":"attivita","t":"check","label":"Per quali attività","req":true,"opts":["Verde e beni comuni","Eventi e socialità","Comunicazione e volantinaggio","Punto di ascolto","Scuole e giovani","Vicinanza agli anziani"],"other":true},{"id":"giorni","t":"check","label":"Giorni","opts":["Lun","Mar","Mer","Gio","Ven","Sab","Dom"]},{"id":"fasce","t":"check","label":"Fasce orarie","opts":["Mattina","Pomeriggio","Sera"]},{"id":"frequenza","t":"radio","label":"Frequenza indicativa","opts":["Saltuaria","Una volta al mese","Più volte al mese"]},{"id":"competenze","t":"area","label":"Competenze o abilitazioni utili","hint":"Mestieri, professioni, patentini, primo soccorso, lingue, uso dei social…","rows":2},{"id":"limitazioni","t":"text","label":"Limitazioni da segnalare per la sicurezza","hint":"Facoltativo"}]},{"title":"4. Per i minorenni","text":"","fields":[{"id":"gen_nome","t":"text","label":"Genitore o tutore: nome e cognome"},{"id":"gen_recapito","t":"text","label":"Recapito del genitore"},{"id":"gen_consenso","t":"check1","label":"Consenso del genitore","text":"Autorizzo l'iscrizione; il minore partecipa alle attività pratiche solo con un adulto di riferimento"}]},{"title":"5. Dichiarazioni","text":"","fields":[{"id":"dic_regolamento","t":"check1","label":"Dichiaro","text":"di sapere che l'iscrizione è gratuita, non obbliga a partecipare e non dà diritto di voto in Assemblea, e che i lavori pratici si svolgono solo con un patto di collaborazione o un'iniziativa del Comune, con l'assicurazione dei volontari","req":true},{"id":"dic_gratuito","t":"check1","label":"Dichiaro","text":"che l'attività è volontaria e gratuita e non costituisce rapporto di lavoro","req":true},{"id":"dic_sicurezza","t":"check1","label":"Dichiaro","text":"di seguire le indicazioni del referente e usare i dispositivi di protezione forniti","req":true},{"id":"dic_responsabilita","t":"check1","label":"Dichiaro","text":"di sapere che rispondo personalmente dei danni causati per colpa o dolo","req":true}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per gestire l'Albo dei Volontari e organizzare le attività e, se necessario, per trasmetterli al «COMUNE_DI» o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a «EMAIL»."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"consenso_assicurazione","t":"check1","label":"Assicurazione","text":"Acconsento alla comunicazione dei miei dati al Comune per la copertura assicurativa"},{"id":"consenso_gruppo","t":"check1","label":"Gruppo volontari","text":"Acconsento all'inserimento nel gruppo di messaggistica dei volontari"},{"id":"consenso_immagini","t":"check1","label":"Immagini","text":"Acconsento alla pubblicazione di foto in cui sono riconoscibile (facoltativo)"},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Iscrizione n."},{"id":"r_data","t":"date","label":"Iscritto il"},{"id":"r_gruppo","t":"check1","label":"Gruppo volontari","text":"Inserito nel gruppo"},{"id":"r_canc_data","t":"date","label":"Cancellato il"},{"id":"r_canc_motivo","t":"text","label":"Motivo della cancellazione"}]},"esterno":{"tipo":"esterno","title":"PARTECIPANTE ESTERNO AI TAVOLI TEMATICI","subtitle":"Per esperti e rappresentanti di associazioni che chiedono di partecipare ai Tavoli del Comitato","prefix":"EST","box":{"title":"Prima di compilare","lines":["I Tavoli tematici studiano un tema del quartiere e preparano proposte per il Consiglio Direttivo.","I partecipanti esterni intervengono su invito del Referente del Tavolo, con funzione consultiva e senza diritto di voto.","Se la richiesta è accolta si riceve una tessera che vale solo per i Tavoli tematici.","Il modulo si consegna presso «PUNTO» o si invia a «EMAIL». La richiesta si può fare anche dall'App Cittadino."]},"intro":"","sections":[{"title":"1. Chi sei","text":"","fields":[{"id":"nome","t":"text","label":"Nome","req":true},{"id":"cognome","t":"text","label":"Cognome","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono"}]},{"title":"2. Chi rappresenti o cosa sai fare","text":"Compilare almeno una delle due voci.","fields":[{"id":"ente","t":"text","label":"Ente o associazione"},{"id":"qualifica","t":"text","label":"Competenza o professione"}]},{"title":"3. Tavoli tematici","text":"","fields":[{"id":"tavoli","t":"area","rows":1.5,"label":"A quali Tavoli vuoi partecipare","req":true},{"id":"motivo","t":"area","rows":2,"label":"Perché vuoi partecipare"}]},{"title":"Informativa sui dati personali","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per gestire la partecipazione ai Tavoli tematici e rilasciare la tessera. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a «EMAIL»."},{"id":"consenso_dati","t":"check1","label":"Informativa","text":"Ho letto l'informativa sui dati personali e chiedo di partecipare ai Tavoli indicati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Richiesta n."},{"id":"r_esito","t":"radio","label":"Esito","opts":["Accolta","Non accolta"]},{"id":"r_data","t":"date","label":"Decisa il"},{"id":"r_ref","t":"text","label":"Sentito il Referente"},{"id":"r_tes","t":"text","label":"Tessera n."}]}}};

/* ---------------- 1.6 «+ Collega una comunicazione» a una pratica assegnata ----------------
   Tipo (resoconto di sopralluogo, nuovo evento, proposta), ambito preso dalla pratica, luogo solo se serve (la zona è quella
   della pratica), mappa con i punti della comunicazione precedente e nuovi punti, foto, documenti e scanner con la fotocamera. */
const TIPI_COL = [["Resoconto sopralluogo", "Cosa hai visto durante il sopralluogo, chi c'era, cosa serve adesso"], ["Nuovo evento", "Cosa è successo di nuovo (peggioramento, nuovo danno, intervento fatto…)"], ["Proposta", "Cosa proponi per risolvere il problema"]];
const MAX_DOC = 4, MAX_DOC_B = 8 * 1024 * 1024;
let cl = null;
function recPratica(it) { return memRec.get(it.id + "@" + it.version) || (ls.get("rec_" + it.id) || {})[it.version] || null; }
async function scrCollegata(id) {
  const it = ITEMS.find(i => i.id === id); PRAT_FILE = id;
  if (!it) { app.innerHTML = `<main class="scr">${topbar("Collega una comunicazione", "#assegnate")}<div class="cnt"><p class="hint">Pratica non trovata: aggiorna l'elenco.</p></div>${nav("#assegnate")}</main>`; return; }
  let rec = recPratica(it);
  if (!rec) { try { rec = (await call("get", { id })).record; memRec.set(id + "@" + it.version, rec); } catch (e) { rec = null; } }
  const v0 = (rec && rec.values) || {}, prev = puntiGeo(v0.posizione).concat(!v0.posizione && it.pos ? [it.pos] : []);
  if (!cl || cl.id !== id) {
    const bt = CITTADINI.includes(it.type) && TEMI[it.type] ? it.type : "segnalazione", k0 = TEMI[bt][0];
    cl = { id, tipoC: "", titolo: "", testo: "", luogoOn: false, luogo: "", amb: ((v0[k0] || {}).sel || []).slice(), punti: [], foto: [], doc: [], token: token() };
  }
  const nt = cl.tipoC === "Proposta" ? "proposte" : ["segnalazione", "rifiuti"].includes(it.type) ? it.type : "segnalazione", T = TEMI[nt];
  const zona = v0.zona || it.zona || "", luogo0 = v0.luogo || "";
  app.innerHTML = `<main class="scr">${topbar("+ Collega una comunicazione", "#pratica/" + encodeURIComponent(id), "", id)}<div class="cnt col" id="frm">
    <div class="card col-pr"><span class="kick">Comunicazione precedente</span><b>${esc(it.oggetto || id)}</b>
      <div class="chips sm">${pill(it.stato)}${zona ? `<span class="pl pg">${esc(zona)}</span>` : ""}${luogo0 ? `<span class="pl pg">${esc(luogo0)}</span>` : ""}</div>
      <span class="hint">La nuova comunicazione resta collegata a questa e ne prende la zona.</span></div>
    <div class="f" data-f="tipoC"><div class="lb">Che cosa colleghi? <span class="req">*</span></div><div class="chips" role="group" aria-label="Tipo di comunicazione">${TIPI_COL.map(([k]) => `<button type="button" class="chip" data-tc="${esc(k)}" aria-pressed="${cl.tipoC === k}">${esc(k)}</button>`).join("")}</div></div>
    ${cl.tipoC === "Proposta" ? `<div class="f" data-f="titolo"><label for="cl-tit">Titolo della proposta <span class="req">*</span></label><input class="in" id="cl-tit" data-cl="titolo" value="${esc(cl.titolo)}" maxlength="200"></div>` : ""}
    <div class="f" data-f="testo"><label for="cl-txt">${cl.tipoC ? esc(cl.tipoC) : "Descrizione"} <span class="req">*</span></label><textarea class="in" id="cl-txt" data-cl="testo" rows="6" maxlength="4000" placeholder="${esc((TIPI_COL.find(x => x[0] === cl.tipoC) || ["", "Scegli prima il tipo"])[1])}">${esc(cl.testo)}</textarea></div>
    <div class="f" data-f="amb" role="group" aria-label="${esc(T[1])}"><div class="lb">${esc(T[1])}${nt !== "proposte" ? ` <span class="req">*</span>` : ""} <small class="muted">(come la pratica; puoi cambiarlo)</small></div><div class="chips">${T[2].map(o => `<button type="button" class="chip" data-amb="${esc(o)}" aria-pressed="${cl.amb.includes(o)}">${esc(o)}</button>`).join("")}</div></div>
    <label class="ck"><input type="checkbox" id="cl-lon" ${cl.luogoOn ? "checked" : ""}> <span><b>Indica un indirizzo o un luogo</b><br><small class="muted">Se è diverso da quello della pratica${luogo0 ? " («" + esc(luogo0) + "»)" : ""}.</small></span></label>
    <div class="f" data-f="luogo" id="cl-lw" ${cl.luogoOn ? "" : "hidden"}><label for="cl-luogo">Indirizzo o luogo</label><div class="inw">${ic("pin")}<input class="in" id="cl-luogo" data-cl="luogo" value="${esc(cl.luogo)}" placeholder="Via e civico, piazza, punto preciso"></div></div>
    <div class="f"><div class="lb">Luoghi sulla mappa</div><div class="map" id="cl-map"></div>
      <div class="cl-leg"><span><i class="lg-p"></i>Comunicazione precedente${prev.length ? " (" + prev.length + ")" : ": nessun punto"}</span><span><i class="lg-n"></i>Nuovi punti: <b id="cl-np">${cl.punti.length}</b></span></div>
      <button type="button" class="pos" id="cl-me">${ic("loc")}<span>Aggiungi la mia posizione</span></button><div id="cl-pl"></div>
      <span class="hint">Tocca la mappa per aggiungere un punto (fino a ${GEO_MAX}); trascina un segnaposto per spostarlo.</span></div>
    <div class="f"><div class="lb">Foto e documenti</div>
      <div class="ph" id="cl-ph"></div>
      <div class="cl-docs" id="cl-docs"></div>
      <div class="cl-add"><button type="button" class="btn s2" id="cl-scan">${ic("scan")} Scansiona un documento</button>
        <label class="btn s2" for="cl-file">${ic("doc")} Allega un file<input type="file" id="cl-file" accept=".pdf,application/pdf,.doc,.docx,.odt,.xls,.xlsx,.ods,image/*" multiple hidden></label></div>
      <span class="hint">Lo scanner riconosce i bordi del foglio, lo raddrizza, toglie le ombre e crea un PDF. File fino a 8 MB.</span></div>
    <div id="frm-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="cl-invia">Invia e collega a ${esc(id)}</button></div>${laterale("#assegnate")}</main>`;
  $$("[data-tc]").forEach(b => b.onclick = () => { const y = scrollY; cl.tipoC = b.dataset.tc; scrCollegata(id).then(() => scrollTo(0, y)); });
  $$("[data-cl]").forEach(i => i.oninput = () => { cl[i.dataset.cl] = i.value; i.closest(".f").classList.remove("err"); });
  $$("[data-amb]").forEach(b => b.onclick = () => { const o = b.dataset.amb, s = new Set(cl.amb); s.has(o) ? s.delete(o) : s.add(o); cl.amb = [...s]; b.setAttribute("aria-pressed", s.has(o)); b.closest(".f").classList.remove("err"); });
  $("#cl-lon").onchange = (e) => { cl.luogoOn = e.target.checked; $("#cl-lw").hidden = !cl.luogoOn; if (cl.luogoOn) $("#cl-luogo").focus(); };
  geoCollegata(prev);
  const fotoDoc = () => {
    const ph = $("#cl-ph"); ph.innerHTML = cl.foto.map((a, i) => `<div class="t" style="background-image:url('${a.data}')"><button type="button" data-fx="${i}" aria-label="Togli la foto">×</button></div>`).join("") + (cl.foto.length < MAX_FOTO ? `<label class="add">${ic("foto")}Foto<input type="file" accept="image/*" capture="environment" multiple></label>` : "");
    $$("[data-fx]", ph).forEach(b => b.onclick = () => { cl.foto.splice(+b.dataset.fx, 1); fotoDoc(); });
    const inp = $("input[type=file]", ph); if (inp) inp.onchange = async () => { const FL = Array.from(inp.files).slice(0, MAX_FOTO - cl.foto.length), ld = FL.length ? allegaInCorso($("#cl-docs"), FL.length) : null; let k = 0; for (const f of FL) { if (ld) ld.passo(++k, f.name); try { cl.foto.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (e) { toast("Impossibile leggere " + f.name); } } if (ld) ld.fine(); fotoDoc(); };
    $("#cl-docs").innerHTML = cl.doc.map((d, i) => `<div class="cl-doc">${ic("doc")}<span><b>${esc(d.name)}</b><small>${esc(d.desc)} · ${Math.max(1, Math.round(d.b64.length * 0.75 / 1024))} kB</small></span><button type="button" class="gx" data-dx="${i}" aria-label="Togli ${esc(d.name)}">×</button></div>`).join("");
    $$("[data-dx]").forEach(b => b.onclick = () => { cl.doc.splice(+b.dataset.dx, 1); fotoDoc(); });
  };
  fotoDoc();
  $("#cl-file").onchange = async (e) => {
    const FL = Array.from(e.target.files), ld = FL.length ? allegaInCorso($("#cl-docs"), FL.length) : null; let k = 0;
    try { for (const f of FL) { ld.passo(++k, f.name);
      if (/^image\//.test(f.type) && cl.foto.length < MAX_FOTO) { try { cl.foto.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (x) { toast("Impossibile leggere " + f.name); } continue; }
      if (cl.doc.length >= MAX_DOC) { toast("Al massimo " + MAX_DOC + " documenti."); break; }
      if (f.size > MAX_DOC_B) { toast(f.name + " è troppo grande (massimo 8 MB)."); continue; }
      const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = ko; r.readAsDataURL(f); });
      cl.doc.push({ name: f.name, mime: f.type || "application/octet-stream", kind: /pdf/i.test(f.type || f.name) ? "pdf" : "other", b64, desc: "Documento allegato" });
    } } finally { if (ld) ld.fine(); }
    e.target.value = ""; fotoDoc();
  };
  $("#cl-scan").onclick = () => scanner(pdf => { if (cl.doc.length >= MAX_DOC) { toast("Al massimo " + MAX_DOC + " documenti."); return; } cl.doc.push(pdf); fotoDoc(); });
  $("#cl-invia").onclick = () => inviaCollegata(it, rec, nt, T, zona, luogo0, prev);
}
function geoCollegata(prev) {
  const box = $("#cl-map"), btn = $("#cl-me"); if (!btn) return;
  let map = null, layer = null;
  const pinPrev = (n) => L.divIcon({ className: "gpin-w gpin-p", html: `<span class="gpin"><b>${n || ""}</b></span>`, iconSize: [40, 50], iconAnchor: [20, 48] });
  const disegna = (adatta) => {
    $("#cl-np").textContent = cl.punti.length;
    $("#cl-pl").innerHTML = geoLista(cl.punti).replace(/data-gdel/g, "data-cdel");
    $$("#cl-pl [data-cdel]").forEach(b => b.onclick = () => { cl.punti.splice(+b.dataset.cdel, 1); disegna(); });
    if (!map) return;
    layer.clearLayers();
    prev.forEach((p, i) => L.marker([p.lat, p.lng], { icon: pinPrev(prev.length > 1 ? i + 1 : ""), keyboard: false, title: "Comunicazione precedente" }).addTo(layer).bindTooltip("Comunicazione precedente"));
    cl.punti.forEach((p, i) => { const m = L.marker([p.lat, p.lng], { icon: pinIcon(cl.punti.length > 1 ? i + 1 : "+"), draggable: true, keyboard: false }).addTo(layer);
      m.on("dragend", () => { const ll = m.getLatLng(); cl.punti[i] = { lat: +ll.lat.toFixed(6), lng: +ll.lng.toFixed(6) }; disegna(); }); });
    const tutti = prev.concat(cl.punti);
    if (adatta && tutti.length > 1) map.fitBounds(L.latLngBounds(tutti.map(p => [p.lat, p.lng])).pad(0.3), { maxZoom: 17 });
  };
  const aggiungi = (p, z) => { if (cl.punti.length >= GEO_MAX) { toast("Puoi indicare al massimo " + GEO_MAX + " punti."); return; }
    cl.punti.push({ lat: +(+p.lat).toFixed(6), lng: +(+p.lng).toFixed(6) }); disegna(); if (map && z) map.setView([p.lat, p.lng], z); };
  if (box && window.L) {
    const t = prev.concat(cl.punti);
    map = L.map(box, { zoomControl: true }).setView(t.length ? [t[0].lat, t[0].lng] : [44.333, 8.44], t.length ? 17 : 13); tessere(map);
    layer = L.layerGroup().addTo(map); map.on("click", e => aggiungi(e.latlng));
    disegna(true); setTimeout(() => { map.invalidateSize(); disegna(true); }, 200);
  } else disegna();
  btn.onclick = () => { if (!("geolocation" in navigator)) { toast("Posizione non disponibile su questo telefono."); return; }
    navigator.geolocation.getCurrentPosition(pos => aggiungi({ lat: pos.coords.latitude, lng: pos.coords.longitude }, 18), () => toast("Posizione non disponibile: tocca la mappa."), { enableHighAccuracy: true, timeout: 15000 }); };
}
let inviandoCl = false;
async function inviaCollegata(it, rec, nt, T, zona, luogo0, prev) {
  if (inviandoCl) return;
  const e = $("#frm-e"), man = [];
  if (!cl.tipoC) man.push(["tipoC", "Che cosa colleghi"]);
  if (cl.tipoC === "Proposta" && !cl.titolo.trim()) man.push(["titolo", "Titolo"]);
  if (!cl.testo.trim()) man.push(["testo", "Descrizione"]);
  if (nt !== "proposte" && !cl.amb.length) man.push(["amb", T[1]]);
  $$(".f.err").forEach(x => x.classList.remove("err"));
  if (man.length) { man.forEach(([k]) => { const f = $(`.f[data-f="${k}"]`); if (f) f.classList.add("err"); }); e.hidden = false; e.innerHTML = `${ic("info")}<span><b>Mancano:</b> ${man.map(x => esc(x[1])).join(" · ")}</span>`; const f = $(`.f[data-f="${man[0][0]}"]`); if (f) f.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const tot = cl.foto.reduce((s, a) => s + a.data.length * 0.75, 0) + cl.doc.reduce((s, d) => s + d.b64.length * 0.75, 0);
  if (tot > 20 * 1024 * 1024) { e.hidden = false; e.innerHTML = `${ic("info")}<span>Foto e documenti superano 20 MB: togli qualche file.</span>`; return; }
  e.hidden = true;
  const values = { nome: OP.nome, zona, luogo: cl.luogoOn && cl.luogo.trim() ? cl.luogo.trim() : luogo0, descrizione: cl.tipoC === "Proposta" ? cl.testo.trim() : cl.tipoC + ": " + cl.testo.trim(), data_firma: oggi(), comunicazione: cl.tipoC, collegata_a: it.id };
  values[T[0]] = { sel: cl.amb.filter(x => T[2].includes(x)), other: "" };
  if (nt === "proposte") values.titolo = cl.titolo.trim();
  if (nt === "rifiuti") values.tipo = { sel: ["Segnalazione"], other: "" };
  const pp = cl.punti.length ? cl.punti : prev;
  if (pp.length) values.posizione = pp.length > 1 ? { lat: pp[0].lat, lng: pp[0].lng, punti: pp } : pp[0];
  const payload = { type: nt, token: cl.token, values, riservato: {}, stato: "Nuovo", sigs: {},
    atts: cl.foto.map((a, i) => ({ kind: "image", name: a.name || "foto_" + (i + 1) + ".jpg", mime: "image/jpeg", title: "Foto " + (i + 1), desc: cl.tipoC, b64: a.data.split(",")[1] }))
      .concat(cl.doc.map(d => ({ kind: d.kind, name: d.name, mime: d.mime, title: d.name.replace(/\.[^.]+$/, ""), desc: d.desc, b64: d.b64 }))) };
  const titolo = (nt === "proposte" ? values.titolo : values.descrizione).slice(0, 90), collega = it.id, btn = $("#cl-invia");
  inviandoCl = true; btn.disabled = true; btn.textContent = "Invio in corso…";
  try {
    const r = await call("create", { payload, origine: "Direttivo" }, 120000);
    let nota = "";
    try { await call("collega", { id: r.id, a: collega }); nota = " e collegata a " + collega; } catch (x) { nota = " (collegamento a " + collega + " non riuscito: chiedilo a un Coordinatore)"; }
    cl = null; sincronizza(true); esito(true, r.id, nota);
  } catch (x) {
    if (x instanceof ErrRete) { try { await IDB.put({ token: payload.token, payload, collega, titolo, t: new Date().toISOString() }); cl = null; esito(false); } catch (y) { toast("Senza rete e senza spazio sul telefono: riprova quando torna la connessione."); } }
    else { e.hidden = false; e.innerHTML = `${ic("info")}<span>${esc(x.message)}</span>`; }
  } finally { inviandoCl = false; const b2 = $("#cl-invia"); if (b2) { b2.disabled = false; b2.textContent = "Invia e collega a " + it.id; } }
}

/* ---------------- 1.6 scanner con la fotocamera: pagine migliorate (bianco e nero o colori) → un PDF ---------------- */
function caricaImg(file) { return new Promise((ok, ko) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); ko(new Error("immagine")); }; im.src = u; }); }
/* 2.26 – Scanner dei documenti, uguale nel Gestionale e nell'App Direttivo.
   Fotocamera dal vivo con i bordi del foglio riconosciuti e scatto automatico, raddrizzamento, correzione di ombre e luce,
   filtri, ritaglio a mano, più pagine. Tutto il lavoro sulle immagini avviene sul dispositivo (in un thread a parte);
   solo la lettura del testo, se richiesta, passa dall'OCR dell'archivio del Comitato. Nessuna libreria esterna. */
const SCANNER = (function () {
  /* ======================================================= calcolo (gira nel Worker) */
  function MOTORE() {
    /* bordi del foglio: gradiente → rette (Hough) → quadrilatero con il miglior riscontro */
    function trova(px, w, h) { return cerca(px, w, h, 1) || cerca(px, w, h, .4); }
    function cerca(px, w, h, sens) {
      const n = w * h, g = new Float32Array(n), b = new Float32Array(n);
      for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = px[j] * .3 + px[j + 1] * .5 + px[j + 2] * .2;
      const K = [1, 4, 6, 4, 1], t = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += K[k + 2] * g[y * w + Math.min(w - 1, Math.max(0, x + k))]; t[y * w + x] = s / 16; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let k = -2; k <= 2; k++) s += K[k + 2] * t[Math.min(h - 1, Math.max(0, y + k)) * w + x]; b[y * w + x] = s / 16; }
      const m = new Float32Array(n), dir = new Float32Array(n), hist = new Uint32Array(512);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x;
        const gx = b[i - w + 1] + 2 * b[i + 1] + b[i + w + 1] - b[i - w - 1] - 2 * b[i - 1] - b[i + w - 1], gy = b[i + w - 1] + 2 * b[i + w] + b[i + w + 1] - b[i - w - 1] - 2 * b[i - w] - b[i - w + 1];
        m[i] = Math.hypot(gx, gy); dir[i] = Math.atan2(gy, gx); hist[Math.min(511, m[i] | 0)]++; }
      let c = 0, th = 511; for (; th > 0; th--) { c += hist[th]; if (c > n * .07) break; } th = Math.max(14, th) * sens;
      const ed = new Uint8Array(n), NT = 180, dg = Math.ceil(Math.hypot(w, h)), acc = new Float32Array(NT * 2 * dg);
      for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; if (m[i] < th) continue;
        const a = dir[i], dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a)); if (m[i] < m[i + dy * w + dx] || m[i] < m[i - dy * w - dx]) continue; ed[i] = 1;
        const t0 = Math.round(a * 180 / Math.PI); for (let d = -6; d <= 6; d++) { const q = ((t0 + d) % 180 + 180) % 180, r = q * Math.PI / 180; acc[q * 2 * dg + Math.round(x * Math.cos(r) + y * Math.sin(r)) + dg] += Math.min(3, m[i] / th); } }
      const L = [], A = acc.slice(), minV = Math.min(w, h) * .18;
      for (let k = 0; k < 26; k++) { let bi = 0, bv = 0; for (let i = 0; i < A.length; i++) if (A[i] > bv) { bv = A[i]; bi = i; } if (bv < minV) break;
        const q = bi / (2 * dg) | 0, r = bi % (2 * dg) - dg; L.push({ q, r, v: bv });
        for (let d = -9; d <= 9; d++) { let q2 = q + d, s = 1; if (q2 < 0) { q2 += 180; s = -1; } else if (q2 >= 180) { q2 -= 180; s = -1; } for (let e = -7; e <= 7; e++) { const r2 = r * s + e + dg; if (r2 >= 0 && r2 < 2 * dg) A[q2 * 2 * dg + r2] = 0; } } }
      const inc = (a, c2) => { const p = a.q * Math.PI / 180, q = c2.q * Math.PI / 180, D = Math.sin(q - p); if (Math.abs(D) < .3) return null; return [(a.r * Math.sin(q) - c2.r * Math.sin(p)) / D, (c2.r * Math.cos(p) - a.r * Math.cos(q)) / D]; };
      const V = L.filter(l => l.q < 45 || l.q >= 135), O = L.filter(l => l.q >= 45 && l.q < 135), mg = 3, fu = .04 * Math.max(w, h);
      const lum = (x, y) => b[Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0))];
      let mig = null;
      for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) for (let k = 0; k < O.length; k++) for (let z = k + 1; z < O.length; z++) {
        let P = [inc(V[i], O[k]), inc(V[j], O[k]), inc(V[j], O[z]), inc(V[i], O[z])]; if (P.some(p => !p || p[0] < -fu || p[1] < -fu || p[0] > w + fu || p[1] > h + fu)) continue;
        P = ordina(P); const ar = area(P) / n; if (ar < .14) continue;
        let ok = true, tot = 0, mn = 1, con = 0; const cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cy = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
        for (let s = 0; s < 4 && ok; s++) { const p = P[s], q = P[(s + 1) % 4], o = P[(s + 3) % 4], ux = q[0] - p[0], uy = q[1] - p[1], vx = o[0] - p[0], vy = o[1] - p[1], lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
          if (lu < 24 || Math.abs((ux * vx + uy * vy) / (lu * lv)) > .55) { ok = false; break; }
          let nx = -uy / lu, ny = ux / lu; if ((cx - p[0]) * nx + (cy - p[1]) * ny < 0) { nx = -nx; ny = -ny; }
          const N = Math.max(12, lu / 4 | 0); let hit = 0, val = 0, co = 0;
          for (let e = 1; e < N; e++) { const x = p[0] + ux * e / N, y = p[1] + uy * e / N; if (x < mg || y < mg || x > w - mg || y > h - mg) { continue; } val++;
            let f = 0; for (let d = -2; d <= 2 && !f; d++) { const X = Math.round(x + nx * d), Y = Math.round(y + ny * d); if (X >= 0 && Y >= 0 && X < w && Y < h && ed[Y * w + X]) f = 1; } hit += f; co += lum(x + nx * 5, y + ny * 5) - lum(x - nx * 5, y - ny * 5); }
          const su = val > N * .3 ? hit / val : 0; tot += su; mn = Math.min(mn, su); con += val ? Math.max(-20, Math.min(40, co / val)) : 0; }
        if (!ok || mn < .3) continue;
        const pt = tot / 4 + .35 * mn + (sens < 1 ? 1.1 : .55) * Math.sqrt(ar) + con / 4 * .022; if (!mig || pt > mig.pt) mig = { pt, P, mn, con: con / 4, su: tot / 4 };
      }
      if (!mig || mig.su < (sens < 1 ? .62 : .5) || (mig.con < 3 && mig.su < .75)) return null;
      return { q: mig.P.map(p => [Math.max(0, Math.min(1, p[0] / w)), Math.max(0, Math.min(1, p[1] / h))]), punti: mig.pt };
    }
    function ordina(P) { const cx = P.reduce((s, p) => s + p[0], 0) / 4, cy = P.reduce((s, p) => s + p[1], 0) / 4; const A = P.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
      let k = 0, v = 1e9; A.forEach((p, i) => { if (p[0] + p[1] < v) { v = p[0] + p[1]; k = i; } }); return [0, 1, 2, 3].map(i => A[(i + k) % 4]); }
    const area = (P) => { let s = 0; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
    /* raddrizza il quadrilatero; se le proporzioni sono quelle di un A4 il risultato è un A4 esatto */
    function omografia(W, H, P) {
      const A = [], S = [[0, 0], [W, 0], [W, H], [0, H]];
      for (let i = 0; i < 4; i++) { const [x, y] = S[i], [u, v] = P[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
      for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c] || 1e-9; for (let k = c; k < 9; k++) A[c][k] /= d; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c]; if (f) for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; } }
      return A.map(r => r[8]).concat(1);
    }
    /* larghezza/altezza reali del foglio fotografato di sbieco (punto principale al centro della foto; Zhang e He, 2006) */
    function proporzione(P, w, h) {
      const v = (p) => [p[0] - w / 2, p[1] - h / 2, 1], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], S = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const m1 = v(P[0]), m2 = v(P[1]), m3 = v(P[3]), m4 = v(P[2]), k2 = S(X(m1, m4), m3) / S(X(m2, m4), m3), k3 = S(X(m1, m4), m2) / S(X(m3, m4), m2), n2 = m2.map((a, i) => k2 * a - m1[i]), n3 = m3.map((a, i) => k3 * a - m1[i]);
      if (Math.abs(n2[2]) < .02 || Math.abs(n3[2]) < .02) { const z = Math.hypot(n2[0], n2[1]) / Math.hypot(n3[0], n3[1]); return z > .2 && z < 5 ? z : 0; }
      const f2 = -(n2[0] * n3[0] + n2[1] * n3[1]) / (n2[2] * n3[2]), L = Math.max(w, h); if (!(f2 > L * L * .25 && f2 < L * L * 36)) { const z = Math.hypot(n2[0], n2[1]) / Math.hypot(n3[0], n3[1]); return z > .2 && z < 5 ? z : 0; }
      const z = Math.sqrt((n2[0] * n2[0] + n2[1] * n2[1]) / f2 + n2[2] * n2[2]) / Math.sqrt((n3[0] * n3[0] + n3[1] * n3[1]) / f2 + n3[2] * n3[2]); return z > .2 && z < 5 ? z : 0;
    }
    function raddrizza(px, w, h, q, lato) {
      const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4, st = q.every((p, i) => (p[0] === 0 || p[0] === 1) && (p[1] === 0 || p[1] === 1)) ? 0 : .006;      // un filo dentro il bordo: niente striscia del tavolo
      const P = q.map(p => [(p[0] + (cx - p[0]) * st) * w, (p[1] + (cy - p[1]) * st) * h]), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      let W = Math.max(d(P[0], P[1]), d(P[3], P[2])), H = Math.max(d(P[0], P[3]), d(P[1], P[2])); const A4 = Math.SQRT2, pr = proporzione(P, w, h); if (pr) { if (W / H < pr) W = H * pr; else H = W / pr; } const r = Math.max(W, H) / Math.min(W, H);
      if (r > 1.2 && r < 1.65) { if (W > H) H = W / A4; else W = H / A4; }
      const k = Math.min(1.25, lato / Math.max(W, H)); W = Math.max(8, Math.round(W * k)); H = Math.max(8, Math.round(H * k));
      const M = omografia(W, H, P), o = new Uint8ClampedArray(W * H * 4);
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const z = M[6] * x + M[7] * y + 1; let u = (M[0] * x + M[1] * y + M[2]) / z, v = (M[3] * x + M[4] * y + M[5]) / z;
        u = u < 0 ? 0 : u > w - 1.001 ? w - 1.001 : u; v = v < 0 ? 0 : v > h - 1.001 ? h - 1.001 : v; const a = u | 0, b = v | 0, fx = u - a, fy = v - b, j = (b * w + a) * 4, e = j + w * 4;
        for (let c = 0; c < 3; c++) o[i + c] = (px[j + c] * (1 - fx) + px[j + 4 + c] * fx) * (1 - fy) + (px[e + c] * (1 - fx) + px[e + 4 + c] * fx) * fy; o[i + 3] = 255; }
      return { px: o, w: W, h: H };
    }
    /* luce del foglio, stimata a riquadri: togliendola spariscono ombre e giallo della lampada */
    function sfondo(px, w, h) {
      const B = Math.max(8, Math.round(Math.max(w, h) / 90)), gw = Math.ceil(w / B), gh = Math.ceil(h / B), S = [new Float32Array(gw * gh), new Float32Array(gw * gh), new Float32Array(gw * gh)], L = new Float32Array(B * B), I = new Int32Array(B * B);
      for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) { let n = 0; for (let y = gy * B; y < Math.min(h, gy * B + B); y += 2) for (let x = gx * B; x < Math.min(w, gx * B + B); x += 2) { const j = (y * w + x) * 4; I[n] = j; L[n++] = px[j] * .3 + px[j + 1] * .59 + px[j + 2] * .11; }
        const T = Float32Array.from(L.subarray(0, n)).sort(), s = T[Math.floor(n * .7)]; let r = 0, g = 0, b = 0, c = 0; for (let k = 0; k < n; k++) if (L[k] >= s) { r += px[I[k]]; g += px[I[k] + 1]; b += px[I[k] + 2]; c++; } const i = gy * gw + gx; S[0][i] = r / c; S[1][i] = g / c; S[2][i] = b / c; }
      /* chiusura (massimo e poi minimo dei dintorni): scritte, timbri e fasce scure non diventano «sfondo», i bordi delle ombre sì */
      const mm = (A, R, f) => { const t = new Float32Array(A.length), o = new Float32Array(A.length); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let m = A[y * gw + x]; for (let u = Math.max(0, x - R); u <= Math.min(gw - 1, x + R); u++) m = f(m, A[y * gw + u]); t[y * gw + x] = m; } for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let m = t[y * gw + x]; for (let v = Math.max(0, y - R); v <= Math.min(gh - 1, y + R); v++) m = f(m, t[v * gw + x]); o[y * gw + x] = m; } return o; };
      const D = S.map(A => mm(mm(A, 3, Math.max), 3, Math.min));
      const sf = (A) => { let a = A; for (let g = 0; g < 1; g++) { const o = new Float32Array(a.length); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let s = 0, n = 0; for (let v = Math.max(0, y - 1); v <= Math.min(gh - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(gw - 1, x + 1); u++) { s += a[v * gw + u]; n++; } o[y * gw + x] = s / n; } a = o; } return a; };
      return { B, gw, gh, C: D.map(sf) };
    }
    function filtra(px, w, h, modo) {
      if (modo === "orig") return px;
      const s = sfondo(px, w, h), o = new Uint8ClampedArray(px.length), { B, gw, gh, C } = s, tab = (f) => { const t = new Float32Array(1025); for (let i = 0; i < 1025; i++) t[i] = f(i / 800); return t; };
      const lisc = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
      const T = modo === "bn" ? tab(v => 255 * lisc((v - .52) / .34)) : modo === "grigi" ? tab(v => 255 * Math.pow(Math.max(0, Math.min(1, (v - .08) / .86)), 1.25)) : tab(v => 255 * Math.pow(Math.max(0, Math.min(1, (v - .16) / .74)), 1.35));
      for (let y = 0, i = 0; y < h; y++) { let gy = (y + .5) / B - .5; gy = gy < 0 ? 0 : gy > gh - 1 ? gh - 1 : gy; const y0 = Math.min(gh - 1, gy | 0), y1 = Math.min(gh - 1, y0 + 1), fy = gy - y0;
        for (let x = 0; x < w; x++, i += 4) { let gx = (x + .5) / B - .5; gx = gx < 0 ? 0 : gx > gw - 1 ? gw - 1 : gx; const x0 = gx | 0, x1 = Math.min(gw - 1, x0 + 1), fx = gx - x0, a = y0 * gw + x0, b = y0 * gw + x1, c = y1 * gw + x0, d = y1 * gw + x1, v = [0, 0, 0];
          for (let k = 0; k < 3; k++) { const F = C[k], z = (F[a] * (1 - fx) + F[b] * fx) * (1 - fy) + (F[c] * (1 - fx) + F[d] * fx) * fy; v[k] = Math.min(1.25, px[i + k] / Math.max(24, z)); }
          if (modo === "doc") { const l = v[0] * .3 + v[1] * .59 + v[2] * .11, q = T[Math.min(1024, l * 800) | 0], f = 1.25 * q / Math.max(1, l * 255); for (let k = 0; k < 3; k++) o[i + k] = q + (v[k] - l) * 255 * f; }
          else { const q = T[Math.min(1024, (v[0] * .3 + v[1] * .59 + v[2] * .11) * 800) | 0]; o[i] = o[i + 1] = o[i + 2] = q; } o[i + 3] = 255; } }
      return o;
    }
    return { trova, raddrizza, filtra };
  }
  /* ======================================================= Worker (con ripiego sul thread principale) */
  let W = null, SOLO = null, seq = 0; const att = new Map();
  function avvia() {
    if (W || SOLO) return;
    try { const src = "const E=(" + MOTORE.toString() + ")();onmessage=(e)=>{const m=e.data;try{let r,t=[];if(m.f==='trova')r=E.trova(m.px,m.w,m.h);else{let p=m.q?E.raddrizza(m.px,m.w,m.h,m.q,m.lato):{px:m.px,w:m.w,h:m.h};r={w:p.w,h:p.h,px:E.filtra(p.px,p.w,p.h,m.modo)};t=[r.px.buffer];}postMessage({n:m.n,r},t);}catch(x){postMessage({n:m.n,e:String(x&&x.message||x)});}};";
      const u = URL.createObjectURL(new Blob([src], { type: "text/javascript" })); W = new Worker(u); URL.revokeObjectURL(u);
      W.onmessage = (e) => { const a = att.get(e.data.n); if (!a) return; att.delete(e.data.n); e.data.e ? a[1](new Error(e.data.e)) : a[0](e.data.r); };
      W.onerror = () => { const A = [...att.values()]; att.clear(); W = null; SOLO = MOTORE(); A.forEach(a => a[1](new Error("Elaborazione non riuscita: riprova."))); };
    } catch (e) { SOLO = MOTORE(); }
  }
  function lavora(m, tr) { avvia(); if (SOLO) return Promise.resolve().then(() => { if (m.f === "trova") return SOLO.trova(m.px, m.w, m.h); const p = m.q ? SOLO.raddrizza(m.px, m.w, m.h, m.q, m.lato) : m; return { w: p.w, h: p.h, px: SOLO.filtra(p.px, p.w, p.h, m.modo) }; });
    return new Promise((ok, ko) => { m.n = ++seq; att.set(m.n, [ok, ko]); W.postMessage(m, tr || []); }); }
  /* ======================================================= immagini */
  const LATO = 2200, tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const dim = (s) => [s.videoWidth || s.naturalWidth || s.width, s.videoHeight || s.naturalHeight || s.height];
  function riduci(s, lato) { const [w, h] = dim(s), k = Math.min(1, lato / Math.max(w, h)), c = tela(Math.round(w * k), Math.round(h * k)), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(s, 0, 0, c.width, c.height); return c; }
  const dati = (c) => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
  async function bordi(s) { const c = riduci(s, 300), d = dati(c); return lavora({ f: "trova", px: d.data, w: c.width, h: c.height }, [d.data.buffer]); }
  function apriFile(f) { return new Promise((ok, ko) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); ko(new Error("Non riesco a leggere «" + (f.name || "la foto") + "».")); }; im.src = u; }); }
  function gira(c) { const o = tela(c.height, c.width), x = o.getContext("2d"); x.translate(o.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); return o; }
  const INTERO = [[0, 0], [1, 0], [1, 1], [0, 1]];
  async function sviluppa(p) {                                                        // dalla foto alla pagina: ritaglio, raddrizzamento, filtro, rotazione
    const d = dati(p.src), r = await lavora({ f: "pagina", px: d.data, w: p.src.width, h: p.src.height, q: p.q || INTERO, lato: LATO, modo: p.modo }, [d.data.buffer]);
    let c = tela(r.w, r.h); c.getContext("2d").putImageData(new ImageData(r.px, r.w, r.h), 0, 0); for (let i = 0; i < p.giri; i++) c = gira(c);
    p.w = c.width; p.h = c.height; p.url = c.toDataURL("image/jpeg", p.modo === "bn" ? .72 : .8); return p;
  }
  /* ======================================================= PDF: una pagina A4 per foglio, a tutta pagina */
  function pdf(pag) {
    const enc = new TextEncoder(), parti = [], off = []; let len = 0; const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parti.push(b); len += b.length; }, ogg = (n, f) => { off[n] = len; push(n + " 0 obj\n"); f(); push("\nendobj\n"); };
    push("%PDF-1.4\n"); const N = pag.length; ogg(1, () => push("<< /Type /Catalog /Pages 2 0 R >>")); ogg(2, () => push("<< /Type /Pages /Kids [" + pag.map((_, i) => (3 + i * 3) + " 0 R").join(" ") + "] /Count " + N + " >>"));
    pag.forEach((p, i) => { const n = 3 + i * 3, or = p.w > p.h, PW = or ? 841.89 : 595.28, PH = or ? 595.28 : 841.89, k = Math.min(PW / p.w, PH / p.h), iw = p.w * k, ih = p.h * k, j = Uint8Array.from(atob(p.url.split(",")[1]), c => c.charCodeAt(0));
      const s = "q " + iw.toFixed(2) + " 0 0 " + ih.toFixed(2) + " " + ((PW - iw) / 2).toFixed(2) + " " + ((PH - ih) / 2).toFixed(2) + " cm /I Do Q";
      ogg(n, () => push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH + "] /Resources << /XObject << /I " + (n + 1) + " 0 R >> >> /Contents " + (n + 2) + " 0 R >>"));
      ogg(n + 1, () => { push("<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + j.length + " >>\nstream\n"); push(j); push("\nendstream"); });
      ogg(n + 2, () => push("<< /Length " + s.length + " >>\nstream\n" + s + "\nendstream")); });
    const tot = 3 + N * 3, xr = len; let x = "xref\n0 " + tot + "\n0000000000 65535 f \n"; for (let i = 1; i < tot; i++) x += String(off[i]).padStart(10, "0") + " 00000 n \n"; push(x + "trailer\n<< /Size " + tot + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF\n");
    const o = new Uint8Array(len); let q = 0; parti.forEach(b => { o.set(b, q); q += b.length; }); let s = ""; for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode.apply(null, o.subarray(i, i + 0x8000)); return btoa(s);
  }
  /* ======================================================= interfaccia */
  const I = { x: '<path d="M18 6 6 18M6 6l12 12"/>', luce: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', foto: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>', taglia: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    gira: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', via: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', piu: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M20 6 9 17l-5-5"/>', cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>', auto: '<path d="M7 3H5a2 2 0 0 0-2 2v2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="m9 12 2 2 4-4"/>' };
  const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const FILTRI = [["doc", "Documento"], ["bn", "Bianco e nero"], ["grigi", "Grigi"], ["orig", "Originale"]];
  let aperto = null;
  function apri(o) {
    if (aperto) return; avvia(); o = Object.assign({ titolo: "Scansiona", max: 20, fatto() { } }, o);
    const box = document.createElement("div"); box.className = "scx"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", o.titolo);
    const S = { pag: [], k: 0, flusso: null, auto: true, luce: false, giro: 0, vivo: true }, $ = (s) => box.querySelector(s); aperto = S;
    const prima = document.activeElement, ov = document.body.style.overflow; document.body.style.overflow = "hidden"; document.body.append(box);
    const msg = (t) => { let m = $(".scx-m"); if (!m) { m = document.createElement("div"); m.className = "scx-m"; m.setAttribute("role", "status"); box.append(m); } m.textContent = t; clearTimeout(m.t); m.t = setTimeout(() => m.remove(), 3200); };
    const ferma = () => { S.giro++; if (S.flusso) S.flusso.getTracks().forEach(t => t.stop()); S.flusso = null; };
    const chiudi = () => { if (!S.vivo) return; S.vivo = false; ferma(); box.remove(); document.body.style.overflow = ov; document.removeEventListener("keydown", tasti, true); document.removeEventListener("visibilitychange", vista); aperto = null; if (prima && prima.isConnected) prima.focus(); };
    const esci = () => { if (S.pag.length && !confirm("Uscire senza usare " + (S.pag.length === 1 ? "la pagina scansionata" : "le " + S.pag.length + " pagine scansionate") + "?")) return; chiudi(); };
    const tasti = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); esci(); } }; document.addEventListener("keydown", tasti, true);
    const vista = () => { if (document.hidden) { if (S.flusso) { ferma(); S.sosp = true; } } else if (S.sosp) { S.sosp = false; if ($(".scx-v")) camera(); } }; document.addEventListener("visibilitychange", vista);
    const occupato = (t) => { let c = $(".scx-att"); if (!t) { if (c) c.remove(); return; } if (!c) { c = document.createElement("div"); c.className = "scx-att"; c.setAttribute("role", "status"); box.append(c); } c.innerHTML = "<i></i><span></span>"; c.lastChild.textContent = t; };
    async function nuova(src, q, foto) {
      if (S.pag.length >= o.max) { msg("Al massimo " + o.max + (o.max === 1 ? " pagina." : " pagine.")); return null; }
      const c = riduci(src, 3000); if (q === undefined) { const b = await bordi(c); q = b ? b.q : null; }
      const p = { src: c, q, modo: S.modo || "doc", giri: 0, senza: !q }; await sviluppa(p); if (!S.vivo) return null; S.pag.push(p); S.k = S.pag.length - 1; return p;
    }
    async function daFile(L) {
      occupato("Preparo le pagine…"); let n = 0; for (const f of L) { try { if (await nuova(await apriFile(f))) n++; else break; } catch (e) { msg(e.message); } } occupato(""); if (n) rivedi(); else if (!S.pag.length) camera(); }
    const scegli = (cam) => { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; if (cam) i.setAttribute("capture", "environment"); else i.multiple = true; i.className = "scx-if"; i.onchange = () => { const L = [...i.files]; i.remove(); if (L.length) { ferma(); daFile(L); } }; box.append(i); i.click(); };

    /* ---------------- 1. fotocamera */
    async function camera() {
      ferma(); const mio = S.giro; box.innerHTML = `<div class="scx-t"><button type="button" class="scx-b" data-a="x" aria-label="Chiudi">${ic("x")}</button><b></b><button type="button" class="scx-b" data-a="luce" aria-label="Luce" aria-pressed="false" hidden>${ic("luce")}</button><button type="button" class="scx-b scx-au" data-a="auto" aria-pressed="${S.auto}">${ic("auto")}<span>Auto</span></button></div>
        <div class="scx-c"><video class="scx-v" playsinline muted autoplay></video><canvas class="scx-o"></canvas><p class="scx-s" role="status">Avvio la fotocamera…</p></div>
        <div class="scx-g"><button type="button" class="scx-l" data-a="file">${ic("foto")}<span>Dalle foto</span></button><button type="button" class="scx-sc" data-a="scatta" aria-label="Scatta" disabled><i></i></button><button type="button" class="scx-l" data-a="fine" ${S.pag.length ? "" : "disabled"}>${S.pag.length ? `<img alt="" src="${S.pag[S.pag.length - 1].url}">` : ic("ok")}<span>${S.pag.length ? S.pag.length + (S.pag.length === 1 ? " pagina" : " pagine") : "Pagine"}</span></button></div>`;
      $(".scx-t b").textContent = o.titolo; const v = $(".scx-v"), ov2 = $(".scx-o"), st = $(".scx-s"), sc = $('[data-a="scatta"]');
      $('[data-a="x"]').onclick = esci; $('[data-a="file"]').onclick = () => scegli(false); $('[data-a="fine"]').onclick = () => { ferma(); rivedi(); };
      const au = $('[data-a="auto"]'); au.onclick = () => { S.auto = !S.auto; au.setAttribute("aria-pressed", S.auto); st.textContent = S.auto ? "Scatto automatico attivo" : "Scatta quando il foglio è inquadrato"; };
      const senza = (t) => { st.textContent = t; sc.disabled = false; sc.onclick = () => scegli(true); $(".scx-c").classList.add("no"); };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { senza("Tocca il pulsante per fotografare il foglio: bordi e luce li sistemo dopo lo scatto."); return; }
      let fl; try { fl = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 } } }); }
      catch (e) { if (S.giro === mio && S.vivo) senza(e.name === "NotAllowedError" ? "La fotocamera non è autorizzata per questa app. Tocca il pulsante per fotografare, oppure scegli una foto." : "Fotocamera dal vivo non disponibile. Tocca il pulsante per fotografare, oppure scegli una foto."); return; }
      if (S.giro !== mio || !S.vivo) { fl.getTracks().forEach(t => t.stop()); return; }
      S.flusso = fl; v.srcObject = fl; const tr = fl.getVideoTracks()[0]; try { await v.play(); } catch (e) { }
      let cap = {}; try { cap = tr.getCapabilities ? tr.getCapabilities() : {}; } catch (e) { }
      if (cap.torch) { const l = $('[data-a="luce"]'); l.hidden = false; l.onclick = async () => { S.luce = !S.luce; try { await tr.applyConstraints({ advanced: [{ torch: S.luce }] }); } catch (e) { S.luce = false; } l.setAttribute("aria-pressed", S.luce); }; }
      sc.disabled = false; let q = null, fermo = 0, persi = 0, scatto = false; st.textContent = "Inquadra il foglio";
      const disegna = () => { const r = v.getBoundingClientRect(), d = devicePixelRatio || 1; if (ov2.width !== Math.round(r.width * d)) { ov2.width = Math.round(r.width * d); ov2.height = Math.round(r.height * d); } const x = ov2.getContext("2d"); x.clearRect(0, 0, ov2.width, ov2.height); if (!q || !v.videoWidth) return;
        const k = Math.min(ov2.width / v.videoWidth, ov2.height / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k, X = (ov2.width - w) / 2, Y = (ov2.height - h) / 2; x.beginPath(); q.forEach((p, i) => x[i ? "lineTo" : "moveTo"](X + p[0] * w, Y + p[1] * h)); x.closePath(); x.fillStyle = "rgba(56,132,255,.22)"; x.fill(); x.lineWidth = 3 * d; x.strokeStyle = fermo > 2 ? "#34d399" : "#60a5fa"; x.lineJoin = "round"; x.stroke(); };
      const scatta = async () => { if (scatto) return; scatto = true; sc.disabled = true; box.classList.add("lampo"); setTimeout(() => box.classList.remove("lampo"), 160); try { navigator.vibrate && navigator.vibrate(30); } catch (e) { }
        try { let src = null, qv = q; if (window.ImageCapture && cap.width) { try { const b = await Promise.race([new ImageCapture(tr).takePhoto(), new Promise((_, ko) => setTimeout(() => ko(new Error("lento")), 3500))]); src = await apriFile(b); const [w, h] = dim(src); if (Math.max(w, h) < Math.max(v.videoWidth, v.videoHeight)) src = null; } catch (e) { src = null; } }
          if (src) { const b = await bordi(src); qv = b ? b.q : undefined; if (!b) { const [w, h] = dim(src), rf = w / h, rv = v.videoWidth / v.videoHeight; qv = Math.abs(rf - rv) < .02 ? q : null; } } else { src = riduci(v, 4000); }
          ferma(); occupato("Sistemo la pagina…"); await nuova(src, qv || null); occupato(""); if (S.vivo) rivedi(); }
        catch (e) { occupato(""); msg(e.message || "Scatto non riuscito: riprova."); if (S.vivo) camera(); } };
      sc.onclick = scatta;
      const passo = async () => { if (S.giro !== mio || !S.vivo || scatto) return; const t0 = performance.now();
        if (v.videoWidth) { try { const r = await bordi(v); if (S.giro !== mio || scatto) return;
          if (r) { persi = 0; const mv = q ? Math.max(...r.q.map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1]))) : 1; fermo = mv < .022 ? fermo + 1 : 0; q = q && mv < .06 ? r.q.map((p, i) => [q[i][0] * .4 + p[0] * .6, q[i][1] * .4 + p[1] * .6]) : r.q;
            const ar = Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % 4]; return s + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2; const bordo = q.some(p => p[0] < .004 || p[1] < .004 || p[0] > .996 || p[1] > .996);
            st.textContent = bordo ? "Allontana un po': il foglio esce dall'inquadratura" : ar < .28 ? "Avvicinati al foglio" : S.auto ? (fermo > 2 ? "Fermo così…" : "Tieni fermo il telefono") : "Foglio trovato: scatta";
            if (S.auto && fermo >= 7 && ar >= .28 && !bordo) { disegna(); scatta(); return; } }
          else if (++persi > 3) { q = null; fermo = 0; st.textContent = "Inquadra il foglio su un piano di colore diverso"; } disegna(); } catch (e) { } }
        setTimeout(passo, Math.max(40, 140 - (performance.now() - t0))); };
      passo();
    }
    /* ---------------- 2. revisione delle pagine */
    function rivedi() {
      if (!S.pag.length) { camera(); return; } S.k = Math.min(S.k, S.pag.length - 1); const p = S.pag[S.k];
      box.innerHTML = `<div class="scx-t"><button type="button" class="scx-b" data-a="x" aria-label="Chiudi">${ic("x")}</button><b>Pagina ${S.k + 1} di ${S.pag.length}</b><button type="button" class="scx-ok" data-a="ok">${ic("ok")}<span>${o.azione || "Usa"}</span></button></div>
        <div class="scx-p"><img alt="Pagina ${S.k + 1}"></div>
        <div class="scx-f" role="group" aria-label="Filtro">${FILTRI.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === p.modo}">${l}</button>`).join("")}</div>
        ${S.pag.length > 1 ? `<div class="scx-n">${S.pag.map((x, i) => `<button type="button" data-k="${i}" class="${i === S.k ? "on" : ""}" aria-label="Pagina ${i + 1}"><img alt="" src="${x.url}"><i>${i + 1}</i></button>`).join("")}</div>` : ""}
        <div class="scx-z"><button type="button" data-a="taglia">${ic("taglia")}<span>Ritaglia</span></button><button type="button" data-a="gira">${ic("gira")}<span>Ruota</span></button><button type="button" data-a="via">${ic("via")}<span>Elimina</span></button><button type="button" data-a="piu" ${S.pag.length >= o.max ? "disabled" : ""}>${ic("piu")}<span>Pagina</span></button></div>`;
      $(".scx-p img").src = p.url; if (p.senza) { p.senza = false; msg("Bordi non trovati: usa «Ritaglia» per sistemarli."); }
      const rifai = async (f) => { occupato("Sistemo la pagina…"); try { f(); await sviluppa(p); } catch (e) { msg(e.message); } occupato(""); if (S.vivo) rivedi(); };
      $('[data-a="x"]').onclick = esci; box.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { if (b.dataset.f !== p.modo) rifai(() => { p.modo = S.modo = b.dataset.f; }); }); box.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { S.k = +b.dataset.k; rivedi(); });
      $('[data-a="taglia"]').onclick = () => taglia(p); $('[data-a="gira"]').onclick = () => rifai(() => { p.giri = (p.giri + 1) % 4; }); $('[data-a="piu"]').onclick = camera;
      $('[data-a="via"]').onclick = () => { S.pag.splice(S.k, 1); S.k = Math.max(0, S.k - 1); rivedi(); };
      $('[data-a="ok"]').onclick = () => { const r = { pagine: S.pag.map(x => ({ url: x.url, w: x.w, h: x.h })) }; r.pdf = () => pdf(r.pagine); chiudi(); o.fatto(r); };
      $('[data-a="ok"]').focus();
    }
    /* ---------------- 3. ritaglio a mano, con lente */
    function taglia(p) {
      let q = (p.q || INTERO).map(x => x.slice());
      box.innerHTML = `<div class="scx-t"><button type="button" class="scx-b" data-a="no" aria-label="Annulla">${ic("x")}</button><b>Sposta gli angoli sul foglio</b><button type="button" class="scx-ok" data-a="si">${ic("ok")}<span>Applica</span></button></div><div class="scx-c scx-tg"><canvas class="scx-q"></canvas></div>
        <div class="scx-z"><button type="button" data-a="auto">${ic("auto")}<span>Trova i bordi</span></button><button type="button" data-a="tutto">${ic("foto")}<span>Foto intera</span></button></div>`;
      const c = $(".scx-q"), x = c.getContext("2d"), cont = $(".scx-tg"); let G = {}, sel = -1; const im = riduci(p.src, 1600);
      const misura = () => { const r = cont.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = r.width * d; c.height = r.height * d; c.style.width = r.width + "px"; c.style.height = r.height + "px"; const m = 26 * d, k = Math.min((c.width - 2 * m) / im.width, (c.height - 2 * m) / im.height); G = { d, k, w: im.width * k, h: im.height * k, X: (c.width - im.width * k) / 2, Y: (c.height - im.height * k) / 2 }; dis(); };
      const pt = (a) => [G.X + a[0] * G.w, G.Y + a[1] * G.h];
      const dis = () => { x.clearRect(0, 0, c.width, c.height); x.drawImage(im, G.X, G.Y, G.w, G.h); const P = q.map(pt); x.fillStyle = "rgba(8,12,22,.55)"; x.beginPath(); x.rect(G.X, G.Y, G.w, G.h); P.forEach((a, i) => x[i ? "lineTo" : "moveTo"](a[0], a[1])); x.closePath(); x.fill("evenodd"); x.beginPath(); P.forEach((a, i) => x[i ? "lineTo" : "moveTo"](a[0], a[1])); x.closePath(); x.lineWidth = 2.5 * G.d; x.strokeStyle = "#60a5fa"; x.stroke();
        P.forEach((a, i) => { x.beginPath(); x.arc(a[0], a[1], (i === sel ? 15 : 12) * G.d, 0, 7); x.fillStyle = "rgba(255,255,255,.92)"; x.fill(); x.lineWidth = 3 * G.d; x.stroke(); });
        if (sel >= 0) { const a = P[sel], R = 58 * G.d, sx = a[0] < c.width / 2 ? c.width - R - 10 * G.d : R + 10 * G.d, sy = R + 10 * G.d, z = 2.6; x.save(); x.beginPath(); x.arc(sx, sy, R, 0, 7); x.clip(); x.fillStyle = "#0b1020"; x.fillRect(sx - R, sy - R, 2 * R, 2 * R); x.drawImage(im, sx - q[sel][0] * G.w * z, sy - q[sel][1] * G.h * z, G.w * z, G.h * z); x.restore(); x.beginPath(); x.arc(sx, sy, R, 0, 7); x.lineWidth = 3 * G.d; x.strokeStyle = "#fff"; x.stroke(); x.beginPath(); x.moveTo(sx - 12 * G.d, sy); x.lineTo(sx + 12 * G.d, sy); x.moveTo(sx, sy - 12 * G.d); x.lineTo(sx, sy + 12 * G.d); x.lineWidth = 1.5 * G.d; x.strokeStyle = "#60a5fa"; x.stroke(); } };
      const qui = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * G.d, (e.clientY - r.top) * G.d]; }; let dx = 0, dy = 0;
      c.onpointerdown = (e) => { const a = qui(e); let v = 60 * G.d; sel = -1; q.map(pt).forEach((b, i) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < v) { v = d; sel = i; dx = b[0] - a[0]; dy = b[1] - a[1]; } }); if (sel >= 0) { c.setPointerCapture(e.pointerId); dis(); } };
      c.onpointermove = (e) => { if (sel < 0) return; const a = qui(e); q[sel] = [Math.max(0, Math.min(1, (a[0] + dx - G.X) / G.w)), Math.max(0, Math.min(1, (a[1] + dy - G.Y) / G.h))]; dis(); }; c.onpointerup = c.onpointercancel = () => { sel = -1; dis(); };
      const ro = new ResizeObserver(misura); ro.observe(cont); misura(); const fine = () => ro.disconnect();
      $('[data-a="no"]').onclick = () => { fine(); rivedi(); }; $('[data-a="tutto"]').onclick = () => { q = INTERO.map(a => a.slice()); dis(); };
      $('[data-a="auto"]').onclick = async () => { const r = await bordi(p.src); if (r) { q = r.q; dis(); } else msg("Non riconosco i bordi: sposta gli angoli con il dito."); };
      $('[data-a="si"]').onclick = async () => { const ar = Math.abs(q.reduce((s, a, i) => { const n = q[(i + 1) % 4]; return s + a[0] * n[1] - n[0] * a[1]; }, 0)) / 2; if (ar < .02) { msg("L'area scelta è troppo piccola."); return; } fine(); occupato("Sistemo la pagina…"); try { p.q = q; await sviluppa(p); } catch (e) { msg(e.message); } occupato(""); if (S.vivo) rivedi(); };
    }
    if (o.file && o.file.length) daFile(o.file); else camera();
  }
  /* ======================================================= lettura dei moduli: dal testo dell'OCR alle voci
     Prudente: riempie solo ciò che riconosce accanto all'etichetta stampata; la scrittura a mano va sempre controllata. */
  const NB = (s) => s.replace(/[|\[\]{}]+/g, " ").replace(/[_.…·•]{3,}/g, " ").replace(/[\s_]+/g, " ").replace(/^[\s:.,;*\-–—|]+|[\s:;,|*\-–—]+$/g, "").trim();
  const ET = { completo: /nome\s+e\s+cognome/, cognome: /cognome/, nome: /nome/, luogo_nascita: /nat[oa](?:\s*\/\s*a)?\s+a\b/, nascita: /data\s+di\s+nascita/, comune_residenza: /residente\s+in(?:\s*\(\s*comune\s*\))?/, indirizzo: /via\s+e\s+(?:numero\s+civico|n\.?\s*civico)/, email: /e\s*-?\s*mail/, cellulare: /cellulare/, telefono: /telefono/,
    ente: /associazione\s+o\s+ente|ente\s+o\s+associazione/, qualifica: /competenza\s+o\s+professione/, luogo: /indirizzo\s+o\s+luogo\s+preciso|luogo\s+preciso|via,?\s+civico\s+o\s+punto\s+di\s+raccolta/, titolo: /titolo(?:\s*\([^)]*\))?/, descrizione: /descrizione\s+del\s+problema|descrizione\s+dettagliata|descrizione/,
    da_quando: /da\s+quando\s+si\s+presenta/, benefici: /benefici\s+per\s+il\s+quartiere/, realizzazione: /come\s+si\s+potrebbe\s+realizzare/, soluzione: /proposta\s+di\s+soluzione/, competenze: /competenze\s+(?:o\s+abilitazioni\s+utili|che\s+metto\s+a\s+disposizione)/, limitazioni: /limitazioni\s+da\s+segnalare[^\n:]*/, motivo: /perch[eé]['’]?\s+(?:vuoi|vuole|vorrei|desider\w+)\s+partecipare|motivo\s+della\s+richiesta/ };
  const LUNGHI = ["luogo", "descrizione", "benefici", "realizzazione", "soluzione", "competenze", "motivo"];
  const FERMI = /^\s*(?:\d\.\s|zona\b|tema\b|ambito\b|argomento\b|tipo\b|gravit|gi[aà]\s+segnalat|se\s+s[iì]|punto\s+sulla|documento\s+di|numero\s+del\s+doc|chiede\b|dichiar|informativa|consenso|presa\s+visione|data\b|firma\b|il\/la\s|vuoi\s+part|rapporto\s+con|per\s+quali|giorni\b|fasce|frequenza|genitore|recapito|riservato|a\s+quali\s+tavoli|allegat|comitato\b|modulo\b)/i;
  const mesi = { gen: 1, feb: 2, mar: 3, apr: 4, mag: 5, giu: 6, lug: 7, ago: 8, set: 9, ott: 10, nov: 11, dic: 12 };
  function data(s) { s = String(s || "").replace(/[oO](?=\d)|(?<=\d)[oO]/g, "0").replace(/[lI](?=\d)|(?<=\d)[lI]/g, "1"); if (/\d\s*[\/.\-|]\s*\d/.test(s)) s = s.replace(/\s+/g, ""); let m = s.match(/(\d{1,2})\s*[\/.\-\s|]\s*(\d{1,2})\s*[\/.\-\s|]\s*(\d{4}|\d{2})\b/), g, k, a; if (m) { g = +m[1]; k = +m[2]; a = +m[3]; } else { m = s.toLowerCase().match(/(\d{1,2})\s+([a-z]{3})[a-z]*\s+(\d{4})/); if (!m || !mesi[m[2]]) return ""; g = +m[1]; k = mesi[m[2]]; a = +m[3]; }
    if (a < 100) a += a > (new Date().getFullYear() % 100) ? 1900 : 2000; const d = new Date(a, k - 1, g); return d.getFullYear() === a && d.getMonth() === k - 1 && d.getDate() === g && a > 1900 && d <= new Date() ? a + "-" + String(k).padStart(2, "0") + "-" + String(g).padStart(2, "0") : ""; }
  const maiu = (s) => s === s.toUpperCase() || s === s.toLowerCase() ? s.toLowerCase().replace(/(^|[\s'’\-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase()) : s;
  function leggi(testo, campi) {
    const R = String(testo || "").replace(/\r/g, "").split("\n").map(r => r.replace(/[☐☑☒□■▢◻]/g, " ").trim()).filter(r => r !== ""), V = {}, K = Object.keys(ET).filter(k => !campi || campi.includes(k) || (k === "completo" && campi.includes("nome")));
    const trovaE = (r) => { const O = []; for (const k of Object.keys(ET)) { const re = new RegExp("(^|[\\s:_.…|])(" + ET[k].source + ")(?=\\s*[*:)_.…]|\\s|$)", "ig"); let m; while ((m = re.exec(r))) { O.push({ k, i: m.index + m[1].length, f: m.index + m[0].length }); if (re.lastIndex === m.index) re.lastIndex++; } }
      O.sort((a, b) => a.i - b.i || (b.f - b.i) - (a.f - a.i)); const U = []; O.forEach(e => { const u = U[U.length - 1]; if (!u || e.i >= u.f) U.push(e); }); return U.filter((e, i) => { const pr = r.slice(i ? U[i - 1].f : 0, e.i), dp = r.slice(e.f); return i && /^\s*\*?\s*$/.test(pr) ? true : i === 0 ? pr.trim().length < 3 || /^\s*[*]?\s*:/.test(dp) : /^\s*[*]?\s*[:_.…]/.test(dp) || /[_.…]{2,}\s*$|\s{2,}$/.test(pr); }); };
    /* etichette in fila («Cognome   Nome») e valori sotto, su una riga o su più righe: i valori si danno alle etichette in attesa */
    const SALTA = /^\s*(?:in stampatello|facoltativ|via e civico,|un riferimento|punto di riferimento|\(?(?:una sola|anche pi[uù])|scrivere in|le voci con|barrare|pagina \d|n\. pratica)|riferimento per trovare|modulo da compilare a mano|pagina\s+\d+\s+di\s+\d/i;
    let ult = null, coda = [], dato = false; const met = (k, t, segue) => { t = NB(t); if (!t || !k) return false; if (V[k] && !segue) return false; V[k] = V[k] ? V[k] + " " + t : t; return true; };
    const dai = (r) => { const togli = (k) => { coda = coda.filter(x => x !== k); };
      if (coda.includes("email") && /@/.test(r)) { met("email", r); togli("email"); return; }
      if (coda.includes("nascita")) { const m = r.match(/\d[\d\s\/.\-|oOlI]{5,}\d/); if (m && data(m[0])) { met("nascita", m[0]); togli("nascita"); r = r.replace(m[0], "  "); if (!NB(r) || !coda.length) return; } }
      const T = coda.filter(k => k === "telefono" || k === "cellulare"); if (T.length && /^[\d\s+.\/\-oO]{6,}$/.test(r)) { met(T[0], r); togli(T[0]); return; }
      const F = coda.filter(k => !/^(nascita|email|telefono|cellulare)$/.test(k)); if (!F.length) return;
      if (F.length > 1 && !LUNGHI.includes(F[0])) { let P = r.split(/\s{2,}|\t|[|\[\]{}]+/).map(NB).filter(Boolean); if (P.length === 1 && NB(r).split(" ").length === F.length) P = NB(r).split(" "); if (P.length === F.length) { F.forEach((k, i) => { met(k, P[i]); togli(k); }); return; } }
      met(F[0], r, LUNGHI.includes(F[0])); if (!LUNGHI.includes(F[0])) togli(F[0]); else { ult = F[0]; coda = [F[0]]; } };
    R.forEach((r) => { if (SALTA.test(r)) return; const E = trovaE(r);
      if (E.length) { if (dato) coda = []; dato = false; ult = null; E.forEach((e, i) => { if (!met(e.k, r.slice(e.f, i + 1 < E.length ? E[i + 1].i : undefined).replace(/^\s*\*?\s*\([^)]*\)/, "")) && !V[e.k]) coda.push(e.k); }); return; }
      if (FERMI.test(r)) { coda = []; ult = null; return; } if (coda.length) { dato = true; dai(r); } });
    const o = {}; const metti = (k, v) => { if (v && K.includes(k) && (!campi || campi.includes(k))) o[k] = v; };
    const soloN = (s) => { s = NB(String(s || "").replace(/[^A-Za-zÀ-ÿ'’\-\s]/g, " ")); return s.length > 1 && s.length < 60 ? maiu(s) : ""; };
    let n = soloN(V.nome), c = soloN(V.cognome); const cc = soloN(V.completo);
    if (campi && !campi.includes("cognome")) metti("nome", cc || NB(n + " " + c)); else { if (cc && !n && !c) { const p = cc.split(" "); n = p.slice(0, p.length > 2 ? -1 : 1).join(" "); c = p[p.length - 1]; } metti("nome", n); metti("cognome", c); }
    const tutto = R.join("\n"), em = (String(V.email || "").replace(/\s*([@.])\s*/g, "$1").match(/[\w.+-]+@[\w-]+\.[\w.-]*\w/) || [""])[0].toLowerCase(); metti("email", em);
    const tel = (s) => { const d = String(s || "").replace(/[oO]/g, "0").replace(/[^\d+]/g, ""); return /^(\+39)?\d{6,11}$/.test(d) ? d.replace(/^(\+39)?(\d{3})(\d+)$/, (m, a, b, e) => (a ? a + " " : "") + b + " " + e) : ""; };
    metti("telefono", tel(V.telefono) || tel(V.cellulare)); metti("cellulare", tel(V.cellulare) || tel(V.telefono)); metti("nascita", data(V.nascita));
    ["luogo_nascita", "comune_residenza"].forEach(k => metti(k, soloN(V[k]))); ["indirizzo", "ente", "qualifica", "titolo", "da_quando", "limitazioni", ...LUNGHI].forEach(k => { const t = NB(V[k] || ""); if (t.length > 2) metti(k, t.slice(0, 3000)); });
    return { valori: o, testo: tutto };
  }
  /* ======================================================= riquadro «Scansiona il modulo» in testa ai moduli cartacei
     o: pagine [{data,name}] (elenco vivo), max, titolo, b1/b2 (classi dei pulsanti), cambia(), vedi(a,i), toast(t), leggi(pdfB64) → testo, campi, riempi(valori, testo) → quante voci */
  function riquadro(o) {
    const box = document.createElement("div"); box.className = "scr-b"; let testo = o.letto || "", n = -1, corso = false;
    const jpg = (a) => new Promise((ok) => { const im = new Image(); im.onload = () => ok({ url: a.data, w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => ok(null); im.src = a.data; });
    async function leggiOra(b) {
      if (corso) return; corso = true; b.disabled = true; b.textContent = "Leggo il foglio… (5-15 secondi)";
      try { const P = (await Promise.all(o.pagine.map(jpg))).filter(Boolean); testo = await o.leggi(pdf(P)); n = o.riempi(leggi(testo, o.campi).valori, testo); o.toast(n ? n + (n === 1 ? " voce letta" : " voci lette") + ": controllale con il foglio." : "Nessuna voce riconosciuta: scrivile a mano guardando il foglio."); }
      catch (e) { o.toast("Lettura non riuscita: " + e.message); } corso = false; if (box.isConnected) dis();
    }
    function dis() {
      const P = o.pagine, pieno = P.length >= o.max;
      box.innerHTML = `<div class="scr-h"><span class="scr-i">${ic("auto")}</span><span><b></b><small>${P.length ? "Controlla che si legga bene. Puoi aggiungere " + (pieno ? "al massimo " + o.max + " pagine." : "il retro o altre pagine.") : "Inquadra il foglio: l'app trova i bordi, lo raddrizza e toglie le ombre. Fronte e retro, con la firma visibile."}</small></span></div>
        ${P.length ? `<div class="scr-pg">${P.map((a, i) => `<figure><img alt="Pagina ${i + 1} del modulo" data-v="${i}"><button type="button" data-x="${i}" aria-label="Togli la pagina ${i + 1}">×</button><figcaption>Pag. ${i + 1}</figcaption></figure>`).join("")}</div>` : ""}
        <div class="scr-az"><button type="button" class="${P.length ? o.b2 : o.b1}" data-a="scan" ${pieno ? "disabled" : ""}>${P.length ? "Aggiungi una pagina" : "Scansiona con la fotocamera"}</button>${P.length ? (o.leggi ? `<button type="button" class="${o.b1}" data-a="leggi">Leggi il testo e compila</button>` : "") : `<button type="button" class="${o.b2}" data-a="foto">Scegli una foto</button>`}</div>
        ${testo ? `<details class="scr-let"><summary>Testo letto dal foglio</summary><pre></pre></details>` : ""}${P.length && o.leggi ? `<small class="scr-let">La lettura è sicura sullo stampato, incerta sulla scrittura a mano: le voci riempite sono segnate, confrontale sempre con il foglio.</small>` : ""}`;
      box.querySelector(".scr-h b").textContent = o.titolo; if (o.obbligo) { const r = document.createElement("span"); r.className = "req"; r.textContent = " *"; box.querySelector(".scr-h b").append(r); } box.querySelectorAll("[data-v]").forEach(i => { i.src = o.pagine[+i.dataset.v].data; i.onclick = () => o.vedi && o.vedi(o.pagine[+i.dataset.v], +i.dataset.v); });
      if (testo) box.querySelector("pre").textContent = testo; box.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { o.pagine.splice(+b.dataset.x, 1); o.cambia && o.cambia(); dis(); });
      const scan = (file) => apri({ titolo: o.titolo, azione: "Usa", max: o.max - o.pagine.length, file, fatto: (r) => { r.pagine.forEach(p => o.pagine.push(o.pagina ? o.pagina(p.url, o.pagine.length + 1) : { data: p.url, name: "modulo_" + (o.pagine.length + 1) + ".jpg" })); o.cambia && o.cambia(); dis(); } });
      box.querySelector('[data-a="scan"]').onclick = () => scan(null); const f = box.querySelector('[data-a="foto"]'); if (f) f.onclick = () => { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = true; i.onchange = () => { if (i.files.length) scan([...i.files]); }; i.click(); };
      const l = box.querySelector('[data-a="leggi"]'); if (l) l.onclick = () => leggiOra(l);
    }
    dis(); box.ridisegna = dis; return box;
  }
  return { apri, riquadro, leggi, pdf, _prova: { MOTORE, sviluppa, bordi } };
})();
/* scansione → PDF con nome, per segnalazioni e pratiche collegate */
function scanner(fatto) {
  SCANNER.apri({ titolo: "Scansiona un documento", azione: "Crea il PDF", max: 20, fatto: (r) => {
    const o = modale(`<h2>Nome del documento</h2><div class="f"><label for="sc-nome">Come si chiama?</label><input class="in" id="sc-nome" value="Documento scansionato" maxlength="80"></div><p class="hint">${r.pagine.length === 1 ? "1 pagina" : r.pagine.length + " pagine"} in un solo PDF.</p><button type="button" class="btn p" id="sc-ok">Allega il PDF</button><button type="button" class="btn t" id="sc-no">Annulla</button>`);
    $("#sc-nome", o).select(); $("#sc-no", o).onclick = chiudiModale;
    $("#sc-ok", o).onclick = () => { try { const nome = ($("#sc-nome").value.trim() || "Documento scansionato").replace(/[\\/:*?"<>|]/g, "-");
      fatto({ name: nome + ".pdf", mime: "application/pdf", kind: "pdf", b64: r.pdf(), desc: "Scansione di " + r.pagine.length + (r.pagine.length === 1 ? " pagina" : " pagine") }); chiudiModale(); toast("PDF creato e allegato."); } catch (x) { toast("Non sono riuscito a creare il PDF."); } };
  } });
}

/* ---------------- 1.6 foto a schermo intero (sopra la mappa) ---------------- */
/* 1.9 logo del Tavolo ingrandito (tocca il logo nella pagina del Tavolo) */
document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-logo-zoom]"); if (!b) return; e.preventDefault();
  const t = (TV && TV.tavoli || []).find(x => x.id === b.dataset.logoZoom); if (t && t.logo) vediFoto(t.logo, "Logo del Tavolo «" + t.nome + "»"); });
/* 1.9 intestazione dei documenti di un Tavolo: prima il Comitato (logo principale), poi il Tavolo */
function intestaTavolo(t, titolo) {   // 1.9.3 solo i due loghi affiancati: Comitato e Tavolo
  return `<div class="card itv" role="banner" aria-label="${esc((M.nome || "Comitato") + (t ? " – Tavolo " + t.nome : "") + (titolo ? " – " + titolo : ""))}">
    ${M.logo ? `<img class="itv-lc" src="${esc(M.logo)}" alt="Logo del ${esc(M.nome)}">` : ""}
    ${t ? (t.logo ? `<button type="button" class="tvl-z itv-lt" data-logo-zoom="${esc(t.id)}" aria-label="Ingrandisci il logo del Tavolo">${logoTav(t, "l")}</button>` : `<span class="itv-lt">${logoTav(t, "l")}</span>`) : ""}</div>`;
}
function vediFoto(src, titolo) {
  const o = document.createElement("div"); o.className = "fview"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", titolo || "Foto");
  o.innerHTML = `<button type="button" class="fview-x" aria-label="Chiudi">${ic("close")}</button><img src="${src}" alt="${esc(titolo || "Foto")}">${titolo ? `<span>${esc(titolo)}</span>` : ""}`;
  const chiudi = () => { o.remove(); document.removeEventListener("keydown", k); }, k = (e) => { if (e.key === "Escape") chiudi(); };
  o.onclick = (e) => { if (e.target === o || e.target.closest(".fview-x")) chiudi(); }; document.addEventListener("keydown", k); document.body.append(o);
}

/* ---------------- 1.6 componenti del Direttivo (referenti di zona) e comunicazioni dei Coordinatori ---------------- */
let DCOMP = ls.get("dcomp", null), MDIR = ls.get("mdir", null);
async function scaricaDirettivo() {
  try { const j = await call("dir_componenti", {}); DCOMP = j.componenti || []; ls.set("dcomp", DCOMP); } catch (e) { }
  try { const j = await call("mdir_list", {}); MDIR = j.messaggi || []; ls.set("mdir", MDIR); } catch (e) { }
  await scaricaMct();
}
/* ---------- 1.15 messaggi dei cittadini (App Cittadino › Consiglio Direttivo): ognuno vede solo quelli indirizzati a sé ---------- */
let MCT = ls.get("mct", null);
async function scaricaMct() { try { const j = await call("msg_citt_list", {}); MCT = { c: j.conversazioni || [], k: j.contatti || {} }; ls.set("mct", MCT); return true; } catch (e) { return false; } }
const mctNuovi = () => ((MCT && MCT.c) || []).reduce((n, c) => n + (c.nuovi ? 1 : 0), 0);
const mctQ = (t) => { const m = String(t || "").match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})/); if (!m) return ""; const o = new Date(), oggi = +m[1] === o.getDate() && +m[2] === o.getMonth() + 1 && +m[3] === o.getFullYear(); return oggi ? "oggi, " + m[4] : m[1] + "/" + m[2] + (+m[3] === o.getFullYear() ? "" : "/" + m[3]) + ", " + m[4]; };
function scrCittadini(id, letto) {
  const C = (MCT && MCT.c) || [], k = (MCT && MCT.k) || {};
  if (id) {
    const c = C.find(x => x.id === id);
    app.innerHTML = `<main class="scr">${topbar(c ? c.nome : "Messaggio", "#cittadini", c ? `<button type="button" class="ib" id="mc-del" aria-label="Elimina la conversazione">${ic("cestino")}</button>` : "", c ? c.tipo + " · messaggio personale" : "")}<div class="cnt mct">
      ${!c ? `<p class="hint">${letto ? "Conversazione non trovata: forse è stata eliminata." : "Carico la conversazione…"}</p>` : `<div class="mct-f" id="mct-f">${c.scambi.map(m => `<div class="mct-b ${m.da === "d" ? "io" : ""}"><p>${esc(m.x)}</p><small>${m.da === "d" ? "Tu" : esc(c.nome)} · ${esc(mctQ(m.t))}</small></div>`).join("")}${c.scambi.length && c.scambi[c.scambi.length - 1].da === "d" ? `<small class="mct-v">${c.letto ? "Letto" : "Inviato"}</small>` : ""}</div>
      <div class="f"><label for="mct-x">La tua risposta</label><textarea class="in" id="mct-x" rows="4" maxlength="1000"></textarea></div><button type="button" class="btn p" id="mct-ok">${ic("invio")} Rispondi</button>
      <div class="note">${ic("info")}<span>Rispondi a titolo di referente: non è una comunicazione ufficiale del Comitato. Se è un problema da seguire, inseriscilo come segnalazione.</span></div><a class="btn s" href="#segnala/nuova">${ic("segnala")} Crea una segnalazione</a>`}
    </div>${nav("")}</main>`;
    if (!c) { if (!letto) scaricaMct().then(() => { if (location.hash === "#cittadini/" + encodeURIComponent(id)) scrCittadini(id, true); }); return; }
    if (c.nuovi) call("msg_citt_letto", { id: c.id, n: c.scambi.length }).then(() => { MCT.c.filter(y => y.id === c.id && y.scambi.length === c.scambi.length).forEach(y => { y.nuovi = 0; }); ls.set("mct", MCT); }).catch(() => { });
    $("#mct-ok").onclick = async (e) => { const b = e.currentTarget, x = $("#mct-x").value.trim(); if (x.length < 2) { toast("Scrivi la risposta."); return; } b.disabled = true;
      try { const r = await call("msg_citt_rispondi", { id: c.id, testo: x }); MCT.c = [r.conversazione, ...MCT.c.filter(y => y.id !== c.id)]; ls.set("mct", MCT); toast("Risposta inviata."); if (location.hash === "#cittadini/" + encodeURIComponent(id)) scrCittadini(id, true); } catch (y) { b.disabled = false; toast(y.message); } };
    $("#mc-del").onclick = () => { const o = modale(`<h2>Eliminare la conversazione?</h2><p>I messaggi con ${esc(c.nome)} si cancellano dall'archivio, anche per il cittadino. Non si possono recuperare.</p><button type="button" class="btn d" id="md-si">Elimina</button><button type="button" class="btn t" id="md-no">Annulla</button>`);
      o.querySelector("#md-no").onclick = chiudiModale; o.querySelector("#md-si").onclick = async (e) => { e.target.disabled = true; try { await call("msg_citt_elimina", { id: c.id }); MCT.c = MCT.c.filter(y => y.id !== c.id); ls.set("mct", MCT); chiudiModale(); location.hash = "#cittadini"; } catch (y) { e.target.disabled = false; toast(y.message); } }; };
    if (!letto) { const n = c.scambi.length; scaricaMct().then(ok => { const y = ok && MCT.c.find(z => z.id === id); if (location.hash === "#cittadini/" + encodeURIComponent(id) && !$("#ov") && !$("#mct-x").value && (!y || y.scambi.length !== n || y.letto !== c.letto)) scrCittadini(id, true); }); }
    return;
  }
  app.innerHTML = `<main class="scr">${topbar("Messaggi dai cittadini", "#direttivo", `<button type="button" class="ib" id="mct-agg" aria-label="Aggiorna">${ic("refresh")}</button>`, "Scritti a te dall'App Cittadino")}<div class="cnt mct">
    ${C.length ? `<div class="sec">${C.map(c => { const u = c.scambi[c.scambi.length - 1] || {}; return `<a class="li pr vce" href="#cittadini/${encodeURIComponent(c.id)}"><span class="av cmp-av" style="width:44px;height:44px;font-size:16px">${esc(iniziali(c.nome))}</span><span class="mct-r"><b>${esc(c.nome)}</b><em>${u.da === "d" ? "Tu: " : ""}${esc(u.x)}</em><small>${esc(c.tipo)} · ${esc(mctQ(u.t))}</small></span>${c.nuovi ? `<span class="vce-n" aria-label="${c.nuovi} da leggere">${c.nuovi}</span>` : ""}${ic("next")}</a>`; }).join("")}</div>`
      : `<p class="hint">${MCT ? "Nessun messaggio. Chi ha una tessera del Comitato può scriverti dall'App Cittadino, nella pagina «Consiglio Direttivo»." : letto ? "Messaggi non disponibili: controlla la connessione e tocca Aggiorna." : "Carico i messaggi…"}</p>`}
    <section class="sec"><div class="lbl">I miei contatti nell'App Cittadino</div><div class="card"><p style="margin:0">Scegli se chi ha una tessera del Comitato può anche chiamarti o scriverti un'e-mail.</p>
      <label class="chk"><input type="checkbox" id="mk-t" ${k.mostraTel && k.telefono ? "checked" : ""} ${k.telefono ? "" : "disabled"}> <span>Mostra il telefono<small>${esc(k.telefono || "Numero mancante: chiedi a un Coordinatore di inserirlo")}</small></span></label>
      <label class="chk"><input type="checkbox" id="mk-e" ${k.mostraEmail && k.email ? "checked" : ""} ${k.email ? "" : "disabled"}> <span>Mostra l'e-mail<small>${esc(k.email || "E-mail mancante: chiedi a un Coordinatore di inserirla")}</small></span></label>
      <button type="button" class="btn s" id="mk-ok">Salva la scelta</button></div></section>
    <div class="note">${ic("shield")}<span>Nell'app i messaggi li vedi solo tu; sono conservati nell'archivio del Comitato finché non li elimini. Il telefono e l'e-mail compaiono solo se lo scegli e puoi toglierli quando vuoi.</span></div>
  </div>${nav("")}</main>`;
  $("#mct-agg").onclick = async () => { if (!await scaricaMct()) toast("Messaggi non aggiornati: controlla la connessione."); scrCittadini("", true); };
  $("#mk-ok").onclick = async (e) => { e.target.disabled = true; try { const t = $("#mk-t").checked, m = $("#mk-e").checked; await call("dir_contatti_miei", { telefono: t, email: m }); if (MCT) { MCT.k.mostraTel = t; MCT.k.mostraEmail = m; ls.set("mct", MCT); } toast("Scelta salvata."); } catch (x) { toast(x.message); } e.target.disabled = false; };
  if (!letto) { const p = JSON.stringify(MCT); scaricaMct().then(() => { if (location.hash === "#cittadini" && !$("#ov") && (JSON.stringify(MCT) !== p || !MCT)) scrCittadini("", true); }); }
}
const mieZone = () => ((DCOMP || []).find(c => OP && c.nome === OP.nome) || {}).zone || [];
let ordComp = ls.get("ordComp", "cognome");
function scrComponenti() {
  /* 1.9 grafica rivista: una riga per zona (nome breve + dettaglio sotto, referenti come gettoni a capo), zone libere in un solo riquadro;
     nelle schede dei componenti le etichette stanno sopra i valori, così i testi lunghi non si sovrappongono */
  const C = DCOMP || [], z = {}; C.forEach(c => (c.zone || []).forEach(x => (z[x] = z[x] || []).push(c)));
  const zBreve = (x) => { const m = String(x).match(/^([^(–]+?)\s*(?:\(([^)]*)\))?\s*(?:–\s*(.*))?$/) || []; return [String(m[1] || x).trim(), [m[2], m[3]].filter(Boolean).join(" · ")]; };
  const avatar = (c, n) => `<span class="av cmp-av${c.coord ? " co" : ""}" style="width:${n}px;height:${n}px;font-size:${Math.round(n * 0.36)}px">${esc(iniziali(c.nome))}</span>`;
  const zon = [...ZONE.filter(x => z[x] || !/^fuori dal/i.test(x)), ...Object.keys(z).filter(x => !ZONE.includes(x))], conRef = zon.filter(x => z[x]), libere = zon.filter(x => !z[x]);
  const io = OP && OP.nome, perc = GUIDA(), PART = /^(de|di|del|della|dello|dei|degli|da|dal|dalla|la|lo|le|li|mc|van|von)$/i;
  const cogn = (n) => { const w = String(n || "").trim().split(/\s+/); let k = w.length - 1; while (k > 1 && PART.test(w[k - 1])) k--; return k < 1 ? [w[0] || "", ""] : [w.slice(k).join(" "), w.slice(0, k).join(" ")]; };
  const peso = (c) => /^coordinat/i.test(c.ruolo || "") ? 0 : /^segretari/i.test(c.ruolo || "") ? 1 : c.invitato ? 3 : 2, perN = (a, b) => cogn(a.nome).join(" ").localeCompare(cogn(b.nome).join(" "), "it", { sensitivity: "base" });
  const ordinati = C.slice().sort((a, b) => ordComp === "ruolo" ? peso(a) - peso(b) || perN(a, b) : ordComp === "zona" ? String((a.zone || [])[0] || "\uffff").localeCompare(String((b.zone || [])[0] || "\uffff"), "it") || perN(a, b) : perN(a, b));
  app.innerHTML = `<main class="scr">${topbar("Componenti del Direttivo", "#direttivo", `<button type="button" class="ib" id="cp-agg" aria-label="Aggiorna">${ic("refresh")}</button>`, "Referenti di zona e incarichi")}<div class="cnt cmp">
    ${lgTop("logoDirettivo")}
    ${!C.length ? `<p class="hint">Collegati a Internet e tocca Aggiorna per scaricare i componenti.</p>` : ""}
    ${C.length ? `<section class="sec"><div class="cel-t"><div class="lbl">Componenti · ${C.length}</div><div class="chips" role="group" aria-label="Ordina per">${[["cognome", "Cognome"], ["ruolo", "Ruolo"], ["zona", "Zona"]].map(([k, l]) => `<button type="button" class="chip" data-ord="${k}" aria-pressed="${k === ordComp}">${l}</button>`).join("")}</div></div>
      <div class="cel" role="table" aria-label="Componenti del Direttivo"><div class="cel-h" role="row"><span role="columnheader">Nome</span><span role="columnheader">Ruolo</span><span role="columnheader">Zona</span><span role="columnheader">Incarichi e Tavoli</span>${perc ? `<span role="columnheader">Contatti</span>` : ""}</div>
      ${ordinati.map(c => { const p = cogn(c.nome); return `<div class="cel-r${perc ? " cc" : ""}" role="row" data-comp="${esc(c.nome)}"><span class="cel-n" role="cell">${avatar(c, 38)}<span><b>${esc(p[0])}</b> ${esc(p[1])}${c.nome === io ? `<em>Sei tu</em>` : ""}</span></span>
        <span class="cel-u" role="cell">${esc(c.ruolo || "Componente")}${c.invitato ? " · senza voto" : ""}</span><span class="cel-z" role="cell"${(c.zone || []).length ? "" : " data-vuoto"}>${(c.zone || []).map(x => `<i title="${esc(x)}">${esc(zBreve(x)[0])}</i>`).join("")}</span>
        <span class="cel-i" role="cell"${c.incarichi || (c.tavoli || []).length ? "" : " data-vuoto"}>${c.incarichi ? `<span>${esc(c.incarichi)}</span>` : ""}${(c.tavoli || []).map(t => `<a href="#tavolo/${encodeURIComponent(t.id)}">${esc(t.nome)} · ${esc(t.ruolo)}</a>`).join("")}</span>
        ${perc ? `<span class="cel-c" role="cell">${c.telefono ? `<a href="tel:${esc(c.telefono)}" aria-label="Chiama ${esc(c.nome)}">${ic("tel")}</a>` : ""}${c.email ? `<a href="mailto:${esc(c.email)}" aria-label="Scrivi a ${esc(c.nome)}">${ic("mail")}</a>` : ""}</span>` : ""}</div>`; }).join("")}</div></section>` : ""}
    ${zon.length ? `<section class="sec"><div class="lbl">Referenti di zona · ${conRef.length} su ${zon.length}</div>
      <div class="rz-w"><table class="rz${perc ? " cc" : ""}"><thead><tr><th scope="col">Zona</th><th scope="col">Referente</th>${perc ? `<th scope="col">Contatti</th>` : ""}</tr></thead><tbody>
      ${conRef.map(x => { const [b, d] = zBreve(x); return z[x].map((c, k) => `<tr class="${k ? "seg" : ""}"><td class="rz-z">${k ? "" : `<b>${esc(b)}</b>${d ? `<small>${esc(d)}</small>` : ""}`}</td><td class="rz-r"><span class="${c.nome === io ? "io" : ""}">${avatar(c, 30)}<span><b>${esc(c.nome)}</b><small>${esc(c.nome === io ? "Sei tu" : c.ruolo || "Componente")}</small></span></span></td>${perc ? `<td class="rz-c">${c.telefono ? `<a href="tel:${esc(c.telefono)}" aria-label="Chiama ${esc(c.nome)}">${ic("tel")}</a>` : ""}${c.email ? `<a href="mailto:${esc(c.email)}" aria-label="Scrivi a ${esc(c.nome)}">${ic("mail")}</a>` : ""}</td>` : ""}</tr>`).join(""); }).join("")}
      ${libere.map(x => { const [b, d] = zBreve(x); return `<tr class="lib"><td class="rz-z"><b>${esc(b)}</b>${d ? `<small>${esc(d)}</small>` : ""}</td><td class="rz-r"><em>Senza referente</em></td>${perc ? "<td></td>" : ""}</tr>`; }).join("")}</tbody></table></div></section>` : ""}
    <div class="note">${ic("info")}<span>Zone e incarichi li assegnano i Coordinatori nel Gestionale. Le segnalazioni di una zona possono essere affidate al suo referente.</span></div>
  </div>${nav("#componenti")}</main>`;
  $("#cp-agg").onclick = async () => { await scaricaDirettivo(); scrComponenti(); };
  $$("[data-ord]").forEach(b => b.onclick = () => { ordComp = b.dataset.ord; ls.set("ordComp", ordComp); const y = scrollY; scrComponenti(); scrollTo(0, y); $(`[data-ord="${ordComp}"]`).focus({ preventScroll: true }); });
}
function scrMessaggi() {
  const M = MDIR || [];
  app.innerHTML = `<main class="scr">${topbar("Dai Coordinatori", "#direttivo", `<button type="button" class="ib" id="ms-agg" aria-label="Aggiorna">${ic("refresh")}</button>`, "Comunicazioni interne al Direttivo")}<div class="cnt">
    ${M.length ? M.map(m => `<div class="card msg${m.letto ? "" : " nuovo"}" data-msg="${esc(m.id)}"><div class="chips sm"><span class="pl ${({ Riunione: "pb", Segnalazione: "pa", Promemoria: "pv" })[m.tipo] || "pg"}">${esc(m.tipo)}</span>${m.letto ? "" : `<span class="pl pr2">Nuova</span>`}</div>
      <b style="font-size:16px">${esc(m.oggetto)}</b><p style="margin:0;white-space:pre-wrap;font-size:14.5px">${esc(m.testo)}</p>
      <small class="muted">${esc(m.da)} · ${esc(dataIt(String(m.data || "").replace(" ", "T"), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}${m.dest && m.dest.length ? " · a " + esc(m.dest.join(", ")) : " · a tutto il Direttivo"}</small>
      ${m.rif && ITEMS.some(i => i.id === m.rif) ? `<a class="pos" href="#pratica/${encodeURIComponent(m.rif)}">${ic("doc")}<span style="flex:1">Apri ${esc(m.rif)}</span>${ic("next")}</a>` : m.rif ? `<small>Riferimento: ${esc(m.rif)}</small>` : ""}</div>`).join("")
      : `<p class="hint">Nessuna comunicazione dei Coordinatori.</p>`}
    <div class="note">${ic("shield")}<span>Comunicazioni interne al Direttivo: non inoltrarle fuori dal Direttivo.</span></div>
  </div>${nav("")}</main>`;
  if (GUIDA()) $("#ms-agg").insertAdjacentHTML("beforebegin", `<button type="button" class="ib" id="ms-new" aria-label="Scrivi al Direttivo">${ic("plus")}</button>`);
  const nw = $("#ms-new"); if (nw) nw.onclick = () => {
    const o = modale(`<h2>Scrivi al Direttivo</h2><div class="f"><label for="mw-t">Tipo</label><select class="in" id="mw-t">${["Comunicazione", "Riunione", "Segnalazione", "Promemoria"].map(x => `<option>${x}</option>`).join("")}</select></div>
      <div class="f"><label for="mw-o">Oggetto</label><input class="in" id="mw-o" maxlength="200"></div><div class="f"><label for="mw-x">Messaggio</label><textarea class="in" id="mw-x" rows="5" maxlength="4000"></textarea></div>
      <label class="chk"><input type="checkbox" id="mw-m" checked> Avvisa anche per e-mail</label><button type="button" class="btn p" id="mw-ok">${ic("invio")} Invia a tutto il Direttivo</button><button type="button" class="btn t" id="mw-no">Annulla</button>`);
    o.querySelector("#mw-no").onclick = () => chiudiModale();
    o.querySelector("#mw-ok").onclick = async (e) => { const og = o.querySelector("#mw-o").value.trim(), tx = o.querySelector("#mw-x").value.trim(); if (!og || !tx) { toast("Scrivi oggetto e messaggio."); return; }
      e.target.disabled = true; try { await call("mdir_invia", { messaggio: { tipo: o.querySelector("#mw-t").value, oggetto: og, testo: tx, rif: "", dest: [] }, email: o.querySelector("#mw-m").checked }); chiudiModale(); toast("Messaggio inviato al Direttivo."); await scaricaDirettivo(); scrMessaggi(); }
      catch (x) { e.target.disabled = false; toast(x.message); } };
  };
  $("#ms-agg").onclick = async () => { await scaricaDirettivo(); scrMessaggi(); };
  M.filter(m => !m.letto).forEach(m => { call("mdir_letto", { id: m.id }).then(() => { m.letto = true; ls.set("mdir", MDIR); }).catch(() => { }); });
}

/* ---------------- 1.8 moduli vuoti e locandina: PDF pronti dentro l'app, con «Indietro» ----------------
   Prima si apriva una finestra nuova con window.open: nell'app installata sul telefono non si poteva né stampare né chiudere
   e l'app restava bloccata. Ora i PDF sono file dell'app: si vedono in anteprima, si scaricano, si condividono (WhatsApp, e-mail,
   stampa del telefono) e sul PC si stampano direttamente. Si resta sempre nell'app. */
const STAMPA = {
  "modulo-segnalazione": ["Segnalazione di un problema", "Modulo vuoto da compilare a penna · A4", "#cartaceo"],
  "modulo-proposte": ["Modulo proposte", "Modulo vuoto da compilare a penna · A4", "#cartaceo"],
  "modulo-rifiuti": ["Raccolta rifiuti e igiene urbana", "Modulo vuoto da compilare a penna · A4", "#cartaceo"],
  "modulo-adesione": ["Dichiarazione di adesione", "Modulo vuoto da compilare a penna · A4", "#cartaceo"],
  "modulo-albo": ["Iscrizione all'Albo dei Volontari", "Modulo vuoto da compilare a penna · A4", "#cartaceo"],
  "modulo-esterno": ["Partecipante esterno ai Tavoli", "Modulo vuoto da compilare a penna · A4", "#cartaceo"],
  "locandina-app-cittadino": ["Locandina A4 dell'App Cittadino", "Con il QR code · per bacheche, negozi e sportello", "#condividi"] };
/* 1.9 i PDF impaginati (moduli e locandina) sono del Comitato: stanno nell'archivio (marchio) e restano sul dispositivo dopo il primo uso */
const stampaMem = new Map();
async function stampaFile(k, ext) {
  const key = k + "." + ext; if (stampaMem.has(key)) return stampaMem.get(key);
  const ck = "stampa/" + key + "?v=" + encodeURIComponent(M.ver || ""); let blob = null;
  try { const c = await caches.open("ctdir-stampa"); const r = await c.match(ck); if (r) blob = await r.blob(); } catch (e) { }
  if (!blob) {
    const j = await call("marchio_file", { k: "stampa:" + key }, 90000);
    if (!j.dati) throw new Error("Il file non è nell'archivio del Comitato.");
    const bin = atob(String(j.dati).split(",").pop()), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    blob = new Blob([u8], { type: ext === "pdf" ? "application/pdf" : "image/jpeg" });
    try { const c = await caches.open("ctdir-stampa"); await c.put(ck, new Response(blob)); } catch (e) { }
  }
  const o = { blob, url: URL.createObjectURL(blob) }; stampaMem.set(key, o); return o;
}
async function pdfBlob(k) { return (await stampaFile(k, "pdf")).blob; }
function scrStampa(k) {
  const s = STAMPA[k]; if (!s) { location.hash = "#cartaceo"; return; }
  const [tit, sub, back] = s, pc = matchMedia("(min-width:1024px)").matches;
  const puoCond = !!(navigator.canShare && navigator.share);
  app.innerHTML = `<main class="scr">${topbar(tit, back, "", sub)}<div class="cnt stp">
    <div class="stp-v">${pc ? `<iframe class="stp-if" title="${esc(tit)}"></iframe>` : `<img class="stp-img" alt="Anteprima: ${esc(tit)}">`}<p class="hint stp-att"><span class="spin sm"></span> Scarico il file dall'archivio del Comitato…</p></div>
    <div class="stp-a">
      ${pc ? `<button type="button" class="btn p" id="stp-print">${ic("doc")} Stampa</button>` : ""}
      ${puoCond ? `<button type="button" class="btn ${pc ? "s2" : "p"}" id="stp-share">${ic("share")} Condividi o stampa dal telefono</button>` : ""}
      <button type="button" class="btn s2" id="stp-dl">${ic("doc")} Scarica il PDF</button>
      <a class="btn t" href="${back}">${ic("back")} Torna indietro</a>
      <p class="hint">${pc ? "Il PDF è già impaginato in A4: stampa al 100% (dimensione reale)." : "«Condividi» apre il menu del telefono: da lì scegli «Stampa», WhatsApp, e-mail o Drive. Il PDF scaricato resta nella cartella Download."}</p>
    </div>
  </div>${nav(back)}</main>`;
  (async () => { const att = $(".stp-att");
    try { const f = await stampaFile(k, "pdf"); const fr = $(".stp-if"); if (fr) fr.src = f.url + "#view=FitH";
      const im = $(".stp-img"); if (im) { try { im.src = (await stampaFile(k, "jpg")).url; } catch (e) { im.replaceWith(Object.assign(document.createElement("p"), { className: "hint", textContent: "Anteprima non disponibile: usa «Scarica il PDF»." })); } }
      if (att) att.remove(); }
    catch (e) { if (att) att.innerHTML = esc(e instanceof ErrRete ? "Serve la connessione per il primo uso di questo file." : e.message + " Va aggiunto ai dati del Comitato nel progetto Apps Script dell'archivio (Marchio_stampa.html e Marchio_stampa2.html)."); }
  })();
  const pr = $("#stp-print");
  if (pr) pr.onclick = () => { const f = $(".stp-if"); try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { const fr = document.createElement("iframe"); fr.style.cssText = "position:fixed;width:0;height:0;border:0"; fr.src = (stampaMem.get(k + ".pdf") || {}).url || ""; document.body.append(fr); fr.onload = () => { try { fr.contentWindow.print(); } catch (x) { toast("Usa «Scarica il PDF» e stampalo."); } }; } };
  const sh = $("#stp-share");
  if (sh) sh.onclick = async () => {
    try { const f = new File([await pdfBlob(k)], k + ".pdf", { type: "application/pdf" });
      if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: tit }); else throw new Error("no");
    } catch (e) { if (e && e.name === "AbortError") return; toast("Condivisione non disponibile: usa «Scarica il PDF»."); }
  };
  $("#stp-dl").onclick = async () => {
    try { const b = await pdfBlob(k), u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = k + ".pdf"; document.body.append(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 1500); toast("PDF scaricato: lo trovi nei Download."); }
    catch (e) { toast("Senza rete il PDF non è ancora disponibile: riprova collegato."); }
  };
}

/* ---------------- 1.8 Tavoli tematici: elenco, richiesta di entrare, logo, schede progetto, resoconto e scheda dal telefono ---------------- */
const inizT = (n) => String(n || "").split(/[\s,]+/).filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join("") || "T";
const logoTav = (t, cls) => t.logo || M.logoTavoli ? `<img class="tvl ${cls || ""}" src="${esc(t.logo || M.logoTavoli)}" alt="">` : `<span class="tvl v ${cls || ""}" aria-hidden="true">${esc(inizT(t.nome))}</span>`;
const sonoNelTavolo = (t) => !!(t.ruolo || t.membro || (OP && String(t.nucleo || "").includes(OP.nome)));
function scrTavoli() {
  const T = (TV && TV.tavoli || []).filter(t => t.stato !== "Chiuso"), M = T.filter(sonoNelTavolo), A = T.filter(t => !sonoNelTavolo(t));
  const card = (t) => { const mr = t.mia_richiesta, att = (t.pratiche || []).filter(p => !CHIUSI.includes(p.stato)).length;
    return `<div class="tvc"><a class="tvc-a" href="#tavolo/${encodeURIComponent(t.id)}">${logoTav(t)}<span style="flex:1;min-width:0"><small>${esc(t.ruolo || (sonoNelTavolo(t) ? "Componente" : "Referente " + (t.referente || "—")))}</small><b>${esc(t.nome)}</b>
      <span class="meta"><em>${att} ${att === 1 ? "pratica aperta" : "pratiche aperte"} · ${(t.schede || []).length} ${(t.schede || []).length === 1 ? "progetto" : "progetti"}</em>${t.stato !== "Attivo" ? plx(t.stato) : ""}${(t.richieste || []).length && t.ruolo ? plx((t.richieste.length) + " da decidere", "pa") : ""}</span></span>${ic("next")}</a>
      ${!OSPITE() && !sonoNelTavolo(t) && t.stato === "Attivo" ? (mr && mr.stato === "In attesa" ? `<span class="tvc-r">${plx("Richiesta inviata il " + String(mr.t || "").slice(0, 10), "pa")}</span>` : `<button type="button" class="btn s2 tvc-b" data-entra="${esc(t.id)}">${ic("persone")} Chiedi di entrare</button>`) : ""}</div>`; };
  app.innerHTML = `<main class="scr">${topbar("Tavoli tematici", "#direttivo", `<button type="button" class="ib" id="tv-agg" aria-label="Aggiorna">${ic("refresh")}</button>`, "Studiano e propongono: decide il Direttivo")}<div class="cnt">
    ${lgTop("logoTavoli")}
    ${!TV ? `<p class="hint">Collegati a Internet e tocca Aggiorna per scaricare i Tavoli.</p>` : ""}
    <section class="sec"><div class="lbl">I miei Tavoli</div><div class="tvg">${M.length ? M.map(card).join("") : `<p class="hint">Non fai ancora parte di un Tavolo.</p>`}</div></section>
    ${A.length ? `<section class="sec"><div class="lbl">Altri Tavoli del Comitato</div><div class="tvg">${A.map(card).join("")}</div>
      ${OSPITE() ? "" : `<span class="hint">Chiedi di entrare: decidono il Referente o il vice del Tavolo. Ti arriva una notifica.</span>`}</section>` : ""}
    ${OSPITE() || !TV ? "" : `<section class="sec" id="tv-prj"><div class="lbl">Progetti dei Tavoli</div><div id="prj-box"></div></section>`}
    ${OSPITE() ? `<div class="note">${ic("shield")}<span>Sola lettura: i Tavoli sono gruppi di lavoro del Comitato; puoi seguirne pratiche, schede e proposte.</span></div>` : `<section class="sec"><div class="lbl">Un tema senza Tavolo?</div><button type="button" class="btn s2" id="tv-nuovo">${ic("proposta")} Proponi un nuovo Tavolo ai Coordinatori</button><span class="hint">Il Tavolo si istituisce con la delibera del Direttivo: la richiesta arriva ai Coordinatori.</span></section>`}
  </div>${nav("#direttivo")}</main>`;
  if ($("#prj-box")) { const N = T.map(tavPrg).filter(t => t.nuovo); PROGETTI.render($("#prj-box"), { id: "", nome: "", tutti: N, nuovo: N.length > 0 }); }      // 1.19 sotto i Tavoli, i progetti di tutti
  $("#tv-agg").onclick = async () => { PROGETTI.scorda(); await tavoliScarica(); scrTavoli(); };
  $$("[data-entra]").forEach(b => b.onclick = () => chiediIngresso((TV.tavoli || []).find(t => t.id === b.dataset.entra), scrTavoli));
  const nt = $("#tv-nuovo"); if (nt) nt.onclick = () => {
    const o = modale(`<h2>Proponi un nuovo Tavolo</h2><p class="sub">La richiesta arriva ai Coordinatori, che la portano in seduta del Direttivo.</p>
      <div class="f"><label for="nt-n">Nome del Tavolo <span class="req">*</span></label><input class="in" id="nt-n" maxlength="80" placeholder="es. Cultura ed eventi"></div>
      <div class="f"><label for="nt-m">Materia</label><input class="in" id="nt-m" maxlength="200" placeholder="Di cosa si occuperebbe"></div>
      <div class="f"><label for="nt-x">Perché serve</label><textarea class="in" id="nt-x" rows="3" maxlength="600"></textarea></div>
      <button type="button" class="btn p" id="nt-ok">Invia la richiesta</button><button type="button" class="btn t" id="nt-no">Annulla</button>`);
    o.querySelector("#nt-no").onclick = chiudiModale;
    o.querySelector("#nt-ok").onclick = async (e) => { e.target.disabled = true;
      try { await call("tavolo_proposta", { nome: $("#nt-n").value.trim(), materia: $("#nt-m").value.trim(), motivo: $("#nt-x").value.trim() }); chiudiModale(); toast("Richiesta inviata ai Coordinatori."); }
      catch (x) { e.target.disabled = false; toast(x.message); } };
  };
}
/* ---------------- 1.11 Appunti (modulo comune con il Gestionale) ---------------- */
APPUNTI.init({ call: (a, d, ms) => call(a, d, ms), toast: (t) => toast(t), puoInoltrare: () => GUIDA(), inoltrato: () => { tavoliScarica(); },
  vai: (id) => { const h = id ? "#appunti/" + encodeURIComponent(id) : "#appunti"; if (location.hash === h) route(); else location.hash = h; }, fissa: (id) => history.replaceState(null, "", "#appunti/" + encodeURIComponent(id)) });
function scrAppunti(id) {
  app.innerHTML = `<main class="scr">${topbar("Appunti", id ? "#appunti" : "#direttivo", "", id ? "" : "Personali e del Direttivo")}<div class="cnt apn-cnt"><div id="apn-box"></div></div>${nav("#direttivo")}</main>`;
  APPUNTI.render($("#apn-box"), id || null);
}
/* ---------------- 1.17 Progetti dei Tavoli (modulo comune con il Gestionale e l'App Cittadino) ---------------- */
/* 1.18 relazione di progetto: il generatore Word/PDF (relazione.js) e i modelli del Comitato si scaricano solo al primo uso, poi restano sul dispositivo */
let relLib = null;
const relCarica = () => relLib = relLib || new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "relazione.js?v=" + VERSIONE; s.onload = () => ok(); s.onerror = () => { relLib = null; s.remove(); ko(new Error("Per preparare la relazione la prima volta serve la rete.")); }; document.head.append(s); });
const relMem = {};
async function relModello(k) {
  if (relMem[k]) return relMem[k]; const ck = "modello/" + k + "?v=" + encodeURIComponent(M.ver || ""); let v = null;
  try { const r = await (await caches.open("ctdir-stampa")).match(ck); if (r) v = await r.json(); } catch (e) { }
  if (!v) { v = (await call("marchio_file", { k }, 120000)).dati; if (v) try { await (await caches.open("ctdir-stampa")).put(ck, new Response(JSON.stringify(v))); } catch (e) { } }
  return relMem[k] = v;
}
async function relazioneModelli(tav) {
  await relCarica(); const [modello, font, img] = await Promise.all(["docRelazione", "lettera", "letteraImg"].map(relModello)), t = (TV && TV.tavoli || []).find(x => x.id === tav) || {};
  return { modello, font, img, marchio: M, logo: t.logo || M.logoTavoli || "" };
}
REGOL.init({ gest: false, scrive: () => false, api: (a, x, ms) => call(a, x, ms || 60000), toast: (t) => toast(t) });
PROGETTI.init({ appunto: (id) => { location.hash = "#appunti/" + encodeURIComponent(id); }, relazione: relazioneModelli, toast: (t) => toast(t), zone: () => M.zoneBrevi || [], modulo: (id) => { location.hash = "#pratica/" + encodeURIComponent(id); },
  lista: async (tavolo) => (await call("prg_list", { tavolo })).progetti, leggi: async (id) => (await call("prg_leggi", { id })).progetto,
  arch: (d) => call("prg_arch", d, d.fa === "carica" ? 240000 : 60000), archFile: (d) => call("prg_arch_f", d, 120000), rel: (dati) => call("prg_rel", dati, 90000), fai: (azione, dati) => call("prg_fai", Object.assign({ azione }, dati), azione === "relazione" || azione === "allegato" ? 180000 : 60000), file: async (id, file, tav, ante) => (await call("prg_file", { id, file, anteprima: !!ante }, 60000)).file,
  vai: (tav, id) => { const h = !id ? "#progetti/" + encodeURIComponent(tav) : id === "nuovo" ? "#progetti/" + encodeURIComponent(tav) + "/nuovo" : "#progetto/" + String(id).split("/").map(encodeURIComponent).join("/"); if (location.hash === h) route(); else if (/\/nuovo$/.test(location.hash) && id) location.replace(h); else location.hash = h; } });
const tavPrg = (t) => ({ id: t.id, nome: t.nome, nuovo: t.stato === "Attivo" && LIVELLO() !== "invitato" && !!(sonoNelTavolo(t) || t.guida || GUIDA()) });
function scrProgetti(tid, sub) {
  const t = (TV && TV.tavoli || []).find(x => x.id === tid);
  app.innerHTML = `<main class="scr">${topbar(sub === "nuovo" ? "Nuovo progetto" : "Progetti", (sub ? "#progetti/" : "#tavolo/") + encodeURIComponent(tid), "", t ? t.nome : "Tavolo tematico")}<div class="cnt prj-cnt"><div id="prj-box"></div></div>${nav("#direttivo")}</main>`;
  PROGETTI.render($("#prj-box"), t ? tavPrg(t) : { id: tid, nome: "", nuovo: false }, sub === "nuovo" ? "nuovo" : null);
}
function scrProgetto(id, sotto) {
  const trova = () => (TV && TV.tavoli || []).find(x => (x.schede || []).some(y => y.id === id)), t = trova(), qui = location.hash;
  app.innerHTML = `<main class="scr">${topbar(sotto ? "Relazione" : "Progetto", sotto ? "#progetto/" + encodeURIComponent(id) : t ? "#progetti/" + encodeURIComponent(t.id) : "#tavoli", "", t ? t.nome : "")}<div class="cnt prj-cnt"><div id="prj-box"></div></div>${nav("#direttivo")}</main>`;
  if (t) PROGETTI.render($("#prj-box"), tavPrg(t), id + (sotto ? "/relazione" : ""));
  else tavoliScarica().then(() => { if (location.hash !== qui) return; if (trova()) scrProgetto(id, sotto); else $("#prj-box").innerHTML = `<p class="hint">Progetto non trovato.</p>`; });
}
function chiediIngresso(t, poi) {
  if (!t) return;
  const o = modale(`<h2>Chiedi di entrare nel Tavolo</h2><p class="sub">${esc(t.nome)} · Referente ${esc(t.referente || "—")}${t.vice ? " e vice " + esc(t.vice) : ""}</p>
    <div class="f"><div class="lb">Come vuoi partecipare</div><div class="chips" role="group"><button type="button" class="chip" data-ru="Nucleo stabile" aria-pressed="true">Nucleo stabile</button><button type="button" class="chip" data-ru="Partecipante" aria-pressed="false">Partecipante</button></div></div>
    <div class="f"><label for="ci-m">Perché (facoltativo)</label><textarea class="in" id="ci-m" rows="3" maxlength="500" placeholder="Competenze, zona che conosci, tempo a disposizione"></textarea></div>
    <button type="button" class="btn p" id="ci-ok">Invia la richiesta</button><button type="button" class="btn t" id="ci-no">Annulla</button>`);
  let ru = "Nucleo stabile";
  o.querySelectorAll("[data-ru]").forEach(b => b.onclick = () => { ru = b.dataset.ru; o.querySelectorAll("[data-ru]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  o.querySelector("#ci-no").onclick = chiudiModale;
  o.querySelector("#ci-ok").onclick = async (e) => { e.target.disabled = true;
    try { await call("tavolo_richiesta", { id: t.id, motivo: $("#ci-m").value.trim(), ruolo: ru }); chiudiModale(); toast("Richiesta inviata al Referente del Tavolo."); await tavoliScarica(); poi(); }
    catch (x) { e.target.disabled = false; toast(x.message); } };
}
async function decidiIngresso(t, nome, accetta, tipo) {
  const nota = accetta ? "" : (prompt("Motivo (facoltativo, lo riceve " + nome + "):") || "");
  try { await call("tavolo_richiesta_esito", { id: t.id, nome, tipo, accetta, nota }); toast(accetta ? nome + " è entrato nel Tavolo." : "Richiesta non accolta."); await tavoliScarica(); scrTavolo(t.id); }
  catch (x) { toast(x.message); }
}
async function prendiInoltro(t, id) {
  try { await call("tavolo_assegna", { id, tavolo: t.id }); toast("Pratica " + id + " assegnata al Tavolo."); await tavoliScarica(); scrTavolo(t.id); } catch (x) { toast(x.message); }
}
/* resoconto del Tavolo (modulo VTA) e scheda progetto: dal telefono li scrivono il Referente e il vice (o un Coordinatore).
   Arrivano nell'archivio come documenti interni; firma e trasmissione al Segretario si fanno dal Gestionale. */
const OPZ_TAV = ["Verde e beni comuni", "Strade e viabilità", "Ambiente e rifiuti", "Scuole, giovani e socialità"];
const oggiIso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
let dz = null;
const fI = (k, lab, req, tipo, ph, hint) => `<div class="f" data-f="${k}"><label for="d_${k}">${esc(lab)}${req ? ` <span class="req">*</span>` : ""}</label>${tipo === "area" ? `<textarea class="in" id="d_${k}" data-k="${k}" rows="3" maxlength="4000" placeholder="${esc(ph || "")}">${esc(dz.v[k] || "")}</textarea>` : `<input class="in" id="d_${k}" data-k="${k}" type="${tipo || "text"}" value="${esc(dz.v[k] || "")}" placeholder="${esc(ph || "")}">`}${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
const fChips = (k, lab, req, opts, multi) => { const cur = dz.v[k]; const on = (o) => multi ? (cur || []).includes(o) : cur === o;
  return `<div class="f" data-f="${k}" role="group" aria-label="${esc(lab)}"><div class="lb">${esc(lab)}${req ? ` <span class="req">*</span>` : ""}</div><div class="chips">${opts.map(o => `<button type="button" class="chip" data-ch="${k}" data-o="${esc(o)}" data-m="${multi ? 1 : ""}" aria-pressed="${on(o)}">${esc(o)}</button>`).join("")}</div></div>`; };
function legaDz(salva) {
  $$("[data-k]").forEach(i => i.oninput = i.onchange = () => { dz.v[i.dataset.k] = i.value; salva(); i.closest(".f").classList.remove("err"); });
  $$("[data-ch]").forEach(b => b.onclick = () => { const k = b.dataset.ch, o = b.dataset.o;
    if (b.dataset.m) { const s = new Set(dz.v[k] || []); s.has(o) ? s.delete(o) : s.add(o); dz.v[k] = [...s]; } else dz.v[k] = dz.v[k] === o ? "" : o;
    $$(`[data-ch="${k}"]`).forEach(x => x.setAttribute("aria-pressed", b.dataset.m ? (dz.v[k] || []).includes(x.dataset.o) : x.dataset.o === dz.v[k])); b.closest(".f").classList.remove("err"); salva(); });
}
function errDz(manca) {
  const e = $("#dz-e"); $$(".f.err").forEach(x => x.classList.remove("err"));
  if (!manca.length) { e.hidden = true; return false; }
  manca.forEach(([id]) => { const f = $(`.f[data-f="${id}"]`); if (f) f.classList.add("err"); });
  e.hidden = false; e.innerHTML = `${ic("info")}<span><b>Mancano:</b> ${manca.map(x => esc(x[1])).join(" · ")}</span>`;
  const f = $(`.f[data-f="${manca[0][0]}"]`); if (f) f.scrollIntoView({ block: "center", behavior: "smooth" }); return true;
}
function righeDz(k, campi, vuoto) {
  const L = dz.v[k] = dz.v[k] && dz.v[k].length ? dz.v[k] : [vuoto()];
  return `<div class="dzr" id="dzr-${k}">${L.map((r, i) => `<div class="card dzr-i"><div class="dzr-h"><b>${k === "argomenti" ? "Argomento " : "Azione "}${i + 1}</b>${L.length > 1 ? `<button type="button" class="gx" data-rx="${k}" data-i="${i}" aria-label="Togli">×</button>` : ""}</div>
    ${campi.map(([c, lab, tipo, ph]) => `<div class="f"><label for="r_${k}_${i}_${c}">${esc(lab)}</label>${tipo === "area" ? `<textarea class="in" id="r_${k}_${i}_${c}" data-r="${k}" data-i="${i}" data-c="${c}" rows="3" placeholder="${esc(ph || "")}">${esc(r[c] || "")}</textarea>` : `<input class="in" id="r_${k}_${i}_${c}" data-r="${k}" data-i="${i}" data-c="${c}" type="${tipo || "text"}" value="${esc(r[c] || "")}" placeholder="${esc(ph || "")}">`}</div>`).join("")}</div>`).join("")}
    <button type="button" class="btn t" data-radd="${k}">+ Aggiungi ${k === "argomenti" ? "un argomento" : "un'azione"}</button></div>`;
}
function legaRighe(salva, ridisegna) {
  $$("[data-r]").forEach(i => i.oninput = () => { dz.v[i.dataset.r][+i.dataset.i][i.dataset.c] = i.value; salva(); });
  $$("[data-rx]").forEach(b => b.onclick = () => { dz.v[b.dataset.rx].splice(+b.dataset.i, 1); salva(); ridisegna(); });
  $$("[data-radd]").forEach(b => b.onclick = () => { const k = b.dataset.radd; dz.v[k].push(k === "argomenti" ? { titolo: "", riferimento: "", sintesi: "", proposta: "" } : { cosa: "", chi: "", entro: "" }); salva(); ridisegna(); });
}
function scrResoconto(tid) {
  const t = (TV && TV.tavoli || []).find(x => x.id === tid);
  if (!t || !t.guida) { toast("Il resoconto lo scrivono il Referente o il vice del Tavolo."); location.hash = "#tavolo/" + encodeURIComponent(tid); return; }
  const kb = "vta_" + tid, sed = (t.sedute || []).slice().sort((a, b) => dtSed(b) - dtSed(a))[0];
  if (!dz || dz.tipo !== "vta" || dz.tid !== tid) dz = ls.get(kb, null) || { tipo: "vta", tid, token: token(), v: {
    numero: sed ? sed.numero : "", data: sed ? sed.data : oggiIso(), orario: sed ? sed.ora : "", luogo: sed ? sed.luogo || "" : "", modalita: "In presenza",
    referente: t.referente || "", componenti: [t.referente, t.vice].concat((t.membri || []).filter(m => m.tipo === "Direttivo").map(m => m.nome)).filter(Boolean).join(", "),
    aderenti: (t.membri || []).filter(m => m.tipo !== "Direttivo" && m.tipo !== "Esterno").map(m => m.nome).join(", "), ospiti: (t.membri || []).filter(m => m.tipo === "Esterno").map(m => m.nome + (m.ente ? " (" + m.ente + ")" : "")).join(", "),
    argomenti: sed && (sed.odg || []).length ? sed.odg.map(x => ({ titolo: x, riferimento: (String(x).match(/\b[A-Z]{3}-\d{4}-\d{4}\b/) || [""])[0], sintesi: "", proposta: "" })) : [], azioni: [] } };
  /* 1.13 appunti: quelli della riunione già spuntati, poi gli altri inoltrati al Tavolo */
  const sRif = (t.sedute || []).find(x => x.numero === dz.v.numero) || sed, inS = ((sRif && sRif.appunti) || []).map(p => ({ id: p.id, titolo: p.titolo, autore: p.autore, pdf: p.pdf, nome: p.nome, files: p.files || [], sed: true }));
  const ALL = inS.concat((t.appunti || []).filter(p => !inS.some(x => x.id === p.id)).map(p => ({ id: p.id, titolo: p.titolo, autore: p.autore, files: [] })));
  if (!dz.all) dz.all = inS.map(p => p.id);
  const salva = () => ls.set(kb, dz);
  app.innerHTML = `<main class="scr">${topbar("Resoconto del Tavolo", "#tavolo/" + encodeURIComponent(tid), "", t.nome)}<div class="cnt dzf" id="frm">
    ${intestaTavolo(t, "Resoconto della riunione")}
    <div class="note">${ic("info")}<span>Modulo VTA: le proposte che scrivi negli argomenti arrivano da sole al Direttivo. Firma e trasmissione al Segretario si fanno poi dal Gestionale.</span></div>
    <section class="sec"><div class="lbl">Riunione</div><div class="dz2">${fI("numero", "Riunione n.", false, "text", "es. 2/2026")}${fI("data", "Data", true, "date")}${fI("orario", "Orario", false, "text", "es. 18:00–19:30")}${fI("luogo", "Luogo")}</div>
      ${fChips("modalita", "Modalità", false, ["In presenza", "In collegamento audio-video", "Mista"])}</section>
    <section class="sec"><div class="lbl">Partecipanti</div>${fI("referente", "Referente", true)}${fI("componenti", "Componenti del Direttivo presenti", false, "area")}${fI("aderenti", "Aderenti e volontari", false, "area")}${fI("ospiti", "Ospiti ed esperti", false, "area")}</section>
    <section class="sec" data-f="argomenti"><div class="lbl">Argomenti trattati <span class="req">*</span></div>${righeDz("argomenti", [["titolo", "Argomento", "text", "Titolo"], ["riferimento", "Pratica di riferimento", "text", "es. SEG-2026-0012"], ["sintesi", "Sintesi della discussione", "area"], ["proposta", "Proposta da sottoporre al Direttivo", "area", "Facoltativa: se la scrivi, va al Direttivo"]], () => ({ titolo: "", riferimento: "", sintesi: "", proposta: "" }))}
      ${fI("svolgimento", "Note sullo svolgimento", false, "area")}</section>
    <section class="sec"><div class="lbl">Azioni concordate</div>${righeDz("azioni", [["cosa", "Cosa", "text"], ["chi", "Chi", "text"], ["entro", "Entro", "date"]], () => ({ cosa: "", chi: "", entro: "" }))}${fI("prossima", "Prossima riunione", false, "date")}</section>
    ${ALL.length ? `<section class="sec"><div class="lbl">Appunti da allegare</div>${ALL.map(p => `<label class="ck tv-ck"><input type="checkbox" data-all="${esc(p.id)}" ${dz.all.includes(p.id) ? "checked" : ""}> <span><b>${esc(p.titolo)}</b><small style="display:block;color:var(--muted)">${esc(p.autore)}${p.sed ? " · allegato alla convocazione" + (p.files.length ? ", con " + p.files.length + " file" : "") : " · inoltrato al Tavolo"}</small></span></label>`).join("")}<span class="hint">Si allega una copia in PDF: la prende l'archivio, il telefono non scarica nulla.</span></section>` : ""}
    <div id="dz-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="dz-ok">Invia il resoconto</button></div>${laterale("#tavoli")}</main>`;
  legaDz(salva); legaRighe(salva, () => { const y = scrollY; scrResoconto(tid); scrollTo(0, y); });
  $$("[data-all]").forEach(i => i.onchange = () => { dz.all = $$("[data-all]").filter(x => x.checked).map(x => x.dataset.all); salva(); });
  $("#dz-ok").onclick = async (e) => {
    const atts = ALL.filter(p => dz.all.includes(p.id)).flatMap(p => { const d = "Appunto " + p.id + " di " + p.autore; return (p.pdf ? [{ daFile: p.pdf, name: p.nome, title: p.titolo, desc: d }] : [{ daAppunto: p.id, title: p.titolo, desc: d }]).concat(p.files.map(f => ({ daFile: f.id, name: f.nome, title: f.nome, desc: "File dell'appunto " + p.id }))); }).slice(0, 12);
    const v = dz.v, arg = (v.argomenti || []).filter(a => String(a.titolo || "").trim() || String(a.sintesi || "").trim()), az = (v.azioni || []).filter(a => String(a.cosa || "").trim());
    const manca = []; if (!v.data) manca.push(["data", "Data"]); if (!String(v.referente || "").trim()) manca.push(["referente", "Referente"]); if (!arg.length) manca.push(["argomenti", "Almeno un argomento"]);
    if (errDz(manca)) return;
    const values = { tavolo: t.nome, numero: v.numero || "", data: v.data, orario: v.orario || "", modalita: v.modalita || "", luogo: v.luogo || "",
      referente: v.referente, componenti: v.componenti || "", aderenti: v.aderenti || "", ospiti: v.ospiti || "", argomenti: arg.map(a => ({ titolo: a.titolo || "", riferimento: a.riferimento || "", sintesi: a.sintesi || "", proposta: a.proposta || "" })),
      svolgimento: v.svolgimento || "", azioni: az, prossima: v.prossima || "" };
    e.target.disabled = true; e.target.textContent = "Invio in corso…";
    try { const r = await call("create", { payload: { type: "verbale_tavolo", token: dz.token, values, riservato: {}, stato: "Nuovo", sigs: {}, atts }, origine: "Direttivo" }, 180000);
      ls.del(kb); dz = null; toast("Resoconto " + r.id + " inviato: firmalo dal Gestionale."); await tavoliScarica(); location.hash = "#tavolo/" + encodeURIComponent(tid); }
    catch (x) { e.target.disabled = false; e.target.textContent = "Invia il resoconto"; errDz([]); toast(x instanceof ErrRete ? "Senza rete: il resoconto resta sul telefono, riprova quando torna la connessione." : x.message); }
  };
}

/* ---------------- percorsi ---------------- */
function route() {
  chiudiModale(); $$(".fview").forEach(x => x.remove()); if (APPUNTI.aperta()) APPUNTI.chiudi(); PROGETTI.chiudi();
  if (/^#collega(\?|$)/.test(location.hash)) { const L = leggiLink(location.href); history.replaceState(null, "", location.pathname + location.search);
    if (!L || L.errore) { toast("Il link dell'archivio non è valido."); }
    else if (!KEY) { API = L.api; ls.set("api", API); if (L.k) ls.set("chiavePronta", L.k); toast("Archivio del Comitato collegato dal link."); }
    else { cambiaArchivio(L.api, L.k); return; } }
  if (!KEY || !OP) { scrAccesso(); return; }
  const h = location.hash.replace(/^#/, "");
  const [a, b, c] = h.split("/").map(x => x && decodeURIComponent(x));
  window.scrollTo(0, 0);
  if (OSPITE() && (["volontari", "direttivo", "riunioni", "riunione", "messaggi", "cittadini", "componenti", "documenti", "appunti", "progetti", "progetto", "cartaceo", "tessera", "tessera-qr", "qr"].includes(a) || (a === "tavolo" && c))) { toast("Funzione riservata al Consiglio Direttivo."); location.replace("#home"); return; }
  if (OSPITE() && (!a || a === "home")) { scrHomeOspite(); return; }
  if (!a || a === "home") scrHome();
  else if (a === "assegnate") scrAssegnate();
  else if (a === "direttivo") scrDirettivo();
  else if (a === "menu") scrMenu();
  else if (a === "riunioni") scrRiunioni();
  else if (a === "collega" && b) scrCollegata(b);
  else if (a === "componenti") scrComponenti();
  else if (a === "messaggi") scrMessaggi();
  else if (a === "cittadini") scrCittadini(b || "");
  else if (a === "cartaceo" && b) scrCartaceoForm(b);
  else if (a === "cartaceo") scrCartaceo();
  else if (a === "condividi") scrCondividi();
  else if (a === "condividi-qr") scrCondividiQr();
  else if (a === "riunione") scrSeduta(b);
  else if (a === "tavolo" && c === "resoconto") scrResoconto(b);
  else if (a === "tavolo" && c === "scheda") location.replace("#progetti/" + encodeURIComponent(b) + "/nuovo");
  else if (a === "tavolo") { tavVisto = ""; scrTavolo(b); }
  else if (a === "tavoli") scrTavoli();
  else if (a === "progetti") scrProgetti(b, c);
  else if (a === "progetto") scrProgetto(b, c === "relazione");
  else if (a === "appunti") scrAppunti(b);
  else if (a === "stampa") scrStampa(b);
  else if (a === "pratica") scrPratica(b);
  else if (a === "documenti") scrDocumenti();
  else if (a === "mappa") scrMappa(b === "punto" ? "punto" : b, b === "punto" ? c : null);
  else if (a === "segnala" && b === "nuova") scrNuova(c || "");
  else if (a === "segnala" && b === "urgente") scrNuova("", true);
  else if (a === "segnala") scrSegnala();
  else if (a === "criticita") scrCriticita();
  else if (a === "allerta") scrAllerta();
  else if (a === "avvisi") scrAvvisi();
  else if (a === "profilo") scrProfilo();
  else if (a === "qr") scrQr();
  else if (a === "tessera") scrTessera();
  else if (a === "tessera-qr") scrTesseraQr();
  else if (a === "volontari") scrVolontariDir(b ? decodeURIComponent(b) : "");
  else scrHome();
}
window.addEventListener("hashchange", route);
{ let y = 0, ult = null;
  const lat = () => { const s = $("#app .side"); if (!s || s === ult) return; ult = s; s.scrollTop = y;
    const on = s.querySelector(".side-n:not(.side-f) a.on"), f = s.querySelector(".side-f");
    if (on) { const r = on.getBoundingClientRect(), b = s.getBoundingClientRect(), giu = b.bottom - (f ? f.offsetHeight : 0) - 8; if (r.bottom + s.scrollTop <= giu) s.scrollTop = 0; else if (r.bottom > giu) s.scrollTop += r.bottom - giu; else if (r.top < b.top + 8) s.scrollTop -= b.top + 8 - r.top; }
    y = s.scrollTop; s.addEventListener("scroll", () => { y = s.scrollTop; }, { passive: true }); };
  new MutationObserver(lat).observe(app, { childList: true, subtree: true }); }
window.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; const o = $("#ov"), b = o && [...o.querySelectorAll("button")].find(x => /^(Annulla|Chiudi|Non ora)/.test(x.textContent.trim())); if (b) b.click(); });
applicaMarchio();
route();
const prima0 = ITEMS;
if (KEY && OP) sincronizza().then(ok => { eventoStato().then(() => { if (location.hash.replace("#", "") === "home" || !location.hash) { boxEvento(); } }); if (ok && ITEMS !== prima0 && (!location.hash || /^#(home|assegnate|documenti)$/.test(location.hash)) && !$(".ov")) { const y = scrollY; route(); scrollTo(0, y); } });
/* 2.26 avvio veloce: l'app si apre dalla copia sul dispositivo; la versione nuova si prepara in sottofondo e si applica da sola se non stai lavorando */
(function () {
  if (!("serviceWorker" in navigator) || !(location.protocol === "https:" || location.hostname === "localhost")) return;
  var nato = Date.now(), toccata = false, prima = !!navigator.serviceWorker.controller, fatto = false;
  ["pointerdown", "keydown"].forEach(function (e) { window.addEventListener(e, function () { toccata = true; }, { capture: true, passive: true }); });
  function barra() { if (document.getElementById("agg-app")) return; var b = document.createElement("div"); b.id = "agg-app"; b.setAttribute("role", "status"); b.innerHTML = "<span>È pronta una versione nuova dell'app.</span><button type=\"button\">Aggiorna</button>"; b.querySelector("button").onclick = function () { location.reload(); }; document.body.append(b); }
  navigator.serviceWorker.addEventListener("controllerchange", function () { if (!prima) { prima = true; return; } if (fatto) return; fatto = true; if (document.hidden || (!toccata && Date.now() - nato < 20000)) location.reload(); else barra(); });
  window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (r) { var u = 0, ag = function () { if (navigator.onLine && Date.now() - u > 6e5) { u = Date.now(); r.update().catch(function () { }); } }; document.addEventListener("visibilitychange", function () { if (!document.hidden) ag(); }); setInterval(ag, 18e5); }).catch(function () { }); });
})();
}
