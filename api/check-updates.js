// ================================================================
// AJP - Verificare automata portal + notificari push (OneSignal)
// Se apeleaza periodic (la 2 ore) de un serviciu extern (cron-job.org)
// Actioneaza doar intre orele 08:00 - 20:00 (ora Bucuresti)
// ================================================================

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const ONESIGNAL_APP_ID = process.env.ONESIGNAL_APP_ID;
const ONESIGNAL_API_KEY = process.env.ONESIGNAL_API_KEY;
const PORTAL_URL = 'https://ajp-backend.vercel.app/api/portal';
const CRON_SECRET = process.env.CRON_SECRET; // parola simpla, ca sa nu poata oricine declansa functia

// --- Lista instante (identica cu cea din index.html) ---
const INST = [
  ['curtea de apel alba iulia','CurteadeApelALBAIULIA'],['curtea de apel bacau','CurteadeApelBACAU'],
  ['curtea de apel brasov','CurteadeApelBRASOV'],['curtea de apel bucuresti','CurteadeApelBUCURESTI'],
  ['curtea de apel cluj','CurteadeApelCLUJ'],['curtea de apel constanta','CurteadeApelCONSTANTA'],
  ['curtea de apel craiova','CurteadeApelCRAIOVA'],['curtea de apel galati','CurteadeApelGALATI'],
  ['curtea de apel iasi','CurteadeApelIASI'],['curtea de apel oradea','CurteadeApelORADEA'],
  ['curtea de apel pitesti','CurteadeApelPITESTI'],['curtea de apel ploiesti','CurteadeApelPLOIESTI'],
  ['curtea de apel suceava','CurteadeApelSUCEAVA'],['curtea de apel targu mures','CurteadeApelTARGUMURES'],
  ['curtea de apel timisoara','CurteadeApelTIMISOARA'],['curtea militara','CurteaMilitaradeApelBUCURESTI'],
  ['tribunalul alba','TribunalulALBA'],['tribunalul arad','TribunalulARAD'],['tribunalul arges','TribunalulARGES'],
  ['tribunalul bacau','TribunalulBACAU'],['tribunalul bihor','TribunalulBIHOR'],['tribunalul bistrita','TribunalulBISTRITANASAUD'],
  ['tribunalul botosani','TribunalulBOTOSANI'],['tribunalul braila','TribunalulBRAILA'],['tribunalul brasov','TribunalulBRASOV'],
  ['tribunalul bucuresti','TribunalulBUCURESTI'],['tribunalul buzau','TribunalulBUZAU'],['tribunalul calarasi','TribunalulCALARASI'],
  ['tribunalul caras','TribunalulCARASSEVERIN'],['tribunalul cluj','TribunalulCLUJ'],['tribunalul constanta','TribunalulCONSTANTA'],
  ['tribunalul covasna','TribunalulCOVASNA'],['tribunalul comercial arges','TribunalulComercialARGES'],
  ['tribunalul comercial cluj','TribunalulComercialCLUJ'],['tribunalul comercial mures','TribunalulComercialMURES'],
  ['tribunalul minori brasov','TribunalulpentruminoriSifamilieBRASOV'],['tribunalul dambovita','TribunalulDAMBOVITA'],
  ['tribunalul dolj','TribunalulDOLJ'],['tribunalul galati','TribunalulGALATI'],['tribunalul giurgiu','TribunalulGIURGIU'],
  ['tribunalul gorj','TribunalulGORJ'],['tribunalul harghita','TribunalulHARGHITA'],['tribunalul hunedoara','TribunalulHUNEDOARA'],
  ['tribunalul ialomita','TribunalulIALOMITA'],['tribunalul iasi','TribunalulIASI'],['tribunalul ilfov','TribunalulILFOV'],
  ['tribunalul maramures','TribunalulMARAMURES'],['tribunalul mehedinti','TribunalulMEHEDINTI'],
  ['tribunalul militar bucuresti','TribunalulMilitarBUCURESTI'],['tribunalul militar iasi','TribunalulMilitarIASI'],
  ['tribunalul militar timisoara','TribunalulMilitarTIMISOARA'],['tribunalul militar cluj','TribunalulMilitarCLUJNAPOCA'],
  ['tribunalul militar teritorial','TribunalulMilitarTeritorialBUCURESTI'],['tribunalul mures','TribunalulMURES'],
  ['tribunalul neamt','TribunalulNEAMT'],['tribunalul olt','TribunalulOLT'],['tribunalul prahova','TribunalulPRAHOVA'],
  ['tribunalul salaj','TribunalulSALAJ'],['tribunalul satu mare','TribunalulSATUMARE'],['tribunalul sibiu','TribunalulSIBIU'],
  ['tribunalul suceava','TribunalulSUCEAVA'],['tribunalul teleorman','TribunalulTELEORMAN'],['tribunalul timis','TribunalulTIMIS'],
  ['tribunalul tulcea','TribunalulTULCEA'],['tribunalul vaslui','TribunalulVASLUI'],['tribunalul valcea','TribunalulVALCEA'],
  ['tribunalul vrancea','TribunalulVRANCEA'],['judecatoria adjud','JudecatoriaADJUD'],['judecatoria agnita','JudecatoriaAGNITA'],
  ['judecatoria aiud','JudecatoriaAIUD'],['judecatoria alba iulia','JudecatoriaALBAIULIA'],['judecatoria alesd','JudecatoriaALESD'],
  ['judecatoria alexandria','JudecatoriaALEXANDRIA'],['judecatoria arad','JudecatoriaARAD'],['judecatoria avrig','JudecatoriaAVRIG'],
  ['judecatoria babadag','JudecatoriaBABADAG'],['judecatoria bacau','JudecatoriaBACAU'],
  ['judecatoria baia de arama','JudecatoriaBAIADEARAMA'],['judecatoria baia mare','JudecatoriaBAIAMARE'],
  ['judecatoria bailesti','JudecatoriaBAILESTI'],['judecatoria balcesti','JudecatoriaBALCESTI'],['judecatoria bals','JudecatoriaBALS'],
  ['judecatoria barlad','JudecatoriaBARLAD'],['judecatoria beclean','JudecatoriaBECLEAN'],['judecatoria beius','JudecatoriaBEIUS'],
  ['judecatoria bicaz','JudecatoriaBICAZ'],['judecatoria bistrita','JudecatoriaBISTRITA'],['judecatoria blaj','JudecatoriaBLAJ'],
  ['judecatoria bolintin','JudecatoriaBOLINTINVALE'],['judecatoria botosani','JudecatoriaBOTOSANI'],
  ['judecatoria bozovici','JudecatoriaBOZOVICI'],['judecatoria brad','JudecatoriaBRAD'],['judecatoria braila','JudecatoriaBRAILA'],
  ['judecatoria brasov','JudecatoriaBRASOV'],['judecatoria brezoi','JudecatoriaBREZOI'],['judecatoria buflea','JudecatoriaBUFTEA'],
  ['judecatoria buhusi','JudecatoriaBUHUSI'],['judecatoria buzau','JudecatoriaBUZAU'],['judecatoria calafat','JudecatoriaCALAFAT'],
  ['judecatoria calarasi','JudecatoriaCALARASI'],['judecatoria campeni','JudecatoriaCAMPENI'],['judecatoria campina','JudecatoriaCAMPINA'],
  ['judecatoria campulung moldovenesc','JudecatoriaCAMPULUNGMOLDOVENESC'],['judecatoria campulung','JudecatoriaCAMPULUNG'],
  ['judecatoria caracal','JudecatoriaCARACAL'],['judecatoria caransebes','JudecatoriaCARANSEBES'],['judecatoria carei','JudecatoriaCAREI'],
  ['judecatoria chisineu cris','JudecatoriaCHISINEUCRIS'],['judecatoria cluj','JudecatoriaCLUJNAPOCA'],
  ['judecatoria constanta','JudecatoriaCONSTANTA'],['judecatoria corabia','JudecatoriaCORABIA'],['judecatoria cornetu','JudecatoriaCORNETU'],
  ['judecatoria costesti','JudecatoriaCOSTESTI'],['judecatoria craiova','JudecatoriaCRAIOVA'],
  ['judecatoria curtea de arges','JudecatoriaCURTEADEARGES'],['judecatoria darabani','JudecatoriaDarabani'],
  ['judecatoria dej','JudecatoriaDEJ'],['judecatoria deta','JudecatoriaDETA'],['judecatoria deva','JudecatoriaDEVA'],
  ['judecatoria dorohoi','JudecatoriaDOROHOI'],['judecatoria dragasani','JudecatoriaDRAGASANI'],
  ['judecatoria dragomiresti','JudecatoriaDRAGOMIRESTI'],['judecatoria drobeta','JudecatoriaDROBETATURNUSEVERIN'],
  ['judecatoria fagaras','JudecatoriaFAGARAS'],['judecatoria faget','JudecatoriaFAGET'],['judecatoria falticeni','JudecatoriaFALTICENI'],
  ['judecatoria faurei','JudecatoriaFAUREI'],['judecatoria fetesti','JudecatoriaFETESTI'],['judecatoria filiasi','JudecatoriaFILIASI'],
  ['judecatoria focsani','JudecatoriaFOCSANI'],['judecatoria gaesti','JudecatoriaGAESTI'],['judecatoria galati','JudecatoriaGALATI'],
  ['judecatoria gheorgheni','JudecatoriaGHEORGHENI'],['judecatoria gherla','JudecatoriaGHERLA'],['judecatoria giurgiu','JudecatoriaGIURGIU'],
  ['judecatoria gura humorului','JudecatoriaGURAHUMORULUI'],['judecatoria gurahont','JudecatoriaGURAHONT'],
  ['judecatoria harlau','JudecatoriaHARLAU'],['judecatoria harsova','JudecatoriaHARSOVA'],['judecatoria hateg','JudecatoriaHATEG'],
  ['judecatoria horezu','JudecatoriaHOREZU'],['judecatoria huedin','JudecatoriaHUEDIN'],['judecatoria hunedoara','JudecatoriaHUNEDOARA'],
  ['judecatoria husi','JudecatoriaHUSI'],['judecatoria iasi','JudecatoriaIASI'],['judecatoria ineu','JudecatoriaINEU'],
  ['judecatoria insuratei','JudecatoriaINSURATEI'],['judecatoria intorsura','JudecatoriaINTORSURABUZAULUI'],
  ['judecatoria jibou','JudecatoriaJIBOU'],['judecatoria lehliu','JudecatoriaLEHLIUGARA'],['judecatoria liesti','JudecatoriaLIESTI'],
  ['judecatoria lipova','JudecatoriaLIPOVA'],['judecatoria ludus','JudecatoriaLUDUS'],['judecatoria lugoj','JudecatoriaLUGOJ'],
  ['judecatoria macin','JudecatoriaMACIN'],['judecatoria mangalia','JudecatoriaMANGALIA'],['judecatoria marghita','JudecatoriaMARGHITA'],
  ['judecatoria medgidia','JudecatoriaMEDGIDIA'],['judecatoria medias','JudecatoriaMEDIAS'],
  ['judecatoria miercurea ciuc','JudecatoriaMIERCUREACIUC'],['judecatoria mizil','JudecatoriaMIZIL'],
  ['judecatoria moinesti','JudecatoriaMOINESTI'],['judecatoria moldova noua','JudecatoriaMOLDOVANOUA'],
  ['judecatoria moreni','JudecatoriaMORENI'],['judecatoria motru','JudecatoriaMOTRU'],['judecatoria murgeni','JudecatoriaMURGENI'],
  ['judecatoria nasaud','JudecatoriaNASAUD'],['judecatoria negresti','JudecatoriaNEGRESTIOAS'],['judecatoria novaci','JudecatoriaNOVACI'],
  ['judecatoria odorheiu','JudecatoriaODORHEIULSECUIESC'],['judecatoria oltenita','JudecatoriaOLTENITA'],
  ['judecatoria onesti','JudecatoriaONESTI'],['judecatoria oradea','JudecatoriaORADEA'],['judecatoria orastie','JudecatoriaORASTIE'],
  ['judecatoria oravita','JudecatoriaORAVITA'],['judecatoria orsova','JudecatoriaORSOVA'],['judecatoria panciu','JudecatoriaPANCIU'],
  ['judecatoria patarlagele','JudecatoriaPATARLAGELE'],['judecatoria pascani','JudecatoriaPASCANI'],
  ['judecatoria petrosani','JudecatoriaPETROSANI'],['judecatoria piatra neamt','JudecatoriaPIATRANEAMT'],
  ['judecatoria pitesti','JudecatoriaPITESTI'],['judecatoria ploiesti','JudecatoriaPLOIESTI'],
  ['judecatoria pogoanele','JudecatoriaPOGOANELE'],['judecatoria podu turcului','JudecatoriaPODUTURCULUI'],
  ['judecatoria pucioasa','JudecatoriaPUCIOASA'],['judecatoria racari','JudecatoriaRACARI'],['judecatoria radauti','JudecatoriaRADAUTI'],
  ['judecatoria raducaneni','JudecatoriaRADUCANENI'],['judecatoria ramnicu sarat','JudecatoriaRAMNICUSARAT'],
  ['judecatoria ramnicu valcea','JudecatoriaRAMNICUVALCEA'],['judecatoria reghin','JudecatoriaREGHIN'],
  ['judecatoria resita','JudecatoriaRESITA'],['judecatoria roman','JudecatoriaROMAN'],
  ['judecatoria rosiorii de vede','JudecatoriaROSIORIDEVEDE'],['judecatoria rupea','JudecatoriaRUPEA'],
  ['judecatoria saliste','JudecatoriaSALISTE'],['judecatoria salonta','JudecatoriaSALONTA'],
  ['judecatoria sannicolau mare','JudecatoriaSANNICOLAULMARE'],['judecatoria satu mare','JudecatoriaSATUMARE'],
  ['judecatoria saveni','JudecatoriaSAVENI'],['judecatoria sebes','JudecatoriaSEBES'],
  ['judecatoria sector 1','JudecatoriaSECTORUL1BUCURESTI'],['judecatoria sector 2','JudecatoriaSECTORUL2BUCURESTI'],
  ['judecatoria sector 3','JudecatoriaSECTORUL3BUCURESTI'],['judecatoria sector 4','JudecatoriaSECTORUL4BUCURESTI'],
  ['judecatoria sector 5','JudecatoriaSECTORUL5BUCURESTI'],['judecatoria sector 6','JudecatoriaSECTORUL6BUCURESTI'],
  ['judecatoria segarcea','JudecatoriaSEGARCEA'],['judecatoria sf gheorghe','JudecatoriaSFANTUGHEORGHE'],
  ['judecatoria sibiu','JudecatoriaSIBIU'],['judecatoria sighetu','JudecatoriaSIGHETUMARMATIEI'],
  ['judecatoria sighisoara','JudecatoriaSIGHISOARA'],['judecatoria simleul silvaniei','JudecatoriaSIMLEULSILVANIEI'],
  ['judecatoria sinaia','JudecatoriaSINAIA'],['judecatoria slatina','JudecatoriaSLATINA'],['judecatoria slobozia','JudecatoriaSLOBOZIA'],
  ['judecatoria somcuta','JudecatoriaSOMCUTAMARE'],['judecatoria strehaia','JudecatoriaSTREHAIA'],
  ['judecatoria suceava','JudecatoriaSUCEAVA'],['judecatoria targoviste','JudecatoriaTARGOVISTE'],
  ['judecatoria targu bujor','JudecatoriaTARGUBUJOR'],['judecatoria targu carbunesti','JudecatoriaTARGUCARBUNESTI'],
  ['judecatoria targu jiu','JudecatoriaTARGUJIU'],['judecatoria targu lapus','JudecatoriaTARGULAPUS'],
  ['judecatoria targu mures','JudecatoriaTARGUMURES'],['judecatoria targu neamt','JudecatoriaTARGUNEAMT'],
  ['judecatoria targu secuiesc','JudecatoriaTARGUSECUIESC'],['judecatoria tarnaveni','JudecatoriaTARNAVENI'],
  ['judecatoria tecuci','JudecatoriaTECUCI'],['judecatoria timisoara','JudecatoriaTIMISOARA'],
  ['judecatoria toplita','JudecatoriaTOPLITA'],['judecatoria topoloveni','JudecatoriaTOPOLOVENI'],
  ['judecatoria tulcea','JudecatoriaTULCEA'],['judecatoria turda','JudecatoriaTURDA'],
  ['judecatoria turnu magurele','JudecatoriaTURNUMAGURELE'],['judecatoria urziceni','JudecatoriaURZICENI'],
  ['judecatoria valenii de munte','JudecatoriaVALENIIDEMUNTE'],['judecatoria vanju mare','JudecatoriaVANJUMARE'],
  ['judecatoria vaslui','JudecatoriaVASLUI'],['judecatoria vatra dornei','JudecatoriaVATRADORNEI'],
  ['judecatoria videle','JudecatoriaVIDELE'],['judecatoria viseu','JudecatoriaVISEUDESUS'],['judecatoria zalau','JudecatoriaZALAU'],
  ['judecatoria zarnesti','JudecatoriaZARNESTI'],['judecatoria zimnicea','JudecatoriaZIMNICEA']
];

