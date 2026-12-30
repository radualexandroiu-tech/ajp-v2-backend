// ================================================================
// AJP - Cautare dosar UNIFICATA: portal nou (ECRIS V, portal.csm1909.ro) + portal.just.ro
// Folosita de aplicatie (index.html) pentru cautarea/sincronizarea facuta din browser.
// Portalul nou accepta conexiuni doar din Europa, de aceea functia ruleaza in Frankfurt (vercel.json).
// Ordine: intai portalul nou; daca nu gaseste dosarul (instanta nemigrata) sau nu raspunde,
// raspunde portal.just.ro, ca pana acum. La cautarea fara instanta (verificare apel) se combina ambele.
// ================================================================

const PORTAL_VECHI_URL = 'https://ajp-backend.vercel.app/api/portal';
const CSM_BASE = 'https://portal-be.csm1909.ro/api';
const ORIGINI_PERMISE = ['https://radualexandroiu-tech.github.io'];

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

function termenDinSolutie(txt) {
  const m = /T:\s*(\d{2})\.(\d{2})\.(\d{4})(?:\s*,?\s*ora\s*(\d{1,2}):(\d{2}))?/i.exec(txt || '');
  if (!m) return null;
  return { data: m[3] + '-' + m[2] + '-' + m[1], ora: m[4] ? String(m[4]).padStart(2,'0') + ':' + m[5] : null };
}

function sedinteCsm(det) {
  const sedinte = (det.sedinte || []).map(s => ({
    data: s.dataSedinta,
    ora: s.oraEstimata ? String(s.oraEstimata).slice(0,5) : null,
    complet: s.complet || '',
    solutieSumar: s.solutiePeScurt || ''
  })).filter(s => s.data);
  for (const s of sedinte.slice()) {
    const t = termenDinSolutie(s.solutieSumar);
    if (!t) continue;
    const exista = sedinte.find(x => String(x.data).slice(0,10) === t.data);
    if (exista) { if (!exista.solutieSumar && t.ora) exista.ora = t.ora; }
    else sedinte.push({ data: t.data + 'T00:00:00', ora: t.ora, complet: s.complet, solutieSumar: '' });
  }
  return sedinte;
}

// "Cai atac" de pe portalul nou: lista goala daca scrie "Nu exista informatii"
function caiAtacCsm(det) {
  const v = det && det.caiAtac;
  const plin = x => x !== null && x !== undefined && String(x).trim() !== '' && !/^nu exista/i.test(normTxt(String(x)).trim());
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(e => (e && typeof e === 'object') ? Object.values(e).some(plin) : plin(e)).slice(0, 10);
  if (typeof v === 'object') return Object.values(v).some(plin) ? [v] : [];
  return plin(v) ? [{ text: String(v) }] : [];
}

// Cauta pe portalul nou si returneaza dosarele in aceeasi forma ca portal.just.ro
async function cautaCsm(numarDosar, numeParte, codInstitutie) {
  const numar = String(numarDosar || '').trim();
  const nr = numar.toLowerCase();
  const lista = await csmPost('/Cautare/CautaDosare', { institutie_id: null, numarDosar: numar, numeParte: String(numeParte || '').trim(), dataStartDosar: null, dataStopDosar: null });
  if (!Array.isArray(lista)) return [];
  let potrivite = lista.filter(x => {
    if (codInstitutie && detInst(x.denumireInstitutie) !== codInstitutie) return false;
    if (nr) { const n = String(x.numarDosar || '').trim().toLowerCase(); return n === nr || n.indexOf(nr + '/') === 0; }
    return true;
  }).slice(0, 10);
  const rezultate = [];
  for (const g of potrivite) {
    const det = await csmPost('/Dosar', { dosarId: String(g.dosarId), utilizatorId: null });
    rezultate.push({
      dosarId: String(g.dosarId),
      linkCsm: 'https://portal.csm1909.ro/dosar/' + String(g.dosarId),
      numar: String(g.numarDosar || '').trim(),
      institutie: g.denumireInstitutie || '',
      stadiuProcesual: (det && det.denumireStadiuProcesual) || g.stadiuProcesual || '',
      obiect: (det && det.obiectDosar) || g.obiectDosar || '',
      parti: ((det && det.parti) || []).map(p => ({ nume: p.numeParte, calitateParte: p.calitateParte })),
      sedinte: sedinteCsm(det || {}),
      caiAtac: caiAtacCsm(det || {})
    });
  }
  return rezultate;
}

