/* NaattuNanma parsing engine: turns the weekly WhatsApp market message into a structured catalogue.
   Shared by the app and by the tests. No DOM, no network. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NNParse = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  let historyIndex = { phones: {}, prices: {} }; // filled by buildHistoryFromAnnouncements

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
  // names the weekly list actually uses, so one vegetable never appears under two names
  [/കുടപ്പൻ|kudappan|banana\s*flower/i, 'Banana Flower (Kudappan)'],
  [/ഇടിച്ചക്ക|ഇടിയൻ\s*ചക്ക|idichakka|tender\s*jackfruit/i, 'Tender Jackfruit (Idichakka)'],
  [/ചക്ക\s*പച്ച|raw\s*jackfruit|ചക്ക/i, 'Jackfruit (Chakka)'],
  [/ചേമ്പ്|chembu|colocasia|taro/i, 'Colocasia (Chembu)'],
  [/കുടം\s*പുളി|kudampuli|malabar\s*tamarind/i, 'Malabar Tamarind (Kudampuli)'],
  [/കപ്പ|kappa|tapioca/i, 'Tapioca (Kappa)'],
  [/കാച്ചിൽ|kaachil|lesser\s*yam/i, 'Lesser Yam (Kaachil)'],
  [/പപ്പായ\s*പച്ച|raw\s*papaya/i, 'Raw Papaya'],
  [/പാളയൻ\s*പച്ച|raw\s*palayankodan/i, 'Raw Palayankodan Banana'],
  [/പാളയൻ\s*പഴം|palayankodan/i, 'Palayankodan Banana'],
  [/ഏത്ത\s*പച്ച|raw\s*nendran/i, 'Raw Nendran Banana'],
  [/ഏത്തപ്പഴം|nendran/i, 'Nendran Banana'],
  [/ഞാലി\s*പഴം|ഞാലിപ്പൂവൻ|njalipoovan/i, 'Njalipoovan Banana'],
  [/ഇഞ്ചി|ginger/i, 'Ginger'],
  [/ചാമ്പക്ക|chambakka|rose\s*apple/i, 'Rose Apple (Chambakka)'],
  [/പച്ച\s*മുളക്|green\s*chill?i/i, 'Green Chilli'],
  [/കാന്താരി|kanthari|bird.?s\s*eye/i, "Bird's Eye Chilli (Kanthari)"],
  [/വഴുതന|vazhuthana|brinjal|egg\s*plant/i, 'Brinjal (Vazhuthana)'],
  [/ചുരയ്ക്ക|churakka|bottle\s*gourd/i, 'Bottle Gourd (Churakka)'],
  [/കുറ്റി\s*പയർ|kutti\s*payar|cowpea/i, 'Cowpea (Kuttipayar)'],
  [/പുതിന|mint/i, 'Mint'],
  [/പാവൽ|പാവയ്ക്ക|paval|pointed\s*gourd/i, 'Pointed Gourd (Paval)'],
  [/ഈർക്കിളി|eerkkil|coconut\s*leaf\s*broom/i, 'Coconut Leaf Broom (Eerkkil)'],
  [/പയറു\s*മുളപ്പിച്ചത്|sprouted\s*green\s*gram|മുളപ്പിച്ച/i, 'Sprouted Green Gram'],
  [/കോവയ്ക്ക|kovakka|kovakya|ivy\s*gourd/i, 'Ivy Gourd (Kovakka)'],
  [/kariveppila|curry\s*leav/i, 'Curry Leaves (Kariveppila)'],
  [/venda|okra|lady.?s\s*finger|വെണ്ട/i, "Lady's Finger / Okra (Venda)"],
  [/cheera\s*chembu|ചീര\s*ചേമ്പ്/i, 'Colocasia / Spinach Yam (Cheera Chembu)'],
  [/sambar\s*cheera|സാമ്പാർ\s*ചീര/i, 'Sambar Spinach (Sambar Cheera)'],
  [/green\s*cheera|പച്ച\s*ചീര/i, 'Green Cheera'],
  [/irumban\s*puli|ഇരുമ്പൻ\s*പുളി|bilimbi/i, 'Bilimbi (Irumban Puli)'],
  [/sarvasuganthi|allspice\s*leav|സർവസുഗന്ധി/i, 'Allspice Leaves (Sarvasuganthi)'],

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


const normKey = s => String(s || '').toLowerCase().replace(/[\s\-_.*•()]/g, '').trim();
function orderStep(it) { return /^(g|gm|gms|gram|grams|ml)$/i.test(String(it.unit || '').trim()) ? 50 : 1; }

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


  return {
    DEMO_MESSAGE, CATEGORIES, standardizeItemName, normKey, orderStep,
    splitWhatsAppMessages, extractMarketHeader, parseAnnouncement, buildHistoryFromAnnouncements, classifyCategory
  };
});