function normTxt(s) {
  return (s || '').toLowerCase()
    .replace(/ă|Ă/g, 'a').replace(/â|Â/g, 'a').replace(/î|Î/g, 'i')
    .replace(/ș|Ș|ş|Ş/g, 's').replace(/ț|Ț|ţ|Ţ/g, 't')
    .replace(/[^a-z0-9\s]/g, '');
}
function detInst(s) {
  const n = normTxt(s);
  for (const [key, code] of INST) { if (n.indexOf(key) !== -1) return code; }
  return null;
}
function isoToDT(iso, ora) {
  if (!iso) return '';
  const d = iso.split('T')[0];
  if (ora && /^\d{1,2}:\d{2}/.test(ora)) {
    const p = ora.split(':');
    return d + 'T' + String(parseInt(p[0])).padStart(2,'0') + ':' + String(parseInt(p[1])).padStart(2,'0');
  }
  return d + 'T09:00';
}
function fmtPortal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return String(d.getDate()).padStart(2,'0') + '/' + String(d.getMonth()+1).padStart(2,'0') + '/' + d.getFullYear();
}

async function apeleazaPortal(body) {
  const r = await fetch(PORTAL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  if (!j.ok) throw new Error(j.eroare || 'Eroare server portal');
  return j.result;
}

// ================================================================
// Portalul nou al instantelor (ECRIS V): portal.csm1909.ro
// Se interogheaza INTAI portalul nou; daca dosarul nu e gasit acolo (instanta
// nemigrata) sau portalul nu raspunde, se foloseste portal.just.ro ca pana acum.
// Portalul nou accepta conexiuni doar din Europa, de aceea functia ruleaza in
// regiunea Frankfurt (vezi vercel.json).
// ================================================================
const CSM_BASE = 'https://portal-be.csm1909.ro/api';
let csmIndisponibil = false; // se reseteaza la fiecare rulare; daca portalul nou nu raspunde, nu mai insistam

async function csmPost(cale, body) {
  const r = await fetch(CSM_BASE + cale, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  if (!r.ok) throw new Error('CSM HTTP ' + r.status);
  return r.json();
}

// Cauta termenul urmator scris in textul solutiei: "T: 17.12.2026, ora 12:10 - ..."
function termenDinSolutie(txt) {
  const m = /T:\s*(\d{2})\.(\d{2})\.(\d{4})(?:\s*,?\s*ora\s*(\d{1,2}):(\d{2}))?/i.exec(txt || '');
  if (!m) return null;
  return { data: m[3] + '-' + m[2] + '-' + m[1], ora: m[4] ? String(m[4]).padStart(2,'0') + ':' + m[5] : null };
}

// Transforma raspunsul portalului nou in aceeasi forma ca la portal.just.ro
function sedinteCsm(dosarCsm) {
  const sedinte = (dosarCsm.sedinte || []).map(s => ({
    data: s.dataSedinta,
    ora: s.oraEstimata ? String(s.oraEstimata).slice(0,5) : null,
    complet: s.complet || '',
    solutieSumar: s.solutiePeScurt || ''
  })).filter(s => s.data);
  // Termenul urmator apare doar in textul solutiei ultimei sedinte
  for (const s of sedinte.slice()) {
    const t = termenDinSolutie(s.solutieSumar);
    if (!t) continue;
    const exista = sedinte.find(x => String(x.data).slice(0,10) === t.data);
    if (exista) {
      // sedinta cu aceeasi data exista deja (cu ora estimata): o corectam doar daca inca nu are solutie
      if (!exista.solutieSumar && t.ora) exista.ora = t.ora;
    } else {
      sedinte.push({ data: t.data + 'T00:00:00', ora: t.ora, complet: s.complet, solutieSumar: '' });
    }
  }
  return sedinte;
}

// "Cai atac" de pe portal: lista goala daca nu exista informatii (sau scrie "Nu exista informatii")
function caiAtacCsm(det) {
  const v = det && det.caiAtac;
  const plin = x => x !== null && x !== undefined && String(x).trim() !== '' && !/^nu exista/i.test(normTxt(String(x)).trim());
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(e => (e && typeof e === 'object') ? Object.values(e).some(plin) : plin(e)).slice(0, 10);
  if (typeof v === 'object') return Object.values(v).some(plin) ? [v] : [];
  return plin(v) ? [{ text: String(v) }] : [];
}
// Text scurt din "Cai atac" (portalul da: data declarare, parte declaranta, cale de atac).
// Daca nu recunoaste campurile, pune cap la cap valorile primite (fara sa ghiceasca).
function textCaiAtac(arr) {
  const fv = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); return m ? m[3] + '.' + m[2] + '.' + m[1] : String(v).trim(); };
  const una = e => {
    if (!(e && typeof e === 'object')) return fv(e);
    const ent = Object.entries(e).filter(([k, v]) => v !== null && v !== undefined && typeof v !== 'object' && String(v).trim() !== '');
    const data = ent.find(([k, v]) => /data|date/.test(k.toLowerCase()) && /^(\d{4}-\d{2}-\d{2}|\d{2}\.\d{2}\.\d{4})/.test(String(v)));
    const parte = ent.find(([k]) => /parte|declarant/.test(k.toLowerCase()));
    const tip = ent.find(([k, v]) => /cale|tip/.test(k.toLowerCase()) && isNaN(Number(v)));
    if (tip || parte || data) {
      const t = tip ? String(tip[1]).trim() : '';
      return (t ? t + (/contesta/i.test(t) ? ' declarata' : ' declarat') : 'Cale de atac declarata') + (parte ? ' de ' + String(parte[1]).trim() : '') + (data ? ' la ' + fv(data[1]) : '');
    }
    return ent.map(([k, v]) => fv(v)).join(' - ');
  };
  const t = (arr || []).map(una).filter(Boolean).join(' | ');
  return t ? t.slice(0, 200) : 'vezi detaliile pe portal';
}

