/* NaattuNanma Kakkanad Organic Farmers' Market PWA */
const DEMO_MESSAGE = `*നാട്ടുനന്മ - ജൈവകർഷകരുടെ നാട്ടുചന്ത*
*NaattuNanma - Organic farmers’ Market*
*06-12-2026*
*8:00AM to 11:00AM*
M.A.A.M Govt. LP School, Kakkanad, Kochi.

*Farmer wise list of items:*

1. *Hariram*
9961440644
മുരിങ്ങ ഇല - 1 കെട്ട്
പൊന്നങ്കണ്ണി ചീര - 1 കെട്ട്
കോവയ്ക്ക - 250 gm
കറിവേപ്പില - 1 കെട്ട്
Money Plant - 3 nos
ചക്കിൽ ആട്ടിയ വെളിച്ചെണ്ണ - 25 litres

2. *Libin Jose*
8714500513
Vegetables :
Ponnagani cheera -
Sarvasuganthi -
Pindi -4
Cheera chembe -
Fruits:
Robusta -
Palenkodan -
Dairy :
Vechur cow curd -
Free range chicken eggs -10.

3. *Sainty Antony* 8590043910
Mushroom 30 pkts
Milk
Curd 25
Turmeric powder 10 pkts
Mushroom curry 10 pkts

4. *Joji Xavier*
9847957242
ഞാലിപ്പൂവൻ പഴം 3 kg
കുമ്പളങ്ങ 2
വേപ്പില 5 കെട്ട്
മുരിങ്ങയില 5 കെട്ട്
ചേന 1
കുരുമുളക് 250 ഗ്രാം

5. *Sanjeev*
*not taking any orders for tmrow 6/12/26*
Green papaya - 4
Mathan leaves -4
Venda-4 kg
Kappa - 10 kg
Chena - 4 pieces
Kanthari-300gms

10. *Natural Ayurvedic Herbal Products*
Irfan 8848942962
ABC Lehyam half kg - 500
Hair Oil 100ml - 400
Black Oil 100ml - 500
Nannari Surbat 1 ltr 400 rs

14. *Arunima N Sankar*
*No pre-booking*
Palayam kodan - 5kg
Redlady papaya - 8N
Salad cucumber - 10 kg

*Customers are humbly requested NOT TO ENTER the market place before 8 AM*
*Pre ordered customers are requested to collect their orders after 9 am*`;

const CATEGORIES = [
  'Vegetables & others',
  'Leafy greens',
  'Fruits',
  'Dairy & oils',
  'Prepared foods',
  'Seedlings & seeds'
];


const STANDARD_DICT = [
  [/മുരിങ്ങ\s*ഇല|മുരിങ്ങയില|muringa\s*ila|drumstick\s*leav/i, 'Drumstick Leaves (Muringa Ila)'],
  [/പൊന്നങ്കണ്ണി\s*ചീര|ponnagani\s*cheera|ponnanganni/i, 'Ponnanganni Spinach (Cheera)'],
  [/സാമ്പാർ\s*ചീര|sambar\s*cheera/i, 'Sambar Spinach (Sambar Cheera)'],
  [/വേലി\s*ചീര|veli\s*cheera/i, 'Veli Spinach (Veli Cheera)'],
  [/ചീര\s*ചേമ്പ്|cheera\s*chemb[eu]/i, 'Colocasia / Spinach Yam (Cheera Chembu)'],
  [/കറിവേപ്പില|വേപ്പില|curry\s*leav/i, 'Curry Leaves (Kariveppila)'],
  [/കോവയ്ക്ക|kovakka|ivy\s*gourd/i, 'Ivy Gourd (Kovakka)'],
  [/ചക്കിൽ\s*ആട്ടിയ\s*വെളിച്ചെണ്ണ|rotory\s*cold\s*pressed\s*coconut\s*oil|cold\s*pressed\s*coconut\s*oil/i, 'Cold-Pressed Coconut Oil'],
  [/തലയിൽ\s*തേക്കാൻ|hair\s*oil/i, 'Herbal Hair Oil'],
  [/black\s*oil/i, 'Black Herbal Oil'],
  [/ഞാലിപ്പൂവൻ|njalipoovan/i, 'Njalipoovan Banana'],
  [/palenkodan|palayam\s*kodan/i, 'Palayankodan Banana'],
  [/robusta/i, 'Robusta Banana'],
  [/കുമ്പളങ്ങ|കുമ്പളം|kumbalam|kumbalanga|ash\s*gourd/i, 'Ash Gourd (Kumbalanga)'],
  [/mathan\s*leav/i, 'Pumpkin Leaves (Mathan Ila)'],
  [/mathan|മത്തൻ/i, 'Pumpkin (Mathan)'],
  [/churakka|bottle\s*gourd/i, 'Bottle Gourd (Churakka)'],
  [/ചേന|chena|elephant\s*foot\s*yam/i, 'Elephant Foot Yam (Chena)'],
  [/കുരുമുളക്|pepper/i, 'Black Pepper (Kurumulaku)'],
  [/കാന്താരി|kanthari/i, "Bird's Eye Chilli (Kanthari)"],
  [/venda|okra|lady.?s\s*finger/i, "Lady's Finger / Okra (Venda)"],
  [/kappa|tapioca/i, 'Tapioca (Kappa)'],
  [/pindi|പിണ്ടി/i, 'Banana Stem (Pindi)'],
  [/erumpan\s*puli|irumban\s*puli/i, 'Bilimbi (Irumban Puli)'],
  [/sarvasuganthi|allspice/i, 'Allspice Leaves (Sarvasuganthi)'],
  [/kaadamutta|quail\s*egg/i, 'Quail Eggs (Kaadamutta)'],
  [/free\s*range\s*chicken\s*egg/i, 'Free-Range Chicken Eggs'],
  [/vechur\s*cow\s*curd/i, 'Vechur Cow Curd'],
  [/raw\s*papaya|green\s*papaya|pappaya\s*raw/i, 'Raw Papaya'],
  [/redlady\s*papaya/i, 'Red Lady Papaya'],
  [/pappaya|papaya/i, 'Papaya'],
  [/salad\s*cucumber/i, 'Salad Cucumber'],
  [/cucumber/i, 'Cucumber'],
  [/brinjal/i, 'Brinjal (Vazhuthananga)'],
  [/nannari\s*surbat/i, 'Nannari Sarbath'],
  [/abc\s*lehyam/i, 'ABC Lehyam'],
  [/turmeric\s*powder/i, 'Turmeric Powder'],
  [/mushroom\s*curry/i, 'Mushroom Curry'],
  [/^mushroom$/i, 'Fresh Mushroom'],
  [/butter\s*milk/i, 'Buttermilk (Sambharam)'],
  [/^curd$/i, 'Farm Curd'],
  [/^milk$/i, 'Fresh Farm Milk'],
  [/^ghee$/i, 'Pure Desi Ghee'],
  [/^paneer$/i, 'Fresh Paneer'],
  [/^butter$/i, 'Farm Butter']
];

function standardizeItemName(rawName) {
  const clean = String(rawName || '').trim();
  for (const [re, std] of STANDARD_DICT) {
    if (re.test(clean)) return std;
  }
  return clean.replace(/\s+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
}

function t(key) {
  const dict = (typeof I18N !== 'undefined' && I18N[state.lang]) || (typeof I18N !== 'undefined' && I18N.en) || {};
  return dict[key] || (typeof I18N !== 'undefined' && I18N.en && I18N.en[key]) || key;
}

function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (k) el.textContent = t(k);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const k = el.getAttribute('data-i18n-ph');
    if (k) el.placeholder = t(k);
  });
  if ($('langSelect')) $('langSelect').value = state.lang || 'en';
}

const STORAGE_KEY = 'naattunanma-state-v2';

