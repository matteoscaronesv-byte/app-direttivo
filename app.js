/* App Direttivo – Comitato Territoriale Lavagnola & limitrofi
   Per i componenti del Consiglio Direttivo che non sono Coordinatori. Stessa grafica dell'App Cittadino.
   Collegata all'archivio del Comitato (app web Apps Script) con la chiave personale CT-… del Gestionale.
   Le limitazioni (pratiche assegnate, documenti in sola lettura) valgono solo in questa app: l'archivio non cambia. */
"use strict";
{
const CFG = window.APP_DIRETTIVO || {};
const API = CFG.archivio || "";
const GSR = () => false;                       // le parti riprese dall'App Cittadino lo usano per il Portale: qui mai
const HS = "https:" + "/" + "/";
const LOGO = "logo.png";
const VERSIONE = "1.8.2";
const LS = "ctdir_";
const EMAIL = "quartierelavagnolacomitato@gmail.com";
const ZONE = ["Lavagnola", "Valle Lavanestro (Montemoro, Maschio)", "Valle Letimbro (San Bernardo in Valle, Santuario, Cimavalle)",
  "Alta Valle Letimbro (San Bartolomeo del Bosco, Naso di Gatto)", "Cantagalletto e loc. Ciatti – Via Mageni", "Marmorassi",
  "Via Repusseno", "Via San Nazario", "Via alla Strà", "Cadibona", "Fuori dal territorio del Comitato"];
const MAX_FOTO = 3, MAX_TOT = 6 * 1024 * 1024;
const CITTADINI = ["segnalazione", "proposte", "rifiuti", "adesione", "albo"];
const INTERNI = ["verbale_assemblea", "verbale_direttivo", "verbale_tavolo", "scheda", "patto", "comunicazione"];
const TIPO = { segnalazione: ["Segnalazione problema", "segnala", "c-blu"], proposte: ["Proposta", "proposta", "c-ver"], rifiuti: ["Rifiuti e igiene urbana", "rifiuti", "c-ara"],
  adesione: ["Dichiarazione di adesione", "adesione", "c-vio"], albo: ["Albo dei Volontari", "volontari", "c-ros"],
  verbale_assemblea: ["Verbale dell'Assemblea", "doc", "c-vio"], verbale_direttivo: ["Verbale del Direttivo", "doc", "c-vio"], verbale_tavolo: ["Resoconto del Tavolo", "doc", "c-blu"],
  scheda: ["Scheda progetto", "doc", "c-ver"], patto: ["Patto di collaborazione", "patto", "c-ara"], comunicazione: ["Comunicazione ufficiale", "invio", "c-ros"] };
const CHIUSI = ["Respinto", "Chiuso"], NUOVI = ["Nuovo"];
const LABELS = {"segnalazione":[["nome","Nome e cognome","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["zona","Zona del quartiere","radio"],["luogo","Indirizzo o luogo preciso","area"],["posizione","Punto sulla mappa","geo"],["tema","Tema","check"],["descrizione","Descrizione del problema","area"],["da_quando","Da quando si presenta","text"],["gravita","Gravità","radio"],["gia_segnalato","Già segnalato ad altri?","radio"],["gia_dettagli","Se sì: a chi, data e n. pratica","text"],["data_firma","Data","date"]],"proposte":[["nome","Nome e cognome","text"],["ente","Associazione o ente","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["zona","Zona interessata","radio"],["luogo","Luogo preciso","area"],["posizione","Punto sulla mappa","geo"],["titolo","Titolo (sintetizza l'argomento)","text"],["ambito","Ambito","check"],["descrizione","Descrizione dettagliata","area"],["benefici","Benefici per il quartiere","area"],["realizzazione","Come si potrebbe realizzare","area"],["partecipa","Vuoi partecipare allo sviluppo della proposta?","radio"],["come","Se sì, come","check"],["competenze","Competenze che metto a disposizione","text"],["data_firma","Data","date"]],"albo":[["nome","Nome","text"],["cognome","Cognome","text"],["nascita","Data di nascita","date"],["cellulare","Cellulare","tel"],["email","E-mail","email"],["zona","Zona di riferimento","radio"],["legame","Rapporto con il quartiere","check"],["attivita","Per quali attività","check"],["giorni","Giorni","check"],["fasce","Fasce orarie","check"],["frequenza","Frequenza indicativa","radio"],["competenze","Competenze o abilitazioni utili","area"],["limitazioni","Limitazioni da segnalare per la sicurezza","text"],["gen_nome","Genitore o tutore: nome e cognome","text"],["gen_recapito","Recapito del genitore","text"],["data_firma","Data","date"]],"rifiuti":[["nome","Nome e cognome","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["zona","Zona","radio"],["luogo","Via, civico o punto di raccolta","area"],["posizione","Punto sulla mappa","geo"],["tipo","Tipo","check"],["argomento","Argomento","check"],["descrizione","Descrizione","area"],["soluzione","Proposta di soluzione","area"],["data_firma","Data","date"]],"scheda":[["prog_numero","Progetto n. (assegnato dal Segretario)","text"],["titolo","Titolo del progetto","text"],["tavolo","Tavolo tematico proponente","check"],["origine","Origine della proposta","check"],["origine_n","N. segnalazione / proposta","text"],["zona","Zona interessata","check"],["luogo","Luogo o bene interessato","area"],["posizione","Punto sulla mappa","geo"],["data_presentazione","Data di presentazione","date"],["importato","Importato dal file","text"],["problema","Problema o bisogno da affrontare","area"],["obiettivo","Obiettivo","area"],["interventi","Interventi e attività previsti","area"],["beneficiari","Destinatari / beneficiari","area"],["risultato_atteso","Risultato atteso e come si misura","area"],["resp_nome","Responsabile del progetto (componente del Direttivo)","text"],["resp_contatti","Responsabile: telefono / e-mail","text"],["vice_nome","Vice responsabile","text"],["vice_contatti","Vice: telefono / e-mail","text"],["volontari","Volontari coinvolti e ruoli","area"],["soggetti","Altri soggetti coinvolti","check"],["soggetti_det","Dettaglio (ufficio comunale, nome associazione…)","text"],["fasi","Cronoprogramma","grid"],["data_inizio","Data di inizio prevista","date"],["durata","Durata stimata","text"],["strumento","Come si realizza","radio"],["strumento_ente","Quale ente","text"],["beni","Beni e servizi richiesti al Comune","check"],["spese_descr","Spese da far autorizzare dal Comune","area"],["spese_importo","Importo stimato (€)","text"],["lettere","Lettere ufficiali necessarie","area"],["sic_lavori","Il progetto prevede lavori pratici sul territorio?","radio"],["sic_ass","Coperto da patto o iniziativa comunale con assicurazione dei volontari?","radio"],["sic_ass_estremi","Estremi del patto / iniziativa","text"],["sic_elenco","Elenco partecipanti comunicato al Comune il","date"],["sic_rischi","Rischi principali individuati","area"],["dpi","Dispositivi di protezione necessari","check"],["sic_info","Informazione sui rischi: data e a cura di","text"],["minori","Minorenni partecipanti","radio"],["min_adulto","Adulto di riferimento (consenso dei genitori raccolto)","text"],["com","Come si informano i cittadini","check"],["prossimo_aggiornamento","Prossimo aggiornamento al Direttivo (almeno ogni due mesi, art. 12)","date"],["mantenimento","Mantenimento dopo la conclusione","area"],["appr_data","Seduta del","date"],["appr_verbale","Verbale n.","text"],["esito","Esito","radio"],["appr_modifiche","Modifiche o prescrizioni","area"],["conflitti","Conflitti di interessi dichiarati","radio"],["conflitti_det","Chi si è astenuto","text"],["chiusura_data","Data di conclusione","date"],["risultati","Risultati raggiunti","area"],["n_volontari","N. volontari che hanno partecipato","text"],["ore","Ore complessive","text"],["risposte","Risposte ottenute dal Comune o dagli enti","area"],["criticita","Criticità e suggerimenti","area"],["presa_data","Presa d'atto del Direttivo, seduta del","date"],["presa_verbale","Verbale n.","text"],["data_firma","Data","date"],["testo_originale","Testo del documento originale","area"]],"adesione":[["cognome","Cognome","text"],["nome","Nome","text"],["luogo_nascita","Nato/a a","text"],["nascita","Il","date"],["comune_residenza","Residente in (Comune)","text"],["indirizzo","Via e numero civico","text"],["email","E-mail","email"],["telefono","Telefono","tel"],["doc_tipo","Documento di identità","radio"],["doc_numero","Numero del documento","text"],["motivo","Motivo di iscrizione","check"],["motivo_indirizzo","Indirizzo di residenza, lavoro, studio o sede dell'associazione nel quartiere","text"],["data_firma","Savona, lì","date"]],"verbale_assemblea":[["importato","Importato dal file","text"],["numero","Verbale n.","text"],["tipo","Tipo di Assemblea","radio"],["data","Data","date"],["ora_inizio","Ora di inizio","text"],["ora_fine","Ora di chiusura","text"],["modalita","Modalità","radio"],["luogo","Luogo","text"],["convocazione","Convocazione pubblicata il / con","text"],["presidente","Presiede (Coordinatore)","text"],["verbalizzante","Segretario verbalizzante","text"],["n_aderenti","Aderenti al Comitato (n.)","text"],["n_aderenti_presenti","Aderenti presenti (n.)","text"],["n_cittadini","Altri cittadini presenti (n.)","text"],["direttivo_presenti","Componenti del Direttivo presenti","area"],["direttivo_assenti","Componenti del Direttivo assenti (giustificati)","area"],["ospiti","Amministratori comunali, ospiti e invitati","area"],["numero_legale","Numero legale","radio"],["odg","Punto","items",[["titolo","Argomento"],["discussione","Sintesi della discussione"],["decisione","Decisione"],["esito","Esito"],["voti","Voti: favorevoli / contrari / astenuti"]]],["svolgimento","Svolgimento della seduta","area"],["decisioni","Deliberazioni assunte","area"],["interventi","Intervento","items",[["chi","Chi interviene"],["tema","Tema o zona"],["sintesi","Segnalazione o proposta"],["seguito","Seguito"]]],["impegni","Impegni del Direttivo","area"],["varie","Varie ed eventuali","area"],["data_firma","Data","date"],["pubblicato_il","Verbale pubblicato il","date"],["testo_originale","Testo del documento originale","area"]],"verbale_direttivo":[["importato","Importato dal file","text"],["numero","Verbale n.","text"],["data","Data della seduta","date"],["ora_inizio","Ora di inizio","text"],["ora_fine","Ora di chiusura","text"],["modalita","Modalità","radio"],["luogo","Luogo","text"],["convocata_da","Convocata da","radio"],["convocazione","Convocazione inviata il / con","text"],["presidente","Presiede (Coordinatore)","text"],["verbalizzante","Segretario verbalizzante","text"],["n_componenti","Componenti in carica (n.)","text"],["n_presenti","Componenti presenti (n.)","text"],["presenti","Componenti presenti","area"],["assenti_giust","Assenti giustificati","area"],["assenti_ingiust","Assenti non giustificati","area"],["altri","Altri partecipanti senza diritto di voto","area"],["odg","Punto","items",[["titolo","Argomento"],["discussione","Sintesi della discussione"],["decisione","Decisione"],["esito","Esito"],["voti","Voti: favorevoli / contrari / astenuti"],["conflitti","Astenuti per conflitto di interessi"]]],["svolgimento","Svolgimento della seduta (dal verbale originale)","area"],["comunicazioni","Comunicazioni formali autorizzate","area"],["incarichi","Incarichi assegnati","area"],["varie","Varie ed eventuali","area"],["prossima","Prossima seduta","date"],["data_firma","Data","date"],["approvato_il","Verbale approvato nella seduta del","date"],["testo_originale","Testo del documento originale","area"]],"verbale_tavolo":[["importato","Importato dal file","text"],["tavolo","Tavolo","radio"],["tavolo_altro","Quale","text"],["numero","Riunione n.","text"],["data","Data","date"],["orario","Orario","text"],["modalita","Modalità","radio"],["luogo","Luogo","text"],["referente","Referente che coordina","text"],["componenti","Componenti del Direttivo","area"],["aderenti","Aderenti e volontari dell'Albo","area"],["ospiti","Ospiti ed esperti (funzione consultiva)","area"],["argomenti","Argomento","items",[["titolo","Argomento"],["riferimento","Riferimento"],["sintesi","Sintesi"],["proposta","Proposta da sottoporre al Direttivo"]]],["svolgimento","Svolgimento della seduta (dal verbale originale)","area"],["azioni","Azione","items",[["cosa","Che cosa"],["chi","Chi"],["entro","Entro"]]],["prossima","Prossima riunione","date"],["trasmesso","Resoconto trasmesso al Segretario il","date"],["data_firma","Data","date"],["testo_originale","Testo del documento originale","area"]],"comunicazione":[["numero","Comunicazione n. (protocollo)","text"],["data","Data della lettera","date"],["luogo","Luogo","text"],["dest_lettera","Destinatari come compaiono nella lettera","area"],["dest_email","E-mail dei destinatari","area"],["epc_lettera","Per conoscenza (e p.c.) nella lettera","area"],["epc_email","E-mail per conoscenza","area"],["oggetto","Oggetto","area"],["testo","Testo della lettera","area"],["allegati_elenco","Elenco degli allegati citati nella lettera","area"],["pratica","N. della pratica collegata","text"],["modo","Modo di invio","radio"],["mittente","Casella da cui parte la PEC","text"]],"patto":[["prop_formula","Formula","radio"],["prop_nome","Coordinatore proponente (nome e cognome)","text"],["prop_nascita_luogo","Nato/a a","text"],["prop_nascita_data","Il","date"],["prop_residenza","Residente a","text"],["prop_email","Indirizzo di posta elettronica","email"],["prop_tel","Cell.","text"],["prop_qualita","In qualità di","area"],["cf","Codice fiscale / Partita IVA","area"],["sede_comune","Con sede a","text"],["sede_cap","CAP","text"],["sede_indirizzo","In via","text"],["sede_email","Indirizzo di posta elettronica","email"],["premessa","PROPONE","area"],["beni","Bene materiale o bene immateriale (specificare)","area"],["localizzazione","Localizzazione dell'area","area"],["obiettivi","Obiettivi della proposta","area"],["attivita","Attività che si intendono realizzare","area"],["cittadini","Cittadini attivi coinvolti","area"],["durata","Durata del patto","text"],["risorse","Risorse che il proponente intende mettere a disposizione","area"],["sostegno","Forme di sostegno richieste al Comune","check"],["sostegno_det","Specificare","area"],["finalita","La presente proposta di Patto è funzionale a…","area"],["luogo_firma","Luogo","text"],["data_proposta","Data (li)","date"],["titolo","Titolo breve del patto","text"],["numero","Patto n.","text"],["zona","Zona interessata","check"],["posizione","Punto sulla mappa","geo"],["scheda_n","Scheda progetto collegata","text"],["importato","Importato dal file","text"],["appr_data","Approvato dal Consiglio Direttivo nella seduta del","date"],["appr_verbale","Verbale n.","text"],["invio_data","Inviato al Comune il","date"],["invio_modo","Mezzo di invio","text"],["invio_oggetto","Oggetto del messaggio PEC","text"],["prot_comune","Protocollo del Comune","text"],["esito","Esito","radio"],["firma_data","Sottoscritto con il Comune il","date"],["scadenza","Scadenza del patto","date"],["esito_note","Note sull'esito","area"],["testo_originale","Testo del documento originale","area"]]};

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
async function call(action, data, ms) {
  if (!API) throw new Error("Indirizzo dell'archivio mancante in config.js.");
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
let PRAT_FILE = "";
/* dall'elenco dell'archivio si tengono sul telefono solo le pratiche assegnate o inserite da sé, i documenti interni
   e le comunicazioni ufficiali: i dati degli altri cittadini non vengono salvati */
function filtra(items) {
  return (items || []).filter(it => INTERNI.includes(it.type) || (CITTADINI.includes(it.type) && (OSPITE() || mio(it)))).map(it => {
    const o = { id: it.id, type: it.type, ricevuto: it.ricevuto, stato: it.stato, origine: it.origine, zona: it.zona, oggetto: it.oggetto, estratto: it.estratto,
      assegnato: it.assegnato, inserito: it.inserito, aggiornato: it.aggiornato, pdf: it.pdf, version: it.version, firme: it.firme, collegata: it.collegata };
    if (CITTADINI.includes(it.type)) o.nome = it.nome;
    if (it.pos) o.pos = it.pos; if (it.punti) o.punti = it.punti;
    return o;
  });
}
let ITEMS = ls.get("items", []);
let SYNC = ls.get("sync", { rev: "", t: 0 });
let sincronizzando = null;
async function sincronizza(forza) {
  if (sincronizzando) return sincronizzando;
  sincronizzando = (async () => {
    try {
      await svuotaCoda();
      const tPrima = JSON.stringify(mieiTavoli().map(t => t.assegna)); await tavoliScarica(); (OSPITE() ? Promise.resolve() : scaricaDirettivo()).then(() => { const h = location.hash || "#home"; if ((h === "#home" || h === "#") && !$(".ov")) scrHome(); });
      const j = await call("list", { rev: forza || JSON.stringify(mieiTavoli().map(t => t.assegna)) !== tPrima ? "" : SYNC.rev }, 60000);
      if (j.operatore) { OP = Object.assign({}, OP, j.operatore); ls.set("operatore", OP); }
      if (!j.unchanged) { ITEMS = filtra(j.items); ls.set("items", ITEMS); const tieni = new Set(ITEMS.map(i => i.id));   // solo notifiche su pratiche e documenti visibili nell'app, o generali
        ls.set("notifiche", (j.notifiche || []).filter(importante).slice(0, 40)); }
      SYNC = { rev: j.rev || "", t: Date.now() }; ls.set("sync", SYNC);
      await riunione();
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
      await IDB.del(q.token); toast("Segnalazione inviata dalla coda: " + r.id);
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
function topbar(titolo, back, azione, sotto) {
  return `<header class="top">${back ? `<a class="ib" href="${back}" aria-label="Indietro">${ic("back")}</a>` : `<span class="ib"></span>`}<div class="tt"><h1>${esc(titolo)}</h1>${sotto ? `<small>${esc(sotto)}</small>` : ""}</div>${azione || '<span class="ib"></span>'}</header>`;
}
/* 1.7 menu riorganizzato: 5 schede in basso (Home, Assegnate, Segnala, Direttivo, Menu); ogni pagina accende la sua scheda */
const SEZ = { "#pratica": "#assegnate", "#collega": "#assegnate", "#mappa": "#menu", "#cartaceo": "#segnala", "#criticita": "#segnala",
  "#riunioni": "#direttivo", "#riunione": "#direttivo", "#tavolo": "#direttivo", "#tavoli": "#direttivo", "#stampa": "#segnala", "#messaggi": "#direttivo", "#componenti": "#direttivo", "#documenti": "#direttivo",
  "#allerta": "#menu", "#condividi": "#menu", "#profilo": "#menu", "#tessera": "#menu", "#qr": "#menu", "#avvisi": "#menu" };
const nonLetti = () => (MDIR || []).filter(m => !m.letto).length;
const notifNuove = () => (ls.get("notifiche", []) || []).filter(n => tms(n.t) > (ls.get("notifVisteT", 0) || 0)).length;
function nav(on) {
  on = on || "#" + (location.hash.replace(/^#/, "").split("/")[0] || "home");
  if (OSPITE()) { const io = [["home", "Home", "#home"], ["list", "Affidate", "#assegnate"], ["segnala", "Segnala", "#segnala"], ["persone", "Tavoli", "#tavoli"], ["griglia", "Menu", "#menu"]], at = SEZ[on] || on;
    return laterale(on) + `<nav class="nav" aria-label="Menu">${io.map(([i, l, h]) => `<a href="${h}" class="${h === at ? "on" : ""}" ${h === at ? 'aria-current="page"' : ""}><span class="nav-i">${ic(i)}</span><span>${l}</span></a>`).join("")}</nav>`; }
  const it = [["home", "Home", "#home"], ["list", "Assegnate", "#assegnate"], ["segnala", "Segnala", "#segnala"], ["direttivo", "Direttivo", "#direttivo"], ["griglia", "Menu", "#menu"]];
  const att = SEZ[on] || on, n = { "#assegnate": daVedere().length, "#direttivo": nonLetti() + daFare().filter(d => /^#riun/.test(d.h)).length, "#menu": notifNuove() };
  return laterale(on) + `<nav class="nav" aria-label="Menu">${it.map(([i, l, h]) => `<a href="${h}" class="${h === att ? "on" : ""}" ${h === att ? 'aria-current="page"' : ""}><span class="nav-i">${ic(i)}${n[h] && att !== h ? `<span class="dot" aria-label="${n[h]} da vedere"></span>` : ""}</span>${l}</a>`).join("")}</nav>`;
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
    <div class="acc-logo"><img src="${LOGO_APP}" alt="Comitato Territoriale Lavagnola · Santuario · Montemoro · Cantagalletto · Marmorassi e zone collinari – App Direttivo"></div>
    <div style="text-align:center"><h2 class="h2">Accedi all'App Direttivo</h2><p class="sub">Per i componenti del Consiglio Direttivo</p></div>
    <div class="f" data-f="k"><label for="k">Chiave personale</label>
      <div class="inw">${ic("key")}<input class="in" id="k" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CT-…" value=""></div>
      <span class="hint">Te l'ha consegnata un Coordinatore. Vale solo per te: non condividerla.</span></div>
    <button type="button" class="btn p" id="entra">Entra</button>
    <div class="note">${ic("info")}<span>Leggi i documenti interni, vedi le comunicazioni dei cittadini che ti assegnano i Coordinatori, la mappa e l'allerta, e invia segnalazioni e criticità.</span></div>
    ${boxInstalla()}
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE} · Comitato Lavagnola &amp; limitrofi</p>
  </div></main>`;
  legaInstalla(app);
  const k = $("#k"), b = $("#entra");
  k.onkeydown = (e) => { if (e.key === "Enter") b.click(); };
  b.onclick = async () => {
    const v = k.value.trim(); const f = k.closest(".f"); f.classList.remove("err"); $$(".em", f).forEach(x => x.remove());
    if (!/^CT-[A-Za-z0-9-]{6,}$/.test(v)) { f.classList.add("err"); f.insertAdjacentHTML("beforeend", `<span class="em">Scrivi la chiave completa: inizia con CT-.</span>`); k.focus(); return; }
    b.disabled = true; b.textContent = "Verifica in corso…";
    KEY = v;
    try {
      const j = await call("whoami");
      const p = (j.operatore || {}).permessi || {};
      if (p.ente || p.comune) { KEY = ""; throw new Error("Questa è una chiave per gli uffici o per l'ente: l'App Direttivo è per i componenti del Consiglio Direttivo."); }
      OP = j.operatore; ls.set("chiave", KEY); ls.set("operatore", OP);
      if (j.istruzioni) { mostraIstruzioni(j.istruzioni, () => dopoAccesso()); return; }
      dopoAccesso();
    } catch (e) {
      KEY = ""; b.disabled = false; b.textContent = "Entra";
      f.classList.add("err"); f.insertAdjacentHTML("beforeend", `<span class="em">${esc(e instanceof ErrRete ? "Serve la connessione per il primo accesso." : e.message)}</span>`);
    }
  };
}
async function dopoAccesso() {
  if (OP && OP.permessi && OP.permessi.coordinatore && !ls.get("coordOk")) {
    const o = modale(`<h2>Sei un Coordinatore</h2><p>Il tuo strumento è il Gestionale, con tutte le funzioni. L'App Direttivo mostra solo le pratiche assegnate o inserite da te e i documenti in sola lettura.</p>
      ${CFG.gestionale ? `<a class="btn p" href="${esc(CFG.gestionale)}">Apri il Gestionale</a>` : ""}<button type="button" class="btn ${CFG.gestionale ? "t" : "p"}" id="co-ok">Continua con l'App Direttivo</button>`);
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
  try { const c = await caches.keys(); await Promise.all(c.filter(k => k.indexOf("ctdir-dati") === 0).map(k => caches.delete(k))); } catch (e) { }
  KEY = ""; OP = null; ITEMS = []; SYNC = { rev: "", t: 0 }; EVT = null; CODA = []; TES = null;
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
      <a class="mc c-blu" href="#assegnate"><span class="ic">${ic("list")}</span><span><b>Assegnate a me</b><small>${nuove.length ? nuove.length + " da vedere · " : ""}${aperte.length} in corso</small></span></a>
      <a class="mc c-ver" href="#segnala/nuova"><span class="ic">${ic("segnala")}</span><span><b>Segnala come Direttivo</b><small>Problemi, proposte, rifiuti${mie ? " · " + mie + " inviate" : ""}</small></span></a>
      <a class="mc c-ara" href="#criticita"><span class="ic">${ic("emergenza")}</span><span><b>Criticità sul territorio</b><small>Allagamenti, frane, alberi</small></span></a>
      <a class="mc c-vio" href="#mappa"><span class="ic">${ic("map")}</span><span><b>Mappa</b><small>Pratiche e criticità</small></span></a>
      <a class="mc c-ros" href="#documenti"><span class="ic">${ic("doc")}</span><span><b>Documenti interni</b><small>${nDoc ? nDoc + " documenti · " : ""}verbali, resoconti, patti</small></span></a>
      <a class="mc c-red" href="#allerta"><span class="ic">${ic("meteo")}</span><span><b>Allerta meteo</b><small>Livelli ARPAL, Letimbro e pioggia</small></span></a>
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
  b.innerHTML = a ? `<a class="evh" href="#criticita"><span class="evh-k">${ic("emergenza")} ${a.tipo === "Esercitazione" ? "ESERCITAZIONE IN CORSO" : "EVENTO IN CORSO"}${a.livello ? " · " + esc(String(a.livello).toUpperCase()) : ""}</span>
    <b style="font-size:17px">${esc(a.titolo || a.id)}</b><span style="font-size:13px">${(EVT.criticita || []).length} criticità registrate · tocca per segnalarne una</span></a>` : "";
}

/* ---------------- pratiche assegnate ---------------- */
let assVista = "mie", assFiltro = "tutte";
function scrAssegnate() {
  const base = ITEMS.filter(i => CITTADINI.includes(i.type) && (assVista === "mie" ? assegnata(i) : i.inserito === (OP && OP.nome)));
  const F = { tutte: () => true, nuove: i => NUOVI.includes(i.stato), corso: i => !NUOVI.includes(i.stato) && !CHIUSI.includes(i.stato), chiuse: i => CHIUSI.includes(i.stato) };
  const l = base.filter(F[assFiltro]).sort(piuRecenti);
  const viste = ls.get("viste", {}) || {};
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2">${assVista === "mie" ? "Assegnate a me" : "Inserite da me"}</h2><p class="sub">${assVista === "mie" ? "Comunicazioni dei cittadini che i Coordinatori hanno affidato a te." : "Le segnalazioni che hai inviato come componente del Direttivo."}</p></div>
    <div class="seg" role="group" aria-label="Elenco"><button type="button" data-v="mie" aria-pressed="${assVista === "mie"}">Assegnate a me</button><button type="button" data-v="inserite" aria-pressed="${assVista !== "mie"}">Inserite da me</button></div>
    <a class="pos" href="#mappa/${assVista === "mie" ? "assegnate" : "direttivo"}">${ic("map")}<span style="flex:1">Vedi le pratiche sulla mappa</span>${ic("next")}</a>
    <div class="tabs" role="group" aria-label="Filtro">${[["tutte", "Tutte"], ["nuove", "Nuove"], ["corso", "In corso"], ["chiuse", "Chiuse"]].map(([k, t]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${k === assFiltro}">${t} · ${base.filter(F[k]).length}</button>`).join("")}</div>
    <div class="sec">${l.length ? l.map(i => riga(i, assVista === "mie" && !viste[i.id + "@" + i.version] && !CHIUSI.includes(i.stato) ? `<span class="pl pr2">Da vedere</span>` : "")).join("") : `<p class="hint">${assVista === "mie" ? "Nessuna pratica assegnata a te in questo elenco." : "Non hai ancora inviato segnalazioni come Direttivo."}</p>`}</div>
    <div class="note">${ic("shield")}<span>Le vedi in sola lettura. Stato, risposte e chiusura le gestiscono i Coordinatori nel Gestionale.</span></div>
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
    <div class="chips sm">${pill(it.stato)}<span class="pl pg">Sola lettura</span>${it.origine === "Direttivo" ? `<span class="pl pv">Inserita dal Direttivo</span>` : ""}</div>
    ${cit && assegnata(it) ? `<div class="note">${ic("info")}<span><b>Assegnata a te</b>${it.aggiornato ? " · aggiornata il " + esc(dataIt(it.aggiornato, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) : ""}</span></div>` : ""}
    <div id="pr-b"><div class="spin"></div><p class="hint" style="text-align:center">Carico la scheda dall'archivio…</p></div>
  </div>${nav(cit ? "#assegnate" : "#documenti")}</main>`;
  if (cit) segnaVista(it);
  let r = memRec.get(id + "@" + it.version) || (ls.get("rec_" + id) || {})[it.version];
  try { if (!r) { r = (await call("get", { id })).record; memRec.set(id + "@" + it.version, r); const c = {}; c[it.version] = Object.assign({}, r, { firmeImg: undefined, sigData: undefined }); ls.set("rec_" + id, c); } }
  catch (e) { const b = $("#pr-b"); if (b) b.innerHTML = `<div class="note w">${ic("info")}<span>${esc(e instanceof ErrRete ? "Senza rete la scheda non è disponibile: si apre dopo averla vista almeno una volta con la connessione." : e.message)}</span></div>`; return; }
  const b = $("#pr-b"); if (!b) return;
  const v = r.values || {}, pp = puntiGeo(v.posizione), note = (r.note || []).slice().reverse(), foto = (r.atts || []).filter(a => a.fileId && /^image\//.test(a.mime || "")), file = (r.atts || []).filter(a => a.fileId && !/^image\//.test(a.mime || ""));
  const prima = note.find(n => /assegnat/i.test(n.testo || ""));
  b.innerHTML = `${prima && cit ? `<div class="card" style="background:var(--primary-soft);border:0"><span class="kick" style="color:var(--primary)">${esc(prima.chi || "")} · ${esc(dataIt(prima.quando, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</span><span style="font-size:14px">${esc(prima.testo)}</span></div>` : ""}
    <section class="card"><span class="kick">${cit ? "Cosa ha scritto il cittadino" : "Contenuto del documento"}</span><dl class="kvl">${campiHtml(it.type, v) || `<p class="hint">Nessun dato.</p>`}</dl></section>
    ${foto.length ? `<section class="sec"><div class="lbl">Foto</div><div class="ph">${foto.map(a => `<button type="button" class="t fo" data-fid="${esc(a.fileId)}" data-mime="${esc(a.mime || "image/jpeg")}" aria-label="Apri la foto ${esc(a.title || a.name || "")}"></button>`).join("")}</div></section>` : ""}
    ${pp.length ? `<section class="sec"><div class="lbl">Dove</div><div class="map" id="pr-map"></div><a class="pos" href="#mappa/punto/${encodeURIComponent(it.id)}">${ic("map")}<span style="flex:1">Apri sulla mappa</span>${ic("next")}</a></section>` : ""}
    ${file.length || it.pdf ? `<section class="card"><span class="kick">Allegati e PDF</span>${it.pdf ? `<button type="button" class="btn p" id="pdf">${ic("doc")} Apri il PDF</button>` : ""}${file.map(a => `<button type="button" class="rowl fl" data-fid="${esc(a.fileId)}" data-mime="${esc(a.mime || "")}" data-nome="${esc(a.name || "allegato")}"><span><b>${esc(a.title || a.name || "Allegato")}</b><small>${esc(a.mime || "")}</small></span>${ic("next")}</button>`).join("")}</section>` : ""}
    ${note.length ? `<section class="card"><span class="kick">Storico</span>${note.slice(0, 12).map(n => `<div class="sto"><small>${esc(dataIt(n.quando, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))} · ${esc(n.chi || "")}</small><span>${esc(n.testo || "")}</span></div>`).join("")}</section>` : ""}
    ${cit && OSPITE() ? `<div class="note w">${ic("shield")}<span>Accesso da consigliere comunale: i dati personali del cittadino non sono visibili. Per contattarlo passa dai Coordinatori del Comitato.</span></div>` : cit ? `<div class="note w">${ic("shield")}<span>Vedi i dati del cittadino solo perché la pratica è assegnata a te o l'hai inserita tu: usali solo per questa pratica.</span></div>
      <a class="btn p" href="#collega/${encodeURIComponent(it.id)}" id="pr-col">${ic("plus")} Collega una comunicazione</a>`
      : `<div class="note">${ic("shield")}<span>Documento interno del Direttivo: non inoltrarlo fuori dal Direttivo e non pubblicarlo. Crearli e modificarli spetta ai Coordinatori, nel Gestionale.</span></div>`}`;
  if (pp.length && window.L) { const m = L.map("pr-map", { zoomControl: false, attributionControl: true, dragging: false, scrollWheelZoom: false }); tessere(m);
    pp.forEach((p, i) => L.marker([p.lat, p.lng], { icon: pinIcon(pp.length > 1 ? i + 1 : ""), keyboard: false }).addTo(m));
    if (pp.length > 1) m.fitBounds(L.latLngBounds(pp.map(p => [p.lat, p.lng])).pad(0.3), { maxZoom: 17 }); else m.setView([pp[0].lat, pp[0].lng], 17); }
  $$(".fo", b).forEach(x => fileArchivio(x.dataset.fid).then(f => { if (f) { x.style.backgroundImage = `url("data:${f.mime};base64,${f.b64}")`; x.onclick = () => vediFoto(`data:${f.mime};base64,${f.b64}`, x.getAttribute("aria-label").replace(/^Apri la foto ?/, "")); } else x.classList.add("ko"); }));
  $$(".fl", b).forEach(x => x.onclick = () => apriFile(x.dataset.fid, x.dataset.nome, x));
  const pb = $("#pdf"); if (pb) pb.onclick = () => apriFile(idDrive(it.pdf), it.id + ".pdf", pb, it.pdf);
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
  const F = { tutti: INTERNI, verbali: ["verbale_assemblea", "verbale_direttivo"], resoconti: ["verbale_tavolo"], schede: ["scheda"], patti: ["patto"], comunicazioni: ["comunicazione"] };
  const base = ITEMS.filter(i => INTERNI.includes(i.type));
  const l = base.filter(i => F[docFiltro].includes(i.type) && (!docQ || [i.id, i.oggetto, i.estratto].join(" ").toLowerCase().includes(docQ))).sort(piuRecenti);
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2">Documenti interni</h2><p class="sub">Tutti i documenti del Direttivo, in sola lettura.</p></div>
    <form class="cerca" id="dq" role="search"><span>${ic("search")}</span><input class="in" type="search" id="dq-i" placeholder="Cerca per titolo o codice" value="${esc(docQ)}" aria-label="Cerca nei documenti"></form>
    <div class="tabs" role="group" aria-label="Tipo">${[["tutti", "Tutti"], ["verbali", "Verbali"], ["resoconti", "Resoconti"], ["schede", "Schede"], ["patti", "Patti"], ["comunicazioni", "Comunicazioni"]].map(([k, t]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${k === docFiltro}">${t}</button>`).join("")}</div>
    <div class="sec" id="dl">${l.length ? l.map(i => riga(i)).join("") : `<p class="hint">Nessun documento${docQ ? " trovato" : " in questo elenco"}.</p>`}</div>
    <div class="note">${ic("shield")}<span>Puoi leggere e aprire i PDF. Creare e modificare i documenti spetta ai Coordinatori, nel Gestionale.</span></div>
  </div>${nav("#documenti")}</main>`;
  $$("[data-f]").forEach(b => b.onclick = () => { docFiltro = b.dataset.f; scrDocumenti(); });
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
      <span class="hint">Verbali, lettere, planimetrie, preventivi: PDF, Word, Excel o foto, fino a 8 MB l'uno. Lo scanner crea un PDF dalle foto delle pagine.</span></div>
    ${TA.length ? `<label class="ck" style="font-size:14px"><input type="checkbox" id="sn-tav" ${st.tavoli.length ? "checked" : ""}> <span><b>Inoltra anche ai Tavoli tematici</b><small style="display:block;color:var(--muted)">Il Tavolo la vede «da valutare»; l'assegnazione resta a Coordinatori, Referente e vice.</small></span></label>
      <div class="chips" id="sn-tavl" role="group" aria-label="Tavoli tematici aperti" ${st.tavoli.length ? "" : "hidden"}>${TA.map(t => `<button type="button" class="chip" data-tv="${esc(t.id)}" aria-pressed="${st.tavoli.includes(t.id)}">${esc(t.nome)}</button>`).join("")}</div>` : ""}
    ${ass.length ? `<label class="ck" style="font-size:14px"><input type="checkbox" id="col" ${st.collega ? "checked" : ""}> <span><b>Collega alla pratica assegnata</b></span></label>
      <select class="in" id="col-id" ${st.collega ? "" : "hidden"}>${ass.map(i => `<option value="${esc(i.id)}" ${i.id === st.collega ? "selected" : ""}>${esc(i.id + " · " + (i.oggetto || "")).slice(0, 90)}</option>`).join("")}</select>` : ""}
    <div class="note d">${ic("tel")}<span>Se ci sono persone in pericolo chiama subito il 112: la segnalazione al Comitato non sostituisce i soccorsi.</span></div>
    <div id="frm-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="invia">Invia ai Coordinatori</button></div>${laterale("#segnala")}</main>`;
  const foto = () => { const box = $("#ph"); box.innerHTML = st.atts.map((a, i) => `<div class="t" style="background-image:url('${a.data}')"><button type="button" data-x="${i}" aria-label="Togli la foto">×</button></div>`).join("") + (st.atts.length < MAX_FOTO ? `<label class="add">${ic("foto")}Aggiungi<input type="file" accept="image/*" multiple></label>` : "");
    $$("[data-x]", box).forEach(b => b.onclick = () => { st.atts.splice(+b.dataset.x, 1); foto(); });
    const inp = $("input[type=file]", box); if (inp) inp.onchange = async () => { for (const f of Array.from(inp.files).slice(0, MAX_FOTO - st.atts.length)) { try { st.atts.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (e) { toast("Impossibile leggere " + f.name); } } foto(); }; };
  foto(); geo();
  const docs = () => { $("#sn-docs").innerHTML = st.docs.map((d, i) => `<div class="cl-doc">${ic("doc")}<span><b>${esc(d.name)}</b><small>${esc(d.desc)} · ${Math.max(1, Math.round(d.b64.length * 0.75 / 1024))} kB</small></span><button type="button" class="gx" data-sdx="${i}" aria-label="Togli ${esc(d.name)}">×</button></div>`).join("");
    $$("[data-sdx]").forEach(b => b.onclick = () => { st.docs.splice(+b.dataset.sdx, 1); docs(); }); };
  docs();
  $("#sn-file").onchange = async (e) => {
    for (const f of Array.from(e.target.files)) {
      if (/^image\//.test(f.type) && st.atts.length < MAX_FOTO) { try { st.atts.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (x) { toast("Impossibile leggere " + f.name); } continue; }
      if (st.docs.length >= MAX_DOC) { toast("Al massimo " + MAX_DOC + " documenti."); break; }
      if (f.size > MAX_DOC_B) { toast(f.name + " è troppo grande (massimo 8 MB)."); continue; }
      const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = ko; r.readAsDataURL(f); });
      st.docs.push({ name: f.name, mime: f.type || "application/octet-stream", kind: /pdf/i.test(f.type || f.name) ? "pdf" : "other", b64, desc: "Documento allegato" });
    }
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
    <h2 class="h2">${ok ? "Segnalazione inviata" : "Salvata sul telefono"}</h2>
    ${ok ? `<div class="code"><span class="hint">Numero della pratica</span><b>${esc(id)}</b></div><p class="sub">Arriva ai Coordinatori come «Nuova»${esc(nota || "")}. La trovi in «Assegnate» › «Inserite da me».</p>`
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
  b.innerHTML = `<div class="evh" style="box-shadow:none"><span class="evh-k">${ic("emergenza")} ${es ? "ESERCITAZIONE" : "EVENTO IN CORSO"}</span><b>${esc(E.titolo || E.id)}</b><span style="font-size:13px">${esc(E.id)}${E.livello ? " · " + esc(E.livello) : ""}</span></div>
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
    <div class="hello"><img src="${LOGO}" alt=""><div style="flex:1"><h2>Allerta meteo</h2><div class="sub" style="margin:2px 0 0">Zona B · Savona e riviera centro · si aggiorna ogni ${AGG_MIN} minuti</div></div><button type="button" class="ib" id="agg" aria-label="Aggiorna">${ic("refresh")}</button></div>
    <div class="note d">${ic("tel")}<span><b>Pericolo immediato? Chiama il 112.</b> Fanno fede AllertaLiguria e la Protezione Civile.</span></div>
    <section class="card" id="c-al"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="kick">Protezione Civile · ARPAL Liguria</span><span class="hint" id="al-ts">caricamento…</span></div><div id="al-b"></div></section>
    <section class="card" id="c-fi"><span class="kick">Torrente Letimbro</span><b style="font-size:18px">Letimbro a Santuario di Savona</b><div id="fi-b"><span class="hint">Caricamento dati…</span></div></section>
    <a class="btn d" href="#criticita">${ic("emergenza")} Segnala una criticità</a>
    <section class="sec" id="al-cr"></section>
    <section class="card" id="c-pi"><span class="kick">Pluviometri OMIRL</span><b style="font-size:18px">Pioggia nel quartiere</b><div id="pi-b"><span class="hint">Caricamento dati…</span></div></section>
    <section class="card"><span class="kick">Canali ufficiali</span>
      <a class="rowl" href="${AL.fonte}" target="_blank" rel="noopener"><span><b>AllertaLiguria</b><small>allertaliguria.regione.liguria.it · zona B</small></span>${ic("next")}</a>
      <div class="rowl"><span><b>Protezione civile Comune di Savona</b><small>Canale Telegram ufficiale «Protezione Civile Savona»</small></span></div>
      <a class="rowl" href="${HS}www.comune.savona.it" target="_blank" rel="noopener"><span><b>Comune di Savona</b><small>Albo pretorio, ordinanze</small></span>${ic("next")}</a></section>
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
      const hr = it ? "#pratica/" + encodeURIComponent(x.id) : x.tipo === "convocazione" && x.id ? "#riunione/" + encodeURIComponent(x.id) : /^(richiesta|tavolo)$/.test(x.tipo) ? "#riunioni" : x.tipo === "direttivo" ? "#messaggi" : "";
      const TN = { assegnata: "PRATICA ASSEGNATA", convocazione: "RIUNIONE", richiesta: /completa/.test(x.testo) ? "RICHIESTA COMPLETA" : "CONVOCAZIONE DA FIRMARE", tavolo: "TAVOLO", direttivo: "DAI COORDINATORI", firma: "DOCUMENTO APPROVATO", evento: "EVENTO" };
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
  return `<div class="tc dir${t ? "" : " vuota"}"><i class="tc-l"></i><i class="tc-g"></i><img class="tc-logo" src="logo-bianco.png" alt="">
    <span class="tc-k1">COMITATO TERRITORIALE</span><span class="tc-k2">Lavagnola &amp; limitrofi · Savona</span>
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
  $("#agg-p").onclick = async () => { toast("Aggiornamento in corso…"); await sincronizza(true); await eventoStato(); await tesseraAggiorna(); scrProfilo(true); };
  $("#istr").onclick = async () => { try { const j = await call("privacy_istruzioni"); const i = j.istruzioni; if (!i) { toast("Nessuna istruzione in vigore."); return; }
    const o = modale(`<h2>Istruzioni sui dati personali</h2><p class="hint">Versione ${esc(i.versione)}</p><div class="inf-t">${esc(i.testo || "")}</div><button type="button" class="btn p" id="i-ok">Chiudi</button>`); o.classList.add("full"); o.querySelector("#i-ok").onclick = chiudiModale; }
    catch (e) { toast(e instanceof ErrRete ? "Serve la connessione." : e.message); } };
}
/* G1 · Tessera Direttivo */
async function scrTessera(giaAgg) {
  const t = TES;
  app.innerHTML = `<main class="scr gr">${topbar("Tessera Direttivo", "#profilo", "", "Consiglio Direttivo · Comitato Lavagnola & limitrofi")}<div class="cnt">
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
  return ["BEGIN:VCARD", "VERSION:3.0", `N:${e(cogn)};${e(nome)};;;`, `FN:${e(OP.nome)}`, "ORG:Comitato Territoriale Lavagnola & limitrofi", `TITLE:${e(OP.ruolo || "Componente del Consiglio Direttivo")}`,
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
  let f = null; try { f = (await fT(AL.fiumi + "/latest?b=centa", 15000).then(r => r.json())).stations.find(x => x.id === "SANTU"); } catch (e) { }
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

/* ---------------- 1.3 riunioni del Direttivo e Tavoli tematici (Regolamento interno rev. 1: art. 7, artt. 23–27) ----------------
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
function bloccoTavoli() {
  const M = mieiTavoli();
  if (!M.length) return "";
  return `<section class="sec"><div class="lbl" style="display:flex;justify-content:space-between">I miei Tavoli <a href="#riunioni" style="font-size:13px">Riunioni</a></div>${M.map(t => {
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
    ${!TV ? `<p class="hint">Collegati a Internet e tocca Aggiorna per scaricare le convocazioni.</p>` : ""}
    <section class="sec"><div class="lbl">Prossime sedute</div>${prossime.length ? prossime.map(rigaS).join("") : `<p class="hint">Nessuna seduta convocata. Il Direttivo si riunisce di norma una volta al mese e comunque almeno ogni due mesi.</p>`}</section>
    ${mieiTavoli().length ? bloccoTavoli() : ""}
    <section class="sec"><div class="lbl">Richieste di convocazione</div>${R.map(r => { const f = (r.rich_firme || []).some(x => OP && x.nome === OP.nome);
      return `<div class="li" style="display:block"><small>${plx(r.stato, PL_SED[r.stato])} ${(r.rich_firme || []).length} ${(r.rich_firme || []).length === 1 ? "firma" : "firme"} su ${esc(r.soglia)}${r.entro ? " · da convocare entro il " + esc(r.entro) : ""}</small><b style="display:block;margin:4px 0">${esc(r.rich_arg)}</b>${r.motivo ? `<p class="sub" style="margin:0 0 6px">${esc(r.motivo)}</p>` : ""}
        ${r.stato === "Richiesta in firma" ? (f ? `<span class="hint">Hai già firmato.</span>` : `<button type="button" class="btn s2" data-firma="${esc(r.id)}">Firma anch'io</button>`) : ""}</div>`; }).join("")}
      <button type="button" class="btn t" id="rn-chiedi">Chiedi la convocazione del Direttivo</button>
      <span class="hint">Se lo chiede almeno un terzo dei componenti${TV ? " (" + TV.soglia + " su " + TV.direttivo.filter(o => !o.invitato).length + ")" : ""}, i Coordinatori convocano il Direttivo entro 20 giorni (art. 7, c. 2).</span></section>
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
    ${aperta ? `<section class="sec" id="risp"><div class="lbl">Ci sei?</div><div class="chips" role="group" aria-label="La tua risposta">${["Ci sono", "In video", "Non posso"].map(k => `<button type="button" class="chip" data-r="${k}" aria-pressed="${!!(s.mia && s.mia.r === k)}">${k}</button>`).join("")}</div>
      <div class="f" id="mot-f" ${s.mia && s.mia.r === "Non posso" ? "" : "hidden"}><label for="mot">Motivo dell'assenza <span class="req">*</span></label><input class="in" id="mot" maxlength="300" value="${esc(s.mia && s.mia.motivo || "")}" placeholder="Arriva al Segretario (art. 7, c. 6)"><button type="button" class="btn p" id="mot-ok" style="margin-top:8px">Invia la risposta</button></div>
      ${s.mia ? `<span class="hint">Hai risposto «${esc(s.mia.r)}» il ${esc(String(s.mia.t || "").slice(0, 16))}. Puoi cambiare risposta fino alla seduta.</span>` : `<span class="hint">La risposta arriva ai Coordinatori e serve a sapere se ci sarà il numero legale.</span>`}</section>` : ""}
    <section class="sec"><div class="lbl">${aperta ? `Risposte · ${cnt("Ci sono")} ci sono · ${cnt("In video")} in video · ${cnt("Non posso")} non ${cnt("Non posso") === 1 ? "può" : "possono"}` : "Presenze"}</div>
      ${persone.map(p => { const r = R[p.nome], pr = (s.presenze || {})[p.nome];
        return `<div class="li"><span class="av" style="width:38px;height:38px;font-size:13px">${esc(iniziali(p.nome))}</span><span style="flex:1;min-width:0"><b>${esc(p.nome)}</b><small style="display:block;color:var(--muted)">${esc(p.ruolo || "")}</small></span>${s.stato === "Chiusa" ? plx(pr || "—", /Presente|Collegato/.test(pr) ? "pv" : pr === "Assente" ? "pr2" : "pa") : r ? plx(r.r, PL_RISP[r.r]) : plx("Nessuna risposta")}</div>`; }).join("")}</section>
    <div class="note">${ic("shield")}<span>${tav ? "Aderenti e volontari del nucleo vengono avvisati dal Referente." : "Presenze, numero legale e verbale li registrano i Coordinatori nel Gestionale. La seduta è valida con la maggioranza dei componenti e almeno un Coordinatore."}</span></div>
  </div>${nav("")}</main>`;
  const manda = async (r, b) => { if (b) b.disabled = true;
    try { await call("seduta_risposta", { id: s.id, risposta: r, motivo: r === "Non posso" ? $("#mot").value.trim() : "" }); toast("Risposta inviata: " + r + "."); await tavoliScarica(); scrSeduta(id); }
    catch (e) { if (b) b.disabled = false; toast(e.message); } };
  $$("[data-r]").forEach(b => b.onclick = () => { if (b.dataset.r === "Non posso") { $("#mot-f").hidden = false; $("#mot").focus(); $$("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); return; } manda(b.dataset.r, b); });
  const mo = $("#mot-ok"); if (mo) mo.onclick = () => manda("Non posso", mo);
}
/* un Tavolo: pratiche, riunioni, resoconti e proposte; Referente e vice convocano */
function scrTavolo(id) {
  const t = (TV && TV.tavoli || []).find(x => x.id === id);
  if (!t) { app.innerHTML = `<main class="scr">${topbar("Tavolo", "#home")}<div class="cnt"><p class="hint">Tavolo non trovato. Tocca Aggiorna nella Home.</p></div>${nav("")}</main>`; return; }
  const r = t.relazione || {}, sed = (t.sedute || []).slice().sort((a, b) => dtSed(b) - dtSed(a));
  const dentro = sonoNelTavolo(t), mr = t.mia_richiesta, RQ = (t.richieste || []).filter(x => x.stato === "In attesa"), INO = t.inoltri || [], SC = t.schede || [];
  app.innerHTML = `<main class="scr">${topbar(t.nome, "#tavoli", "", t.ruolo ? "Sei " + t.ruolo : dentro ? "Fai parte del Tavolo" : "Tavolo tematico")}<div class="cnt">
    <div class="card" style="padding:16px"><div class="tvh">${logoTav(t, "l")}<span><b>${esc(t.nome)}</b><small class="sub">${esc(t.materia || "")}</small></span></div>
      <p style="margin:6px 0 0;font-size:14px">Referente <b>${esc(t.referente || "—")}</b>${t.vice ? " · vice <b>" + esc(t.vice) + "</b>" : ""}</p>
      ${t.nucleo ? `<p style="margin:4px 0 0;font-size:13.5px;color:var(--muted)">Nucleo: ${esc(t.nucleo)}</p>` : ""}
      ${t.obiettivi ? `<p style="margin:8px 0 0;font-size:14px">${esc(t.obiettivi)}</p>` : ""}
      <div style="margin-top:10px">${r.scaduta ? plx("Relazione al Direttivo scaduta", "pr2") : r.giorni == null ? plx("Primo resoconto da consegnare", "pa") : plx("Relazione al Direttivo entro " + r.mancano + " giorni", r.mancano <= 7 ? "pa" : "pv")}</div></div>
    ${!OSPITE() && !dentro && t.stato === "Attivo" ? (mr && mr.stato === "In attesa" ? `<div class="note">${ic("clock")}<span>Hai chiesto di entrare il ${esc(String(mr.t || "").slice(0, 10))}: decidono il Referente o il vice.</span></div>` : `<button type="button" class="btn p" id="tv-entra">${ic("persone")} Chiedi di entrare nel Tavolo</button>${mr && mr.stato === "Non accolta" ? `<span class="hint">La richiesta precedente non è stata accolta${mr.nota ? ": " + esc(mr.nota) : ""}.</span>` : ""}`) : ""}
    ${t.guida && t.stato === "Attivo" ? `<div class="tva"><button type="button" class="btn p" id="tv-conv">${ic("cal")} Convoca una riunione</button><a class="btn s2" href="#tavolo/${encodeURIComponent(t.id)}/resoconto">${ic("doc")} Scrivi il resoconto</a><a class="btn s2" href="#tavolo/${encodeURIComponent(t.id)}/scheda">${ic("proposta")} Nuova scheda progetto</a></div>` : ""}
    ${t.guida && RQ.length ? `<section class="sec"><div class="lbl">Chiedono di entrare · ${RQ.length}</div>${RQ.map(r => `<div class="li" style="display:block"><b>${esc(r.nome)}</b><span class="meta"><em>${esc(r.ruolo || "Nucleo stabile")} · ${esc(String(r.t || "").slice(0, 10))}</em></span>${r.motivo ? `<p style="margin:6px 0 0;font-size:13.5px">${esc(r.motivo)}</p>` : ""}
      <div class="tva" style="margin-top:10px"><button type="button" class="btn p" data-acc="${esc(r.nome)}">Accogli</button><button type="button" class="btn t" data-rif="${esc(r.nome)}">Non accogliere</button></div></div>`).join("")}</section>` : ""}
    ${t.guida && INO.length ? `<section class="sec"><div class="lbl">Inoltrate dai componenti · da valutare</div>${INO.map(x => `<div class="li" style="display:block"><a href="#pratica/${encodeURIComponent(x.id)}" style="text-decoration:none;color:inherit"><small>${esc(x.id)} · da ${esc(x.da)}</small><b style="display:block">${esc(x.oggetto || "(senza oggetto)")}</b></a>
      ${t.stato === "Attivo" ? `<button type="button" class="btn s2" style="margin-top:8px" data-prendi="${esc(x.id)}">Assegna al Tavolo</button>` : ""}</div>`).join("")}</section>` : ""}
    <section class="sec"><div class="lbl">Pratiche assegnate al Tavolo · ${(t.pratiche || []).length}</div>${(t.pratiche || []).length ? t.pratiche.map(p => riga({ id: p.id, type: p.type || "segnalazione", oggetto: p.oggetto, stato: p.stato, ricevuto: p.ricevuto || "" })).join("") : `<p class="hint">Nessuna pratica assegnata al Tavolo.</p>`}</section>
    <section class="sec"><div class="lbl">Riunioni</div>${sed.length ? sed.map(s => `<a class="li pr" href="#riunione/${encodeURIComponent(s.id)}"><span class="ic c-blu">${ic("cal")}</span><span style="flex:1;min-width:0"><small>Riunione n. ${esc(s.numero)}</small><b>${esc(quandoSed(s))}</b><span class="meta">${plx(s.stato, PL_SED[s.stato])}${s.mia ? plx("Tu: " + s.mia.r, PL_RISP[s.mia.r]) : ""}</span></span>${ic("next")}</a>`).join("") : `<p class="hint">Nessuna riunione convocata.</p>`}</section>
    <section class="sec"><div class="lbl">Resoconti</div>${(t.resoconti || []).length ? t.resoconti.map(v => `<a class="li pr" href="#pratica/${encodeURIComponent(v.id)}"><span class="ic c-blu">${ic("doc")}</span><span style="flex:1;min-width:0"><small>${esc(v.id)}</small><b>Riunione${v.numero ? " n. " + esc(v.numero) : ""} del ${esc(dataIt(v.data, { day: "numeric", month: "long" }))}</b><span class="meta">${plx(v.firmato ? "Firmato" : "Da firmare", v.firmato ? "pv" : "pa")}${v.proposte ? "<em>" + v.proposte + (v.proposte === 1 ? " proposta" : " proposte") + "</em>" : ""}</span></span>${ic("next")}</a>`).join("") : `<p class="hint">Nessun resoconto.</p>`}
      ${t.guida ? `<span class="hint">Le proposte scritte nel resoconto vanno da sole al Direttivo. Firma e trasmissione al Segretario dal Gestionale.</span>` : ""}</section>
    <section class="sec"><div class="lbl">Schede progetto · ${SC.length}</div>${SC.length ? SC.map(x => `<a class="li pr" href="#pratica/${encodeURIComponent(x.id)}"><span class="ic c-ver">${ic("proposta")}</span><span style="flex:1;min-width:0"><small>${esc(x.id)}${x.zona ? " · " + esc(x.zona) : ""}</small><b>${esc(x.titolo)}</b><span class="meta">${plx(x.esito || (x.chiusa ? "Chiusa" : x.stato || "In preparazione"), /approv/i.test(x.esito || "") ? "pv" : "pa")}</span></span>${ic("next")}</a>`).join("") : `<p class="hint">Nessuna scheda progetto.${t.guida ? " Il Tavolo prepara le schede: «Nuova scheda progetto»." : ""}</p>`}</section>
    <section class="sec"><div class="lbl">Proposte al Direttivo</div>${(t.proposte || []).length ? t.proposte.map(p => `<div class="li" style="display:block"><small>${plx(p.stato, { Approvata: "pv", Respinta: "pr2", Rinviata: "pb" }[p.stato] || "pa")}</small><b style="display:block;margin-top:4px">${esc(p.titolo)}</b>${p.motivo ? `<span class="sub">${esc(p.motivo)}</span>` : ""}</div>`).join("") : `<p class="hint">Nessuna proposta. Decide il Direttivo; il Tavolo non scrive al Comune (art. 23).</p>`}</section>
  </div>${nav("")}</main>`;
  const b = $("#tv-conv"); if (b) b.onclick = () => convocaTavolo(t);
  const be = $("#tv-entra"); if (be) be.onclick = () => chiediIngresso(t, () => scrTavolo(t.id));
  $$("[data-acc]").forEach(x => x.onclick = () => decidiIngresso(t, x.dataset.acc, true));
  $$("[data-rif]").forEach(x => x.onclick = () => decidiIngresso(t, x.dataset.rif, false));
  $$("[data-prendi]").forEach(x => x.onclick = () => { x.disabled = true; prendiInoltro(t, x.dataset.prendi); });
}
function convocaTavolo(t) {
  const d = new Date(Date.now() + 3 * 864e5), iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const odg = (t.pratiche || []).filter(p => !CHIUSI.includes(p.stato)).map(p => p.id + " · " + (p.oggetto || ""));
  const o = modale(`<h2>Convoca il Tavolo</h2><p class="sub">${esc(t.nome)}: l'e-mail arriva a Referente, vice e componenti del Direttivo nel nucleo.</p>
    <div class="f"><label for="cv-d">Giorno</label><input class="in" type="date" id="cv-d" value="${iso}"></div>
    <div class="f"><label for="cv-o">Ora</label><input class="in" type="time" id="cv-o" value="18:00"></div>
    <div class="f"><label for="cv-l">Luogo</label><input class="in" id="cv-l" value="Ex 1ª Circoscrizione, via Minuto 20A"></div>
    <div class="f"><label for="cv-g">Ordine del giorno (un punto per riga)</label><textarea class="in" id="cv-g" rows="4">${esc(odg.concat("Varie ed eventuali").join("\n"))}</textarea></div>
    <button type="button" class="btn p" id="cv-ok">Invia la convocazione</button><button type="button" class="btn t" id="cv-no">Annulla</button>`);
  o.querySelector("#cv-no").onclick = chiudiModale;
  o.querySelector("#cv-ok").onclick = async (e) => { e.target.disabled = true;
    try { const j = await call("seduta_salva", { invia: true, seduta: { organo: "Tavolo " + t.id, tipo: "Ordinaria", data: $("#cv-d").value, ora: $("#cv-o").value, luogo: $("#cv-l").value.trim(), modalita: "In presenza", odg: $("#cv-g").value.split("\n").map(x => x.trim()).filter(Boolean) } });
      chiudiModale(); toast("Riunione n. " + j.numero + " convocata."); await tavoliScarica(); scrTavolo(t.id); }
    catch (x) { e.target.disabled = false; toast(x.message); } };
}

/* ---------------- 1.5 condividere l'App Cittadino: QR ingrandito, link e messaggio pronto ---------------- */
const APP_CIT = CFG.appCittadino || "https://matteoscaronesv-byte.github.io/app-cittadino/";
const MSG_CIT = "Ciao! Il Comitato Territoriale Lavagnola & limitrofi ha un'app per segnalare i problemi del quartiere, fare proposte e ricevere gli avvisi e l'allerta meteo. Si installa da qui:";
async function copiaLink() { try { await navigator.clipboard.writeText(APP_CIT); toast("Link copiato."); } catch (e) { toast("Copia non riuscita: tieni premuto sul link per copiarlo."); } }
function scrCondividi() {
  const q = QR.svg(APP_CIT, 8), m = encodeURIComponent(MSG_CIT + " " + APP_CIT);
  app.innerHTML = `<main class="scr">${topbar("Condividi l'App Cittadino", "#menu", "", "Fai installare l'app ai cittadini")}<div class="cnt cnd">
    <div class="cnd-a">
      <div class="cnd-qr"><span class="k">APP CITTADINO · COMITATO LAVAGNOLA &amp; LIMITROFI</span><div class="qrbig" id="cnd-qr">${q}</div>
        <div class="cnd-link"><span id="cnd-url">${esc(APP_CIT)}</span><button type="button" class="ib" id="cnd-cp" aria-label="Copia il link">${ic("copia")}</button></div>
        <p class="hint" style="text-align:center;margin:0">Inquadra con la fotocamera: si apre l'App Cittadino, da installare sul telefono.</p></div>
      <a class="btn p" href="#condividi-qr" id="cnd-full">Mostra il QR a schermo intero</a>
      ${navigator.share ? `<button type="button" class="btn s2" id="cnd-share">${ic("share")} Condividi il link…</button>` : ""}
    </div>
    <div class="cnd-b">
      <div class="lbl">Altri modi per condividerla</div>
      <a class="li pr" href="https://wa.me/?text=${m}" target="_blank" rel="noopener" id="cnd-wa"><span class="ic c-ver">${ic("invio")}</span><span style="flex:1"><b>WhatsApp</b><span class="meta">Messaggio pronto con il link</span></span>${ic("next")}</a>
      <a class="li pr" href="sms:?&body=${m}" id="cnd-sms"><span class="ic c-blu">${ic("tel")}</span><span style="flex:1"><b>SMS</b><span class="meta">Per chi non usa WhatsApp</span></span>${ic("next")}</a>
      <a class="li pr" href="mailto:?subject=${encodeURIComponent("App Cittadino del Comitato Lavagnola & limitrofi")}&body=${m}" id="cnd-mail"><span class="ic c-ara">${ic("mail")}</span><span style="flex:1"><b>E-mail</b><span class="meta">Oggetto e testo già scritti</span></span>${ic("next")}</a>
      <button type="button" class="li pr" id="cnd-cp2"><span class="ic c-vio">${ic("copia")}</span><span style="flex:1;text-align:left"><b>Copia il link</b><span class="meta">Da incollare in gruppi, social o sul sito</span></span>${ic("next")}</button>
      <button type="button" class="li pr" id="cnd-loc"><span class="ic c-ros">${ic("doc")}</span><span style="flex:1;text-align:left"><b>Locandina A4 con il QR</b><span class="meta">Da stampare o salvare in PDF per bacheche e negozi</span></span>${ic("next")}</button>
      <div class="cnd-msg"><small>MESSAGGIO PRONTO</small><p>${esc(MSG_CIT)} ${esc(APP_CIT)}</p></div>
      <div class="note ok2">${ic("shield")}<span>Il QR e il link aprono solo l'App Cittadino: non contengono dati personali e si possono condividere con tutti.</span></div>
    </div>
  </div>${nav("#condividi")}</main>`;
  $("#cnd-cp").onclick = copiaLink; $("#cnd-cp2").onclick = copiaLink;
  const sh = $("#cnd-share"); if (sh) sh.onclick = async () => { try { await navigator.share({ title: "App Cittadino – Comitato Lavagnola & limitrofi", text: MSG_CIT, url: APP_CIT }); } catch (e) { } };
  $("#cnd-loc").onclick = () => { location.hash = "#stampa/locandina-app-cittadino"; };
}
function scrCondividiQr() {
  app.innerHTML = `<main class="scr qrfull"><div class="qf">
    <a class="qf-x" href="#condividi" aria-label="Chiudi">${ic("close")}</a>
    <h2>Scarica l'App Cittadino</h2><p class="qf-s">Comitato Territoriale Lavagnola &amp; limitrofi</p>
    <div class="qf-q">${QR.svg(APP_CIT, 10)}</div>
    <b>Inquadra con la fotocamera del telefono</b><span>${esc(APP_CIT.replace(/^https:\/\//, "").replace(/\/$/, ""))}</span>
    <small>Tieni la luminosità al massimo. Tocca × per tornare.</small></div></main>`;
  try { if (navigator.wakeLock) navigator.wakeLock.request("screen").catch(() => { }); } catch (e) { }
}

/* ---------------- 1.5 modulo cartaceo: trascrizione di un modulo compilato a mano, con la foto del foglio firmato ----------------
   Arriva ai Coordinatori come pratica «Nuova» con origine «Cartaceo / punto di ascolto». Il foglio originale va consegnato
   al Segretario: i dati del documento d'identità (adesione) restano solo sul foglio. */
const CART = { segnalazione: ["Segnalazione di un problema", "segnala", "c-blu", "Strade, illuminazione, verde, sicurezza…"], proposte: ["Proposta", "proposta", "c-ver", "Un'idea per il quartiere"],
  rifiuti: ["Rifiuti e igiene urbana", "rifiuti", "c-ara", "Cassonetti, abbandoni, pulizia"], adesione: ["Dichiarazione di adesione", "adesione", "c-vio", "Diventare aderente al Comitato"],
  albo: ["Iscrizione all'Albo dei Volontari", "volontari", "c-ros", "Disponibilità per attività e progetti"] };
const ORIG_CART = "Cartaceo / punto di ascolto", MAX_FOGLI = 4;
let cs = null;
function scrCartaceo() {
  const mie = ITEMS.filter(i => CITTADINI.includes(i.type) && i.inserito === (OP && OP.nome) && i.origine === ORIG_CART).sort(piuRecenti);
  app.innerHTML = `<main class="scr">${topbar("Modulo cartaceo", "#segnala", "", "Trascrivi un modulo compilato a mano")}<div class="cnt">
    <div class="note">${ic("info")}<span>Quando un cittadino ti consegna un modulo di carta, lo trascrivi qui e fotografi il foglio firmato. Arriva ai Coordinatori come pratica «Nuova» con origine «Modulo cartaceo». L'originale va consegnato al Segretario.</span></div>
    <section class="sec"><div class="lbl">Che modulo hai ricevuto?</div>
      ${Object.entries(CART).map(([k, [t, i, c, s]]) => `<a class="li pr" href="#cartaceo/${k}" data-cart="${k}"><span class="ic ${c}">${ic(i)}</span><span style="flex:1"><b>${esc(t)}</b><span class="meta">${esc(s)}</span></span>${ic("next")}</a>`).join("")}</section>
    <section class="sec"><div class="lbl">Moduli vuoti da stampare</div>
      ${CARTA.elenco(CARTA_M).map(m => `<button type="button" class="li pr" data-vuoto="${m.tipo}"><span class="ic c-gri">${ic("pen")}</span><span style="flex:1;text-align:left;min-width:0"><b>${esc(m.titolo)}</b><span class="meta">Da compilare a penna · A4</span></span>${ic("doc")}</button>`).join("")}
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
    <div class="card cart-f"><b>Foto del modulo firmato <span class="req">*</span></b><div class="ph" id="ph"></div>
      <span class="hint">Fronte e retro: è la prova della firma del cittadino e del consenso al trattamento dei dati.</span></div>
    <div class="card cart-d"><b>Dati del modulo (come scritti sul foglio)</b>
      ${fC("ricevuto", "Ricevuto il", true, "date")}
      ${fC("nome", "Nome", true)}${fC("cognome", "Cognome", true)}
      ${pers ? fC("nascita", "Data di nascita", true, "date") : ""}
      ${tipo === "adesione" ? fC("luogo_nascita", "Nato/a a") + fC("comune_residenza", "Residente in (Comune)", true) + fC("indirizzo", "Via e numero civico", true) : ""}
      ${fC("telefono", tipo === "albo" ? "Cellulare" : "Telefono", tipo === "albo", "tel")}${fC("email", "E-mail", false, "email")}
      ${tipo !== "adesione" ? fC("zona", tipo === "albo" ? "Zona di riferimento" : "Zona", true, "zona") : ""}
      ${["segnalazione", "rifiuti", "proposte"].includes(tipo) ? fC("luogo", "Dove (via, civico, punto preciso)", tipo === "segnalazione") : ""}
      ${tipo === "proposte" ? fC("titolo", "Titolo della proposta", true) : ""}
      ${["segnalazione", "rifiuti", "proposte"].includes(tipo) ? fC("descrizione", "Descrizione (come scritta sul foglio)", true, "", "Riporta il testo del cittadino", true) : ""}
      ${tipo === "albo" ? fC("attivita", "Attività, giorni e orari indicati", true, "", "Es. pulizia giardini, sabato mattina", true) + fC("competenze", "Competenze o limitazioni scritte sul foglio", false, "", "", true) : ""}
      ${tipo === "adesione" ? `<span class="hint">Il numero del documento d'identità resta solo sul foglio: non va trascritto.</span>` : ""}</div>
    <label class="ck cart-ck" id="ck-l"><input type="checkbox" id="c_ok" ${cs.ok ? "checked" : ""}> <span><b>Ho controllato il foglio</b>: è firmato dal cittadino${tipo === "adesione" ? ", con le dichiarazioni spuntate," : ""} e c'è il consenso al trattamento dei dati.</span></label>
    <div id="frm-e" class="note d" hidden></div>
    <div class="note" style="background:#F1F2F4;color:#4B5563">${ic("shield")}<span>I dati del cittadino restano sul telefono solo fino all'invio. Dopo li vedono i Coordinatori e, se la pratica ti viene assegnata, anche tu.</span></div>
  </div><div class="foot"><button type="button" class="btn p" id="c-invia">Invia ai Coordinatori</button></div>${nav("#cartaceo")}</main>`;
  const foto = () => { const box = $("#ph"); box.innerHTML = cs.atts.map((a, i) => `<div class="t" style="background-image:url('${a.data}')"><button type="button" data-x="${i}" aria-label="Togli la foto">×</button></div>`).join("") + (cs.atts.length < MAX_FOGLI ? `<label class="add">${ic("foto")}${cs.atts.length ? "Retro / altra" : "Fronte"}<input type="file" accept="image/*" capture="environment" multiple></label>` : "");
    $$("[data-x]", box).forEach(b => b.onclick = () => { cs.atts.splice(+b.dataset.x, 1); foto(); });
    const inp = $("input[type=file]", box); if (inp) inp.onchange = async () => { for (const f of Array.from(inp.files).slice(0, MAX_FOGLI - cs.atts.length)) { try { cs.atts.push({ data: await riduci(f), name: "modulo_" + (cs.atts.length + 1) + ".jpg" }); } catch (e) { toast("Impossibile leggere " + f.name); } } foto(); $(".cart-f").classList.remove("err"); }; };
  foto();
  $$("[data-k]").forEach(i => i.oninput = i.onchange = () => { cs.v[i.dataset.k] = i.value; i.closest(".f").classList.remove("err"); });
  $("#c_ok").onchange = (e) => { cs.ok = e.target.checked; $("#ck-l").classList.remove("err"); };
  $("#c-invia").onclick = inviaCartaceo;
}
let inviandoC = false;
async function inviaCartaceo() {
  if (inviandoC) return;
  const t = cs.tipo, v = cs.v, e = $("#frm-e"), man = [];
  const req = ["ricevuto", "nome", "cognome"].concat(t === "adesione" ? ["nascita", "comune_residenza", "indirizzo"] : t === "albo" ? ["nascita", "telefono", "zona", "attivita"] : t === "proposte" ? ["zona", "titolo", "descrizione"] : t === "segnalazione" ? ["zona", "luogo", "descrizione"] : ["zona", "descrizione"]);
  req.forEach(k => { if (!String(v[k] || "").trim()) man.push(k); });
  $$(".err").forEach(x => x.classList.remove("err"));
  const lab = (k) => { const l = $(`label[for="c_${k}"]`); return l ? l.textContent.replace("*", "").trim() : k; };
  const vuoti = man.map(lab);
  if (!cs.atts.length) { vuoti.unshift("Foto del modulo firmato"); $(".cart-f").classList.add("err"); }
  if (!cs.ok) { vuoti.push("Controllo di firma e consenso"); $("#ck-l").classList.add("err"); }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) vuoti.push("E-mail non valida");
  man.forEach(k => { const f = $(`.f[data-f="${k}"]`); if (f) f.classList.add("err"); });
  if (vuoti.length) { e.hidden = false; e.innerHTML = `${ic("info")}<span><b>Mancano:</b> ${vuoti.map(esc).join(" · ")}</span>`; e.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
  e.hidden = true;
  const nome = (String(v.nome).trim() + " " + String(v.cognome).trim()).trim(), tel = String(v.telefono || "").trim(), em = String(v.email || "").trim();
  let values;
  if (t === "adesione") values = { nome: v.nome.trim(), cognome: v.cognome.trim(), luogo_nascita: v.luogo_nascita || "", nascita: v.nascita, comune_residenza: v.comune_residenza.trim(), indirizzo: v.indirizzo.trim(), email: em, telefono: tel,
    chiede_adesione: true, dic_eta: true, dic_unico: true, dic_445: true, consenso_dati: true, data_firma: v.ricevuto };
  else if (t === "albo") values = { nome: v.nome.trim(), cognome: v.cognome.trim(), nascita: v.nascita, cellulare: tel, email: em, zona: v.zona, attivita: { sel: [], other: String(v.attivita).trim() }, competenze: v.competenze || "", consenso_dati: true, data_firma: v.ricevuto };
  else { values = { nome, email: em, telefono: tel, zona: v.zona, luogo: v.luogo || "", descrizione: String(v.descrizione).trim(), consenso_dati: true, data_firma: v.ricevuto };
    if (t === "proposte") values.titolo = String(v.titolo).trim();
    if (t === "rifiuti") values.tipo = { sel: ["Segnalazione"], other: "" }; }
  const payload = { type: t, token: cs.token, values, riservato: {}, stato: "Nuovo", sigs: {},
    atts: cs.atts.map((a, i) => ({ kind: "image", name: a.name, mime: "image/jpeg", title: "Modulo cartaceo firmato – foto " + (i + 1), desc: "Ricevuto il " + v.ricevuto + " da " + OP.nome, b64: a.data.split(",")[1] })),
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
  if (["assegnata", "convocazione", "richiesta", "tavolo", "direttivo"].includes(t)) return true;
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
  (MDIR || []).filter(m => !m.letto).slice(0, 3).forEach(m => out.push({ h: "#messaggi", k: "DAI COORDINATORI · " + String(m.tipo || "").toUpperCase(), t: m.oggetto, s: m.da }));
  mieiTavoli().filter(t => t.guida && t.relazione && (t.relazione.scaduta || (t.relazione.mancano != null && t.relazione.mancano <= 7)))
    .forEach(t => out.push({ h: "#tavolo/" + encodeURIComponent(t.id), k: "TAVOLO", t: "Relazione del Tavolo «" + t.nome + "» " + (t.relazione.scaduta ? "scaduta" : "in scadenza"), s: t.relazione.scaduta ? "Scrivi il resoconto dal Gestionale" : "Entro " + t.relazione.mancano + " giorni" }));
  return out;
}

/* ---------------- 1.5 versione PC: menu laterale (sopra i 1024 px di larghezza) ---------------- */
const LOGO_APP = "logo-app.png";
function laterale(on) {
  const h = on || "#" + (location.hash.replace(/^#/, "").split("/")[0] || "home");
  const map = { "#collega": "#assegnate", "#pratica": "#assegnate", "#riunione": "#riunioni", "#tavolo": "#tavoli", "#qr": "#tessera", "#criticita": "#segnala", "#tessera-qr": "#tessera", "#condividi-qr": "#condividi" };
  if (h === "#stampa") map["#stampa"] = /locandina/.test(location.hash) ? "#condividi" : "#cartaceo";
  const att = map[h] || h, nn = notifNuove() + daFare().length;
  if (OSPITE()) { const G2 = [["", [["#home", "home", "Home"]]], ["Il mio lavoro", [["#assegnate", "list", "Affidate a me", daVedere().length], ["#mappa", "map", "Mappa"], ["#segnala", "segnala", "Segnala"]]],
      ["Comitato", [["#tavoli", "persone", "Tavoli tematici"], ["#allerta", "meteo", "Allerta meteo"], ["#condividi", "share", "Condividi l'App Cittadino"]]]];
    const a2 = ([hh, i, l, b]) => `<a href="${hh}" class="${hh === att ? "on" : ""}" ${hh === att ? 'aria-current="page"' : ""}>${ic(i)}<span>${esc(l)}</span>${b ? `<em>${b}</em>` : ""}</a>`;
    return `<aside class="side" aria-label="Menu laterale"><img class="side-logo" src="${LOGO_APP}" alt="Comitato Territoriale Lavagnola & limitrofi – App Direttivo">
      <a class="side-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span><b>${esc(OP ? OP.nome : "")}</b><small>Consigliere comunale · ospite</small></span></a>
      ${G2.map(([t, V]) => `${t ? `<div class="side-g">${esc(t)}</div>` : ""}<nav class="side-n">${V.map(a2).join("")}</nav>`).join("")}<span style="flex:1"></span>
      <nav class="side-n side-f">${a2(["#avvisi", "bell", "Notifiche", nn])}</nav></aside>`; }
  const G = [["", [["#home", "home", "Home"]]],
    ["Il mio lavoro", [["#assegnate", "list", "Assegnate a me", daVedere().length], ["#mappa", "map", "Mappa"], ["#segnala", "segnala", "Segnala"], ["#cartaceo", "pen", "Modulo cartaceo"]]],
    ["Consiglio Direttivo", [["#direttivo", "direttivo", "Panoramica"], ["#messaggi", "mail", "Dai Coordinatori", nonLetti()], ["#riunioni", "cal", "Riunioni"], ["#tavoli", "persone", "Tavoli tematici", (TV && TV.tavoli || []).filter(t => t.ruolo && (t.richieste || []).length).reduce((n, t) => n + t.richieste.length, 0)], ["#componenti", "persone", "Componenti e zone"], ["#documenti", "doc", "Documenti interni"]]],
    ["Territorio", [["#allerta", "meteo", "Allerta meteo"], ["#condividi", "share", "Condividi l'App Cittadino"], ["#menu", "griglia", "Tutte le funzioni"]]]];
  const a = ([hh, i, l, b], cl = "") => `<a href="${hh}" class="${hh === att ? "on" : ""}${cl}" ${hh === att ? 'aria-current="page"' : ""}>${ic(i)}<span>${esc(l)}</span>${b ? `<em${cl ? ' class="b"' : ""}>${b}</em>` : ""}</a>`;
  return `<aside class="side" aria-label="Menu laterale"><img class="side-logo" src="${LOGO_APP}" alt="Comitato Territoriale Lavagnola & limitrofi – App Direttivo">
    <a class="side-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span><b>${esc(OP ? OP.nome : "")}</b><small>${esc(OP ? OP.ruolo || "Componente" : "")}</small></span></a>
    ${G.map(([t, V]) => `${t ? `<div class="side-g">${esc(t)}</div>` : ""}<nav class="side-n">${V.map(v => a(v)).join("")}</nav>`).join("")}
    <span style="flex:1"></span>
    <nav class="side-n side-f">${a(["#tessera", "tessera", "La mia tessera"])}${a(["#avvisi", "bell", "Notifiche", nn], " nb")}</nav>
    <small class="side-v">App Direttivo ${VERSIONE} · versione PC</small></aside>`;
}

/* ---------------- 1.7 scheda «Direttivo» e scheda «Menu» ---------------- */
function vce(h, i, c, t, d, b) {
  return `<a class="li pr vce" href="${h}"><span class="ic ${c}">${ic(i)}</span><span style="flex:1;min-width:0"><b>${esc(t)}</b><em>${esc(d)}</em></span>${b ? `<span class="vce-n">${b}</span>` : ""}${ic("next")}</a>`;
}
function scrDirettivo() {
  const ps = prossimaSeduta(), nDoc = ITEMS.filter(i => INTERNI.includes(i.type)).length, M = mieiTavoli(), z = mieZone(), nl = nonLetti();
  const firme = daFare().filter(d => /^#riun/.test(d.h)).length;
  app.innerHTML = `<main class="scr"><div class="cnt">
    <div><h2 class="h2">Consiglio Direttivo</h2><p class="sub">Messaggi, riunioni, Tavoli, componenti e documenti</p></div>
    ${ps ? bannerSeduta(ps) : ""}
    <section class="sec"><div class="lbl">Comunicazioni e riunioni</div>
      ${vce("#messaggi", "mail", "c-blu", "Dai Coordinatori", nl ? nl + (nl === 1 ? " messaggio da leggere" : " messaggi da leggere") : "Comunicazioni interne al Direttivo", nl)}
      ${vce("#riunioni", "cal", "c-vio", "Riunioni del Direttivo", ps ? "Prossima: " + quandoSed(ps) : firme ? firme + " richieste da firmare" : "Convocazioni, presenze e richieste di convocazione", firme)}
      ${vce("#tavoli", "persone", "c-ver", "Tavoli tematici", M.length ? "I tuoi Tavoli: " + M.map(t => t.nome).join(", ") : "Chiedi di entrare in un Tavolo", (TV && TV.tavoli || []).filter(t => t.ruolo).reduce((n, t) => n + (t.richieste || []).length + (t.inoltri || []).length, 0))}
    </section>
    ${M.length ? bloccoTavoli() : ""}
    <section class="sec"><div class="lbl">Persone e documenti</div>
      ${vce("#componenti", "persone", "c-ver", "Componenti e zone", z.length ? "Sei referente di zona: " + z.join(", ") : "Referenti di zona e incarichi")}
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
    <div class="note">${ic("shield")}<span>Accesso da consigliere comunale: puoi inviare segnalazioni come i cittadini, leggere pratiche e Tavoli <b>senza i dati personali dei cittadini</b> e seguire le segnalazioni che il Comitato ti affida per portarle al Comune di Savona.</span></div>
    <section class="sec"><div class="lbl">Cosa vuoi fare?</div><div class="grid">
      <a class="mc c-blu" href="#assegnate"><span class="ic">${ic("list")}</span><span><b>Affidate a me</b><small>${aperte.length} in corso</small></span></a>
      <a class="mc c-ver" href="#segnala/nuova"><span class="ic">${ic("segnala")}</span><span><b>Invia una segnalazione</b><small>Problemi, proposte, rifiuti${mie ? " · " + mie + " inviate" : ""}</small></span></a>
      <a class="mc c-vio" href="#mappa"><span class="ic">${ic("map")}</span><span><b>Mappa</b><small>Pratiche e confini dei comitati</small></span></a>
      <a class="mc c-ara" href="#tavoli"><span class="ic">${ic("persone")}</span><span><b>Tavoli tematici</b><small>Lavori e proposte del Comitato</small></span></a>
    </div></section>
    ${ass.length ? `<section class="sec"><div class="lbl">Affidate a me</div>${ass.sort((x, y) => tms(y.aggiornato || y.ricevuto) - tms(x.aggiornato || x.ricevuto)).slice(0, 6).map(i => riga(i)).join("")}</section>` : ""}
  </div>${nav("#home")}</main>`;
}
function scrMenu() {
  if (OSPITE()) { app.innerHTML = `<main class="scr"><div class="cnt"><a class="side-u menu-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span style="flex:1"><b>${esc(OP ? OP.nome : "")}</b><small>Consigliere comunale · ospite</small></span>${ic("next")}</a>
    <section class="sec"><div class="lbl">Funzioni</div><div class="mgr">${[["#assegnate", "list", "c-blu", "Affidate a me", "Segnalazioni da portare al Comune"], ["#segnala/nuova", "segnala", "c-ver", "Invia una segnalazione", "Come i cittadini"], ["#mappa", "map", "c-vio", "Mappa", "Pratiche e confini"], ["#tavoli", "persone", "c-ver", "Tavoli tematici", "Sola lettura"], ["#allerta", "meteo", "c-red", "Allerta meteo", "ARPAL e Letimbro"], ["#condividi", "share", "c-blu", "Condividi l'App Cittadino", "QR e link"], ["#avvisi", "bell", "c-ara", "Notifiche", "Incarichi e aggiornamenti"], ["#profilo", "key", "c-vio", "Profilo", "Chiave e dispositivo"]].map(([h, i, c, l, d]) => `<a class="mvo" href="${h}"><span class="ic ${c}">${ic(i)}</span><b>${esc(l)}</b><small>${esc(d)}</small></a>`).join("")}</div></section>
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE} · accesso ospite</p></div>${nav("#menu")}</main>`; return; }
  const nn = notifNuove(), nd = daVedere().length, nl = nonLetti();
  const G = [["Il mio lavoro", [["#assegnate", "list", "c-blu", "Assegnate a me", nd ? nd + " da vedere" : "Pratiche affidate a te o al tuo Tavolo", nd], ["#mappa", "map", "c-vio", "Mappa", "Pratiche, segnalazioni e criticità"], ["#segnala/nuova", "segnala", "c-ver", "Segnala come Direttivo", "Problema, proposta o rifiuti"], ["#criticita", "emergenza", "c-ara", "Criticità sul territorio", "Durante un'allerta o un evento"], ["#cartaceo", "pen", "c-ara", "Modulo cartaceo", "Moduli vuoti e trascrizione"]]],
    ["Consiglio Direttivo", [["#messaggi", "mail", "c-blu", "Dai Coordinatori", "Comunicazioni interne", nl], ["#riunioni", "cal", "c-vio", "Riunioni", "Convocazioni e richieste"], ["#tavoli", "persone", "c-ver", "Tavoli tematici", "Progetti, resoconti, richieste"], ["#componenti", "persone", "c-ver", "Componenti e zone", "Referenti di zona e incarichi"], ["#documenti", "doc", "c-ros", "Documenti interni", "Verbali, resoconti, patti"]]],
    ["Territorio e cittadini", [["#allerta", "meteo", "c-red", "Allerta meteo", "ARPAL, Letimbro e pioggia"], ["#condividi", "share", "c-blu", "Condividi l'App Cittadino", "QR code e link"]]],
    ["Il mio profilo", [["#tessera", "tessera", "c-blu", "La mia tessera", "QR tessera e QR contatto"], ["#avvisi", "bell", "c-ara", "Notifiche", "Assegnazioni, convocazioni, decisioni", nn], ["#profilo", "key", "c-vio", "Profilo e dispositivo", "Chiave, installazione, scollega"]]]];
  app.innerHTML = `<main class="scr"><div class="cnt">
    <a class="side-u menu-u" href="#profilo"><span class="av">${esc(iniziali(OP && OP.nome))}</span><span style="flex:1"><b>${esc(OP ? OP.nome : "")}</b><small>${esc(OP ? OP.ruolo || "Componente" : "")} · Consiglio Direttivo</small></span>${ic("next")}</a>
    ${G.map(([t, V]) => `<section class="sec"><div class="lbl">${esc(t)}</div><div class="mgr">${V.map(([h, i, c, l, d, b]) => `<a class="mvo" href="${h}"><span class="ic ${c}">${ic(i)}${b ? `<span class="mvo-n">${b}</span>` : ""}</span><b>${esc(l)}</b><small>${esc(d)}</small></a>`).join("")}</div></section>`).join("")}
    <p class="hint" style="text-align:center">App Direttivo ${VERSIONE}</p>
  </div>${nav("#menu")}</main>`;
}

/* 2.10.1 – confini dei Comitati Territoriali di Savona, confine comunale e sede (dalle mappe Google My Maps del Comitato).
   Si disegnano sulle mappe come strato attivabile: il nostro Comitato in rosso, gli altri in grigio tratteggiato, con il nome. */
const CONFINI = {"type":"FeatureCollection","fonte":"Google My Maps «Mappa Comitati Territoriali Comune di Savona» e «Confini Comitato Territoriale Lavagnola & limitrofi» (18/12/2026)","features":[{"type":"Feature","properties":{"nome":"Comune di Savona","tipo":"comune"},"geometry":{"type":"LineString","coordinates":[[8.4923,44.3237],[8.4896,44.3236],[8.4862,44.3259],[8.485,44.3279],[8.4853,44.3283],[8.4867,44.3279],[8.485,44.3296],[8.4849,44.331],[8.4819,44.3327],[8.4813,44.3344],[8.4799,44.3355],[8.4799,44.3365],[8.4774,44.3383],[8.475,44.3383],[8.473,44.34],[8.4709,44.3442],[8.4589,44.354],[8.4555,44.3551],[8.4548,44.3572],[8.4525,44.3572],[8.4373,44.3604],[8.4342,44.3596],[8.43,44.361],[8.4244,44.3639],[8.424,44.3658],[8.4214,44.3685],[8.4162,44.372],[8.4143,44.3742],[8.4131,44.3769],[8.4139,44.3792],[8.413,44.3801],[8.4095,44.3816],[8.4077,44.3799],[8.4045,44.3795],[8.4005,44.383],[8.395,44.3842],[8.3933,44.3864],[8.3924,44.3866],[8.3923,44.3877],[8.3912,44.388],[8.3894,44.3881],[8.3827,44.382],[8.3819,44.3796],[8.3748,44.3768],[8.3731,44.3757],[8.3719,44.3729],[8.3676,44.3713],[8.3664,44.3695],[8.3676,44.3666],[8.3663,44.3645],[8.3631,44.3638],[8.3596,44.3615],[8.3538,44.361],[8.35,44.3579],[8.3475,44.3567],[8.3444,44.3534],[8.3447,44.3517],[8.3427,44.3497],[8.3446,44.3485],[8.3472,44.3453],[8.3481,44.3411],[8.3512,44.3401],[8.352,44.3413],[8.3529,44.341],[8.3542,44.3414],[8.3584,44.335],[8.3609,44.3344],[8.3636,44.3353],[8.3652,44.3348],[8.3661,44.3353],[8.3678,44.3351],[8.3696,44.3368],[8.3727,44.3359],[8.374,44.3365],[8.3746,44.3355],[8.3769,44.3346],[8.3787,44.335],[8.3876,44.3305],[8.39,44.3305],[8.3907,44.3291],[8.3937,44.3287],[8.3931,44.3266],[8.3957,44.3241],[8.4004,44.3228],[8.4054,44.3223],[8.4064,44.3215],[8.407,44.3191],[8.408,44.3183],[8.4103,44.3184],[8.4113,44.3169],[8.4142,44.3165],[8.4159,44.3155],[8.419,44.3133],[8.4196,44.3117],[8.4189,44.3069],[8.4168,44.3035],[8.4192,44.3028],[8.4238,44.3],[8.4233,44.2967],[8.4239,44.296],[8.4289,44.293],[8.431,44.2928],[8.4355,44.2898],[8.4349,44.2877],[8.4359,44.2875],[8.4359,44.2867],[8.437,44.2859],[8.4355,44.284],[8.4456,44.2811],[8.4482,44.2839],[8.448,44.2853],[8.4495,44.2868],[8.4592,44.2936],[8.4633,44.2911],[8.4594,44.2937],[8.4602,44.2942],[8.4678,44.2975],[8.4757,44.2997],[8.4773,44.2991],[8.4777,44.3],[8.4807,44.3015],[8.4846,44.3028],[8.4856,44.3025],[8.4853,44.3032],[8.4932,44.3072],[8.4993,44.3119],[8.5042,44.3144],[8.4971,44.3104],[8.4949,44.3126],[8.4996,44.3154],[8.4991,44.3159],[8.5003,44.3166],[8.4919,44.3125],[8.491,44.3083],[8.4891,44.308],[8.4885,44.3098],[8.4901,44.3107],[8.4895,44.3115],[8.4855,44.309],[8.4857,44.3081],[8.4864,44.3081],[8.4859,44.3079],[8.4869,44.3079],[8.4858,44.3073],[8.4848,44.3085],[8.485,44.3099],[8.4875,44.3118],[8.4869,44.3117],[8.4878,44.313],[8.4883,44.3128],[8.4878,44.3133],[8.4885,44.3129],[8.488,44.3134],[8.4888,44.3131],[8.4882,44.3136],[8.489,44.3137],[8.4895,44.3133],[8.4884,44.3125],[8.4897,44.3133],[8.489,44.3139],[8.4899,44.3144],[8.4895,44.314],[8.49,44.3143],[8.4897,44.3138],[8.4905,44.3136],[8.49,44.3145],[8.4908,44.3144],[8.4943,44.3178],[8.4956,44.3167],[8.4943,44.3182],[8.4956,44.3201],[8.4959,44.3196],[8.4963,44.3209],[8.4953,44.3215],[8.4951,44.3229],[8.4934,44.3229],[8.4923,44.3237]]}},{"type":"Feature","properties":{"nome":"Fornaci-Zinola","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.46217,44.29535],[8.46151,44.29601],[8.46156,44.29612],[8.45923,44.29595],[8.463,44.29788],[8.46276,44.29809],[8.46329,44.2983],[8.46759,44.29922],[8.47022,44.30008],[8.47272,44.30053],[8.47361,44.30063],[8.47483,44.30105],[8.47582,44.30153],[8.47696,44.30239],[8.47771,44.30006],[8.47753,44.29987],[8.47763,44.29958],[8.47749,44.29948],[8.47646,44.29988],[8.47596,44.29987],[8.46905,44.29802],[8.46692,44.29736],[8.46217,44.29535]]}},{"type":"Feature","properties":{"nome":"Fornaci-Zinola","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.41622,44.3149],[8.42411,44.31482],[8.42458,44.31495],[8.42511,44.31528],[8.42536,44.31534],[8.42553,44.31566],[8.42572,44.31629],[8.42594,44.31544],[8.42589,44.31529],[8.42619,44.31501],[8.42671,44.31468],[8.4277,44.31433],[8.42801,44.31433],[8.42875,44.31376],[8.42951,44.31353],[8.43012,44.313],[8.43006,44.31288],[8.43042,44.31273],[8.43077,44.31271],[8.43107,44.31274],[8.43155,44.31247],[8.43169,44.3122],[8.43168,44.31152],[8.43193,44.31146],[8.4318,44.31132],[8.43151,44.31117],[8.43129,44.31037],[8.43042,44.30944],[8.43022,44.3088],[8.43034,44.30835],[8.43017,44.30816],[8.42857,44.30762],[8.42748,44.30629],[8.42747,44.30604],[8.42723,44.30568],[8.4271,44.30503],[8.42708,44.30417],[8.42689,44.30398],[8.4275,44.30325],[8.42813,44.30312],[8.42876,44.3027],[8.429,44.30268],[8.42997,44.30238],[8.4304,44.30235],[8.43064,44.30217],[8.432,44.30215],[8.43404,44.30185],[8.43471,44.3015],[8.43568,44.3011],[8.43728,44.30009],[8.43854,44.29968],[8.43838,44.29813],[8.43817,44.29799],[8.43806,44.29752],[8.43899,44.29765],[8.43979,44.29699],[8.43938,44.2968],[8.43903,44.2968],[8.43875,44.29691],[8.43818,44.29678],[8.4377,44.29658],[8.43766,44.29631],[8.43771,44.29589],[8.43803,44.29555],[8.4397,44.29561],[8.43964,44.29544],[8.44023,44.29552],[8.44075,44.29536],[8.44108,44.29543],[8.44273,44.29531],[8.44323,44.29516],[8.44461,44.29529],[8.44461,44.29511],[8.44406,44.29483],[8.44442,44.29438],[8.44443,44.29402],[8.4442,44.29364],[8.44457,44.29312],[8.44425,44.29223],[8.44428,44.29107],[8.44594,44.29078],[8.44475,44.28961],[8.44478,44.28945],[8.44554,44.28902],[8.447,44.28915],[8.44723,44.28927],[8.4474,44.28923],[8.44761,44.28959],[8.44795,44.28958],[8.448,44.28986],[8.44935,44.28954],[8.4498,44.28938],[8.45342,44.29225],[8.45506,44.29109],[8.45171,44.28876],[8.44781,44.28548],[8.44815,44.28405],[8.44721,44.283],[8.44655,44.28264],[8.44559,44.2811],[8.44037,44.2828],[8.43567,44.28409],[8.43587,44.28487],[8.43679,44.28562],[8.43704,44.28593],[8.43639,44.2863],[8.43595,44.28675],[8.43602,44.28759],[8.43502,44.28771],[8.43553,44.28986],[8.43364,44.29139],[8.43205,44.29201],[8.43158,44.29249],[8.43113,44.29282],[8.43001,44.293],[8.42954,44.2929],[8.42904,44.29307],[8.42843,44.29345],[8.42773,44.29374],[8.42744,44.29381],[8.4268,44.29433],[8.42567,44.29489],[8.42525,44.29521],[8.42492,44.29556],[8.42392,44.29613],[8.42359,44.29646],[8.42346,44.29667],[8.42379,44.29732],[8.42399,44.29796],[8.42395,44.29874],[8.42398,44.29941],[8.42387,44.29996],[8.42344,44.30032],[8.42283,44.30061],[8.42227,44.30078],[8.42168,44.3011],[8.42045,44.3021],[8.4193,44.30274],[8.41856,44.30293],[8.41746,44.30331],[8.41697,44.30352],[8.4168,44.30376],[8.41682,44.30407],[8.41731,44.30451],[8.41762,44.30494],[8.41807,44.3053],[8.41826,44.30563],[8.4184,44.30639],[8.41899,44.3069],[8.41893,44.30757],[8.41935,44.30818],[8.41923,44.30896],[8.41961,44.31011],[8.41966,44.31167],[8.41904,44.31317],[8.41901,44.31338],[8.4179,44.31425],[8.4171,44.31455],[8.41675,44.31483],[8.41622,44.3149]]}},{"type":"Feature","properties":{"nome":"Oltreletimbro","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.47694,44.30246],[8.47581,44.30158],[8.47468,44.30102],[8.47365,44.30068],[8.47248,44.30055],[8.47015,44.30012],[8.46771,44.2993],[8.46328,44.29839],[8.46297,44.29818],[8.46264,44.29811],[8.46242,44.29818],[8.46233,44.29825],[8.46236,44.29844],[8.46218,44.29859],[8.46218,44.29878],[8.46204,44.29895],[8.46158,44.29918],[8.46105,44.29927],[8.46047,44.29954],[8.45982,44.29942],[8.45964,44.29972],[8.45945,44.30128],[8.45948,44.30137],[8.45817,44.30152],[8.45757,44.30199],[8.45697,44.30206],[8.45683,44.30274],[8.45709,44.30295],[8.45707,44.30325],[8.45717,44.30355],[8.45734,44.30386],[8.45755,44.30406],[8.45779,44.30493],[8.4576,44.30548],[8.45755,44.30615],[8.45714,44.30626],[8.45692,44.30725],[8.45641,44.30804],[8.45624,44.30818],[8.45625,44.30837],[8.45531,44.3091],[8.4551,44.30911],[8.45491,44.30943],[8.45442,44.30958],[8.4543,44.3099],[8.45404,44.31003],[8.45384,44.3103],[8.45353,44.31058],[8.45341,44.31053],[8.45368,44.3099],[8.45374,44.30947],[8.45359,44.30926],[8.45273,44.31002],[8.45193,44.31052],[8.45095,44.31064],[8.45042,44.31105],[8.44973,44.31169],[8.44863,44.31087],[8.44796,44.31102],[8.44828,44.31182],[8.44812,44.31317],[8.44343,44.31818],[8.44387,44.31875],[8.4443,44.31903],[8.44481,44.3191],[8.44728,44.31901],[8.44852,44.3189],[8.44947,44.31892],[8.44978,44.31888],[8.45163,44.31807],[8.45223,44.31793],[8.4525,44.31777],[8.45297,44.31765],[8.45393,44.31759],[8.45435,44.31773],[8.45586,44.31795],[8.4566,44.31815],[8.45711,44.31837],[8.4584,44.31878],[8.45912,44.31918],[8.45939,44.31954],[8.45965,44.32009],[8.45977,44.32024],[8.46005,44.31971],[8.46008,44.31948],[8.46003,44.3191],[8.46021,44.31894],[8.46142,44.31909],[8.46187,44.31855],[8.46189,44.31838],[8.46176,44.31815],[8.46173,44.31796],[8.46195,44.31781],[8.46304,44.31777],[8.4633,44.31787],[8.46358,44.31788],[8.46393,44.31776],[8.46472,44.31764],[8.46571,44.31796],[8.4658,44.31787],[8.4654,44.31761],[8.46522,44.31745],[8.46527,44.31689],[8.46522,44.31662],[8.46532,44.31644],[8.46572,44.31635],[8.46691,44.3162],[8.46949,44.31573],[8.46967,44.31574],[8.47069,44.31712],[8.47137,44.31606],[8.47176,44.31557],[8.47263,44.31429],[8.47335,44.31307],[8.47443,44.31027],[8.47563,44.30658],[8.47608,44.30502],[8.47694,44.30246]]}},{"type":"Feature","properties":{"nome":"Centro Città","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.47451,44.31031],[8.47775,44.30007],[8.47871,44.30061],[8.48116,44.30171],[8.48201,44.30202],[8.4837,44.30258],[8.48494,44.30288],[8.48525,44.30326],[8.48548,44.30328],[8.48763,44.30432],[8.48879,44.30509],[8.49186,44.30657],[8.49333,44.30738],[8.49341,44.30757],[8.49716,44.31039],[8.49493,44.31261],[8.50107,44.31569],[8.50025,44.31661],[8.49195,44.31249],[8.4911,44.31046],[8.49181,44.31029],[8.49105,44.30834],[8.4892,44.30793],[8.48911,44.30802],[8.48874,44.30925],[8.49052,44.31187],[8.49042,44.31202],[8.48637,44.30977],[8.48581,44.30929],[8.48553,44.309],[8.48565,44.30875],[8.48656,44.30795],[8.48678,44.30798],[8.48687,44.30784],[8.48672,44.30778],[8.48685,44.30764],[8.48581,44.30725],[8.48495,44.30814],[8.48484,44.30874],[8.48491,44.30902],[8.48528,44.30942],[8.4852,44.30945],[8.48507,44.30936],[8.48498,44.30955],[8.48502,44.30969],[8.48482,44.30985],[8.48475,44.31011],[8.48394,44.31044],[8.48196,44.3105],[8.48143,44.31088],[8.48126,44.31083],[8.48055,44.31117],[8.4803,44.31116],[8.48012,44.31105],[8.4796,44.31131],[8.47911,44.31264],[8.47939,44.31282],[8.47949,44.31295],[8.47944,44.31319],[8.47886,44.3137],[8.47836,44.31405],[8.478,44.31397],[8.47772,44.31379],[8.4773,44.31294],[8.47752,44.31271],[8.47821,44.31254],[8.47858,44.31263],[8.47871,44.31221],[8.47814,44.31182],[8.4779,44.31149],[8.47757,44.31128],[8.4772,44.31106],[8.47577,44.3104],[8.47551,44.31039],[8.47526,44.31067],[8.47451,44.31031]]}},{"type":"Feature","properties":{"nome":"Villapiana-La Rusca","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.4713,44.31769],[8.4707,44.31714],[8.47273,44.31429],[8.47372,44.31246],[8.47394,44.31173],[8.4745,44.31041],[8.47449,44.31032],[8.47529,44.31069],[8.47554,44.31041],[8.47574,44.31043],[8.47726,44.31111],[8.47784,44.3115],[8.47812,44.31183],[8.47869,44.31221],[8.47855,44.3126],[8.47823,44.3125],[8.47785,44.31257],[8.47752,44.31268],[8.47724,44.31294],[8.47751,44.31341],[8.47763,44.31379],[8.47785,44.31396],[8.47811,44.31406],[8.47838,44.31407],[8.47884,44.31373],[8.47924,44.3141],[8.47988,44.31426],[8.47981,44.31467],[8.47991,44.31489],[8.48084,44.31596],[8.48189,44.31667],[8.4809,44.31873],[8.48104,44.31945],[8.48084,44.31991],[8.48105,44.32026],[8.48176,44.32095],[8.48136,44.32143],[8.48159,44.32177],[8.47945,44.32435],[8.47961,44.32488],[8.47996,44.32514],[8.47884,44.32545],[8.4778,44.32521],[8.47674,44.32506],[8.4762,44.32484],[8.47556,44.32431],[8.47521,44.32395],[8.4749,44.32323],[8.47496,44.32164],[8.47463,44.32099],[8.47421,44.3207],[8.47369,44.32052],[8.47267,44.32052],[8.47235,44.32042],[8.47207,44.31998],[8.4718,44.31881],[8.47175,44.31813],[8.4716,44.31781],[8.4713,44.31769]]}},{"type":"Feature","properties":{"nome":"Villetta-Valloria","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.48502,44.30968],[8.48484,44.30985],[8.48476,44.31011],[8.48396,44.31047],[8.48195,44.31053],[8.48145,44.3109],[8.48127,44.31085],[8.48054,44.3112],[8.4803,44.31119],[8.4801,44.31108],[8.47962,44.31133],[8.47943,44.31193],[8.47933,44.31203],[8.47916,44.31263],[8.47941,44.31279],[8.47955,44.31298],[8.47947,44.3132],[8.47893,44.3137],[8.47891,44.31375],[8.47929,44.31407],[8.47989,44.31417],[8.47998,44.31423],[8.47988,44.31469],[8.47992,44.31483],[8.48092,44.31597],[8.48196,44.31667],[8.48092,44.31872],[8.48111,44.31951],[8.4809,44.31997],[8.48145,44.3206],[8.48186,44.32093],[8.48146,44.32143],[8.48168,44.32179],[8.48092,44.32291],[8.47956,44.32431],[8.47973,44.32486],[8.48004,44.32516],[8.47893,44.32553],[8.47781,44.32566],[8.47725,44.32578],[8.47663,44.32564],[8.47644,44.32568],[8.47633,44.32592],[8.47637,44.32611],[8.47628,44.32628],[8.47637,44.32659],[8.47657,44.32677],[8.4768,44.32676],[8.47705,44.32695],[8.47718,44.32726],[8.47602,44.32728],[8.47603,44.32767],[8.47657,44.32772],[8.47685,44.3279],[8.47674,44.32822],[8.47613,44.32857],[8.47613,44.32885],[8.47685,44.32933],[8.477,44.32952],[8.47705,44.32975],[8.47701,44.32994],[8.47663,44.33032],[8.47667,44.33055],[8.47681,44.33072],[8.47678,44.33088],[8.47645,44.33107],[8.4753,44.33219],[8.47494,44.33267],[8.47469,44.33319],[8.47464,44.33371],[8.47446,44.33447],[8.47436,44.33533],[8.4737,44.33657],[8.47322,44.33778],[8.47327,44.33796],[8.4737,44.33863],[8.47238,44.33899],[8.47171,44.33929],[8.47132,44.33922],[8.47071,44.33893],[8.47021,44.33863],[8.46976,44.33842],[8.46941,44.33834],[8.469,44.33823],[8.46741,44.33822],[8.46593,44.33844],[8.46479,44.33867],[8.46324,44.33934],[8.46277,44.3405],[8.46279,44.34076],[8.46319,44.34134],[8.46322,44.34169],[8.46345,44.3421],[8.46345,44.34266],[8.46363,44.34289],[8.46363,44.3441],[8.46374,44.34452],[8.46356,44.34529],[8.46362,44.34558],[8.46335,44.34612],[8.46331,44.34647],[8.46281,44.34686],[8.46078,44.34766],[8.46204,44.34785],[8.46122,44.34852],[8.46017,44.34902],[8.45975,44.34959],[8.45976,44.3501],[8.45983,44.35044],[8.46008,44.35086],[8.46016,44.35163],[8.4607,44.35224],[8.46102,44.35207],[8.46132,44.35205],[8.46209,44.35168],[8.46253,44.3509],[8.4627,44.35071],[8.46312,44.35041],[8.46337,44.35009],[8.46337,44.34987],[8.46382,44.34976],[8.46456,44.34943],[8.46504,44.34932],[8.46537,44.349],[8.46546,44.34881],[8.46585,44.34865],[8.46601,44.34848],[8.46609,44.34827],[8.46658,44.34764],[8.46758,44.34703],[8.46818,44.34633],[8.46819,44.34618],[8.46842,44.34577],[8.46853,44.34571],[8.46883,44.34571],[8.46947,44.34551],[8.46968,44.34537],[8.46997,44.34499],[8.47027,44.34472],[8.4706,44.34452],[8.47082,44.34433],[8.47124,44.34381],[8.47137,44.34335],[8.47173,44.34308],[8.47229,44.34239],[8.47237,44.34203],[8.47245,44.34118],[8.47274,44.34077],[8.47287,44.34044],[8.47296,44.34004],[8.47344,44.33966],[8.47419,44.33924],[8.47437,44.339],[8.47442,44.339],[8.47465,44.33875],[8.47497,44.3383],[8.47539,44.33829],[8.47561,44.33837],[8.47654,44.33848],[8.47699,44.33844],[8.47735,44.33833],[8.47775,44.33813],[8.47851,44.33765],[8.47909,44.33698],[8.47962,44.33663],[8.47986,44.33652],[8.47979,44.33555],[8.48007,44.33531],[8.48071,44.33502],[8.48129,44.33435],[8.48133,44.33418],[8.48149,44.33385],[8.48153,44.33344],[8.48191,44.33272],[8.48217,44.33266],[8.48237,44.33236],[8.48296,44.33187],[8.4834,44.33164],[8.4838,44.33133],[8.48443,44.33116],[8.48483,44.33098],[8.48479,44.32986],[8.485,44.32955],[8.48535,44.32918],[8.48556,44.32888],[8.48605,44.3285],[8.48632,44.32837],[8.48649,44.32807],[8.48673,44.32783],[8.48566,44.32832],[8.48537,44.32837],[8.48525,44.32833],[8.48519,44.3282],[8.48501,44.32805],[8.48495,44.32791],[8.48498,44.32778],[8.48512,44.32758],[8.48522,44.32711],[8.48544,44.32664],[8.48555,44.32645],[8.48627,44.32576],[8.48656,44.3257],[8.4867,44.3255],[8.48781,44.3249],[8.48839,44.32474],[8.48878,44.32423],[8.48929,44.32381],[8.48944,44.3236],[8.48968,44.32355],[8.49003,44.32356],[8.49119,44.32387],[8.49145,44.32375],[8.49167,44.32369],[8.49242,44.32365],[8.49284,44.32351],[8.49304,44.32339],[8.49315,44.32325],[8.49326,44.32296],[8.49344,44.32286],[8.49378,44.32283],[8.49412,44.32295],[8.49446,44.32293],[8.4951,44.32284],[8.49529,44.32264],[8.49531,44.32255],[8.49522,44.32239],[8.49516,44.32179],[8.4952,44.32159],[8.49538,44.32132],[8.49551,44.32123],[8.49572,44.321],[8.49624,44.32089],[8.49576,44.32037],[8.49581,44.32023],[8.49599,44.32006],[8.49601,44.31997],[8.49602,44.31984],[8.4959,44.31957],[8.49585,44.31951],[8.49599,44.3199],[8.49595,44.32007],[8.49585,44.32016],[8.49573,44.32019],[8.49557,44.32014],[8.49549,44.31997],[8.49533,44.31983],[8.49518,44.31987],[8.49513,44.31982],[8.49511,44.31971],[8.49474,44.31928],[8.49434,44.31852],[8.49423,44.31828],[8.49422,44.3181],[8.49462,44.31767],[8.49448,44.31761],[8.49426,44.31783],[8.49398,44.3177],[8.4939,44.3176],[8.49413,44.31739],[8.49194,44.31575],[8.49172,44.31542],[8.49179,44.31536],[8.49169,44.31528],[8.49171,44.31535],[8.49158,44.31539],[8.49137,44.31527],[8.49125,44.31507],[8.49123,44.31495],[8.4909,44.31496],[8.49078,44.31483],[8.49066,44.31478],[8.49048,44.31478],[8.48898,44.31387],[8.48894,44.31382],[8.48905,44.31377],[8.48863,44.31347],[8.48833,44.31367],[8.48779,44.31332],[8.48779,44.31264],[8.48772,44.31236],[8.4875,44.31214],[8.48625,44.31132],[8.48511,44.31005],[8.48502,44.30968]]}},{"type":"Feature","properties":{"nome":"Legino-167","nostro":false,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.42577,44.31636],[8.42602,44.31548],[8.42599,44.3153],[8.42657,44.31483],[8.42706,44.31459],[8.42801,44.31435],[8.42897,44.31374],[8.42955,44.31358],[8.42994,44.31332],[8.43017,44.31306],[8.43018,44.31289],[8.43051,44.31278],[8.43107,44.31278],[8.43135,44.31264],[8.43171,44.31239],[8.43174,44.31163],[8.43197,44.31141],[8.43154,44.31108],[8.43134,44.31033],[8.43096,44.30982],[8.43051,44.30936],[8.4303,44.30875],[8.4304,44.30838],[8.43023,44.30813],[8.42996,44.30799],[8.42863,44.30754],[8.42758,44.30627],[8.42758,44.30612],[8.42728,44.30559],[8.42716,44.30417],[8.42698,44.30398],[8.42752,44.30332],[8.42814,44.30315],[8.42877,44.30273],[8.42915,44.3027],[8.42998,44.30243],[8.43044,44.30241],[8.4307,44.30223],[8.432,44.30221],[8.43405,44.30193],[8.43559,44.30121],[8.43726,44.30017],[8.43863,44.29971],[8.43848,44.29818],[8.43825,44.29795],[8.43814,44.29757],[8.43905,44.29769],[8.43985,44.29699],[8.43951,44.29679],[8.43889,44.29674],[8.43875,44.29686],[8.43781,44.29657],[8.43778,44.29591],[8.4381,44.2956],[8.43983,44.29566],[8.43972,44.29548],[8.44031,44.29556],[8.44081,44.29539],[8.44112,44.2955],[8.44276,44.29536],[8.44321,44.2952],[8.44467,44.29534],[8.4447,44.29508],[8.44421,44.29483],[8.44452,44.29439],[8.44454,44.294],[8.44431,44.29365],[8.44465,44.29311],[8.44433,44.29221],[8.44435,44.2911],[8.44604,44.29082],[8.44483,44.28961],[8.44483,44.28947],[8.4456,44.28906],[8.447,44.2892],[8.44727,44.2893],[8.44737,44.28929],[8.44758,44.28962],[8.44787,44.28963],[8.44797,44.28991],[8.44942,44.28959],[8.44979,44.28943],[8.45341,44.29234],[8.45509,44.29115],[8.45914,44.29373],[8.46211,44.29533],[8.46147,44.29596],[8.46147,44.29609],[8.4592,44.29589],[8.45909,44.29593],[8.46205,44.2975],[8.46293,44.29788],[8.46271,44.29805],[8.46232,44.29814],[8.46226,44.29842],[8.46206,44.29866],[8.46207,44.29881],[8.46169,44.29905],[8.46112,44.29919],[8.46043,44.29946],[8.45978,44.29934],[8.45952,44.29974],[8.45936,44.30132],[8.45816,44.30144],[8.45751,44.30192],[8.45691,44.30197],[8.45675,44.30272],[8.45704,44.30299],[8.45697,44.30324],[8.45724,44.30391],[8.45749,44.30407],[8.4577,44.30494],[8.45748,44.30556],[8.45747,44.30608],[8.45707,44.30625],[8.45686,44.30725],[8.45615,44.30816],[8.45614,44.30835],[8.4553,44.30905],[8.45503,44.30908],[8.45486,44.30938],[8.45438,44.30957],[8.45424,44.30987],[8.45396,44.31003],[8.45351,44.31052],[8.45355,44.31036],[8.45374,44.31002],[8.45376,44.30957],[8.45368,44.30924],[8.45353,44.30919],[8.45273,44.30998],[8.45192,44.31045],[8.4509,44.3106],[8.44975,44.3116],[8.44873,44.31083],[8.44787,44.311],[8.4482,44.31183],[8.44802,44.31317],[8.44336,44.31818],[8.44378,44.31876],[8.44268,44.31939],[8.44154,44.31958],[8.44133,44.32048],[8.4408,44.32073],[8.44011,44.32078],[8.43941,44.32078],[8.43756,44.32048],[8.43714,44.32019],[8.43704,44.31986],[8.43674,44.31959],[8.43586,44.3192],[8.43507,44.31919],[8.43467,44.31908],[8.43433,44.31863],[8.43365,44.31847],[8.43239,44.3184],[8.43068,44.31796],[8.43,44.31786],[8.42962,44.31772],[8.42909,44.31759],[8.42851,44.31774],[8.42627,44.31701],[8.42591,44.31665],[8.42577,44.31636]]}},{"type":"Feature","properties":{"nome":"Lavagnola-Santuario-Montemoro-Cantagalletto-Marmorassi e altre zone collinari","nostro":true,"chiuso":true,"tipo":"comitato"},"geometry":{"type":"LineString","coordinates":[[8.46962,44.31578],[8.46617,44.31641],[8.46526,44.31652],[8.46524,44.31661],[8.46536,44.31716],[8.46533,44.31746],[8.46538,44.31758],[8.46584,44.31778],[8.46591,44.31788],[8.46587,44.31799],[8.46564,44.31802],[8.46483,44.31773],[8.46455,44.31769],[8.46433,44.3177],[8.46345,44.31795],[8.46271,44.3178],[8.46186,44.31791],[8.46175,44.31801],[8.46187,44.31831],[8.46197,44.31842],[8.46198,44.31858],[8.46184,44.31879],[8.46137,44.31916],[8.46111,44.31908],[8.46015,44.31904],[8.46015,44.31966],[8.45987,44.32021],[8.45978,44.32031],[8.45963,44.32027],[8.45954,44.31981],[8.45939,44.31961],[8.45882,44.31906],[8.45778,44.31861],[8.45677,44.3183],[8.45636,44.31813],[8.45603,44.31804],[8.45443,44.31782],[8.45405,44.3177],[8.45375,44.31765],[8.45344,44.31766],[8.45272,44.31777],[8.45222,44.31797],[8.45184,44.31805],[8.45104,44.31845],[8.44976,44.31897],[8.44775,44.31902],[8.44728,44.31908],[8.44524,44.31918],[8.44469,44.31916],[8.44428,44.31909],[8.44387,44.31876],[8.44316,44.31917],[8.44276,44.31946],[8.44227,44.31951],[8.44175,44.31965],[8.44166,44.31974],[8.4415,44.32037],[8.44122,44.32063],[8.44065,44.32085],[8.43997,44.32091],[8.43966,44.32086],[8.439,44.32084],[8.43852,44.32069],[8.43787,44.32064],[8.43754,44.32055],[8.43732,44.32047],[8.43717,44.32035],[8.43702,44.32017],[8.43687,44.31982],[8.43664,44.31964],[8.43582,44.31924],[8.43515,44.31934],[8.43488,44.3193],[8.43469,44.31923],[8.43442,44.31901],[8.43423,44.31875],[8.43405,44.31864],[8.43305,44.31849],[8.43251,44.31849],[8.43156,44.31823],[8.43119,44.31809],[8.43,44.31804],[8.4293,44.31774],[8.42898,44.31775],[8.42872,44.31785],[8.42838,44.31789],[8.42682,44.3174],[8.42637,44.3172],[8.42576,44.31666],[8.42567,44.31643],[8.42568,44.31614],[8.42562,44.31585],[8.42534,44.31557],[8.42522,44.31535],[8.4244,44.31494],[8.42386,44.31488],[8.41628,44.31498],[8.41611,44.31531],[8.41594,44.31546],[8.41544,44.3157],[8.41451,44.31593],[8.41428,44.31604],[8.41434,44.3162],[8.41429,44.31641],[8.41422,44.31651],[8.4139,44.31659],[8.41305,44.31646],[8.41196,44.31676],[8.41143,44.31698],[8.41131,44.31707],[8.41105,44.31761],[8.41094,44.31809],[8.41075,44.3183],[8.41041,44.31855],[8.4102,44.31855],[8.40948,44.31843],[8.40862,44.31838],[8.40789,44.31845],[8.4071,44.31914],[8.40701,44.31929],[8.40701,44.31945],[8.40714,44.31975],[8.40716,44.32001],[8.40667,44.32089],[8.40644,44.32156],[8.40605,44.32199],[8.40533,44.32237],[8.40371,44.32249],[8.40331,44.32244],[8.4025,44.32253],[8.40177,44.32278],[8.40127,44.32289],[8.40054,44.32273],[8.40018,44.32282],[8.39925,44.3233],[8.3985,44.3235],[8.39811,44.32366],[8.39785,44.32369],[8.39721,44.32362],[8.39683,44.32368],[8.39652,44.32383],[8.3957,44.324],[8.39494,44.32463],[8.39472,44.32487],[8.39433,44.3255],[8.3932,44.32641],[8.39299,44.32669],[8.39304,44.32696],[8.39299,44.32751],[8.39331,44.32785],[8.39372,44.32811],[8.39383,44.32842],[8.39378,44.32866],[8.39358,44.32869],[8.39281,44.32861],[8.39248,44.3287],[8.39187,44.32899],[8.39094,44.32902],[8.3907,44.32915],[8.39052,44.32931],[8.39034,44.3296],[8.3901,44.33046],[8.38987,44.33061],[8.38943,44.33074],[8.3891,44.33066],[8.38867,44.33042],[8.38843,44.33033],[8.38786,44.33038],[8.38748,44.33055],[8.38708,44.33084],[8.38678,44.33113],[8.38634,44.33141],[8.38536,44.33168],[8.38415,44.33182],[8.38386,44.33195],[8.38364,44.33223],[8.38331,44.33245],[8.38277,44.33307],[8.38163,44.33361],[8.3813,44.33384],[8.38084,44.33389],[8.38006,44.33386],[8.37971,44.33428],[8.37957,44.33452],[8.37868,44.33498],[8.37772,44.33471],[8.37712,44.3345],[8.37658,44.33457],[8.37656,44.33479],[8.37637,44.33499],[8.37515,44.3352],[8.37467,44.33544],[8.37452,44.33567],[8.3745,44.33592],[8.37435,44.33606],[8.37406,44.33616],[8.3729,44.33582],[8.37188,44.33595],[8.37078,44.33634],[8.37006,44.33672],[8.36966,44.33669],[8.36923,44.33659],[8.36897,44.33639],[8.36855,44.33587],[8.36789,44.33541],[8.36613,44.33525],[8.3658,44.33518],[8.36562,44.33494],[8.36531,44.33481],[8.36505,44.33486],[8.36441,44.33507],[8.36385,44.33531],[8.36343,44.33528],[8.36183,44.33476],[8.36132,44.3345],[8.36089,44.33441],[8.36045,44.33447],[8.36017,44.3346],[8.35846,44.335],[8.35405,44.3414],[8.35378,44.3413],[8.35333,44.34104],[8.35269,44.34104],[8.35248,44.341],[8.35213,44.34117],[8.35207,44.34127],[8.35203,44.34094],[8.35207,44.34075],[8.35187,44.34039],[8.35166,44.34019],[8.35137,44.34006],[8.35084,44.34004],[8.35045,44.3401],[8.35046,44.3403],[8.35025,44.34062],[8.34964,44.34044],[8.34927,44.34045],[8.34888,44.34053],[8.34808,44.34107],[8.34783,44.34131],[8.34807,44.34173],[8.34807,44.34205],[8.34773,44.34229],[8.34746,44.34266],[8.34756,44.34285],[8.34781,44.34312],[8.34787,44.34329],[8.34765,44.3438],[8.34764,44.34464],[8.34713,44.34545],[8.34664,44.34581],[8.34567,44.3467],[8.34541,44.34724],[8.34518,44.34738],[8.34475,44.34781],[8.34455,44.34829],[8.34437,44.34848],[8.34395,44.34857],[8.34366,44.34869],[8.34277,44.34952],[8.34279,44.3497],[8.34314,44.34987],[8.34349,44.35014],[8.34392,44.35054],[8.34404,44.35078],[8.34412,44.35113],[8.3447,44.35145],[8.34477,44.35174],[8.34477,44.35265],[8.3445,44.35302],[8.34431,44.35341],[8.3451,44.35386],[8.34551,44.35433],[8.34602,44.35507],[8.34653,44.35527],[8.3473,44.35627],[8.34749,44.35659],[8.34789,44.3567],[8.35041,44.35804],[8.35242,44.35951],[8.35321,44.35989],[8.3537,44.36069],[8.35383,44.36081],[8.35544,44.3608],[8.35581,44.36087],[8.3561,44.361],[8.35657,44.36141],[8.35723,44.36149],[8.3589,44.36144],[8.35946,44.36146],[8.36008,44.36161],[8.36049,44.36195],[8.36203,44.36297],[8.36381,44.36391],[8.36485,44.36411],[8.36525,44.3643],[8.36604,44.36438],[8.3663,44.36445],[8.3665,44.36488],[8.3666,44.36528],[8.36708,44.36573],[8.36745,44.36625],[8.3676,44.36655],[8.36752,44.3666],[8.3673,44.36697],[8.36722,44.36751],[8.36726,44.36783],[8.36711,44.36821],[8.36663,44.36884],[8.36647,44.36938],[8.36663,44.36986],[8.36714,44.37029],[8.36753,44.37052],[8.3677,44.37117],[8.36819,44.37144],[8.36962,44.372],[8.36999,44.37203],[8.37017,44.37192],[8.3706,44.37202],[8.37106,44.37221],[8.37142,44.37245],[8.37201,44.37294],[8.37228,44.37348],[8.37257,44.37374],[8.37281,44.37406],[8.37296,44.37468],[8.373,44.37512],[8.37317,44.37552],[8.3741,44.37603],[8.37452,44.37636],[8.37481,44.37667],[8.37591,44.37704],[8.37651,44.37738],[8.37698,44.3775],[8.37741,44.37746],[8.37804,44.37768],[8.3788,44.3781],[8.37939,44.37859],[8.38014,44.37901],[8.38071,44.37921],[8.38153,44.3793],[8.38203,44.37947],[8.38204,44.38045],[8.38235,44.38136],[8.38265,44.38183],[8.3836,44.38247],[8.38396,44.38288],[8.38522,44.3836],[8.38567,44.3842],[8.38609,44.38451],[8.38656,44.38497],[8.38695,44.38575],[8.38743,44.38597],[8.38783,44.38623],[8.38812,44.38665],[8.38938,44.38791],[8.38954,44.38798],[8.39077,44.38797],[8.39145,44.38789],[8.39212,44.38761],[8.39234,44.38735],[8.39238,44.38688],[8.39253,44.38654],[8.39308,44.38645],[8.39332,44.38632],[8.39419,44.38479],[8.39461,44.38448],[8.39502,44.38409],[8.39573,44.38403],[8.39762,44.38373],[8.39975,44.38291],[8.4002,44.38292],[8.40044,44.38296],[8.40133,44.3823],[8.4019,44.38199],[8.40216,44.38104],[8.40296,44.38082],[8.40323,44.38061],[8.40399,44.37975],[8.4048,44.37942],[8.40533,44.37942],[8.40592,44.37934],[8.40649,44.37939],[8.40767,44.37982],[8.40801,44.38002],[8.40816,44.38021],[8.40828,44.38094],[8.40879,44.38107],[8.40958,44.38144],[8.41001,44.38145],[8.41039,44.3813],[8.41103,44.38067],[8.41186,44.38061],[8.41228,44.38046],[8.4126,44.38027],[8.41308,44.38006],[8.41384,44.37928],[8.41394,44.37909],[8.41386,44.37889],[8.41369,44.37797],[8.4137,44.37752],[8.41361,44.37731],[8.41327,44.3771],[8.41315,44.37692],[8.41312,44.37641],[8.41326,44.37632],[8.4134,44.37599],[8.41395,44.37526],[8.41409,44.37457],[8.41423,44.3743],[8.41451,44.37391],[8.41491,44.37356],[8.41511,44.37325],[8.41537,44.37298],[8.41584,44.37261],[8.41592,44.37239],[8.41612,44.37215],[8.41667,44.37167],[8.41705,44.37136],[8.41824,44.3708],[8.4186,44.37069],[8.41899,44.37038],[8.41931,44.37001],[8.41951,44.36963],[8.41995,44.36912],[8.4208,44.3687],[8.4214,44.36827],[8.42252,44.36675],[8.42281,44.36662],[8.42341,44.36607],[8.42404,44.36576],[8.42384,44.36526],[8.42389,44.36497],[8.42435,44.36403],[8.42481,44.36365],[8.42595,44.36327],[8.42717,44.36239],[8.42769,44.36239],[8.42836,44.36186],[8.42924,44.36151],[8.42999,44.3609],[8.43044,44.3608],[8.43154,44.3608],[8.43208,44.36048],[8.43277,44.36019],[8.43331,44.36002],[8.43378,44.35981],[8.43417,44.35972],[8.43511,44.35959],[8.4365,44.35992],[8.43691,44.36019],[8.43719,44.36032],[8.43759,44.36029],[8.43818,44.36006],[8.43954,44.35975],[8.44199,44.35956],[8.44251,44.35948],[8.44352,44.35918],[8.4463,44.35867],[8.4469,44.35851],[8.44798,44.35837],[8.44957,44.35801],[8.45007,44.35787],[8.45031,44.35772],[8.45123,44.35762],[8.45185,44.35747],[8.45217,44.35738],[8.45239,44.35723],[8.45285,44.35712],[8.45321,44.35714],[8.45365,44.35724],[8.45392,44.35725],[8.45496,44.3572],[8.45514,44.35715],[8.45506,44.35662],[8.45509,44.35616],[8.45532,44.35589],[8.45552,44.35555],[8.45571,44.35503],[8.45599,44.35487],[8.45761,44.35428],[8.45879,44.35402],[8.45925,44.35343],[8.46026,44.35284],[8.46054,44.35262],[8.4607,44.35232],[8.46028,44.35197],[8.46011,44.35166],[8.46002,44.35087],[8.45977,44.35045],[8.45965,44.35008],[8.45966,44.34955],[8.46012,44.34898],[8.46064,44.34869],[8.46116,44.34847],[8.46195,44.34787],[8.46062,44.3477],[8.46096,44.3475],[8.46278,44.34681],[8.46326,44.34645],[8.46326,44.34621],[8.46352,44.34557],[8.46348,44.3453],[8.4636,44.34484],[8.46363,44.3445],[8.46355,44.34405],[8.46354,44.34288],[8.46338,44.34264],[8.46336,44.34211],[8.46316,44.3417],[8.46315,44.34138],[8.46287,44.34103],[8.46273,44.34075],[8.46271,44.3405],[8.46283,44.34031],[8.46322,44.33931],[8.46413,44.33888],[8.46475,44.33864],[8.4659,44.33841],[8.46737,44.33819],[8.46898,44.33821],[8.46942,44.3383],[8.47012,44.33855],[8.47074,44.33891],[8.47129,44.33918],[8.47166,44.33924],[8.47204,44.33902],[8.47265,44.33886],[8.47355,44.33855],[8.47316,44.33788],[8.47322,44.33757],[8.47347,44.33706],[8.47366,44.33646],[8.4743,44.33528],[8.47435,44.33461],[8.47468,44.33302],[8.47485,44.33264],[8.47516,44.3322],[8.47582,44.33168],[8.47605,44.33138],[8.47634,44.3311],[8.47666,44.33092],[8.47678,44.33077],[8.47659,44.33057],[8.47655,44.33032],[8.47701,44.3298],[8.47694,44.32951],[8.47657,44.32918],[8.47606,44.32887],[8.47609,44.32852],[8.4767,44.32815],[8.47679,44.32791],[8.47663,44.32781],[8.47598,44.32772],[8.47592,44.32751],[8.47595,44.32724],[8.47715,44.32721],[8.47705,44.32705],[8.47679,44.32681],[8.47651,44.3268],[8.47634,44.32665],[8.47625,44.32628],[8.47633,44.3261],[8.4763,44.32593],[8.4764,44.32566],[8.47663,44.32561],[8.47723,44.32576],[8.47785,44.32563],[8.47891,44.32552],[8.47832,44.32537],[8.47689,44.32517],[8.47636,44.32504],[8.47605,44.32486],[8.4755,44.32438],[8.47507,44.32383],[8.47486,44.32347],[8.47478,44.32303],[8.47485,44.32243],[8.47485,44.32186],[8.47477,44.32142],[8.4741,44.32072],[8.47371,44.32064],[8.47248,44.32061],[8.47219,44.3205],[8.47193,44.32004],[8.4718,44.31934],[8.47172,44.31814],[8.47158,44.31783],[8.47128,44.3177],[8.47067,44.31716],[8.46962,44.31578]]}},{"type":"Feature","properties":{"nome":"Sede del Comitato","tipo":"sede","testo":"Locali Ex 1ª Circoscrizione – Lavagnola, via Minuto 20A"},"geometry":{"type":"Point","coordinates":[8.4692,44.32085]}}]};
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
    sh.bindTooltip("Comitato " + f.properties.nome, { sticky: true, className: "confini-tt" });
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

/* 2.9.8 – moduli cartacei VUOTI da stampare e compilare a mano (Gestionale e App Direttivo).
   Stessi contenuti dei moduli digitali (src/moduli-carta.json, generato da schema.js con tools/moduli_carta.js), ma impaginati per
   la penna: riquadri ben visibili, righe per scrivere nei testi lunghi, caselle per scelte e date, spazio per la firma e
   «spazio riservato al Comitato». Si stampano dal browser (o si salvano in PDF). */
const CARTA = (function () {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const BREVI = ["nome", "cognome", "luogo_nascita", "comune_residenza", "da_quando", "gen_nome", "gen_recapito", "doc_numero", "ente", "competenze_x"];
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
  const CSS = `@page{size:A4;margin:12mm 13mm 16mm;@bottom-left{content:"Comitato Territoriale Lavagnola & limitrofi · __TIT__ – modulo da compilare a mano";font:7.5pt Arial;color:#555}@bottom-right{content:"Pagina " counter(page) " di " counter(pages);font:7.5pt Arial;color:#555}}*{box-sizing:border-box}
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
    return `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${esc(m.title)} – modulo da compilare a mano</title><style>${CSS.replace("__TIT__", m.title.charAt(0) + m.title.slice(1).toLowerCase().replace(/"/g, ""))}</style></head><body>
      <div class="bar"><button type="button" class="p" onclick="print()">Stampa o salva in PDF</button><button type="button" onclick="close()">Chiudi</button><span>Formato A4 · in stampa scegli «Dimensioni effettive» (100%)</span></div>
      <div class="pg"><div class="hd">${logo || M.logo ? `<img src="${esc(M.logo || logo)}" alt="Comitato Territoriale Lavagnola – Santuario – Montemoro – Cantagalletto – Marmorassi e zone collinari">` : ""}<div class="org">${logo || M.logo ? "" : "<b>COMITATO TERRITORIALE</b>Lavagnola – Santuario – Montemoro – Cantagalletto – Marmorassi e zone collinari"}</div><div class="nr">N. pratica (a cura del Comitato)<b></b></div></div>
      <h1>${esc(m.title)}</h1>${m.subtitle ? `<p class="sub">${esc(m.subtitle)}</p>` : ""}
      ${m.box ? `<div class="av"><b>${esc(m.box.title)}</b><ul>${m.box.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div>` : ""}
      <div class="come"><span>Scrivere in STAMPATELLO con penna nera o blu</span><span>Le voci con <b class="ob">*</b> sono obbligatorie</span><span>Barrare le caselle con una X</span></div>
      ${sez}${ris}
      <div class="ft"><span>Comitato Territoriale Lavagnola &amp; limitrofi · ${esc(M.email || "")}</span><span>${esc(m.title.charAt(0) + m.title.slice(1).toLowerCase())} – modulo da compilare a mano</span></div></div>
      <script>window.onload=function(){if(location.hash==="#stampa")setTimeout(function(){print()},300)}<\/script></body></html>`;
  }
  function stampa(tipo, M, logo) {
    const w = window.open("", "_blank");
    if (!w) return false;
    w.document.open(); w.document.write(html(tipo, M, logo)); w.document.close(); return true;
  }
  /* 2.9.9 nomi brevi e uguali in Gestionale e App Direttivo */
  const NOMI = { segnalazione: ["Segnalazione problema", "Problemi del quartiere: strade, luci, verde, sicurezza"], proposte: ["Proposta", "Idee per migliorare il quartiere"],
    rifiuti: ["Rifiuti e igiene urbana", "Cassonetti, abbandoni, pulizia"], adesione: ["Adesione al Comitato", "Dichiarazione di adesione (art. 6 Regolamento)"], albo: ["Albo dei Volontari", "Iscrizione per dare una mano nel quartiere"] };
  const elenco = (M) => Object.values(M.moduli).map(m => ({ tipo: m.tipo, titolo: (NOMI[m.tipo] || [])[0] || m.title.charAt(0) + m.title.slice(1).toLowerCase(), sotto: (NOMI[m.tipo] || [])[1] || m.subtitle, pagine: m.pagine }));
  return { html, stampa, elenco };
})();

const CARTA_M = {"email":"quartierelavagnolacomitato@gmail.com","moduli":{"segnalazione":{"tipo":"segnalazione","title":"SEGNALAZIONE PROBLEMA","subtitle":"Per segnalare al Comitato problemi del quartiere, specialmente se gravi o non risolti","prefix":"SEG","box":{"title":"Prima di compilare","lines":["Pericolo immediato per persone o cose: chiamare subito il 112.","Piccoli guasti e disservizi: segnalarli direttamente al Comune con l'app Municipium (sezione «Segnalazioni»).","Illuminazione pubblica: numero verde 800.060.266 o relativa applicazione.","Chi non usa questi canali può consegnare il modulo presso il punto di ascolto in sede (ex 1ª Circoscrizione, Lavagnola), nei giorni e orari indicati sul sito e sul manifesto del Comitato, o inviarlo a quartierelavagnolacomitato@gmail.com."]},"intro":"","sections":[{"title":"1. Chi segnala","text":"","fields":[{"id":"nome","t":"text","label":"Nome e cognome","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","hint":"Facoltativo: utile per essere ricontattati"}]},{"title":"2. Dove","text":"","fields":[{"id":"zona","t":"radio","label":"Zona del quartiere","req":true,"opts":["Lavagnola","Valle Lavanestro (Montemoro, Maschio)","Valle Letimbro (San Bernardo in Valle, Santuario, Cimavalle)","Alta Valle Letimbro (San Bartolomeo del Bosco, Naso di Gatto)","Cantagalletto e loc. Ciatti – Via Mageni","Marmorassi","Via Repusseno","Via San Nazario","Via alla Strà","Cadibona","Fuori dal territorio del Comitato"],"vertical":true},{"id":"luogo","t":"area","label":"Indirizzo o luogo preciso","hint":"Via e civico, piazza, nome del giardino, numero del palo della luce…","req":true,"rows":2},{"id":"posizione","t":"geo","label":"Punto sulla mappa","hint":"Facoltativo: tocca la mappa, cerca l'indirizzo o usa la tua posizione per indicare il punto preciso."}]},{"title":"3. Il problema","text":"","fields":[{"id":"tema","t":"check","label":"Tema","req":true,"opts":["Illuminazione pubblica","Strade, marciapiedi e segnaletica","Verde pubblico","Decoro e pulizia","Rifiuti e contenitori","Arredo urbano","Veicoli abbandonati","Acque, fognature, frane","Sicurezza"],"other":true},{"id":"descrizione","t":"area","label":"Descrizione del problema","req":true,"rows":5},{"id":"da_quando","t":"text","label":"Da quando si presenta"},{"id":"gravita","t":"radio","label":"Gravità","opts":["Bassa","Media","Alta: rischio per persone o cose"]},{"id":"gia_segnalato","t":"radio","label":"Già segnalato ad altri?","opts":["No","Sì"]},{"id":"gia_dettagli","t":"text","label":"Se sì: a chi, data e n. pratica","showIf":["gia_segnalato","Sì"]}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per gestire la segnalazione e, se necessario, per trasmetterli al Comune di Savona o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a quartierelavagnolacomitato@gmail.com."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Segnalazione n."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_seguito","t":"check","label":"Seguito","opts":["Comunicazione al Comune / ente","Indirizzata ai canali diretti del Comune","Non di competenza"]},{"id":"r_prot","t":"text","label":"Comunicazione n. / protocollo"},{"id":"r_riscontro","t":"date","label":"Riscontro al cittadino del"},{"id":"r_esito","t":"text","label":"Esito"},{"id":"r_chiusura","t":"date","label":"Chiusa il"}]},"proposte":{"tipo":"proposte","title":"MODULO PROPOSTE","subtitle":"Idee e proposte dei cittadini e delle associazioni per migliorare il quartiere","prefix":"PRO","box":{"title":"Come funziona","lines":["Ogni proposta è registrata e assegnata al Referente di quartiere o al Tavolo tematico competente.","Il Consiglio Direttivo la esamina e decide se presentarla al Comune o trasformarla in un progetto del Comitato.","Chi propone può partecipare allo sviluppo dell'idea, anche senza essere aderente al Comitato.","Consegna: il punto di ascolto in sede (ex 1ª Circoscrizione, Lavagnola), nei giorni e orari indicati sul sito e sul manifesto del Comitato, oppure via e-mail a quartierelavagnolacomitato@gmail.com."]},"intro":"","sections":[{"title":"1. Chi propone","text":"","fields":[{"id":"nome","t":"text","label":"Nome e cognome","req":true},{"id":"ente","t":"text","label":"Associazione o ente","hint":"Se proponi a nome di un'organizzazione"},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","hint":"Facoltativo: utile per essere ricontattati"}]},{"title":"2. Dove","text":"","fields":[{"id":"zona","t":"radio","label":"Zona interessata","req":true,"opts":["Lavagnola","Valle Lavanestro (Montemoro, Maschio)","Valle Letimbro (San Bernardo in Valle, Santuario, Cimavalle)","Alta Valle Letimbro (San Bartolomeo del Bosco, Naso di Gatto)","Cantagalletto e loc. Ciatti – Via Mageni","Marmorassi","Via Repusseno","Via San Nazario","Via alla Strà","Cadibona","Fuori dal territorio del Comitato","Tutto il territorio del Comitato"],"vertical":true},{"id":"luogo","t":"area","label":"Luogo preciso","rows":2},{"id":"posizione","t":"geo","label":"Punto sulla mappa","hint":"Facoltativo: tocca la mappa, cerca l'indirizzo o usa la tua posizione per indicare il punto preciso."}]},{"title":"3. La proposta","text":"","fields":[{"id":"titolo","t":"text","label":"Titolo (sintetizza l'argomento)","req":true},{"id":"ambito","t":"check","label":"Ambito","opts":["Verde e beni comuni","Strade e viabilità","Ambiente e rifiuti","Scuole, giovani e socialità","Cultura ed eventi"],"other":true},{"id":"descrizione","t":"area","label":"Descrizione dettagliata","req":true,"rows":6},{"id":"benefici","t":"area","label":"Benefici per il quartiere","hint":"Chi ne trarrebbe vantaggio e perché","rows":2},{"id":"realizzazione","t":"area","label":"Come si potrebbe realizzare","hint":"Facoltativo: chi può occuparsene, risorse, tempi, esempi già realizzati altrove","rows":3}]},{"title":"4. Partecipazione","text":"","fields":[{"id":"partecipa","t":"radio","label":"Vuoi partecipare allo sviluppo della proposta?","req":true,"opts":["Sì","No"]},{"id":"come","t":"check","label":"Se sì, come","opts":["Partecipando al Tavolo tematico","Iscrivendomi all'Albo dei Volontari","Desidero solo essere informato sull'esito"],"showIf":["partecipa","Sì"]},{"id":"competenze","t":"text","label":"Competenze che metto a disposizione","showIf":["partecipa","Sì"]}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per valutare la proposta e ricontattare chi la presenta e, se necessario, per trasmetterli al Comune di Savona o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a quartierelavagnolacomitato@gmail.com."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Proposta n."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_seduta","t":"date","label":"Esame del Direttivo, seduta del"},{"id":"r_verbale","t":"text","label":"Verbale n."},{"id":"r_esito","t":"radio","label":"Esito","opts":["Presentata al Comune","Diventa progetto del Comitato","Non accolta"]},{"id":"r_esito_det","t":"text","label":"Comunicazione n. / scheda progetto n. / motivo"},{"id":"r_riscontro","t":"date","label":"Riscontro al proponente del"}]},"rifiuti":{"tipo":"rifiuti","title":"RACCOLTA DEI RIFIUTI E IGIENE URBANA","subtitle":"Segnalazioni, suggerimenti e domande da portare al gestore del servizio (SEA-S) e al Comune","prefix":"RIF","box":{"title":"Come funziona","lines":["Il Comitato raccoglie le segnalazioni dei cittadini e le presenta a SEA-S e al Comune, anche negli incontri di quartiere con il gestore.","Data dell'incontro e termine per l'invio del modulo sono comunicati sul sito e sui canali del Comitato.","Rifiuti abbandonati o contenitori danneggiati da sistemare subito: segnalarli anche direttamente con l'app Municipium.","Consegna: il punto di ascolto in sede (ex 1ª Circoscrizione, Lavagnola), nei giorni e orari indicati sul sito e sul manifesto del Comitato, oppure via e-mail a quartierelavagnolacomitato@gmail.com."]},"intro":"","sections":[{"title":"1. Chi scrive","text":"","fields":[{"id":"nome","t":"text","label":"Nome e cognome","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","hint":"Facoltativo: utile per essere ricontattati"}]},{"title":"2. Dove","text":"","fields":[{"id":"zona","t":"radio","label":"Zona","req":true,"opts":["Lavagnola","Valle Lavanestro (Montemoro, Maschio)","Valle Letimbro (San Bernardo in Valle, Santuario, Cimavalle)","Alta Valle Letimbro (San Bartolomeo del Bosco, Naso di Gatto)","Cantagalletto e loc. Ciatti – Via Mageni","Marmorassi","Via Repusseno","Via San Nazario","Via alla Strà","Cadibona","Fuori dal territorio del Comitato"],"vertical":true},{"id":"luogo","t":"area","label":"Via, civico o punto di raccolta","rows":2},{"id":"posizione","t":"geo","label":"Punto sulla mappa","hint":"Facoltativo: tocca la mappa, cerca l'indirizzo o usa la tua posizione per indicare il punto preciso."}]},{"title":"3. Contenuto","text":"","fields":[{"id":"tipo","t":"check","label":"Tipo","req":true,"opts":["Segnalazione","Suggerimento","Domanda","Richiesta di modifica"]},{"id":"argomento","t":"check","label":"Argomento","req":true,"opts":["Calendario e orari di raccolta","Posizione o numero dei contenitori","Contenitori pieni o danneggiati","Abbandono di rifiuti","Ingombranti e sfalci","Raccolta porta a porta","Centro di raccolta","Pulizia e spazzamento strade","Informazione ai cittadini"],"other":true},{"id":"descrizione","t":"area","label":"Descrizione","req":true,"rows":6},{"id":"soluzione","t":"area","label":"Proposta di soluzione","hint":"Facoltativo","rows":2}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per presentare la segnalazione a SEA-S e al Comune e, se necessario, per trasmetterli al Comune di Savona o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a quartierelavagnolacomitato@gmail.com."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"N."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_incontro","t":"date","label":"Presentata all'incontro con SEA-S del"},{"id":"r_prot","t":"text","label":"Comunicazione n."},{"id":"r_risposta","t":"area","label":"Risposta del gestore / Comune","rows":2},{"id":"r_riscontro","t":"date","label":"Riscontro al cittadino del"}]},"adesione":{"tipo":"adesione","title":"DICHIARAZIONE DI ADESIONE AL COMITATO TERRITORIALE","subtitle":"Lavagnola – Santuario – Montemoro (Marmorassi) – art. 6 del Regolamento per l'articolazione dei Comitati Territoriali","prefix":"ADE","box":{"title":"Prima di compilare","lines":["Possono aderire coloro che hanno compiuto 16 anni e che risiedono nel quartiere o vi lavorano, studiano o svolgono attività associativa, o hanno altre forme di legame con esso.","Si può aderire a un solo Comitato Territoriale. L'adesione è gratuita.","Gli aderenti votano in Assemblea e possono candidarsi al Consiglio Direttivo.","Il Comitato trasmette la dichiarazione al Comune di Savona, che verifica i requisiti. Potrà esserti chiesto di firmarla anche su carta."]},"intro":"","sections":[{"title":"1. Dati del dichiarante","text":"","fields":[{"id":"cognome","t":"text","label":"Cognome","req":true},{"id":"nome","t":"text","label":"Nome","req":true},{"id":"luogo_nascita","t":"text","label":"Nato/a a","req":true},{"id":"nascita","t":"date","label":"Data di nascita","req":true},{"id":"comune_residenza","t":"text","label":"Residente in (Comune)","req":true},{"id":"indirizzo","t":"text","label":"Via e numero civico","req":true},{"id":"email","t":"email","label":"E-mail","req":true},{"id":"telefono","t":"tel","label":"Telefono","req":true},{"id":"doc_tipo","t":"radio","label":"Documento di identità","req":true,"opts":["Carta d'identità","Patente","Passaporto","Altro"]},{"id":"doc_numero","t":"text","label":"Numero del documento","req":true}]},{"title":"2. Richiesta","text":"","fields":[{"id":"chiede_adesione","t":"check1","label":"Chiede","text":"di poter aderire al Comitato Territoriale Lavagnola – Santuario – Montemoro (Marmorassi)","req":true},{"id":"candidatura","t":"check1","label":"Candidatura","text":"offre la propria candidatura ad essere eletto/a quale membro del Consiglio Direttivo del Comitato"}]},{"title":"3. Dichiarazioni","text":"","fields":[{"id":"dic_eta","t":"check1","label":"Età","text":"di avere più di sedici anni di età","req":true},{"id":"motivo","t":"check","label":"Motivo di iscrizione","req":true,"opts":["Residenza","Lavoro","Studio","Associazionismo"],"other":true},{"id":"motivo_indirizzo","t":"text","label":"Indirizzo di residenza, lavoro, studio o sede dell'associazione nel quartiere","req":true},{"id":"dic_unico","t":"check1","label":"Unico Comitato","text":"di non essere iscritto/a in nessun altro Comitato Territoriale del Comune di Savona","req":true},{"id":"dic_445","t":"check1","label":"Sanzioni","text":"di essere consapevole delle sanzioni penali previste dall'art. 76 del D.P.R. 445/2000","req":true}]},{"title":"Informativa sui dati personali e firma","text":"","fields":[{"t":"info","label":"Informativa","text":"Il/la dichiarante è informato/a, ai sensi del D.Lgs. 30 giugno 2003, n. 196, come modificato dal D.Lgs. 10 agosto 2018, n. 101, e del Regolamento UE 2016/679, che i dati personali raccolti saranno trattati e potranno essere comunicati ai soggetti previsti per legge, anche con strumenti informatici, esclusivamente nell'ambito del procedimento per il quale la presente dichiarazione viene resa, e che su di essi è possibile esercitare il diritto di accesso. La dichiarazione è trasmessa al Comune di Savona per la verifica dei requisiti (artt. 6, 9 e 18 del Regolamento comunale)."},{"id":"consenso_dati","t":"check1","label":"Presa visione","text":"Ho letto l'informativa sul trattamento dei dati personali","req":true},{"id":"data_firma","t":"date","label":"Savona, lì","req":true},{"id":"firma","t":"sign","label":"Il/La dichiarante"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Adesione n."},{"id":"r_data","t":"date","label":"Ricevuta il"},{"id":"r_requisiti","t":"check","label":"Verifiche del Comitato","opts":["Età ≥ 16 anni","Legame con il quartiere","Firma presente","Documento presente"]},{"id":"r_trasmessa","t":"date","label":"Trasmessa al Comune il"},{"id":"r_esito","t":"radio","label":"Esito della verifica del Comune","opts":["Idonea","Non idonea","In attesa"]},{"id":"r_elenco","t":"date","label":"Inserita nell'elenco degli aderenti il"},{"id":"r_note","t":"area","label":"Note","rows":2}]},"albo":{"tipo":"albo","title":"ISCRIZIONE ALL'ALBO DEI VOLONTARI","subtitle":"Per dare una mano nel quartiere, anche senza essere aderenti al Comitato (artt. 14 e 15 del Regolamento interno)","prefix":"ALB","box":{"title":"Cos'è l'Albo dei Volontari","lines":["Il Consiglio Direttivo ha istituito un Albo a cui possono iscriversi tutti, già aderenti o no al Comitato, residenti o no.","Gli iscritti entrano nel gruppo dei volontari, in cui il Direttivo comunica le iniziative a cui si può partecipare.","L'iscrizione è gratuita, non obbliga a partecipare, non dà diritto di voto in Assemblea e si può cancellare in ogni momento.","I lavori pratici (verde, pulizia, piccola manutenzione) si svolgono solo con patto di collaborazione o iniziativa del Comune con assicurazione dei volontari."]},"intro":"","sections":[{"title":"1. Dati personali","text":"","fields":[{"id":"nome","t":"text","label":"Nome","req":true},{"id":"cognome","t":"text","label":"Cognome","req":true},{"id":"nascita","t":"date","label":"Data di nascita","req":true},{"id":"cellulare","t":"tel","label":"Cellulare","req":true},{"id":"email","t":"email","label":"E-mail","req":true}]},{"title":"2. Legame con il quartiere","text":"","fields":[{"id":"zona","t":"radio","label":"Zona di riferimento","req":true,"opts":["Lavagnola","Valle Lavanestro (Montemoro, Maschio)","Valle Letimbro (San Bernardo in Valle, Santuario, Cimavalle)","Alta Valle Letimbro (San Bartolomeo del Bosco, Naso di Gatto)","Cantagalletto e loc. Ciatti – Via Mageni","Marmorassi","Via Repusseno","Via San Nazario","Via alla Strà","Cadibona","Fuori dal territorio del Comitato"],"vertical":true},{"id":"legame","t":"check","label":"Rapporto con il quartiere","opts":["Residente","Lavoro o studio","Altro legame","Nessuno in particolare","Sono già aderente al Comitato"]}]},{"title":"3. Disponibilità","text":"","fields":[{"id":"attivita","t":"check","label":"Per quali attività","req":true,"opts":["Verde e beni comuni","Eventi e socialità","Comunicazione e volantinaggio","Punto di ascolto","Scuole e giovani","Vicinanza agli anziani"],"other":true},{"id":"giorni","t":"check","label":"Giorni","opts":["Lun","Mar","Mer","Gio","Ven","Sab","Dom"]},{"id":"fasce","t":"check","label":"Fasce orarie","opts":["Mattina","Pomeriggio","Sera"]},{"id":"frequenza","t":"radio","label":"Frequenza indicativa","opts":["Saltuaria","Una volta al mese","Più volte al mese"]},{"id":"competenze","t":"area","label":"Competenze o abilitazioni utili","hint":"Mestieri, professioni, patentini, primo soccorso, lingue, uso dei social…","rows":2},{"id":"limitazioni","t":"text","label":"Limitazioni da segnalare per la sicurezza","hint":"Facoltativo"}]},{"title":"4. Per i minorenni","text":"","fields":[{"id":"gen_nome","t":"text","label":"Genitore o tutore: nome e cognome"},{"id":"gen_recapito","t":"text","label":"Recapito del genitore"},{"id":"gen_consenso","t":"check1","label":"Consenso del genitore","text":"Autorizzo l'iscrizione; il minore partecipa alle attività pratiche solo con un adulto di riferimento"}]},{"title":"5. Dichiarazioni","text":"","fields":[{"id":"dic_regolamento","t":"check1","label":"Dichiaro","text":"di aver letto gli artt. 14 e 15 del Regolamento interno del Comitato","req":true},{"id":"dic_gratuito","t":"check1","label":"Dichiaro","text":"che l'attività è volontaria e gratuita e non costituisce rapporto di lavoro","req":true},{"id":"dic_sicurezza","t":"check1","label":"Dichiaro","text":"di seguire le indicazioni del referente e usare i dispositivi di protezione forniti","req":true},{"id":"dic_responsabilita","t":"check1","label":"Dichiaro","text":"di sapere che rispondo personalmente dei danni causati per colpa o dolo","req":true}]},{"title":"Informativa sui dati personali e consenso","text":"","fields":[{"t":"info","label":"Informativa","text":"I dati sono raccolti dal Comitato per gestire l'Albo dei Volontari e organizzare le attività e, se necessario, per trasmetterli al Comune di Savona o all'ente competente. Sono trattati solo dagli incaricati del Comitato, non sono diffusi né usati per altri scopi (art. 18 del Regolamento comunale dei Comitati Territoriali; Regolamento UE 2016/679). Si possono chiedere in ogni momento accesso, rettifica o cancellazione scrivendo a quartierelavagnolacomitato@gmail.com."},{"id":"consenso_dati","t":"check1","label":"Consenso","text":"Ho letto l'informativa e acconsento al trattamento dei miei dati","req":true},{"id":"consenso_assicurazione","t":"check1","label":"Assicurazione","text":"Acconsento alla comunicazione dei miei dati al Comune per la copertura assicurativa"},{"id":"consenso_gruppo","t":"check1","label":"Gruppo volontari","text":"Acconsento all'inserimento nel gruppo di messaggistica dei volontari"},{"id":"consenso_immagini","t":"check1","label":"Immagini","text":"Acconsento alla pubblicazione di foto in cui sono riconoscibile (facoltativo)"},{"id":"data_firma","t":"date","label":"Data","req":true},{"id":"firma","t":"sign","label":"Firma"}]}],"riservato":[{"id":"r_numero","t":"text","label":"Iscrizione n."},{"id":"r_data","t":"date","label":"Iscritto il"},{"id":"r_gruppo","t":"check1","label":"Gruppo volontari","text":"Inserito nel gruppo"},{"id":"r_canc_data","t":"date","label":"Cancellato il"},{"id":"r_canc_motivo","t":"text","label":"Motivo della cancellazione"}]}},"logo":"data:image/png;base64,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"};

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
      <span class="hint">Lo scanner usa la fotocamera: fotografa le pagine, l'app le raddrizza nel contrasto e crea un PDF. File fino a 8 MB.</span></div>
    <div id="frm-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="cl-invia">Invia e collega a ${esc(id)}</button></div>${nav("#assegnate")}</main>`;
  $$("[data-tc]").forEach(b => b.onclick = () => { const y = scrollY; cl.tipoC = b.dataset.tc; scrCollegata(id).then(() => scrollTo(0, y)); });
  $$("[data-cl]").forEach(i => i.oninput = () => { cl[i.dataset.cl] = i.value; i.closest(".f").classList.remove("err"); });
  $$("[data-amb]").forEach(b => b.onclick = () => { const o = b.dataset.amb, s = new Set(cl.amb); s.has(o) ? s.delete(o) : s.add(o); cl.amb = [...s]; b.setAttribute("aria-pressed", s.has(o)); b.closest(".f").classList.remove("err"); });
  $("#cl-lon").onchange = (e) => { cl.luogoOn = e.target.checked; $("#cl-lw").hidden = !cl.luogoOn; if (cl.luogoOn) $("#cl-luogo").focus(); };
  geoCollegata(prev);
  const fotoDoc = () => {
    const ph = $("#cl-ph"); ph.innerHTML = cl.foto.map((a, i) => `<div class="t" style="background-image:url('${a.data}')"><button type="button" data-fx="${i}" aria-label="Togli la foto">×</button></div>`).join("") + (cl.foto.length < MAX_FOTO ? `<label class="add">${ic("foto")}Foto<input type="file" accept="image/*" capture="environment" multiple></label>` : "");
    $$("[data-fx]", ph).forEach(b => b.onclick = () => { cl.foto.splice(+b.dataset.fx, 1); fotoDoc(); });
    const inp = $("input[type=file]", ph); if (inp) inp.onchange = async () => { for (const f of Array.from(inp.files).slice(0, MAX_FOTO - cl.foto.length)) { try { cl.foto.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (e) { toast("Impossibile leggere " + f.name); } } fotoDoc(); };
    $("#cl-docs").innerHTML = cl.doc.map((d, i) => `<div class="cl-doc">${ic("doc")}<span><b>${esc(d.name)}</b><small>${esc(d.desc)} · ${Math.max(1, Math.round(d.b64.length * 0.75 / 1024))} kB</small></span><button type="button" class="gx" data-dx="${i}" aria-label="Togli ${esc(d.name)}">×</button></div>`).join("");
    $$("[data-dx]").forEach(b => b.onclick = () => { cl.doc.splice(+b.dataset.dx, 1); fotoDoc(); });
  };
  fotoDoc();
  $("#cl-file").onchange = async (e) => {
    for (const f of Array.from(e.target.files)) {
      if (/^image\//.test(f.type) && cl.foto.length < MAX_FOTO) { try { cl.foto.push({ data: await riduci(f), name: f.name.replace(/\.[^.]+$/, "") + ".jpg" }); } catch (x) { toast("Impossibile leggere " + f.name); } continue; }
      if (cl.doc.length >= MAX_DOC) { toast("Al massimo " + MAX_DOC + " documenti."); break; }
      if (f.size > MAX_DOC_B) { toast(f.name + " è troppo grande (massimo 8 MB)."); continue; }
      const b64 = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = ko; r.readAsDataURL(f); });
      cl.doc.push({ name: f.name, mime: f.type || "application/octet-stream", kind: /pdf/i.test(f.type || f.name) ? "pdf" : "other", b64, desc: "Documento allegato" });
    }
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
async function scanPagina(file, modo) {
  const im = await caricaImg(file), s = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight));
  const w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, w, h);
  const d = cx.getImageData(0, 0, w, h), p = d.data, hist = new Uint32Array(256);
  for (let i = 0; i < p.length; i += 4) hist[(p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8]++;
  const n = w * h, perc = (q) => { let c = 0; for (let k = 0; k < 256; k++) { c += hist[k]; if (c >= n * q) return k; } return 255; };
  const lo = perc(0.02), hi = Math.max(lo + 20, perc(0.80)), sc = 255 / (hi - lo);
  for (let i = 0; i < p.length; i += 4) {
    if (modo === "bn") { const g = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; let v = (g - lo) * sc; v = v < 0 ? 0 : v > 255 ? 255 : v; v = 255 * Math.pow(v / 255, 1.6); p[i] = p[i + 1] = p[i + 2] = v; }
    else for (let c = 0; c < 3; c++) { let v = (p[i + c] - lo) * sc; p[i + c] = v < 0 ? 0 : v > 255 ? 255 : v; }
  }
  cx.putImageData(d, 0, 0);
  return { url: cv.toDataURL("image/jpeg", 0.82), w, h };
}
function pdfDaPagine(pag) {
  const enc = new TextEncoder(), parti = [], off = [];
  let len = 0; const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parti.push(b); len += b.length; };
  const ogg = (n, corpo) => { off[n] = len; push(n + " 0 obj\n"); corpo(); push("\nendobj\n"); };
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const N = pag.length, kids = pag.map((_, i) => (3 + i * 3) + " 0 R").join(" ");
  ogg(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  ogg(2, () => push("<< /Type /Pages /Kids [" + kids + "] /Count " + N + " >>"));
  pag.forEach((pg, i) => {
    const P = 3 + i * 3, W = 595.28, H = 841.89, m = 18, k = Math.min((W - 2 * m) / pg.w, (H - 2 * m) / pg.h), iw = pg.w * k, ih = pg.h * k, x = (W - iw) / 2, y = (H - ih) / 2;
    const jpg = Uint8Array.from(atob(pg.url.split(",")[1]), c => c.charCodeAt(0));
    const cs = "q " + iw.toFixed(2) + " 0 0 " + ih.toFixed(2) + " " + x.toFixed(2) + " " + y.toFixed(2) + " cm /Im" + i + " Do Q";
    ogg(P, () => push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im" + i + " " + (P + 1) + " 0 R >> >> /Contents " + (P + 2) + " 0 R >>"));
    ogg(P + 1, () => { push("<< /Type /XObject /Subtype /Image /Width " + pg.w + " /Height " + pg.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n"); push(jpg); push("\nendstream"); });
    ogg(P + 2, () => push("<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream"));
  });
  const tot = 3 + N * 3, xref = len;
  let x = "xref\n0 " + tot + "\n0000000000 65535 f \n"; for (let i = 1; i < tot; i++) x += String(off[i]).padStart(10, "0") + " 00000 n \n";
  push(x + "trailer\n<< /Size " + tot + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
  const out = new Uint8Array(len); let o = 0; parti.forEach(b => { out.set(b, o); o += b.length; });
  let s = ""; for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000));
  return btoa(s);
}
function scanner(fatto) {
  const sc = { pagine: [], modo: "bn" };
  const o = modale(`<h2>Scansiona un documento</h2><p class="sub">Fotografa ogni pagina su un piano, con buona luce e il foglio che riempie la foto. Le pagine diventano un unico PDF.</p>
    <div class="chips" role="group" aria-label="Resa"><button type="button" class="chip" data-sm="bn" aria-pressed="true">Bianco e nero</button><button type="button" class="chip" data-sm="col" aria-pressed="false">A colori</button></div>
    <div class="scan-p" id="sc-p"></div>
    <label class="btn s2" for="sc-in">${ic("foto")} Aggiungi una pagina<input type="file" id="sc-in" accept="image/*" capture="environment" multiple hidden></label>
    <div class="f"><label for="sc-nome">Nome del documento</label><input class="in" id="sc-nome" value="Documento scansionato" maxlength="80"></div>
    <button type="button" class="btn p" id="sc-ok" disabled>Crea il PDF</button><button type="button" class="btn t" id="sc-no">Annulla</button>`);
  const disegna = () => { $("#sc-p").innerHTML = sc.pagine.length ? sc.pagine.map((p, i) => `<div class="scan-t"><img src="${p.url}" alt="Pagina ${i + 1}"><span>${i + 1}</span><button type="button" data-sx="${i}" aria-label="Togli la pagina ${i + 1}">×</button></div>`).join("") : `<p class="hint">Nessuna pagina ancora.</p>`;
    $$("[data-sx]", o).forEach(b => b.onclick = () => { sc.pagine.splice(+b.dataset.sx, 1); disegna(); });
    $("#sc-ok").disabled = !sc.pagine.length; $("#sc-ok").textContent = sc.pagine.length ? "Crea il PDF (" + sc.pagine.length + (sc.pagine.length === 1 ? " pagina)" : " pagine)") : "Crea il PDF"; };
  $$("[data-sm]", o).forEach(b => b.onclick = async () => { sc.modo = b.dataset.sm; $$("[data-sm]", o).forEach(x => x.setAttribute("aria-pressed", x === b));
    for (const p of sc.pagine) { const r = await scanPagina(p.file, sc.modo); Object.assign(p, r); } disegna(); });
  $("#sc-in").onchange = async (e) => { for (const f of Array.from(e.target.files).slice(0, 20 - sc.pagine.length)) { try { sc.pagine.push(Object.assign({ file: f }, await scanPagina(f, sc.modo))); } catch (x) { toast("Impossibile leggere la foto."); } } e.target.value = ""; disegna(); };
  $("#sc-no").onclick = chiudiModale;
  $("#sc-ok").onclick = () => { try { const nome = ($("#sc-nome").value.trim() || "Documento scansionato").replace(/[\\/:*?"<>|]/g, "-");
    fatto({ name: nome + ".pdf", mime: "application/pdf", kind: "pdf", b64: pdfDaPagine(sc.pagine), desc: "Scansione di " + sc.pagine.length + (sc.pagine.length === 1 ? " pagina" : " pagine") }); chiudiModale(); toast("PDF creato e allegato."); }
    catch (x) { toast("Non sono riuscito a creare il PDF."); } };
  disegna();
}

/* ---------------- 1.6 foto a schermo intero (sopra la mappa) ---------------- */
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
}
const mieZone = () => ((DCOMP || []).find(c => OP && c.nome === OP.nome) || {}).zone || [];
function scrComponenti() {
  const C = DCOMP || [], z = {}; C.forEach(c => (c.zone || []).forEach(x => (z[x] = z[x] || []).push(c.nome)));
  app.innerHTML = `<main class="scr">${topbar("Componenti del Direttivo", "#direttivo", `<button type="button" class="ib" id="cp-agg" aria-label="Aggiorna">${ic("refresh")}</button>`, "Referenti di zona e incarichi")}<div class="cnt cmp">
    ${!C.length ? `<p class="hint">Collegati a Internet e tocca Aggiorna per scaricare i componenti.</p>` : ""}
    <section class="sec"><div class="lbl">Referenti di zona</div><div class="cmp-z">${ZONE.map(x => `<div class="cmp-zr${z[x] ? " on" : ""}"><span>${esc(x)}</span><b>${z[x] ? esc(z[x].join(", ")) : "—"}</b></div>`).join("")}</div></section>
    <section class="sec"><div class="lbl">Componenti</div><div class="cmp-g">${C.map(c => `<div class="card cmp-c" data-comp="${esc(c.nome)}"><div class="cmp-h"><span class="av" style="width:42px;height:42px;font-size:14px${c.coord ? ";background:#a51d36" : ""}">${esc(iniziali(c.nome))}</span><span><b>${esc(c.nome)}</b><small>${esc(c.ruolo)}${c.coord && !/coordinat/i.test(c.ruolo || "") ? " · Coordinatore" : ""}</small></span></div>
      <div class="kvl"><div class="kv"><dt>Referente di zona</dt><dd>${(c.zone || []).length ? c.zone.map(x => `<span class="pl pv" title="${esc(x)}">${esc(String(x).replace(/\s*\([^)]*\)\s*/g, " ").split(" – ")[0].trim())}</span>`).join(" ") : "—"}</dd></div>
      ${c.incarichi ? `<div class="kv"><dt>Incarichi</dt><dd>${esc(c.incarichi)}</dd></div>` : ""}
      ${(c.tavoli || []).length ? `<div class="kv"><dt>Tavoli</dt><dd>${c.tavoli.map(t => esc(t.nome + " (" + t.ruolo + ")")).join("<br>")}</dd></div>` : ""}</div></div>`).join("")}</div></section>
    <div class="note">${ic("info")}<span>Zone e incarichi li assegnano i Coordinatori nel Gestionale. Le segnalazioni di una zona possono essere assegnate al suo referente (art. 27 del Regolamento interno).</span></div>
  </div>${nav("#profilo")}</main>`;
  $("#cp-agg").onclick = async () => { await scaricaDirettivo(); scrComponenti(); };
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
  "locandina-app-cittadino": ["Locandina A4 dell'App Cittadino", "Con il QR code · per bacheche, negozi e sportello", "#condividi"] };
const pdfUrl = (k) => "stampa/" + k + ".pdf";
async function pdfBlob(k) { const r = await fetch(pdfUrl(k)); if (!r.ok) throw new Error("File non trovato"); return r.blob(); }
function scrStampa(k) {
  const s = STAMPA[k]; if (!s) { location.hash = "#cartaceo"; return; }
  const [tit, sub, back] = s, pc = matchMedia("(min-width:1024px)").matches;
  const puoCond = !!(navigator.canShare && navigator.share);
  app.innerHTML = `<main class="scr">${topbar(tit, back, "", sub)}<div class="cnt stp">
    <div class="stp-v">${pc ? `<iframe class="stp-if" src="${pdfUrl(k)}#view=FitH" title="${esc(tit)}"></iframe>` : `<img class="stp-img" src="stampa/${k}.jpg" alt="Anteprima: ${esc(tit)}">`}</div>
    <div class="stp-a">
      ${pc ? `<button type="button" class="btn p" id="stp-print">${ic("doc")} Stampa</button>` : ""}
      ${puoCond ? `<button type="button" class="btn ${pc ? "s2" : "p"}" id="stp-share">${ic("share")} Condividi o stampa dal telefono</button>` : ""}
      <button type="button" class="btn s2" id="stp-dl">${ic("doc")} Scarica il PDF</button>
      <a class="btn t" href="${back}">${ic("back")} Torna indietro</a>
      <p class="hint">${pc ? "Il PDF è già impaginato in A4: stampa al 100% (dimensione reale)." : "«Condividi» apre il menu del telefono: da lì scegli «Stampa», WhatsApp, e-mail o Drive. Il PDF scaricato resta nella cartella Download."}</p>
    </div>
  </div>${nav(back)}</main>`;
  const pr = $("#stp-print");
  if (pr) pr.onclick = () => { const f = $(".stp-if"); try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { const fr = document.createElement("iframe"); fr.style.cssText = "position:fixed;width:0;height:0;border:0"; fr.src = pdfUrl(k); document.body.append(fr); fr.onload = () => { try { fr.contentWindow.print(); } catch (x) { toast("Usa «Scarica il PDF» e stampalo."); } }; } };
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
const logoTav = (t, cls) => t.logo ? `<img class="tvl ${cls || ""}" src="${esc(t.logo)}" alt="">` : `<span class="tvl v ${cls || ""}" aria-hidden="true">${esc(inizT(t.nome))}</span>`;
const sonoNelTavolo = (t) => !!(t.ruolo || t.membro || (OP && String(t.nucleo || "").includes(OP.nome)));
function scrTavoli() {
  const T = (TV && TV.tavoli || []).filter(t => t.stato !== "Chiuso"), M = T.filter(sonoNelTavolo), A = T.filter(t => !sonoNelTavolo(t));
  const card = (t) => { const mr = t.mia_richiesta, att = (t.pratiche || []).filter(p => !CHIUSI.includes(p.stato)).length;
    return `<div class="tvc"><a class="tvc-a" href="#tavolo/${encodeURIComponent(t.id)}">${logoTav(t)}<span style="flex:1;min-width:0"><small>${esc(t.ruolo || (sonoNelTavolo(t) ? "Componente" : "Referente " + (t.referente || "—")))}</small><b>${esc(t.nome)}</b>
      <span class="meta"><em>${att} ${att === 1 ? "pratica aperta" : "pratiche aperte"} · ${(t.schede || []).length} ${(t.schede || []).length === 1 ? "scheda" : "schede"}</em>${t.stato !== "Attivo" ? plx(t.stato) : ""}${(t.richieste || []).length && t.ruolo ? plx((t.richieste.length) + " da decidere", "pa") : ""}</span></span>${ic("next")}</a>
      ${!OSPITE() && !sonoNelTavolo(t) && t.stato === "Attivo" ? (mr && mr.stato === "In attesa" ? `<span class="tvc-r">${plx("Richiesta inviata il " + String(mr.t || "").slice(0, 10), "pa")}</span>` : `<button type="button" class="btn s2 tvc-b" data-entra="${esc(t.id)}">${ic("persone")} Chiedi di entrare</button>`) : ""}</div>`; };
  app.innerHTML = `<main class="scr">${topbar("Tavoli tematici", "#direttivo", `<button type="button" class="ib" id="tv-agg" aria-label="Aggiorna">${ic("refresh")}</button>`, "Studiano e propongono: decide il Direttivo")}<div class="cnt">
    ${!TV ? `<p class="hint">Collegati a Internet e tocca Aggiorna per scaricare i Tavoli.</p>` : ""}
    <section class="sec"><div class="lbl">I miei Tavoli</div><div class="tvg">${M.length ? M.map(card).join("") : `<p class="hint">Non fai ancora parte di un Tavolo.</p>`}</div></section>
    ${A.length ? `<section class="sec"><div class="lbl">Altri Tavoli del Comitato</div><div class="tvg">${A.map(card).join("")}</div>
      ${OSPITE() ? "" : `<span class="hint">Chiedi di entrare: decidono il Referente o il vice del Tavolo (art. 24). Ti arriva una notifica.</span>`}</section>` : ""}
    ${OSPITE() ? `<div class="note">${ic("shield")}<span>Sola lettura: i Tavoli sono gruppi di lavoro del Comitato; puoi seguirne pratiche, schede e proposte.</span></div>` : `<section class="sec"><div class="lbl">Un tema senza Tavolo?</div><button type="button" class="btn s2" id="tv-nuovo">${ic("proposta")} Proponi un nuovo Tavolo ai Coordinatori</button><span class="hint">Il Tavolo si istituisce con la delibera del Direttivo (art. 23): la richiesta arriva ai Coordinatori.</span></section>`}
  </div>${nav("#direttivo")}</main>`;
  $("#tv-agg").onclick = async () => { await tavoliScarica(); scrTavoli(); };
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
async function decidiIngresso(t, nome, accetta) {
  const nota = accetta ? "" : (prompt("Motivo (facoltativo, lo riceve " + nome + "):") || "");
  try { await call("tavolo_richiesta_esito", { id: t.id, nome, accetta, nota }); toast(accetta ? nome + " è entrato nel Tavolo." : "Richiesta non accolta."); await tavoliScarica(); scrTavolo(t.id); }
  catch (x) { toast(x.message); }
}
async function prendiInoltro(t, id) {
  try { await call("tavolo_assegna", { id, tavolo: t.id }); toast("Pratica " + id + " assegnata al Tavolo."); await tavoliScarica(); scrTavolo(t.id); } catch (x) { toast(x.message); }
}
/* resoconto del Tavolo (modulo VTA) e scheda progetto: dal telefono li scrivono il Referente e il vice (o un Coordinatore).
   Arrivano nell'archivio come documenti interni; firma e trasmissione al Segretario si fanno dal Gestionale. */
const OPZ_TAV = ["Verde e beni comuni", "Strade e viabilità", "Ambiente e rifiuti", "Scuole, giovani e socialità"];
const SCH_ZONE = ["Lavagnola", "Santuario", "Montemoro", "Marmorassi", "Cantagalletto e zone collinari"];
const SCH_STR = ["Solo attività del Comitato (proposte, incontri, comunicazione: nessuna spesa né lavoro pratico)", "Patto di collaborazione ordinario con il Comune (art. 15)", "Patto di collaborazione complesso con il Comune (art. 15)", "Iniziativa organizzata dal Comune", "Tramite ente (associazione, parrocchia)"];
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
  const salva = () => ls.set(kb, dz);
  app.innerHTML = `<main class="scr">${topbar("Resoconto del Tavolo", "#tavolo/" + encodeURIComponent(tid), "", t.nome)}<div class="cnt dzf" id="frm">
    <div class="note">${ic("info")}<span>Modulo VTA: le proposte che scrivi negli argomenti arrivano da sole al Direttivo. Firma e trasmissione al Segretario si fanno poi dal Gestionale.</span></div>
    <section class="sec"><div class="lbl">Riunione</div><div class="dz2">${fI("numero", "Riunione n.", false, "text", "es. 2/2026")}${fI("data", "Data", true, "date")}${fI("orario", "Orario", false, "text", "es. 18:00–19:30")}${fI("luogo", "Luogo")}</div>
      ${fChips("modalita", "Modalità", false, ["In presenza", "In collegamento audio-video", "Mista"])}</section>
    <section class="sec"><div class="lbl">Partecipanti</div>${fI("referente", "Referente", true)}${fI("componenti", "Componenti del Direttivo presenti", false, "area")}${fI("aderenti", "Aderenti e volontari", false, "area")}${fI("ospiti", "Ospiti ed esperti", false, "area")}</section>
    <section class="sec" data-f="argomenti"><div class="lbl">Argomenti trattati <span class="req">*</span></div>${righeDz("argomenti", [["titolo", "Argomento", "text", "Titolo"], ["riferimento", "Pratica di riferimento", "text", "es. SEG-2026-0012"], ["sintesi", "Sintesi della discussione", "area"], ["proposta", "Proposta da sottoporre al Direttivo", "area", "Facoltativa: se la scrivi, va al Direttivo"]], () => ({ titolo: "", riferimento: "", sintesi: "", proposta: "" }))}
      ${fI("svolgimento", "Note sullo svolgimento", false, "area")}</section>
    <section class="sec"><div class="lbl">Azioni concordate</div>${righeDz("azioni", [["cosa", "Cosa", "text"], ["chi", "Chi", "text"], ["entro", "Entro", "date"]], () => ({ cosa: "", chi: "", entro: "" }))}${fI("prossima", "Prossima riunione", false, "date")}</section>
    <div id="dz-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="dz-ok">Invia il resoconto</button></div>${nav("#direttivo")}</main>`;
  legaDz(salva); legaRighe(salva, () => { const y = scrollY; scrResoconto(tid); scrollTo(0, y); });
  $("#dz-ok").onclick = async (e) => {
    const v = dz.v, arg = (v.argomenti || []).filter(a => String(a.titolo || "").trim() || String(a.sintesi || "").trim()), az = (v.azioni || []).filter(a => String(a.cosa || "").trim());
    const manca = []; if (!v.data) manca.push(["data", "Data"]); if (!String(v.referente || "").trim()) manca.push(["referente", "Referente"]); if (!arg.length) manca.push(["argomenti", "Almeno un argomento"]);
    if (errDz(manca)) return;
    const values = { tavolo: t.nome, numero: v.numero || "", data: v.data, orario: v.orario || "", modalita: v.modalita || "", luogo: v.luogo || "",
      referente: v.referente, componenti: v.componenti || "", aderenti: v.aderenti || "", ospiti: v.ospiti || "", argomenti: arg.map(a => ({ titolo: a.titolo || "", riferimento: a.riferimento || "", sintesi: a.sintesi || "", proposta: a.proposta || "" })),
      svolgimento: v.svolgimento || "", azioni: az, prossima: v.prossima || "" };
    e.target.disabled = true; e.target.textContent = "Invio in corso…";
    try { const r = await call("create", { payload: { type: "verbale_tavolo", token: dz.token, values, riservato: {}, stato: "Nuovo", sigs: {}, atts: [] }, origine: "Direttivo" }, 90000);
      ls.del(kb); dz = null; toast("Resoconto " + r.id + " inviato: firmalo dal Gestionale."); await tavoliScarica(); location.hash = "#tavolo/" + encodeURIComponent(tid); }
    catch (x) { e.target.disabled = false; e.target.textContent = "Invia il resoconto"; errDz([]); toast(x instanceof ErrRete ? "Senza rete: il resoconto resta sul telefono, riprova quando torna la connessione." : x.message); }
  };
}
function scrSchedaTavolo(tid) {
  const t = (TV && TV.tavoli || []).find(x => x.id === tid);
  if (!t || !t.guida) { toast("La scheda progetto la scrivono il Referente o il vice del Tavolo."); location.hash = "#tavolo/" + encodeURIComponent(tid); return; }
  const kb = "sch_" + tid;
  if (!dz || dz.tipo !== "sch" || dz.tid !== tid) dz = ls.get(kb, null) || { tipo: "sch", tid, token: token(), v: { resp_nome: t.referente || "", vice_nome: t.vice || "", zona: [], sic_lavori: "No" } };
  const salva = () => ls.set(kb, dz);
  app.innerHTML = `<main class="scr">${topbar("Nuova scheda progetto", "#tavolo/" + encodeURIComponent(tid), "", t.nome)}<div class="cnt dzf" id="frm">
    <div class="note">${ic("info")}<span>La scheda descrive l'intervento che il Tavolo propone. La approva il Direttivo (sezione 8, a cura del Segretario); fasi, sicurezza dettagliata e firme si completano dal Gestionale.</span></div>
    <section class="sec"><div class="lbl">Dati generali</div>${fI("titolo", "Titolo del progetto", true, "text", "es. Aiuole di via Torcello")}${fChips("zona", "Zona interessata", true, SCH_ZONE, true)}${fI("luogo", "Luogo dell'intervento", true, "area", "Via, piazza, area verde…")}</section>
    <section class="sec"><div class="lbl">Descrizione</div>${fI("problema", "Problema o bisogno", true, "area")}${fI("obiettivo", "Obiettivo", true, "area")}${fI("interventi", "Interventi previsti", true, "area")}${fI("beneficiari", "Chi ne beneficia", false, "area")}${fI("risultato_atteso", "Risultato atteso", false, "area")}</section>
    <section class="sec"><div class="lbl">Persone</div><div class="dz2">${fI("resp_nome", "Responsabile", true)}${fI("vice_nome", "Vice responsabile", true)}</div>${fI("volontari", "Volontari coinvolti", false, "area")}</section>
    <section class="sec"><div class="lbl">Tempi e risorse</div><div class="dz2">${fI("data_inizio", "Inizio previsto", false, "date")}${fI("durata", "Durata", false, "text", "es. 3 mesi")}</div>
      ${fChips("strumento", "Come si realizza", true, SCH_STR)}${fI("spese_descr", "Spese previste", false, "area", "Materiali, attrezzi…")}${fI("spese_importo", "Importo stimato (€)", false, "text")}
      ${fChips("sic_lavori", "Il progetto prevede lavori pratici sul territorio?", true, ["No", "Sì"])}</section>
    <div id="dz-e" class="note d" hidden></div>
  </div><div class="foot"><button type="button" class="btn p" id="dz-ok">Invia la scheda al Direttivo</button></div>${nav("#direttivo")}</main>`;
  legaDz(salva);
  $("#dz-ok").onclick = async (e) => {
    const v = dz.v, req = [["titolo", "Titolo"], ["zona", "Zona"], ["luogo", "Luogo"], ["problema", "Problema"], ["obiettivo", "Obiettivo"], ["interventi", "Interventi"], ["resp_nome", "Responsabile"], ["vice_nome", "Vice"], ["strumento", "Come si realizza"], ["sic_lavori", "Lavori pratici"]];
    if (errDz(req.filter(([k]) => Array.isArray(v[k]) ? !v[k].length : !String(v[k] || "").trim()))) return;
    const values = { titolo: v.titolo.trim(), tavolo: { sel: [t.nome], other: "" }, origine: { sel: ["Tavolo"], other: "" },
      zona: { sel: v.zona, other: "" }, luogo: v.luogo, data_presentazione: oggiIso(), problema: v.problema, obiettivo: v.obiettivo, interventi: v.interventi, beneficiari: v.beneficiari || "", risultato_atteso: v.risultato_atteso || "",
      resp_nome: v.resp_nome, vice_nome: v.vice_nome, volontari: v.volontari || "", data_inizio: v.data_inizio || "", durata: v.durata || "", strumento: v.strumento, spese_descr: v.spese_descr || "", spese_importo: v.spese_importo || "", sic_lavori: v.sic_lavori };
    e.target.disabled = true; e.target.textContent = "Invio in corso…";
    try { const r = await call("create", { payload: { type: "scheda", token: dz.token, values, riservato: {}, stato: "Nuovo", sigs: {}, atts: [] }, origine: "Direttivo" }, 90000);
      ls.del(kb); dz = null; toast("Scheda progetto " + r.id + " inviata al Direttivo."); await tavoliScarica(); location.hash = "#tavolo/" + encodeURIComponent(tid); }
    catch (x) { e.target.disabled = false; e.target.textContent = "Invia la scheda al Direttivo"; toast(x instanceof ErrRete ? "Senza rete: la scheda resta sul telefono, riprova quando torna la connessione." : x.message); }
  };
}

/* ---------------- percorsi ---------------- */
function route() {
  chiudiModale();
  if (!KEY || !OP) { scrAccesso(); return; }
  const h = location.hash.replace(/^#/, "");
  const [a, b, c] = h.split("/").map(x => x && decodeURIComponent(x));
  window.scrollTo(0, 0);
  if (OSPITE() && (["direttivo", "riunioni", "riunione", "messaggi", "componenti", "documenti", "cartaceo", "tessera", "tessera-qr", "qr"].includes(a) || (a === "tavolo" && c))) { toast("Funzione riservata al Consiglio Direttivo."); location.replace("#home"); return; }
  if (OSPITE() && (!a || a === "home")) { scrHomeOspite(); return; }
  if (!a || a === "home") scrHome();
  else if (a === "assegnate") scrAssegnate();
  else if (a === "direttivo") scrDirettivo();
  else if (a === "menu") scrMenu();
  else if (a === "riunioni") scrRiunioni();
  else if (a === "collega" && b) scrCollegata(b);
  else if (a === "componenti") scrComponenti();
  else if (a === "messaggi") scrMessaggi();
  else if (a === "cartaceo" && b) scrCartaceoForm(b);
  else if (a === "cartaceo") scrCartaceo();
  else if (a === "condividi") scrCondividi();
  else if (a === "condividi-qr") scrCondividiQr();
  else if (a === "riunione") scrSeduta(b);
  else if (a === "tavolo" && c === "resoconto") scrResoconto(b);
  else if (a === "tavolo" && c === "scheda") scrSchedaTavolo(b);
  else if (a === "tavolo") scrTavolo(b);
  else if (a === "tavoli") scrTavoli();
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
  else scrHome();
}
window.addEventListener("hashchange", route);
route();
if (KEY && OP) sincronizza().then(ok => { eventoStato().then(() => { if (location.hash.replace("#", "") === "home" || !location.hash) { boxEvento(); } }); if (ok && (!location.hash || /^#(home|assegnate|documenti)$/.test(location.hash))) route(); });
if ("serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
}