async function cautaCsm(dosar) {
  if (csmIndisponibil) return null;
  const cod = detInst(dosar.instanta);
  const numar = String(dosar.numar || '').trim().toLowerCase();
  let lista;
  try {
    lista = await csmPost('/Cautare/CautaDosare', { institutie_id: null, numarDosar: String(dosar.numar || '').trim(), numeParte: '', dataStartDosar: null, dataStopDosar: null });
  } catch (e) {
    // eroare de retea / portal indisponibil: nu mai incercam la ceilalti in aceasta rulare
    csmIndisponibil = true;
    console.error('Portal nou (CSM) indisponibil:', e.message);
    return null;
  }
  if (!Array.isArray(lista)) return null;
  const potrivite = lista.filter(x => String(x.numarDosar || '').trim().toLowerCase() === numar && detInst(x.denumireInstitutie) === cod);
  if (!potrivite.length) return null;
  const rezultate = [];
  for (const g of potrivite) {
    const det = await csmPost('/Dosar', { dosarId: String(g.dosarId), utilizatorId: null });
    rezultate.push({ institutie: g.denumireInstitutie, numar: String(g.numarDosar || '').trim(), linkCsm: 'https://portal.csm1909.ro/dosar/' + String(g.dosarId), sedinte: sedinteCsm(det || {}), caiAtac: caiAtacCsm(det || {}) });
  }
  return rezultate;
}