let state = {
  lang: 'en',
  role: 'customer',
  orgTab: 'products',
  orgFilter: 'all',
  custCategory: 'All',
  approved: false,
  approvedAt: '',
  market: {
    name: 'NaattuNanma – Organic Farmers’ Market',
    date: '06-12-2026',
    time: '8:00 AM – 11:00 AM',
    place: 'M.A.A.M Govt. LP School, Kakkanad, Kochi'
  },
  raw: DEMO_MESSAGE,
  farmers: [],
  items: [],
  corrections: [],
  gaps: [],
  cart: {},       // { itemId: qty }
  orders: [],     // [{ id, createdAt, customerName, customerPhone, farmerName, farmerPhone, items:[{id,name,qty,unit,price}], status:'Pending'|'Acknowledged'|'Out of Stock', note }]
  syncUrl: ''
};

let chatAnnouncements = []; // Detected weekly announcements from uploaded .txt
let historyIndex = { phones: {}, prices: {} }; // Cross-week knowledge base
let deferredInstall = null;

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const normKey = s => String(s || '').toLowerCase().replace(/[\s\-_.*•()]/g, '').trim();

function cleanLine(s) {
  return String(s || '').replace(/^[-•*\s]+|[*\s]+$/g, '').trim();
}

function classifyCategory(name) {
  const x = name.toLowerCase();
  if (/cheera|leaf|leaves|ila|keerai|greens|ചീര|ഇല|വേപ്പില|കറിവേപ്പില|മുരിങ്ങ/.test(x)) return 'Leafy greens';
  if (/pazham|banana|papaya|pappaya|fruit|mango|passion|robusta|palayam|palen|nendran|പഴം|പപ്പായ|മാങ്ങ/.test(x)) return 'Fruits';
  if (/oil|enna|ghee|butter|milk|curd|paneer|egg|mutta|വെളിച്ചെണ്ണ|നെയ്യ്|പാൽ|തൈര്|മുട്ട/.test(x)) return 'Dairy & oils';
  if (/powder|pickle|jam|squash|cake|vada|appam|chips|snack|henna|lehyam|biscuit|laddu|podi|masala|soap|surbat|അച്ചാർ|പൊടി|ലേഹ്യം/.test(x)) return 'Prepared foods';
  if (/seed|seedling|plant|thail|sapling|വിത്ത്|തൈ/.test(x)) return 'Seedlings & seeds';
  return 'Vegetables & others';
}

const UNIT_MAP = {
  kgs: 'kg', kilo: 'kg', kg: 'kg', 'കിലോ': 'kg', 'കിലോഗ്രാം': 'kg',
  gm: 'g', gms: 'g', g: 'g', gram: 'g', grams: 'g', 'ഗ്രാം': 'g', 'ഗ్రామം': 'g',
  litre: 'L', litres: 'L', ltr: 'L', ltrs: 'L', ltrl: 'L', l: 'L', ml: 'ml',
  pkt: 'packet', pkts: 'packet', packet: 'packet', packets: 'packet',
  bottle: 'bottle', bottles: 'bottle',
  bunch: 'bunch', bunches: 'bunch', 'കെട്ട്': 'bunch', 'കുല': 'bunch',
  nos: 'nos', no: 'nos', n: 'nos',
  piece: 'pcs', pieces: 'pcs', pcs: 'pcs', pc: 'pcs',
  box: 'box', boxes: 'box'
};

function parseQtyAndPrice(rawLine) {
  const corrections = [];
  // Strip trailing periods/commas left by WhatsApp authors (e.g. "-10.")
  let line = rawLine.replace(/[.,;]+$/, '').trim();
  let price = '';
  let qty = '';
  let unit = '';

  // 1. Explicit currency prices: ₹60/-, ₹ 90, rs 400, 400 rs, Rs.200
  let pm = line.match(/(?:₹|rs\.?)\s*(\d+(?:\.\d+)?)\s*(?:\/-)?/i)
        || line.match(/\b(\d+(?:\.\d+)?)\s*(?:rs\.?|\/-)\b/i);
  if (pm) {
    price = pm[1];
    line = (line.slice(0, pm.index) + ' ' + line.slice(pm.index + pm[0].length)).trim();
  } else {
    // Check for price only when separated by dash AND preceded by a unit or "half kg - 500"
    const dashNum = line.match(/[-–]\s*(\d+(?:\.\d+)?)\s*$/);
    if (dashNum) {
      const before = line.slice(0, dashNum.index).trim();
      const hasUnitBefore = /\b(kg|kgs|gm|gms|g|ml|ltr|litre|litres|half\s*kg|pkts?|packets?|bottles?|bunch)\b/i.test(before);
      const val = parseFloat(dashNum[1]);
      // Only treat trailing "- N" as price if a pack/weight unit was already specified (e.g. "Hair Oil 100ml - 400") or N >= 30 with unit
      if (hasUnitBefore && val >= 20) {
        price = dashNum[1];
        line = before;
      } else {
        corrections.push(`Kept "${dashNum[1]}" as quantity (not ₹ price)`);
      }
    }
  }

  // 2. Handle "half kg" / ".500 ml"
  if (/\bhalf\s*kg\b/i.test(line)) {
    qty = '500';
    unit = 'g';
    line = line.replace(/\bhalf\s*kg\b/i, '').trim();
    corrections.push('Normalized "half kg" → 500 g');
  } else {
    // Match quantity + optional unit at end (with or without separator -, :, space)
    const qm = line.match(/(?:[-–:]\s*)?(\.?\d+(?:\.\d+)?)\s*(kg|kgs|kilo|gm|gms|grams?|g|ഗ്രാം|കിലോ|കിലോഗ്രാം|litres?|ltrl|ltrs?|ltr|l|ml|pkts?|packets?|bottles?|bunches|bunch|കെട്ട്|കുല|nos?|pieces?|pcs?|pc|boxes?|box|n)?\s*$/i);
    if (qm) {
      qty = qm[1].startsWith('.') ? '0' + qm[1] : qm[1];
      const rawUnit = (qm[2] || '').toLowerCase();
      if (rawUnit) {
        unit = UNIT_MAP[rawUnit] || rawUnit;
        if (unit !== rawUnit) corrections.push(`Unit "${qm[2]}" → ${unit}`);
      }
      line = line.slice(0, qm.index).trim();
    }
  }

  const name = line.replace(/\s*[-–:]+\s*$/, '').trim();
  return { name, qty, unit, price, corrections };
}

/* Split WhatsApp .txt export into individual messages */
function splitWhatsAppMessages(text) {
  const lines = text.split(/\r?\n/);
  const msgStart = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*\d{1,2}:\d{2}(?:\s*[ap]m)?\s*-\s*([^:]+):\s*(.*)$/i;
  const sysStart = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*\d{1,2}:\d{2}(?:\s*[ap]m)?\s*-\s*(.*)$/i;
  const msgs = [];
  let cur = null;

  for (const raw of lines) {
    const m = raw.match(msgStart);
    if (m) {
      if (cur) msgs.push(cur);
      cur = { date: m[1], sender: m[2].trim(), body: m[3] };
    } else if (sysStart.test(raw)) {
      if (cur) { msgs.push(cur); cur = null; }
    } else if (cur) {
      cur.body += '\n' + raw;
    }
  }
  if (cur) msgs.push(cur);
  return msgs;
}