async function cautaVechi(body) {
  const r = await fetch(PORTAL_VECHI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  if (!j.ok) throw new Error(j.eroare || 'Eroare server portal');
  return j.result || [];
}

function seteazaCors(req, res) {
  const origin = req.headers && req.headers.origin;
  if (origin && ORIGINI_PERMISE.indexOf(origin) !== -1) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function handler(req, res) {
  seteazaCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ ok: true, mesaj: 'Cautare unificata AJP (portal nou CSM + portal.just.ro) - functioneaza.' });
  if (req.method !== 'POST') return res.status(405).json({ ok: false, eroare: 'Metoda nepermisa' });
  try {
    const body = req.body || {};
    // Orice alta metoda decat cautarea de dosare merge neschimbat la portalul vechi
    if (body.metoda !== 'CautareDosare') {
      return res.status(200).json({ ok: true, result: await cautaVechi(body), sursa: 'portal.just.ro' });
    }
    const cod = body.institutie || null;
    let nou = null, eroareNou = null;
    try { nou = await cautaCsm(body.numarDosar, body.numeParte, cod); }
    catch (e) { eroareNou = e.message; console.error('Portal nou (CSM) indisponibil:', e.message); }

    const areSedinte = nou && nou.some(r => r.sedinte.length);
    if (cod && areSedinte) {
      return res.status(200).json({ ok: true, result: nou, sursa: 'portal.csm1909.ro' });
    }
    // Dosar gasit pe portalul nou, dar fara sedinte inca (dosar nou): ramane pe portalul nou,
    // iar linkul se pastreaza. Se intreaba si portalul vechi doar pentru sedinte, daca are.
    if (cod && nou && nou.length) {
      let vechiS = [];
      try { vechiS = await cautaVechi(body); } catch (e) { /* ramane doar portalul nou */ }
      let foloseste = false;
      for (const r of nou) {
        const v = vechiS.find(x => String(x.numar || '').trim().toLowerCase() === String(r.numar || '').trim().toLowerCase());
        if (v && Array.isArray(v.sedinte) && v.sedinte.length) { r.sedinte = v.sedinte; foloseste = true; }
      }
      return res.status(200).json({ ok: true, result: nou, sursa: foloseste ? 'portal.csm1909.ro + portal.just.ro' : 'portal.csm1909.ro' });
    }
    // Fara instanta (verificare apel): se combina ambele portaluri
    // Cu instanta, dar nimic util pe portalul nou: se foloseste portalul vechi
    let vechi = [], eroareVeche = null;
    try { vechi = await cautaVechi(body); } catch (e) { eroareVeche = e.message; }
    if (!cod && nou && nou.length) {
      return res.status(200).json({ ok: true, result: nou.concat(vechi), sursa: vechi.length ? 'portal.csm1909.ro + portal.just.ro' : 'portal.csm1909.ro' });
    }
    if (eroareVeche && !(nou && nou.length)) {
      return res.status(200).json({ ok: false, eroare: eroareVeche + (eroareNou ? ' (portalul nou: ' + eroareNou + ')' : '') });
    }
    return res.status(200).json({ ok: true, result: vechi.length ? vechi : (nou || []), sursa: vechi.length ? 'portal.just.ro' : (nou && nou.length ? 'portal.csm1909.ro' : 'portal.just.ro') });
  } catch (e) {
    return res.status(200).json({ ok: false, eroare: e.message });
  }
}

module.exports = handler;
// Trebuie pus DUPA module.exports = handler, altfel este suprascris
module.exports.config = { maxDuration: 30 };