// Portalul nou intai, apoi cel vechi. Raspuns gol = se pastreaza ce exista deja.
// Daca dosarul exista pe portalul nou dar nu are inca sedinte (dosar nou), ramane pe portalul nou
// (linkul se pastreaza); portalul vechi e intrebat doar ca sa completeze sedintele, daca are.
async function cautaDosarUnificat(dosar) {
  let nou = null;
  try {
    nou = await cautaCsm(dosar);
    if (nou && nou.some(r => r.sedinte.length)) return nou;
  } catch (e) {
    console.error('Eroare portal nou pentru ' + dosar.numar + ':', e.message);
  }
  let vechi = [];
  try { vechi = await apeleazaPortal({ metoda: 'CautareDosare', numarDosar: dosar.numar, institutie: detInst(dosar.instanta) }); }
  catch (e) { if (!(nou && nou.length)) throw e; }
  if (nou && nou.length) {
    for (const r of nou) {
      const v = (vechi || []).find(x => String(x.numar || '').trim().toLowerCase() === String(r.numar || '').trim().toLowerCase());
      if (v && Array.isArray(v.sedinte) && v.sedinte.length) r.sedinte = v.sedinte;
    }
    return nou;
  }
  return vechi;
}

// Dosar terminat cu cale de atac: cauta pe portalul nou aceeasi cauza la o ALTA instanta
// (numarul ramane acelasi; la instanta superioara poate apare cu sufix, ex. /a1).
// Cauta pe portalul nou: (a) aceeasi cauza la o ALTA instanta, (b) "Cai atac" completat la instanta dosarului.
async function verificaCsmTerminat(dos) {
  const gol = { gasit: false, alte: [], cai: [] };
  if (csmIndisponibil) return gol;
  const numar = String(dos.numar || '').trim().toLowerCase();
  if (!numar) return gol;
  let lista;
  try {
    lista = await csmPost('/Cautare/CautaDosare', { institutie_id: null, numarDosar: String(dos.numar).trim(), numeParte: '', dataStartDosar: null, dataStopDosar: null });
  } catch (e) {
    csmIndisponibil = true;
    console.error('Portal nou (CSM) indisponibil la verificarea apelului:', e.message);
    return gol;
  }
  if (!Array.isArray(lista)) return gol;
  const codInitial = detInst(dos.instanta);
  const potrivite = lista.filter(x => {
    const n = String(x.numarDosar || '').trim().toLowerCase();
    return n === numar || n.indexOf(numar + '/') === 0;
  });
  const out = { gasit: potrivite.length > 0, alte: [], cai: [] };
  for (const x of potrivite) {
    const nume = x.denumireInstitutie || '';
    if (!nume) continue;
    const cod = detInst(nume);
    const diferita = (cod && codInitial) ? cod !== codInitial : normTxt(nume).indexOf(normTxt(dos.instanta || '').slice(0,10)) === -1;
    if (diferita) { out.alte.push(nume); continue; }
    if (String(x.numarDosar || '').trim().toLowerCase() !== numar) continue;
    try {
      const det = await csmPost('/Dosar', { dosarId: String(x.dosarId), utilizatorId: null });
      out.cai = out.cai.concat(caiAtacCsm(det || {}));
    } catch (e) { console.error('Eroare citire cai atac ' + dos.numar + ':', e.message); }
  }
  return out;
}