function extractMarketHeader(body) {
  const dateM = body.match(/\*?(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\*?/);
  const timeM = body.match(/(\d{1,2}:\d{2}\s*[AP]M\s*(?:to|-|–)\s*\d{1,2}:\d{2}\s*[AP]M)/i);
  const lines = body.split(/\r?\n/).map(cleanLine);
  const venueLine = lines.find(l => /school|kakkanad|kochi/i.test(l)) || 'M.A.A.M Govt. LP School, Kakkanad, Kochi';
  return {
    date: dateM ? dateM[1] : '',
    time: timeM ? timeM[1] : '8:00 AM – 11:00 AM',
    place: venueLine.replace(/\.$/, '')
  };
}

/* Core parser for a single market announcement */
function parseAnnouncement(raw, useHistory = true) {
  const lines = raw.split(/\r?\n/);
  const farmers = [];
  const items = [];
  const corrections = [];
  const gaps = [];
  let curFarmer = null;
  let lastQtyUnit = { qty: '', unit: '' };
  let itemId = 0;

  for (const rawLine of lines) {
    const t = cleanLine(rawLine);
    if (!t) continue;

    // Skip announcement header/footer noise
    if (/^(നാട്ടുനന്മ|naattunanma|farmer wise list|customers are humbly|pre ordered customers|eat healthy|and several other|m\.a\.a\.m|\d{1,2}[-/]\d{1,2}[-/]\d{4}|\d{1,2}:\d{2}\s*[ap]m)/i.test(t)) {
      continue;
    }
    if (/^0?\d{10}\s*,\s*0?\d{10}$/.test(t)) continue; // Organizer header phones

    // Check numbered heading: could be a Farmer ("1. *Hariram*") OR a nested sub-item ("1. Nadan sarkara 10kg")
    const numMatch = rawLine.trim().match(/^\d+\s*[.)]\s*(.+)$/);
    if (numMatch) {
      const candidateRaw = numMatch[1].trim();
      const hasBold = /\*[^*]+\*/.test(candidateRaw);
      const looksLikeProduct = /\b(\d+\s*(kg|kgs|gm|gms|g|ml|ltr|pkts?|bottles?|rs)|₹|\(customers can)\b/i.test(candidateRaw);

      if (hasBold || !looksLikeProduct) {
        let namePart = candidateRaw.replace(/\*/g, '').trim();
        let phone = '';
        const inlinePhone = namePart.match(/(?:\+91[- ]?)?\b0?([6-9]\d{9})\b/);
        if (inlinePhone) {
          phone = inlinePhone[1];
          namePart = namePart.replace(inlinePhone[0], '').trim();
          corrections.push({ type: 'phone-split', text: `Separated inline phone ${phone} from farmer "${namePart}"` });
        }
        const status = /no pre|not taking any orders/i.test(namePart) ? 'No pre-booking' : 'Open';
        curFarmer = { name: namePart, phone, status, inferredPhoneFrom: '' };
        farmers.push(curFarmer);
        lastQtyUnit = { qty: '', unit: '' };
        continue;
      }
      // Otherwise fall through and parse as an item under curFarmer!
    }

    if (!curFarmer) continue;

    // Booking status line
    if (/no pre[- ]?book|not taking any (pre\s*)?orders/i.test(t)) {
      curFarmer.status = 'No pre-booking';
      continue;
    }

    // Phone line (or "Irfan 8848942962" / "Nubr 8848942962")
    const phMatch = t.match(/(?:\+91[- ]?)?\b0?([6-9]\d{9})\b/);
    if (phMatch && t.replace(phMatch[0], '').trim().length < 22) {
      curFarmer.phone = phMatch[1];
      continue;
    }

    // Section subheaders like "Vegetables :", "Fruits:", "Dairy :"
    if (/^(vegetables|fruits|dairy|pickles|other items|പച്ചക്കറി|തൈകൾ|പച്ചക്കറി വിത്തുകൾ)\s*:?$/i.test(t)) {
      continue;
    }
    if (t.length > 110) continue;

    // Handle ditto marks like: Black Oil "  "  "  - 500
    let workingLine = t.replace(/^\d+\s*[.)]\s*/, '').trim();
    let dittoApplied = false;
    if (/["“”]{2,}/.test(workingLine) && (lastQtyUnit.qty || lastQtyUnit.unit)) {
      workingLine = workingLine.replace(/(?:["“”]\s*)+/g, `${lastQtyUnit.qty}${lastQtyUnit.unit} `);
      dittoApplied = true;
    }

    const parsed = parseQtyAndPrice(workingLine);
    if (!parsed.name || /^(farmer|phone|whats ?up)$/i.test(parsed.name)) continue;

    if (parsed.qty || parsed.unit) {
      lastQtyUnit = { qty: parsed.qty, unit: parsed.unit };
    }

    const itemCorrections = [...parsed.corrections];
    if (dittoApplied) itemCorrections.push(`Expanded ditto marks → ${lastQtyUnit.qty}${lastQtyUnit.unit}`);

    let finalPrice = parsed.price;
    let priceInferredFrom = '';
    if (!finalPrice && useHistory) {
      const histPrice = historyIndex.prices[`${normKey(curFarmer.name)}::${normKey(parsed.name)}`]
                     || historyIndex.prices[normKey(parsed.name)];
      if (histPrice) {
        finalPrice = histPrice.price;
        priceInferredFrom = histPrice.date;
        itemCorrections.push(`Price ₹${finalPrice} inferred from ${histPrice.date}`);
      }
    }

    const stdName = standardizeItemName(parsed.name);
    if (stdName !== parsed.name) {
      itemCorrections.push(`Standardized "${parsed.name}" → "${stdName}"`);
    }
    const item = {
      id: ++itemId,
      name: stdName,
      rawName: parsed.name,
      stdStatus: 'Auto-Standardized',
      overrideRequest: null,
      farmer: curFarmer.name,
      qty: parsed.qty,
      unit: parsed.unit,
      price: finalPrice,
      category: classifyCategory(parsed.name + ' ' + stdName),
      status: curFarmer.status,
      stock: 'In Stock',
      corrections: itemCorrections,
      priceInferredFrom
    };
    items.push(item);

    itemCorrections.forEach(c => corrections.push({ type: 'item', text: `${item.name} (${item.farmer}): ${c}` }));
  }

  // Cross-reference missing farmer phones from earlier weeks
  if (useHistory) {
    for (const f of farmers) {
      if (!f.phone) {
        const hist = historyIndex.phones[normKey(f.name)];
        if (hist) {
          f.phone = hist.phone;
          f.inferredPhoneFrom = hist.date;
          corrections.push({ type: 'phone', text: `Phone ${hist.phone} for "${f.name}" inferred from ${hist.date}` });
        }
      }
    }
  }

  // Build Gaps list
  farmers.forEach(f => {
    if (!f.phone && f.status === 'Open') {
      gaps.push({ type: 'phone', text: `Missing WhatsApp phone for pre-orderable farmer "${f.name}"` });
    }
  });
  items.forEach(it => {
    const missing = [];
    if (!it.price) missing.push('price');
    if (!it.qty) missing.push('qty');
    if (missing.length) {
      gaps.push({ type: 'item', text: `${it.name} (${it.farmer}) — missing ${missing.join(' & ')}` });
    }
  });

  return { farmers, items, corrections, gaps, header: extractMarketHeader(raw) };
}

function buildHistoryFromAnnouncements(anns, excludeIndex) {
  historyIndex = { phones: {}, prices: {} };
  anns.forEach((ann, idx) => {
    if (idx === excludeIndex) return;
    const res = parseAnnouncement(ann.body, false);
    const d = res.header.date || ann.date;
    res.farmers.forEach(f => {
      if (f.phone) historyIndex.phones[normKey(f.name)] = { phone: f.phone, date: d };
    });
    res.items.forEach(it => {
      if (it.price) {
        historyIndex.prices[`${normKey(it.farmer)}::${normKey(it.name)}`] = { price: it.price, date: d };
        if (!historyIndex.prices[normKey(it.name)]) {
          historyIndex.prices[normKey(it.name)] = { price: it.price, date: d };
        }
      }
    });
  });
}

function ingestChatText(text) {
  const isFullChat = /^\d{1,2}\/\d{1,2}\/\d{2,4},\s*\d{1,2}:\d{2}/m.test(text);
  if (!isFullChat) {
    chatAnnouncements = [];
    $('weekPickerWrap').classList.add('hidden');
    $('rawInput').value = text;
    runExtraction(false);
    return;
  }

  const msgs = splitWhatsAppMessages(text);
  chatAnnouncements = msgs.filter(m => /farmer wise list of items/i.test(m.body));
  if (!chatAnnouncements.length) {
    $('parseStatus').textContent = 'No "Farmer wise list of items" announcement found in this chat file.';
    return;
  }

  const sel = $('marketWeekSelect');
  sel.innerHTML = chatAnnouncements.map((a, i) => {
    const h = extractMarketHeader(a.body);
    return `<option value="${i}">Market ${h.date || a.date} (${a.sender})</option>`;
  }).join('');

  const latestIdx = chatAnnouncements.length - 1;
  sel.value = String(latestIdx);
  $('weekPickerWrap').classList.remove('hidden');
  selectAnnouncementWeek(latestIdx);
}

function selectAnnouncementWeek(idx) {
  const ann = chatAnnouncements[idx];
  if (!ann) return;
  buildHistoryFromAnnouncements(chatAnnouncements, idx);
  $('rawInput').value = ann.body;
  runExtraction(true);
}

function runExtraction(useHistory = true) {
  const raw = $('rawInput').value;
  if (!raw.trim()) return;
  const res = parseAnnouncement(raw, useHistory);
  state.raw = raw;
  state.farmers = res.farmers;
  state.items = res.items;
  state.corrections = res.corrections;
  state.gaps = res.gaps;
  state.approved = false;
  state.approvedAt = '';
  if (res.header.date) state.market.date = res.header.date;
  if (res.header.time) state.market.time = res.header.time;
  if (res.header.place) state.market.place = res.header.place;

  $('marketDate').value = state.market.date;
  $('marketTime').value = state.market.time;
  $('marketPlace').value = state.market.place;
  $('parseStatus').textContent = `Extracted ${state.items.length} products across ${state.farmers.length} farmers (${state.corrections.length} auto-corrections, ${state.gaps.length} gaps).`;
  persist();
  renderAll();
}

/* ==================== RENDERING ==================== */
function renderAll() {
  applyLanguage();
  // Hero metadata
  $('heroMarketDate').textContent = `📅 ${state.market.date} · ${state.market.time}`;
  $('heroVenue').textContent = `📍 ${state.market.place}`;
  $('heroStatusBadge').textContent = state.approved ? t('status_approved') : t('status_draft');
  $('heroStatusBadge').className = state.approved ? 'pill' : 'pill warn';

  // Role visibility
  document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('active', b.dataset.role === state.role));
  $('viewCustomer').classList.toggle('hidden', state.role !== 'customer');
  $('viewOrganizer').classList.toggle('hidden', state.role !== 'organizer');
  $('viewFarmer').classList.toggle('hidden', state.role !== 'farmer');

  renderOrganizer();
  renderCustomer();
  renderFarmerDesk();
}

function getFarmerObj(name) {
  return state.farmers.find(f => f.name === name) || { name, phone: '', status: 'Open' };
}

function itemHasGap(it) {
  const f = getFarmerObj(it.farmer);
  return !it.price || !it.qty || (!f.phone && f.status === 'Open');
}

function renderOrganizer() {
  $('statFarmers').textContent = state.farmers.length;
  $('statItems').textContent = state.items.length;
  $('statGaps').textContent = state.gaps.length;
  $('statCorrections').textContent = state.corrections.length;

  $('approvalStatePill').textContent = state.approved ? `Approved (${state.approvedAt})` : 'Pending Approval';
  $('approvalStatePill').className = state.approved ? 'pill' : 'pill warn';

  $('auditCorrections').innerHTML = state.corrections.length
    ? state.corrections.map(c => `<div class="audit-item">✨ ${esc(c.text)}</div>`).join('')
    : '<div class="hint">No automatic corrections applied.</div>';

  $('auditGaps').innerHTML = state.gaps.length
    ? state.gaps.map(g => `<div class="audit-item">⚠️ ${esc(g.text)}</div>`).join('')
    : '<div class="hint">No data gaps detected! Ready for approval.</div>';

  const pendingOverrides = state.items.filter(it => it.overrideRequest);
  $('auditOverrides').innerHTML = pendingOverrides.length
    ? pendingOverrides.map(it => `
        <div class="audit-item">
          <div><strong>${esc(it.farmer)}</strong> wants to rename <em>${esc(it.name)}</em> → <strong>${esc(it.overrideRequest.proposedName)}</strong></div>
          <div class="row" style="margin-top:5px">
            <button class="sm" data-ovr-approve="${it.id}">${esc(t('btn_approve_override'))}</button>
            <button class="danger sm" data-ovr-reject="${it.id}">${esc(t('btn_reject_override'))}</button>
          </div>
        </div>
      `).join('')
    : '<div class="hint">No pending farmer name overrides.</div>';

  // Product-wise table
  const q = ($('orgSearch').value || '').toLowerCase();
  const body = $('orgItemsBody');
  const farmerOpts = state.farmers.map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('');

  body.innerHTML = '';
  state.items.forEach((it, idx) => {
    const gap = itemHasGap(it);
    const fixed = it.corrections && it.corrections.length > 0;
    if (state.orgFilter === 'gaps' && !gap) return;
    if (state.orgFilter === 'fixed' && !fixed) return;
    if (state.orgFilter === 'nopre' && getFarmerObj(it.farmer).status === 'Open') return;
    if (q && !`${it.name} ${it.farmer} ${it.category}`.toLowerCase().includes(q)) return;

    const tr = document.createElement('tr');
    if (gap) tr.className = 'has-gap';
    else if (fixed) tr.className = 'has-fix';

    const auditBadges = [];
    if (!it.price) auditBadges.push('<span class="pill warn">No ₹</span>');
    if (!it.qty) auditBadges.push('<span class="pill warn">No Qty</span>');
    if (fixed) auditBadges.push(`<span class="pill info" title="${esc(it.corrections.join('; '))}">Auto-fixed</span>`);

    tr.innerHTML = `
      <td><input value="${esc(it.name)}" data-i="${idx}" data-k="name">${it.rawName && it.rawName !== it.name ? `<div class="hint" style="font-size:11.5px;margin-top:2px">Raw: ${esc(it.rawName)}</div>` : ''}</td>
      <td><select data-i="${idx}" data-k="farmer">${state.farmers.map(f => `<option value="${esc(f.name)}" ${f.name === it.farmer ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></td>
      <td><input value="${esc(it.qty)}" data-i="${idx}" data-k="qty" style="width:68px"></td>
      <td><input value="${esc(it.unit)}" data-i="${idx}" data-k="unit" style="width:76px"></td>
      <td><input type="number" min="0" step="0.5" placeholder="Add ₹" value="${esc(it.price)}" data-i="${idx}" data-k="price" style="width:88px"></td>
      <td><select data-i="${idx}" data-k="category">${CATEGORIES.map(c => `<option ${it.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
      <td><select data-i="${idx}" data-k="stock">${['In Stock', 'Low Stock', 'Out of Stock'].map(s => `<option ${it.stock === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      <td>${auditBadges.join(' ') || '<span class="pill">OK</span>'}</td>
      <td><button class="danger sm" data-del="${idx}" title="Delete">×</button></td>
    `;
    body.appendChild(tr);
  });

  // Farmer-wise editable cards
  const fv = $('orgFarmerView');
  fv.innerHTML = '';
  state.farmers.forEach((f, fIdx) => {
    const fItems = state.items.filter(it => it.farmer === f.name);
    if (q && !`${f.name} ${fItems.map(x => x.name).join(' ')}`.toLowerCase().includes(q)) return;
    const det = document.createElement('details');
    det.className = 'farmer-card';
    det.innerHTML = `
      <summary>
        <span>${esc(f.name)} (${fItems.length} items)</span>
        <span class="row">
          ${f.inferredPhoneFrom ? `<span class="pill info">Phone from ${esc(f.inferredPhoneFrom)}</span>` : ''}
          ${!f.phone && f.status === 'Open' ? '<span class="pill warn">Missing phone</span>' : ''}
          <span class="pill ${f.status !== 'Open' ? 'warn' : ''}">${esc(f.status)}</span>
        </span>
      </summary>
      <div class="inside">
        <div class="row" style="margin-bottom:10px">
          <div class="field"><label>WhatsApp Phone</label><input value="${esc(f.phone)}" data-fi="${fIdx}" data-fk="phone" placeholder="10-digit number"></div>
          <div class="field"><label>Booking Status</label>
            <select data-fi="${fIdx}" data-fk="status">
              <option value="Open" ${f.status === 'Open' ? 'selected' : ''}>Open for Pre-Order</option>
              <option value="No pre-booking" ${f.status !== 'Open' ? 'selected' : ''}>No pre-booking (Stall only)</option>
            </select>
          </div>
        </div>
        ${fItems.map(it => `<div style="padding:5px 0;border-bottom:1px dashed var(--line);font-size:13.5px">${esc(it.name)} — ${esc(it.qty)} ${esc(it.unit)} · ${it.price ? '₹' + esc(it.price) : '<span class="pill warn">No price</span>'}</div>`).join('')}
      </div>
    `;
    fv.appendChild(det);
  });

  $('orgProductView').classList.toggle('hidden', state.orgTab !== 'products');
  $('orgFarmerView').classList.toggle('hidden', state.orgTab !== 'farmers');
}

function renderCustomer() {
  const banner = $('custStatusBanner');
  if (state.approved) {
    banner.className = 'notice';
    banner.innerHTML = `✅ <strong>Approved Market Catalogue</strong> for <strong>${esc(state.market.date)}</strong> (${esc(state.market.time)}) · ${esc(state.market.place)}. Pre-ordered items can be collected after 9:00 AM.`;
  } else {
    banner.className = 'notice warn';
    banner.innerHTML = `⚠️ <strong>Organizer Draft Preview</strong> — This list has not been formally approved yet. Switch to <strong>Organizer Studio</strong> to inspect gaps and click <strong>Approve &amp; Publish</strong>.`;
  }

  // Category chips
  const cats = ['All', ...CATEGORIES];
  $('custCategoryChips').innerHTML = cats.map(c =>
    `<button class="chip ${state.custCategory === c ? 'active' : ''}" data-ccat="${esc(c)}">${esc(t('cat_' + c))}</button>`
  ).join('');

  // Farmer filter dropdown
  const ff = $('custFarmerFilter');
  const prevF = ff.value;
  ff.innerHTML = `<option value="">${esc(t('cust_all_farmers'))}</option>` +
    state.farmers.map(f => `<option value="${esc(f.name)}" ${f.name === prevF ? 'selected' : ''}>${esc(f.name)} ${f.status !== 'Open' ? '(No pre-book)' : ''}</option>`).join('');

  const q = ($('custSearch').value || '').toLowerCase();
  const preOnly = $('custPreorderOnly').checked;
  const grid = $('custProductGrid');
  grid.innerHTML = '';

  const visible = state.items.filter(it => {
    const f = getFarmerObj(it.farmer);
    if (preOnly && f.status !== 'Open') return false;
    if (state.custCategory !== 'All' && it.category !== state.custCategory) return false;
    if (ff.value && it.farmer !== ff.value) return false;
    if (q && !`${it.name} ${it.farmer} ${it.category}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (!visible.length) {
    grid.innerHTML = '<div class="hint">No matching products found.</div>';
  } else {
    visible.forEach(it => {
      const f = getFarmerObj(it.farmer);
      const isOOS = it.stock === 'Out of Stock';
      const canPreorder = f.status === 'Open' && !isOOS;
      const inCart = state.cart[it.id] || 0;

      const card = document.createElement('div');
      card.className = `p-card ${isOOS ? 'oos' : ''}`;
      card.innerHTML = `
        <div>
          <div class="row between" style="margin-bottom:6px">
            <span class="pill">${esc(t('cat_' + it.category))}</span>
            ${isOOS ? `<span class="pill danger">${esc(t('lbl_out_stock'))}</span>`
              : it.stock === 'Low Stock' ? `<span class="pill warn">${esc(t('lbl_low_stock'))}</span>`
              : f.status !== 'Open' ? `<span class="pill warn">${esc(t('lbl_stall_only'))}</span>` : ''}
          </div>
          <div class="p-title">${esc(it.name)}</div>
          ${it.rawName && it.rawName !== it.name ? `<div class="hint" style="font-size:12px">${esc(it.rawName)}</div>` : ''}
          <div class="p-farmer">🌾 ${esc(it.farmer)} ${f.phone ? '· ' + esc(f.phone) : ''}</div>
          ${it.qty || it.unit ? `<div class="hint" style="margin-top:4px">${esc(t('lbl_available'))}: ${esc(it.qty)} ${esc(it.unit)}</div>` : ''}
        </div>
        <div class="row between" style="margin-top:8px">
          <div class="p-price">${it.price ? '₹' + esc(it.price) : `<span class="hint">${esc(t('lbl_price_stall'))}</span>`}</div>
          ${canPreorder
            ? (inCart > 0
                ? `<div class="row" style="gap:6px">
                     <button class="ghost sm" data-cart-dec="${it.id}">−</button>
                     <strong>${inCart}</strong>
                     <button class="secondary sm" data-cart-inc="${it.id}">+</button>
                   </div>`
                : `<button class="sm" data-cart-inc="${it.id}">${esc(t('btn_add'))}</button>`)
            : `<span class="hint">${isOOS ? esc(t('lbl_unavailable')) : esc(t('lbl_no_prebook'))}</span>`}
        </div>
      `;
      grid.appendChild(card);
    });
  }

  renderCart();
}

function renderCart() {
  const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
  let totalCount = 0;
  let totalAmt = 0;
  const byFarmer = {};

  entries.forEach(([idStr, qty]) => {
    const it = state.items.find(x => String(x.id) === String(idStr));
    if (!it) return;
    totalCount += qty;
    if (it.price) totalAmt += parseFloat(it.price) * qty;
    (byFarmer[it.farmer] ??= []).push({ ...it, orderQty: qty });
  });

  const bar = $('cartBar');
  if (totalCount > 0 && state.role === 'customer') {
    bar.classList.remove('hidden');
    $('cartBarCount').textContent = `${totalCount} item${totalCount > 1 ? 's' : ''}`;
    $('cartBarTotal').textContent = totalAmt > 0 ? `Est. ₹${totalAmt.toFixed(0)}` : 'Confirm price with farmer';
  } else {
    bar.classList.add('hidden');
  }

  const box = $('cartGrouped');
  if (!entries.length) {
    box.innerHTML = '<div class="hint">Your basket is empty. Add items above to build a WhatsApp pre-order.</div>';
    return;
  }

  const custName = ($('custName').value || '').trim() || 'Customer';
  const custPhone = ($('custPhone').value || '').trim();

  box.innerHTML = '';
  Object.entries(byFarmer).forEach(([farmerName, arr]) => {
    const f = getFarmerObj(farmerName);
    const sub = arr.reduce((s, x) => s + (x.price ? parseFloat(x.price) * x.orderQty : 0), 0);
    const lines = [
      `${t('wa_greeting')} ${farmerName},`,
      `${t('wa_preorder_for')} (${state.market.date}):`,
      ...arr.map(x => `• ${x.name} × ${x.orderQty}${x.unit ? ' (' + x.unit + ')' : ''}${x.price ? ' — ₹' + (parseFloat(x.price) * x.orderQty) : ''}`),
      sub > 0 ? `${t('wa_est_total')}: ₹${sub}` : t('wa_confirm_price'),
      `${custName}${custPhone ? ' (' + custPhone + ')' : ''}`,
      t('wa_pickup')
    ];
    const msg = lines.join('\n');
    const cleanPhone = (f.phone || '').replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;
    const waLink = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}` : '';

    const div = document.createElement('div');
    div.className = 'order-card';
    div.innerHTML = `
      <div class="row between">
        <div>
          <strong>🌾 ${esc(farmerName)}</strong>
          <span class="hint">${f.phone ? '· WhatsApp: ' + esc(f.phone) : '· Phone missing (copy message below)'}</span>
        </div>
        <strong>${sub > 0 ? '₹' + sub : 'Price TBC'}</strong>
      </div>
      <div style="margin:8px 0;font-size:13.5px">
        ${arr.map(x => `<div>• ${esc(x.name)} × <strong>${x.orderQty}</strong> ${x.price ? '(₹' + (parseFloat(x.price) * x.orderQty) + ')' : ''}</div>`).join('')}
      </div>
      <div class="row" style="margin-top:10px">
        ${waLink ? `<a class="btn sm" href="${waLink}" target="_blank" rel="noopener" data-log-farmer="${esc(farmerName)}">${esc(t('btn_send_wa'))}</a>` : ''}
        <button class="secondary sm" data-copy-order="${esc(farmerName)}">${esc(t('btn_copy_order'))}</button>
        <button class="gold sm" data-log-order="${esc(farmerName)}">${esc(t('btn_save_desk'))}</button>
      </div>
    `;
    div.dataset.msg = msg;
    box.appendChild(div);
  });
}

function logOrderForFarmer(farmerName) {
  const entries = Object.entries(state.cart).filter(([, q]) => q > 0);
  const fItems = [];
  entries.forEach(([idStr, qty]) => {
    const it = state.items.find(x => String(x.id) === String(idStr) && x.farmer === farmerName);
    if (it) fItems.push({ id: it.id, name: it.name, qty, unit: it.unit, price: it.price });
  });
  if (!fItems.length) return;
  const f = getFarmerObj(farmerName);
  state.orders.unshift({
    id: 'ORD-' + Date.now().toString(36).toUpperCase(),
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    customerName: ($('custName').value || '').trim() || 'Walk-in Customer',
    customerPhone: ($('custPhone').value || '').trim(),
    farmerName,
    farmerPhone: f.phone || '',
    items: fItems,
    status: 'Pending'
  });
  persist();
  pushSync();
  renderFarmerDesk();
}

function renderFarmerDesk() {
  const sel = $('farmerSelect');
  const prev = sel.value;
  sel.innerHTML = state.farmers.map(f => `<option value="${esc(f.name)}" ${f.name === prev ? 'selected' : ''}>${esc(f.name)}</option>`).join('');
  const activeFarmer = sel.value || state.farmers[0]?.name || '';

  const ordersBox = $('farmerOrdersList');
  const fOrders = state.orders.filter(o => o.farmerName === activeFarmer);
  if (!fOrders.length) {
    ordersBox.innerHTML = '<div class="hint">No pre-orders logged for this farmer yet. Orders placed in Customer View appear here.</div>';
  } else {
    ordersBox.innerHTML = fOrders.map(o => {
      const oosMsg = `Namaskaram ${o.customerName}, regarding your NaattuNanma pre-order (${o.items.map(x => x.name).join(', ')}): some items are currently out of stock for ${state.market.date}. Apologies for the inconvenience!`;
      const cPhone = (o.customerPhone || '').replace(/\D/g, '');
      const waCust = cPhone.length === 10 ? `https://wa.me/91${cPhone}?text=${encodeURIComponent(oosMsg)}` : '';
      return `
        <div class="order-card">
          <div class="row between">
            <div><strong>${esc(o.id)}</strong> · ${esc(o.customerName)} ${o.customerPhone ? '(' + esc(o.customerPhone) + ')' : ''} <span class="hint">at ${esc(o.createdAt)}</span></div>
            <span class="pill ${o.status === 'Acknowledged' ? '' : o.status === 'Out of Stock' ? 'danger' : 'warn'}">${esc(o.status)}</span>
          </div>
          <div style="margin:8px 0;font-size:13.5px">
            ${o.items.map(x => `<div>• ${esc(x.name)} × <strong>${x.qty}</strong></div>`).join('')}
          </div>
          <div class="row">
            <button class="sm" data-ord-ack="${esc(o.id)}">✅ Acknowledge Order</button>
            <button class="danger sm" data-ord-oos="${esc(o.id)}">⚠️ Mark Out of Stock</button>
            ${waCust ? `<a class="btn secondary sm" href="${waCust}" target="_blank" rel="noopener">📲 Notify Customer</a>` : ''}
            <button class="ghost sm" data-copy-oos="${esc(o.id)}">📋 Copy OOS Reply</button>
          </div>
        </div>
      `;
    }).join('');
  }

  const stockBox = $('farmerStockList');
  const fItems = state.items.filter(it => it.farmer === activeFarmer);
  stockBox.innerHTML = fItems.length
    ? fItems.map(it => `
        <div style="padding:10px 0;border-bottom:1px solid var(--line)">
          <div class="row between">
            <div>
              <strong>${esc(it.name)}</strong>
              ${it.rawName && it.rawName !== it.name ? `<span class="hint"> (Raw: ${esc(it.rawName)})</span>` : ''}
              <span class="pill ${it.stdStatus === 'Override Requested' ? 'warn' : ''}" style="margin-left:4px">${esc(it.stdStatus || 'Auto-Standardized')}</span>
              <div class="hint">${esc(it.qty)} ${esc(it.unit)}${it.price ? ' · ₹' + esc(it.price) : ''}</div>
              ${it.overrideRequest ? `<div class="hint" style="color:#8A5E08">Pending override → <strong>${esc(it.overrideRequest.proposedName)}</strong></div>` : ''}
            </div>
            <div class="row">
              <button class="sm ${it.stock === 'In Stock' ? '' : 'ghost'}" data-stock-id="${it.id}" data-stock-val="In Stock">${esc(t('lbl_in_stock'))}</button>
              <button class="sm ${it.stock === 'Low Stock' ? 'gold' : 'ghost'}" data-stock-id="${it.id}" data-stock-val="Low Stock">${esc(t('lbl_low_stock'))}</button>
              <button class="sm ${it.stock === 'Out of Stock' ? 'danger' : 'ghost'}" data-stock-id="${it.id}" data-stock-val="Out of Stock">${esc(t('lbl_out_stock'))}</button>
              <button class="secondary sm" data-ovr-open="${it.id}">${esc(t('btn_req_override'))}</button>
            </div>
          </div>
          <div class="row hidden" id="ovrBox-${it.id}" style="margin-top:8px">
            <input id="ovrInput-${it.id}" value="${esc(it.overrideRequest ? it.overrideRequest.proposedName : it.name)}" style="max-width:340px" placeholder="Proposed standardized name">
            <button class="gold sm" data-ovr-submit="${it.id}">${esc(t('btn_submit_override'))}</button>
          </div>
        </div>
      `).join('')
    : '<div class="hint">No items found for this farmer.</div>';
}

/* ==================== PERSISTENCE, SHARE LINK & SYNC ==================== */
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function bytesToB64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function buildMinimalExport() {
  return {
    m: state.market,
    a: state.approved,
    at: state.approvedAt,
    f: state.farmers.map(f => [f.name, f.phone, f.status]),
    i: state.items.map(x => [x.id, x.name, x.farmer, x.qty, x.unit, x.price, x.category, x.stock, x.rawName || x.name, x.stdStatus || 'Approved'])
  };
}

function applyMinimalPayload(d) {
  state.market = d.m || state.market;
  state.approved = !!d.a;
  state.approvedAt = d.at || '';
  state.farmers = (d.f || []).map(([name, phone, status]) => ({ name, phone, status }));
  state.items = (d.i || []).map(([id, name, farmer, qty, unit, price, category, stock, rawName, stdStatus]) => ({
    id, name, rawName: rawName || name, stdStatus: stdStatus || 'Approved', overrideRequest: null,
    farmer, qty, unit, price, category, stock: stock || 'In Stock',
    status: getFarmerObj(farmer).status, corrections: []
  }));
  state.role = 'customer';
}

async function encodeShareHash() {
  const bytes = new TextEncoder().encode(JSON.stringify(buildMinimalExport()));
  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      return '#z=' + bytesToB64Url(new Uint8Array(buf));
    } catch {}
  }
  return '#c=' + bytesToB64Url(bytes);
}

async function tryLoadFromHash() {
  const h = location.hash || '';
  if (!h.startsWith('#c=') && !h.startsWith('#z=')) return false;
  try {
    const bytes = b64UrlToBytes(h.slice(3));
    let jsonStr;
    if (h.startsWith('#z=') && typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      jsonStr = new TextDecoder().decode(buf);
    } else {
      jsonStr = new TextDecoder().decode(bytes);
    }
    applyMinimalPayload(JSON.parse(jsonStr));
    return true;
  } catch { return false; }
}

async function pushSync() {
  if (!state.syncUrl) return;
  try {
    await fetch(state.syncUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ market: state.market, approved: state.approved, approvedAt: state.approvedAt, farmers: state.farmers, items: state.items, orders: state.orders })
    });
    if ($('syncStatus')) $('syncStatus').textContent = 'Synced to cloud at ' + new Date().toLocaleTimeString();
  } catch (e) {
    if ($('syncStatus')) $('syncStatus').textContent = 'Sync failed: ' + e.message;
  }
}

async function pullSync() {
  if (!state.syncUrl) return;
  try {
    const r = await fetch(state.syncUrl);
    const d = await r.json();
    if (d && d.items) {
      state.market = d.market || state.market;
      state.approved = !!d.approved;
      state.approvedAt = d.approvedAt || '';
      state.farmers = d.farmers || state.farmers;
      state.items = d.items || state.items;
      state.orders = d.orders || state.orders;
      persist();
      renderAll();
      if ($('syncStatus')) $('syncStatus').textContent = 'Pulled latest data at ' + new Date().toLocaleTimeString();
    }
  } catch (e) {
    if ($('syncStatus')) $('syncStatus').textContent = 'Pull failed: ' + e.message;
  }
}

function buildWhatsappCatalogue() {
  const lines = [
    `*${state.market.name}*`,
    `📅 ${state.market.date} · ${state.market.time}`,
    `📍 ${state.market.place}`,
    '',
    '*PREORDER CATALOGUE*',
    ''
  ];
  const groups = {};
  state.items.filter(x => x.stock !== 'Out of Stock').forEach(x => (groups[x.category] ??= []).push(x));
  for (const [cat, arr] of Object.entries(groups)) {
    lines.push(`*${cat.toUpperCase()}*`);
    arr.forEach(x => {
      const f = getFarmerObj(x.farmer);
      const tag = f.status !== 'Open' ? ' [Stall only]' : '';
      lines.push(`• ${x.name} — ${x.qty ? x.qty + ' ' + x.unit : 'Qty TBC'} — ${x.price ? '₹' + x.price : 'Price TBC'} (${x.farmer}${f.phone ? ' ' + f.phone : ''})${tag}`);
    });
    lines.push('');
  }
  lines.push('Pre-ordered customers: please collect after 9:00 AM.');
  return lines.join('\n');
}

function downloadFile(name, content, type) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([content], { type }));
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/* ==================== EVENT WIRING ==================== */
document.querySelectorAll('.role-btn').forEach(b => {
  b.onclick = () => { state.role = b.dataset.role; renderAll(); };
});

$('chatFileInput').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(ingestChatText);
};