function textCaleAtac(cale) {
  const m = { 'Apel': 'Apel declarat', 'Recurs': 'Recurs declarat', 'Contestatie': 'Contestatie declarata' };
  return m[cale] || 'Cale de atac declarata';
}

// Zile intregi de la o data (ISO) pana azi, pe ora Bucurestiului. Data lipsa = foarte mult (Infinity).
function zileDeLa(iso, azi) {
  if (!iso) return Infinity;
  const a = Date.parse(String(iso).slice(0, 10) + 'T00:00:00Z');
  const b = Date.parse(String(azi) + 'T00:00:00Z');
  if (isNaN(a) || isNaN(b)) return Infinity;
  return Math.round((b - a) / 86400000);
}

const APP_BASE_URL = 'https://radualexandroiu-tech.github.io/ajp-v2/';

async function sendPush(externalId, title, message, dosarId) {
  try {
    const url = APP_BASE_URL + (dosarId ? ('?dosar=' + dosarId) : '');
    // Nota: adresa corecta e api.onesignal.com (cea veche, onesignal.com/api/v1, e depreciata
    // si nu mai trimitea nimic, fara nicio eroare vizibila).
    const r = await fetch('https://api.onesignal.com/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Key ' + ONESIGNAL_API_KEY
      },
      body: JSON.stringify({
        app_id: ONESIGNAL_APP_ID,
        include_aliases: { external_id: [externalId] },
        target_channel: 'push',
        headings: { en: title },
        contents: { en: message },
        url: url
      })
    });
    const j = await r.json().catch(() => ({}));
    // Un id gol (sau raspuns non-200) inseamna ca OneSignal NU a trimis nimic - logam clar ca sa se vada in Vercel.
    if (!r.ok || !j.id) {
      console.error('Push NEtrimis catre ' + externalId + ' (status ' + r.status + '): ' + JSON.stringify(j));
      return false;
    }
    return true;
  } catch (e) { console.error('Eroare trimitere push:', e); return false; }
}