const dz = $('dropzone');
dz.ondragover = e => { e.preventDefault(); dz.classList.add('dragover'); };
dz.ondragleave = () => dz.classList.remove('dragover');
dz.ondrop = e => {
  e.preventDefault();
  dz.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) file.text().then(ingestChatText);
};

$('marketWeekSelect').onchange = e => selectAnnouncementWeek(Number(e.target.value));
$('parseBtn').onclick = () => runExtraction(chatAnnouncements.length > 0);
$('loadSampleBtn').onclick = () => { $('rawInput').value = DEMO_MESSAGE; runExtraction(false); };
$('clearOrgBtn').onclick = () => {
  $('rawInput').value = '';
  state.farmers = []; state.items = []; state.corrections = []; state.gaps = []; state.approved = false;
  persist(); renderAll();
};

document.querySelectorAll('[data-org-filter]').forEach(b => {
  b.onclick = () => {
    state.orgFilter = b.dataset.orgFilter;
    document.querySelectorAll('[data-org-filter]').forEach(x => x.classList.toggle('active', x === b));
    renderOrganizer();
  };
});

$('tabProducts').onclick = () => {
  state.orgTab = 'products';
  $('tabProducts').classList.add('active');
  $('tabFarmers').classList.remove('active');
  renderOrganizer();
};
$('tabFarmers').onclick = () => {
  state.orgTab = 'farmers';
  $('tabFarmers').classList.add('active');
  $('tabProducts').classList.remove('active');
  renderOrganizer();
};

$('orgSearch').oninput = renderOrganizer;

$('orgItemsBody').addEventListener('change', e => {
  const { i, k } = e.target.dataset;
  if (i !== undefined && k) {
    state.items[+i][k] = e.target.value;
    state.approved = false;
    persist();
    renderAll();
  }
});

$('orgItemsBody').addEventListener('click', e => {
  if (e.target.dataset.del !== undefined) {
    state.items.splice(+e.target.dataset.del, 1);
    state.approved = false;
    persist();
    renderAll();
  }
});

$('orgFarmerView').addEventListener('change', e => {
  const { fi, fk } = e.target.dataset;
  if (fi !== undefined && fk) {
    const f = state.farmers[+fi];
    f[fk] = e.target.value;
    if (fk === 'status') {
      state.items.filter(it => it.farmer === f.name).forEach(it => it.status = f.status);
    }
    state.approved = false;
    persist();
    renderAll();
  }
});

['marketName', 'marketDate', 'marketTime', 'marketPlace'].forEach(id => {
  $(id).onchange = () => {
    state.market.name = $('marketName').value;
    state.market.date = $('marketDate').value;
    state.market.time = $('marketTime').value;
    state.market.place = $('marketPlace').value;
    persist();
    renderAll();
  };
});

$('addItemBtn').onclick = () => {
  const fname = state.farmers[0]?.name || 'Farmer';
  if (!state.farmers.length) state.farmers.push({ name: fname, phone: '', status: 'Open' });
  state.items.push({ id: Date.now(), name: 'New product', farmer: fname, qty: '', unit: '', price: '', category: 'Vegetables & others', status: 'Open', stock: 'In Stock', corrections: [] });
  persist(); renderAll();
};