// Adauga o inregistrare in Jurnalul de sincronizari (acelasi format ca addJurnal() din index.html),
// pentru evenimentele descoperite automat de server (termen nou, solutie noua, apel detectat).
// Fara aceasta, aceste descoperiri aparaeau doar ca push/pastila, dar nu si in tab-ul Jurnal.
function pushJurnal(jurnal, tip, mesaj, dosarId, extra) {
  jurnal.unshift({
    id: Date.now() + Math.random(),
    tip: tip,
    mesaj: mesaj,
    dosarId: dosarId || null,
    extra: extra || null,
    ts: new Date().toISOString(),
    citit: false
  });
  if (jurnal.length > 100) jurnal.length = 100;
}

async function supaGet(path) {
  const r = await fetch(SUPABASE_URL + '/rest/v1/' + path, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_SERVICE_KEY
    }
  });
  return r.json();
}
async function supaPatch(userId, payload) {
  await fetch(SUPABASE_URL + '/rest/v1/stare_aplicatie?user_id=eq.' + userId, {
    method: 'PATCH',
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_SERVICE_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({ date: payload, updated_at: new Date().toISOString() })
  });
}

function oraBucuresti() {
  const now = new Date();
  const s = now.toLocaleString('en-US', { timeZone: 'Europe/Bucharest', hour: '2-digit', hour12: false });
  return parseInt(s);
}
function dataBucurestiStr() {
  const now = new Date();
  return now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Bucharest' }); // format YYYY-MM-DD
}
function dataBucurestiStrOffset(zile) {
  const now = new Date(Date.now() + zile * 86400000);
  return now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Bucharest' });
}

// Ruleaza cate 5 verificari simultan, in loc de una cate una, ca sa nu depaseasca limita de timp
async function ruleazaInLoturi(items, marimeLot, fn) {
  for (let i = 0; i < items.length; i += marimeLot) {
    const lot = items.slice(i, i + marimeLot);
    await Promise.all(lot.map(fn));
  }
}