$('addFarmerBtn').onclick = () => {
  const name = prompt('Farmer name');
  if (!name) return;
  const phone = prompt('WhatsApp number (10 digits, optional)') || '';
  state.farmers.push({ name: name.trim(), phone: phone.replace(/\D/g, ''), status: 'Open' });
  persist(); renderAll();
};

$('approveBtn').onclick = async () => {
  state.approved = true;
  state.items.forEach(it => { if (!it.overrideRequest) it.stdStatus = 'Approved'; });
  state.approvedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  persist();
  pushSync();
  renderAll();
  const hash = await encodeShareHash();
  const base = location.href.split('#')[0];
  const shareUrl = `${base}${hash}`;
  $('publishNotice').classList.remove('hidden');
  $('publishNotice').innerHTML = `✅ <strong>Approved &amp; Published!</strong> Customer View is live. Share the customer link or upload <code>market-data.json</code> to GitHub Pages.<br><code style="word-break:break-all;font-size:12px">${esc(shareUrl.slice(0, 120))}…</code>`;
};

$('copyShareUrlBtn').onclick = async () => {
  const url = location.href.split('#')[0] + (await encodeShareHash());
  try { await navigator.clipboard.writeText(url); $('copyShareUrlBtn').textContent = '✅ Link Copied!'; }
  catch { prompt('Copy Customer Link:', url); }
  setTimeout(() => $('copyShareUrlBtn').textContent = '🔗 Copy Customer Link', 1800);
};

$('exportMarketJsonBtn').onclick = () => downloadFile('market-data.json', JSON.stringify(buildMinimalExport()), 'application/json');

$('copyWaCatBtn').onclick = async () => {
  const txt = buildWhatsappCatalogue();
  $('orgOutput').classList.remove('hidden');
  $('orgOutput').value = txt;
  try { await navigator.clipboard.writeText(txt); $('copyWaCatBtn').textContent = '✅ Copied!'; }
  catch { $('orgOutput').select(); }
  setTimeout(() => $('copyWaCatBtn').textContent = '📋 Copy WhatsApp Catalogue', 1800);
};

$('exportCsvBtn').onclick = () => {
  const rows = [['Product', 'Farmer', 'Phone', 'Qty', 'Unit', 'Price INR', 'Category', 'Booking Status', 'Stock']];
  state.items.forEach(x => {
    const f = getFarmerObj(x.farmer);
    rows.push([x.name, x.farmer, f.phone, x.qty, x.unit, x.price, x.category, f.status, x.stock]);
  });
  downloadFile('naattunanma-market.csv', rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
};

$('exportJsonBtn').onclick = () => downloadFile('naattunanma-backup.json', JSON.stringify(state, null, 2), 'application/json');

$('saveSyncBtn').onclick = () => { state.syncUrl = $('syncUrlInput').value.trim(); persist(); pushSync(); };
$('pullSyncBtn').onclick = pullSync;

/* Customer events */
$('custSearch').oninput = renderCustomer;
$('custFarmerFilter').onchange = renderCustomer;
$('custPreorderOnly').onchange = renderCustomer;
$('custCategoryChips').addEventListener('click', e => {
  if (e.target.dataset.ccat) { state.custCategory = e.target.dataset.ccat; renderCustomer(); }
});
$('custProductGrid').addEventListener('click', e => {
  const inc = e.target.dataset.cartInc;
  const dec = e.target.dataset.cartDec;
  if (inc) { state.cart[inc] = (state.cart[inc] || 0) + 1; persist(); renderCustomer(); }
  if (dec) { state.cart[dec] = Math.max(0, (state.cart[dec] || 0) - 1); if (!state.cart[dec]) delete state.cart[dec]; persist(); renderCustomer(); }
});
$('clearCartBtn').onclick = () => { state.cart = {}; persist(); renderCustomer(); };
$('custName').oninput = renderCart;
$('custPhone').oninput = renderCart;
$('jumpCartBtn').onclick = () => $('cartSection').scrollIntoView({ behavior: 'smooth' });

$('cartGrouped').addEventListener('click', async e => {
  const copyFarmer = e.target.dataset.copyOrder;
  const logFarmer = e.target.dataset.logOrder || e.target.dataset.logFarmer;
  if (copyFarmer) {
    const msg = e.target.closest('.order-card').dataset.msg;
    try { await navigator.clipboard.writeText(msg); e.target.textContent = '✅ Copied!'; } catch {}
    setTimeout(() => e.target.textContent = '📋 Copy Order Text', 1600);
  }
  if (logFarmer) {
    logOrderForFarmer(logFarmer);
    if (e.target.dataset.logOrder) {
      e.target.textContent = '✅ Sent to Farmer Desk';
      setTimeout(() => e.target.textContent = '✅ Save to Farmer Desk', 1600);
    }
  }
});

/* Farmer Desk events */
$('farmerSelect').onchange = renderFarmerDesk;
$('farmerOrdersList').addEventListener('click', e => {
  const ack = e.target.dataset.ordAck;
  const oos = e.target.dataset.ordOos;
  if (ack) {
    const o = state.orders.find(x => x.id === ack);
    if (o) { o.status = 'Acknowledged'; persist(); pushSync(); renderFarmerDesk(); }
  }
  if (oos) {
    const o = state.orders.find(x => x.id === oos);
    if (o) { o.status = 'Out of Stock'; persist(); pushSync(); renderFarmerDesk(); }
  }
  const copyOos = e.target.dataset.copyOos;
  if (copyOos) {
    const o = state.orders.find(x => x.id === copyOos);
    if (o) {
      const msg = `Namaskaram ${o.customerName}, regarding your NaattuNanma pre-order (${o.items.map(x => x.name).join(', ')}): some items are currently out of stock for ${state.market.date}. Apologies for the inconvenience!`;
      try { navigator.clipboard.writeText(msg); e.target.textContent = '✅ Copied!'; } catch {}
      setTimeout(() => e.target.textContent = '📋 Copy OOS Reply', 1600);
    }
  }
});

$('langSelect').onchange = e => {
  state.lang = e.target.value;
  persist();
  renderAll();
};

$('auditOverrides').addEventListener('click', e => {
  const appId = e.target.dataset.ovrApprove;
  const rejId = e.target.dataset.ovrReject;
  if (appId) {
    const it = state.items.find(x => String(x.id) === String(appId));
    if (it && it.overrideRequest) {
      it.corrections = [...(it.corrections || []), `Approved farmer override "${it.name}" → "${it.overrideRequest.proposedName}"`];
      it.name = it.overrideRequest.proposedName;
      it.stdStatus = 'Approved';
      it.overrideRequest = null;
      persist(); pushSync(); renderAll();
    }
  }
  if (rejId) {
    const it = state.items.find(x => String(x.id) === String(rejId));
    if (it) {
      it.overrideRequest = null;
      it.stdStatus = state.approved ? 'Approved' : 'Auto-Standardized';
      persist(); pushSync(); renderAll();
    }
  }
});

$('farmerStockList').addEventListener('click', e => {
  const id = e.target.dataset.stockId;
  const val = e.target.dataset.stockVal;
  if (id && val) {
    const it = state.items.find(x => String(x.id) === String(id));
    if (it) { it.stock = val; persist(); pushSync(); renderAll(); }
  }
  const openId = e.target.dataset.ovrOpen;
  if (openId) {
    const box = $('ovrBox-' + openId);
    if (box) box.classList.toggle('hidden');
  }
  const subId = e.target.dataset.ovrSubmit;
  if (subId) {
    const inp = $('ovrInput-' + subId);
    const it = state.items.find(x => String(x.id) === String(subId));
    if (it && inp && inp.value.trim()) {
      it.overrideRequest = {
        proposedName: inp.value.trim(),
        farmerName: it.farmer,
        requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      it.stdStatus = 'Override Requested';
      persist(); pushSync(); renderAll();
    }
  }
});

/* PWA Service Worker & Install */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('installBtn').hidden = false; });
$('installBtn').onclick = async () => {
  if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('installBtn').hidden = true; }
};