module.exports = async function handler(req, res) {
  csmIndisponibil = false;
  try {
  // Protectie simpla - doar cine stie parola poate declansa functia
  if (CRON_SECRET && req.query.secret !== CRON_SECRET) {
    return res.status(401).json({ ok: false, eroare: 'Neautorizat' });
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !ONESIGNAL_APP_ID || !ONESIGNAL_API_KEY) {
    return res.status(200).json({ ok: false, eroare: 'Lipsesc variabile de mediu', detalii: {
      SUPABASE_URL: !!SUPABASE_URL, SUPABASE_SERVICE_KEY: !!SUPABASE_SERVICE_KEY,
      ONESIGNAL_APP_ID: !!ONESIGNAL_APP_ID, ONESIGNAL_API_KEY: !!ONESIGNAL_API_KEY
    }});
  }

  const ora = oraBucuresti();
  if (ora < 8 || ora >= 20) {
    return res.status(200).json({ ok: true, mesaj: 'In afara intervalului 08:00-20:00, nu se face nimic.' });
  }

  const rows = await supaGet('stare_aplicatie?select=user_id,date');
  if (!Array.isArray(rows)) {
    return res.status(200).json({ ok: false, eroare: 'Nu s-au putut citi datele din Supabase', detalii: rows });
  }

  const azi = dataBucurestiStr();
  let totalNotificari = 0;

  for (const row of rows) {
    const userId = row.user_id;
    const d = row.date || {};
    const dosare = d.dosare || [];
    const dosareLucru = d.dosareLucru || [];
    const termene = d.termene || [];
    const jurnal = d.jurnal || [];
    let schimbat = false;

    // --- 1. Verificare portal pentru termene/solutii noi (in loturi de 5, in paralel) ---
    const toate = dosare.concat(dosareLucru).filter(x => detInst(x.instanta));
    const now = new Date();

    await ruleazaInLoturi(toate, 8, async (dosar) => {
      try {
        const rezultate = await cautaDosarUnificat(dosar);
        if (!rezultate || !rezultate.length) return;
        // retinem linkul direct catre dosar pe portalul nou (daca dosarul a fost gasit acolo)
        const rLink = rezultate.find(x => x.linkCsm && String(x.numar || '').trim().toLowerCase() === String(dosar.numar || '').trim().toLowerCase());
        // linkul se completeaza singur doar daca e gol (un link scris de mana nu se inlocuieste)
        if (rLink && !dosar.linkCsm) { dosar.linkCsm = rLink.linkCsm; schimbat = true; }
        // "Cai atac" completat pe portalul nou la instanta dosarului
        const rCai = rezultate.find(x => x.linkCsm && Array.isArray(x.caiAtac) && x.caiAtac.length && String(x.numar || '').trim().toLowerCase() === String(dosar.numar || '').trim().toLowerCase());
        if (rCai) {
          const txtCai = textCaiAtac(rCai.caiAtac);
          if (dosar.caiAtacText !== txtCai) {
            dosar.caiAtacText = txtCai; dosar.caiAtacData = azi; schimbat = true; totalNotificari++;
            pushJurnal(jurnal, 'eroare', 'Cale de atac pe portal - ' + dosar.numar, dosar.id, txtCai);
            await sendPush(userId, '⚖️ Cale de atac declarata - ' + dosar.numar, txtCai, dosar.id);
          }
        }
        for (const r of rezultate) {
          const sedinte = r.sedinte || [];
          for (const s of sedinte) {
            const dt = isoToDT(s.data, s.ora);
            if (new Date(s.data) >= now) {
              const exista = termene.some(t => t.dosarId === dosar.id && t.dataOra === dt);
              if (!exista) {
                termene.push({ id: Date.now() + Math.random(), dosarId: dosar.id, dataOra: dt, tip: 'judecata', notite: s.complet ? 'Complet: ' + s.complet : '', sursa: 'portal.just.ro', gasitLa: azi });
                schimbat = true;
                totalNotificari++;
                pushJurnal(jurnal, 'termen-nou', 'Termen nou - ' + dosar.numar, dosar.id, fmtPortal(s.data) + (s.ora ? ' ora ' + s.ora : ''));
                await sendPush(userId, '📅 Termen nou - ' + dosar.numar, fmtPortal(s.data) + (s.ora ? ' ora ' + s.ora : '') + (s.complet ? ' - ' + s.complet : ''), dosar.id);
              }
            } else if (s.solutieSumar || s.solutie) {
              const dtS = isoToDT(s.data, s.ora);
              const idx = termene.findIndex(t => t.dosarId === dosar.id && t.dataOra === dtS && !t.solutie);
              if (idx !== -1) {
                const sol = s.solutieSumar || s.solutie;
                termene[idx].solutie = sol;
                termene[idx].solutieGasitaLa = azi;
                schimbat = true;
                totalNotificari++;
                pushJurnal(jurnal, 'solutie', 'Solutie noua - ' + dosar.numar, dosar.id, sol);
                await sendPush(userId, '📋 Solutie noua - ' + dosar.numar, sol, dosar.id);
              }
            }
          }
        }
      } catch (e) {
        console.error('Eroare verificare dosar ' + dosar.numar + ':', e.message);
      }
    });

    // --- 2. Rezumat de dimineata (o singura data pe zi, la PRIMA rulare din ziua respectiva) ---
    // Nota: nu mai depindem de o fereastra stricta 08-10, ca sa nu se piarda rezumatul
    // daca programarea cron (la cateva ore) nu nimereste exact acel interval. Oricum
    // intreaga functie ruleaza doar intre 08:00-20:00, deci prima rulare a zilei e suficient de devreme.
    if (d.lastSummaryDate !== azi) {
      const today0 = new Date(); today0.setHours(0,0,0,0);
      const tomorrow0 = new Date(today0.getTime() + 86400000);
      const dosareUP = d.dosareUP || [];
      const todosArr = d.todos || [];
      const maine = dataBucurestiStrOffset(1);

      const termeneAzi = termene.filter(t => { const td = new Date(t.dataOra); return td >= today0 && td < tomorrow0; });
      const termeneMaine = termene.filter(t => { const td = new Date(t.dataOra); return td >= tomorrow0 && td < new Date(tomorrow0.getTime()+86400000); });
      if (termeneAzi.length) {
        await sendPush(userId, '📅 ' + (termeneAzi.length===1?'Termen AZI':termeneAzi.length+' termene AZI'), termeneAzi.map(t => { const dos = toate.find(x=>x.id===t.dosarId); return dos ? dos.numar : 'dosar'; }).join(', '), termeneAzi.length===1 ? termeneAzi[0].dosarId : null);
        totalNotificari++;
      }
      if (termeneMaine.length) {
        await sendPush(userId, '⏰ ' + (termeneMaine.length===1?'Termen MAINE':termeneMaine.length+' termene MAINE'), termeneMaine.map(t => { const dos = toate.find(x=>x.id===t.dosarId); return dos ? dos.numar : 'dosar'; }).join(', '), termeneMaine.length===1 ? termeneMaine[0].dosarId : null);
        totalNotificari++;
      }

      // --- Task-uri urgente din To-Do cu termen limita azi/maine (nu si cele de tip "concediu") ---
      const todosAzi = todosArr.filter(t => !t.completed && t.prioritate !== 'concediu' && t.dataLimita && t.dataLimita.indexOf(azi) === 0);
      const todosMaine = todosArr.filter(t => !t.completed && t.prioritate !== 'concediu' && t.dataLimita && t.dataLimita.indexOf(maine) === 0);
      if (todosAzi.length) {
        await sendPush(userId, '📝 ' + (todosAzi.length===1?'Task urgent AZI':todosAzi.length+' task-uri urgente AZI'), todosAzi.map(t => t.titlu).join(', '));
        totalNotificari++;
      }
      if (todosMaine.length) {
        await sendPush(userId, '📝 ' + (todosMaine.length===1?'Task urgent MAINE':todosMaine.length+' task-uri urgente MAINE'), todosMaine.map(t => t.titlu).join(', '));
        totalNotificari++;
      }

      // --- Audieri UP azi/maine ---
      const auAzi = dosareUP.filter(u => u.dataAudiere === azi);
      const auMaine = dosareUP.filter(u => u.dataAudiere === maine);
      if (auAzi.length) {
        await sendPush(userId, '🔍 ' + (auAzi.length===1?'Audiere UP AZI':auAzi.length+' audieri UP AZI'), auAzi.map(u => u.numar).join(', '), auAzi.length===1 ? auAzi[0].id : null);
        totalNotificari++;
      }
      if (auMaine.length) {
        await sendPush(userId, '🔍 ' + (auMaine.length===1?'Audiere UP MAINE':auMaine.length+' audieri UP MAINE'), auMaine.map(u => u.numar).join(', '), auMaine.length===1 ? auMaine[0].id : null);
        totalNotificari++;
      }

      d.lastSummaryDate = azi;
      schimbat = true;
    }

    // --- 3. Verificare apel/recurs/contestatie pe dosare terminate ---
    // Se verifica la 2 saptamani: dosarele terminate in ultimele 90 de zile + cele cu cale de atac aleasa
    // (acestea fara limita de timp, pana se gaseste apelul). Se cauta (a) "Cai atac" completat pe portal
    // si (b) aceeasi cauza la alta instanta (numarul ramane acelasi, uneori cu sufix /a1).
    const dosareTerminate = d.dosareTerminate || [];
    const candidatiApel = dosareTerminate.filter(x => {
      if (x.apelDetectat || x.isUP || !detInst(x.instanta)) return false;
      const cuCale = x.caleAtac && x.caleAtac !== 'Niciuna';
      if (!cuCale && zileDeLa(x.dataTerminare, azi) > 90) return false;
      return zileDeLa(x.ultimaVerificareApel, azi) >= 14;
    });
    for (const dos of candidatiApel) {
      try {
        const csm = await verificaCsmTerminat(dos);
        let alte = csm.alte.map(nume => ({ institutie: nume }));
        let cai = csm.cai;
        if (!alte.length) {
          const vechi = await apeleazaPortal({ metoda: 'CautareDosare', numarDosar: dos.numar, institutie: null });
          for (const r of (vechi || [])) {
            const gasitInst = r.institutie || '';
            if (gasitInst && normTxt(gasitInst).indexOf(normTxt(dos.instanta || '').slice(0,10)) === -1) alte.push({ institutie: gasitInst });
            else if (gasitInst && Array.isArray(r.caiAtac) && r.caiAtac.length && !cai.length) cai = caiAtacCsm({ caiAtac: r.caiAtac });
          }
        }
        dos.ultimaVerificareApel = azi;
        schimbat = true;
        if (cai.length) {
          const txtCai = textCaiAtac(cai);
          if (dos.caiAtacText !== txtCai) {
            dos.caiAtacText = txtCai; dos.caiAtacData = azi;
            totalNotificari++;
            pushJurnal(jurnal, 'eroare', 'Cale de atac pe portal - ' + dos.numar, dos.id, txtCai);
            await sendPush(userId, '⚖️ Cale de atac declarata - ' + dos.numar, txtCai, dos.id);
          }
        }
        if (alte.length) {
          const gasitInst = alte[0].institutie;
          dos.apelDetectat = true;
          dos.apelInstanta = gasitInst;
          totalNotificari++;
          const txt = textCaleAtac(dos.caleAtac);
          pushJurnal(jurnal, 'eroare', txt + ' - ' + dos.numar + ' se afla acum la ' + gasitInst, dos.id, null);
          await sendPush(userId, '⚖️ ' + txt, dos.numar + ' se afla acum la ' + gasitInst, dos.id);
        }
      } catch (e) {
        console.error('Eroare verificare apel ' + dos.numar + ':', e.message);
      }
    }

    // --- 4. Memento termen de apel/recurs/contestatie (data-limita introdusa in aplicatie) ---
    // Se trimite o data pentru fiecare prag: 7, 3, 1 zile si in ultima zi. Se opreste daca apelul
    // s-a declarat deja (gasit pe portal).
    for (const dos of dosareTerminate) {
      if (!dos.dataLimitaCaleAtac || dos.apelDetectat || dos.caiAtacText) continue;
      const ramase = -zileDeLa(dos.dataLimitaCaleAtac, azi);
      if (!isFinite(ramase) || ramase < 0) continue;
      const praguri = [7, 3, 1, 0];
      const trimise = Array.isArray(dos.memoCaleAtac) ? dos.memoCaleAtac : [];
      if (!praguri.some(p => ramase <= p && !trimise.includes(p))) continue;
      dos.memoCaleAtac = trimise.concat(praguri.filter(p => p >= ramase && !trimise.includes(p)));
      schimbat = true;
      totalNotificari++;
      const cale = (dos.caleAtac && dos.caleAtac !== 'Niciuna') ? dos.caleAtac.toLowerCase() : 'cale de atac';
      const mesaj = ramase === 0 ? 'Azi expira termenul pentru ' + cale + ' - ' + dos.numar
        : 'Mai sunt ' + ramase + (ramase === 1 ? ' zi' : ' zile') + ' pana la termenul pentru ' + cale + ' - ' + dos.numar;
      pushJurnal(jurnal, 'eroare', mesaj, dos.id, 'Ultima zi: ' + fmtPortal(dos.dataLimitaCaleAtac));
      await sendPush(userId, '⏰ Termen ' + cale, mesaj, dos.id);
    }

    if (schimbat) {
      d.termene = termene;
      d.dosareTerminate = dosareTerminate;
      d.jurnal = jurnal;
      await supaPatch(userId, d);
    }
  }

  return res.status(200).json({ ok: true, useriVerificati: rows.length, notificariTrimise: totalNotificari });
  } catch (e) {
    return res.status(200).json({ ok: false, eroare: e.message, stack: e.stack });
  }
};

// Trebuie pus DUPA module.exports = handler, altfel este suprascris
module.exports.config = { maxDuration: 60 };