window.addEventListener('hashchange', async () => {
  if (await tryLoadFromHash()) {
    persist();
    renderAll();
  }
});

/* Startup: URL hash > localStorage > ./market-data.json > Demo */
(async function init() {
  const fromHash = await tryLoadFromHash();
  if (!fromHash) {
    let loaded = false;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.items) && saved.items.length) {
        state = { ...state, ...saved };
        $('rawInput').value = state.raw || '';
        $('syncUrlInput').value = state.syncUrl || '';
        loaded = true;
      }
    } catch {}

    if (!loaded && location.protocol.startsWith('http')) {
      try {
        const r = await fetch('./market-data.json');
        if (r.ok) {
          applyMinimalPayload(await r.json());
          loaded = true;
        }
      } catch {}
    }

    if (!loaded) {
      $('rawInput').value = DEMO_MESSAGE;
      const res = parseAnnouncement(DEMO_MESSAGE, false);
      state.farmers = res.farmers;
      state.items = res.items;
      state.corrections = res.corrections;
      state.gaps = res.gaps;
      state.role = 'organizer';
    }
  }
  $('marketName').value = state.market.name;
  $('marketDate').value = state.market.date;
  $('marketTime').value = state.market.time;
  $('marketPlace').value = state.market.place;
  renderAll();
})();
