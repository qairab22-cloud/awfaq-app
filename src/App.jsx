import { useState, useMemo } from "react";
import "./App.css";

// ==================== بيانات حساب الجمّل ====================
const ABJAD = {
  "ا": 1, "أ": 1, "إ": 1, "آ": 1, "ى": 1,
  "ب": 2, "ج": 3, "د": 4, "ه": 5, "هـ": 5,
  "و": 6, "ؤ": 6, "ز": 7, "ح": 8, "ط": 9,
  "ي": 10, "ئ": 10, "ك": 20, "ل": 30, "م": 40,
  "ن": 50, "س": 60, "ع": 70, "ف": 80, "ص": 90,
  "ق": 100, "ر": 200, "ش": 300, "ت": 400, "ة": 400,
  "ث": 500, "خ": 600, "ذ": 700, "ض": 800, "ظ": 900, "غ": 1000
};

const NATURES = {
  ناري:   ["ا", "ه", "هـ", "ط", "م", "ف", "ش", "ذ"],
  هوائي: ["ب", "و", "ي", "ن", "ص", "ت", "ض"],
  مائي:   ["ج", "ز", "ك", "س", "ق", "ث", "ظ"],
  ترابي:  ["د", "ح", "ل", "ع", "ر", "خ", "غ"],
};

const NATURE_COLORS = { ناري:"#e25822", هوائي:"#4fc3f7", مائي:"#26c6da", ترابي:"#8d6e63" };
const NATURE_ICONS  = { ناري:"🔥", هوائي:"💨", مائي:"💧", ترابي:"🌍" };

const WAFQ4_PATTERNS = {
  ناري:   [[15,6,12,1],[4,9,7,14],[5,16,2,11],[10,3,13,8]],
  مائي:   [[2,11,5,16],[13,8,10,3],[12,1,15,6],[7,14,4,9]],
  هوائي: [[8,1,14,11],[10,15,4,5],[3,6,9,16],[13,12,7,2]],
  ترابي:  [[5,16,2,11],[10,3,13,8],[15,6,12,1],[4,9,7,14]],
};
const WAFQ4_KASR_CELLS = [13,14,15,16];

const WAFQ5_HOUSES = [
  [26,"أ"],[12,"ب"],[1,"ج"],[10,"د"],[16,"هـ"],
  [3,"و"],[13,"ز"],[19,"ح"],[21,"ط"],[9,"ي"],
  [25,"ك"],[14,"ل"],[0,"م"],[11,"ن"],[15,"س"],
  [7,"ع"],[24,"ف"],[23,"ص"],[6,"ق"],[5,"ر"],
  [4,"ش"],[2,"ت"],[22,"ث"],[17,"خ"],[20,"ذ"],
];
const WAFQ5_KASR_HOUSES = [1,3,11,20,24];
const NOORANI_ORDER = ["ر","ق","ع","ي","ن","ل","س","هـ","ح","ط","ص","ك","أ"];
const DHULMANI_ORDER = ["ج","ت","و","ش","د","ب","ز","خ","ذ","ث","ف"];

// ==================== بيانات مخمس الشفاء الروحاني ====================
const SHIFAA_GRID = [
  ["هـ","د","ج","ب","أ"],
  ["ي","ط","ح","ز","و"],
  ["س","ن","م","ل","ك"],
  ["ر","ق","ص","ف","ع"],
  ["ذ","خ","ث","ت","ش"],
];
const SHIFAA_AYAH_ORDER = ["ي","ق","ج","ل","ش","ع","هـ","ن","ث","ز","ب","ك","ذ","ط","ص"];

function calcTotal(text) {
  let sum = 0;
  for (const ch of text) if (ABJAD[ch]) sum += ABJAD[ch];
  return sum;
}

// ==================== بيانات المثلث ====================
const ABJAD_LIST = [
  {letter:"غ",value:1000},{letter:"ظ",value:900},{letter:"ض",value:800},
  {letter:"ذ",value:700},{letter:"خ",value:600},{letter:"ث",value:500},
  {letter:"ت",value:400},{letter:"ش",value:300},{letter:"ر",value:200},
  {letter:"ق",value:100},{letter:"ص",value:90},{letter:"ف",value:80},
  {letter:"ع",value:70},{letter:"س",value:60},{letter:"ن",value:50},
  {letter:"م",value:40},{letter:"ل",value:30},{letter:"ك",value:20},
  {letter:"ي",value:10},{letter:"ط",value:9},{letter:"ح",value:8},
  {letter:"ز",value:7},{letter:"و",value:6},{letter:"هـ",value:5},
  {letter:"د",value:4},{letter:"ج",value:3},{letter:"ب",value:2},
  {letter:"أ",value:1},
];

function pronounceNumber(num) {
  let remaining = num, result = "";
  for (const item of ABJAD_LIST) {
    while (remaining >= item.value) { result += item.letter; remaining -= item.value; }
  }
  return result + "يال";
}

// ===== استنطاق صحيح: من الأصغر إلى الأكبر =====
function istintaq(num) {
  const parts = [];
  let rem = Math.round(Math.abs(num));
  for (const item of ABJAD_LIST) {
    while (rem >= item.value) { parts.push(item.letter); rem -= item.value; }
  }
  return parts.reverse().join(""); // عكس → من الأصغر للأكبر
}

// تطبيق الاختزال على عدد واحد
function applyIktizal(num) {
  let current = num;
  let iter = 0;
  while (current > 1999 && iter < 15) {
    const kept = 1000 + (current % 1000);
    let rem = current - kept;
    while (rem > 0 && rem % 10 === 0) rem /= 10;
    const next = kept + rem;
    if (next >= current) break;
    current = next;
    iter++;
  }
  return current;
}

// اسم الملك: + 1440 − 41، ثم اختزال الناتج إن > 1999، ثم استنطاق + يال
function kingNameFromVal(val) {
  const adjusted = val + 1440 - 41;
  const reduced  = adjusted > 1999 ? applyIktizal(adjusted) : adjusted;
  return { adjusted, reduced, name: istintaq(reduced) + "يال" };
}

// اسم العون: + 1440 − 319، ثم اختزال الناتج إن > 1999، ثم استنطاق + طيش
function helperNameFromVal(val) {
  const adjusted = val + 1440 - 319;
  const reduced  = adjusted > 1999 ? applyIktizal(adjusted) : adjusted;
  return { adjusted, reduced, name: istintaq(reduced) + "طيش" };
}

// خطوات الاختزال للأعداد الكبيرة
function iktizalSteps(num) {
  const steps = [];
  let current = num;
  while (current > 1999 && steps.length < 15) {
    const s = current.toString();
    let kept;
    if (s.length >= 5) {
      kept = parseInt(s[0]) * 1000 + parseInt(s.slice(-3));
    } else {
      const tho = Math.floor(current / 1000) % 10;
      kept = tho * 1000 + (current % 1000);
    }
    const remainingOrig = current - kept;
    let remaining = remainingOrig;
    while (remaining > 0 && remaining % 10 === 0) remaining /= 10;
    const next = kept + remaining;
    steps.push({ from: current, kept, remainingOrig, remaining, next });
    if (next >= current) break;
    current = next;
  }
  return { steps, result: current };
}

// ==================== دوال الحساب ====================
function calcAbjad(text) {
  const counts = {};
  for (const ch of text) if (ch in ABJAD) counts[ch] = (counts[ch] || 0) + 1;
  return counts;
}
function calcWafq4Value(cellNum, key, kasr) {
  return key + (cellNum - 1) + (WAFQ4_KASR_CELLS.includes(cellNum) ? kasr : 0);
}
function calcWafq5Value(houseNum, key, kasr) {
  if (houseNum === 0) return null;
  return key * houseNum + (WAFQ5_KASR_HOUSES.includes(houseNum) ? kasr : 0);
}

// ==================== مكوّن التبويبات ====================
function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button key={t.id} className={`tab-btn ${active === t.id ? "active" : ""}`} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ==================== مهمة 1: حساب الجمّل ====================
function TaskAbjad({ text, setText }) {
  const counts = useMemo(() => calcAbjad(text), [text]);
  const rows = useMemo(() =>
    Object.entries(counts).map(([ch, count]) => ({ ch, count, val: ABJAD[ch], total: ABJAD[ch] * count }))
  , [counts]);
  const grandTotal = rows.reduce((s, r) => s + r.total, 0);

  return (
    <div className="task-card">
      <h2 className="task-title">📊 حساب الجمّل</h2>
      <textarea className="arabic-input" placeholder="اكتب النص العربي هنا..." value={text} onChange={(e) => setText(e.target.value)} rows={4} dir="rtl" />
      {rows.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="data-table" dir="rtl">
              <thead><tr><th>الحرف</th><th>التكرار</th><th>القيمة</th><th>المجموع</th></tr></thead>
              <tbody>{rows.map((r) => (<tr key={r.ch}><td className="char-cell">{r.ch}</td><td>{r.count}</td><td>{r.val}</td><td>{r.total}</td></tr>))}</tbody>
            </table>
          </div>
          <div className="total-box">المجموع النهائي: <span className="total-num">{grandTotal}</span></div>
        </>
      )}
    </div>
  );
}

// ==================== مهمة 2: طبائع الحروف ====================
function TaskNatures({ text, setText }) {
  const counts = useMemo(() => calcAbjad(text), [text]);
  const natureData = useMemo(() =>
    Object.entries(NATURES).map(([name, letters]) => {
      const rows = letters.filter(ch => counts[ch]).map(ch => ({ ch, count: counts[ch], val: ABJAD[ch], total: ABJAD[ch] * counts[ch] }));
      return { name, rows, totalSum: rows.reduce((s, r) => s + r.total, 0), totalCount: rows.reduce((s, r) => s + r.count, 0) };
    })
  , [counts]);

  return (
    <div className="task-card">
      <h2 className="task-title">🌿 طبائع الحروف</h2>
      <textarea className="arabic-input" placeholder="اكتب النص العربي هنا..." value={text} onChange={(e) => setText(e.target.value)} rows={4} dir="rtl" />
      <div className="natures-grid">
        {natureData.map(({ name, rows, totalSum, totalCount }) => (
          <div key={name} className="nature-card" style={{ borderColor: NATURE_COLORS[name] }}>
            <div className="nature-title" style={{ color: NATURE_COLORS[name] }}>{NATURE_ICONS[name]} {name}</div>
            {rows.length === 0 ? <p className="no-data">لا توجد حروف</p> : (
              <>
                <table className="data-table small-table" dir="rtl">
                  <thead><tr><th>الحرف</th><th>التكرار</th><th>القيمة</th><th>المجموع</th></tr></thead>
                  <tbody>{rows.map((r) => (<tr key={r.ch}><td className="char-cell">{r.ch}</td><td>{r.count}</td><td>{r.val}</td><td>{r.total}</td></tr>))}</tbody>
                </table>
                <div className="nature-summary">
                  <span>عدد الحروف: <b>{totalCount}</b></span>
                  <span>المجموع: <b>{totalSum}</b></span>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== مهمة 3: الوفق المربع 4×4 ====================
function TaskWafq4({ inputMode, setInputMode, original, setOriginal, manualKey, setManualKey, manualKasr, setManualKasr }) {
  const { key, kasr } = useMemo(() => {
    if (inputMode === "original") {
      const n = parseInt(original) || 0, diff = n - 30;
      return { key: diff > 0 ? Math.floor(diff / 4) : 0, kasr: diff > 0 ? diff % 4 : 0 };
    }
    return { key: parseInt(manualKey) || 0, kasr: parseInt(manualKasr) || 0 };
  }, [inputMode, original, manualKey, manualKasr]);

  const wafqData = useMemo(() =>
    Object.entries(WAFQ4_PATTERNS).map(([name, pattern]) => {
      const grid = pattern.map(row => row.map(cn => ({ cn, value: calcWafq4Value(cn, key, kasr) })));
      const rowSums = grid.map(row => row.reduce((s, c) => s + c.value, 0));
      const colSums = [0,1,2,3].map(ci => grid.reduce((s, row) => s + row[ci].value, 0));
      return { name, grid, rowSums, colSums, total: rowSums.reduce((s, v) => s + v, 0) };
    })
  , [key, kasr]);

  return (
    <div className="task-card">
      <h2 className="task-title">◼ الوفق المربع 4×4</h2>
      <div className="section-note">المفتاح = (العدد الأصلي − 30) ÷ 4 &nbsp;|&nbsp; الكسر = باقي القسمة</div>
      <div className="radio-group" dir="rtl">
        <label><input type="radio" value="original" checked={inputMode === "original"} onChange={() => setInputMode("original")} /> إدخال العدد الأصلي</label>
        <label><input type="radio" value="key" checked={inputMode === "key"} onChange={() => setInputMode("key")} /> إدخال المفتاح والكسر مباشرة</label>
      </div>
      <div className="inputs-row" dir="rtl">
        {inputMode === "original" ? (
          <div className="input-group"><label>العدد الأصلي</label><input type="number" className="num-input" value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="أدخل العدد" /></div>
        ) : (
          <>
            <div className="input-group"><label>المفتاح</label><input type="number" className="num-input" value={manualKey} onChange={(e) => setManualKey(e.target.value)} placeholder="المفتاح" /></div>
            <div className="input-group"><label>الكسر</label><input type="number" className="num-input" value={manualKasr} onChange={(e) => setManualKasr(e.target.value)} placeholder="الكسر" /></div>
          </>
        )}
        <div className="calc-info" dir="rtl"><span>المفتاح: <b>{key}</b></span><span>الكسر: <b>{kasr}</b></span></div>
      </div>
      <div className="wafq4-grid">
        {wafqData.map(({ name, grid, rowSums, colSums, total }) => (
          <div key={name} className="wafq-square" style={{ borderColor: NATURE_COLORS[name] }}>
            <div className="wafq-title" style={{ color: NATURE_COLORS[name] }}>{NATURE_ICONS[name]} {name}</div>
            <div className="wafq4-table-wrap">
              <table className="wafq-table">
                <tbody>
                  {grid.map((row, ri) => {
                    const displayRow = [...row].reverse();
                    return (
                      <tr key={ri}>
                        <td className="sum-cell">{rowSums[ri]}</td>
                        {displayRow.map((cell, ci) => (
                          <td key={ci} className={`wafq-cell ${WAFQ4_KASR_CELLS.includes(cell.cn) ? "kasr-cell" : ""}`}>
                            {cell.value}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  <tr className="col-sum-row">
                    <td className="grand-cell">{total}</td>
                    {[...colSums].map((s, ci) => (
                      <td key={ci} className="sum-cell">{s}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== مهمة 4+5: الوفق المخمس ====================
function TaskWafq5({ inputMode, setInputMode, original, setOriginal, manualKey, setManualKey, manualKasr, setManualKasr, showLetters, setShowLetters }) {
  const { key, kasr, computedOriginal } = useMemo(() => {
    if (inputMode === "original") {
      const n = parseInt(original) || 0, k = Math.max(1, Math.floor(n / 65));
      return { key: k, kasr: n % 65, computedOriginal: n };
    }
    const k = parseInt(manualKey) || 1, ks = parseInt(manualKasr) || 0;
    return { key: k, kasr: ks, computedOriginal: k * 65 + ks };
  }, [inputMode, original, manualKey, manualKasr]);

  const houseValues = useMemo(() => {
    const map = {};
    for (const [hn, ch] of WAFQ5_HOUSES) map[hn] = { ch, value: calcWafq5Value(hn, key, kasr) };
    return map;
  }, [key, kasr]);

  const grid5 = useMemo(() => [
    WAFQ5_HOUSES.slice(0,5), WAFQ5_HOUSES.slice(5,10), WAFQ5_HOUSES.slice(10,15),
    WAFQ5_HOUSES.slice(15,20), WAFQ5_HOUSES.slice(20,25),
  ], []);

  function getValByChar(ch) {
    const house = WAFQ5_HOUSES.find(([, n]) => n === ch);
    return house ? (houseValues[house[0]]?.value ?? 0) : 0;
  }

  const nooraniList = useMemo(() => NOORANI_ORDER.map(ch => ({ ch, val: getValByChar(ch) })), [houseValues]);
  const dhulmaniList = useMemo(() => DHULMANI_ORDER.map(ch => ({ ch, val: getValByChar(ch) })), [houseValues]);

  return (
    <div className="task-card">
      <h2 className="task-title">⬠ الوفق المخمس (خالي الوسط)</h2>
      <div className="section-note">قيمة البيت = المفتاح × رقم البيت &nbsp;|&nbsp; الكسر يُضاف للبيوت: 1، 3، 11، 20، 24</div>
      <div className="radio-group" dir="rtl">
        <label><input type="radio" value="original" checked={inputMode === "original"} onChange={() => setInputMode("original")} /> إدخال العدد الأصلي</label>
        <label><input type="radio" value="key" checked={inputMode === "key"} onChange={() => setInputMode("key")} /> إدخال المفتاح والكسر مباشرة</label>
      </div>
      <div className="inputs-row" dir="rtl">
        {inputMode === "original" ? (
          <div className="input-group"><label>العدد الأصلي</label><input type="number" className="num-input" value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="أدخل العدد" /></div>
        ) : (
          <>
            <div className="input-group"><label>المفتاح</label><input type="number" className="num-input" value={manualKey} onChange={(e) => setManualKey(e.target.value)} placeholder="المفتاح" /></div>
            <div className="input-group"><label>الكسر</label><input type="number" className="num-input" value={manualKasr} onChange={(e) => setManualKasr(e.target.value)} placeholder="الكسر" /></div>
          </>
        )}
        <div className="calc-info" dir="rtl">
          <span>المفتاح: <b>{key}</b></span><span>الكسر: <b>{kasr}</b></span><span>العدد الأصلي: <b>{computedOriginal}</b></span>
        </div>
      </div>
      <label className="checkbox-label" dir="rtl">
        <input type="checkbox" checked={showLetters} onChange={(e) => setShowLetters(e.target.checked)} /> إظهار الحروف
      </label>
      <div className="wafq5-container">
        <div className="wafq5-grid" dir="rtl">
          {grid5.map((row, ri) => row.map(([hn, ch], ci) => {
            const isCenter = hn === 0, isKasr = WAFQ5_KASR_HOUSES.includes(hn);
            return (
              <div key={`${ri}-${ci}`} className={`wafq5-cell ${isCenter ? "center-cell" : ""} ${isKasr ? "kasr-cell" : ""}`}>
                {!isCenter && (<>{showLetters && <span className="cell-char">{ch}</span>}<span className="cell-val">{houseValues[hn]?.value}</span></>)}
              </div>
            );
          }))}
        </div>
      </div>
      <div className="nd-grid">
        <div className="nd-card noorani-card">
          <h3 className="nd-title noorani-title">✨ الحروف النورانية</h3>
          <table className="data-table" dir="rtl">
            <thead><tr><th>#</th><th>الحرف</th><th>القيمة</th></tr></thead>
            <tbody>{nooraniList.map((r, i) => (<tr key={r.ch}><td>{i+1}</td><td className="char-cell">{r.ch}</td><td>{r.val}</td></tr>))}</tbody>
          </table>
          <div className="total-box">المجموع: <span className="total-num noorani-num">{nooraniList.reduce((s,r)=>s+r.val,0)}</span></div>
        </div>
        <div className="nd-card dhulmani-card">
          <h3 className="nd-title dhulmani-title">🌑 الحروف الظلمانية</h3>
          <table className="data-table" dir="rtl">
            <thead><tr><th>#</th><th>الحرف</th><th>القيمة</th></tr></thead>
            <tbody>{dhulmaniList.map((r, i) => (<tr key={r.ch}><td>{i+1}</td><td className="char-cell">{r.ch}</td><td>{r.val}</td></tr>))}</tbody>
          </table>
          <div className="total-box">المجموع: <span className="total-num dhulmani-num">{dhulmaniList.reduce((s,r)=>s+r.val,0)}</span></div>
        </div>
      </div>
    </div>
  );
}

// ==================== مهمة 6: المثلث خالي الوسط 3×3 ====================
// ترتيب DOM (في RTL: أول عنصر = يمين)
// صف 1: أ (يمين) | ح (وسط) | ج (يسار)
// صف 2: هـ (يمين) | [الوسط] | ز (يسار)
// صف 3: و (يمين) | د (وسط) | ب (يسار)
const TRI_ROWS = [
  ["أ","ح","ج"],
  ["هـ",null,"ز"],
  ["و","د","ب"],
];
const TRI_KASR = ["أ","د","ز"];

function TaskTriangle({ original, setOriginal, center, setCenter, showAngels, setShowAngels }) {
  const result = useMemo(() => {
    const rawNum = parseInt(original) || 0;
    const ctrRaw = center.toString().trim();
    const hasCtr = ctrRaw !== "" && !isNaN(parseInt(ctrRaw));
    const ctr    = hasCtr ? parseInt(ctrRaw) : null;
    if (!rawNum) return null;

    // اختزال تلقائي إذا العدد > 1999
    let num = rawNum;
    const iktSteps = [];
    while (num > 1999 && iktSteps.length < 15) {
      const kept = 1000 + (num % 1000);
      const remOrig = num - kept;
      let rem = remOrig;
      while (rem > 0 && rem % 10 === 0) rem /= 10;
      const next = kept + rem;
      iktSteps.push({ from: num, kept, remOrig, rem, next });
      if (next >= num) break;
      num = next;
    }

    const key      = Math.floor(num / 12);
    const fraction = num % 12;

    const vals = {
      "أ": key * 1 + fraction,
      "ب": key * 2,
      "ج": key * 3,
      "د": key * 4 + fraction,
      "هـ": key * 5,
      "و": key * 6,
      "ز": key * 7 + fraction,
      "ح": key * 8,
    };

    const magicSum = 12 * key + fraction;

    // مجاميع الصفوف (الوسط يُضاف فقط إن أُدخلت قيمته)
    const rowSums = [
      vals["أ"] + vals["ح"] + vals["ج"],
      hasCtr ? vals["هـ"] + ctr + vals["ز"] : null,
      vals["و"] + vals["د"] + vals["ب"],
    ];
    // مجاميع الأعمدة
    const colSums = [
      vals["أ"] + vals["هـ"] + vals["و"],
      hasCtr ? vals["ح"] + ctr + vals["د"] : null,
      vals["ج"] + vals["ز"] + vals["ب"],
    ];

    // الملوك
    const kings = [
      { label:"الملك الأول",            source:"بيت أ",           val: vals["أ"] },
      { label:"الملك الثاني (المغلاق)", source:"بيت ح",           val: vals["ح"] },
      { label:"الملك الثالث",           source:"أ + ح",           val: vals["أ"] + vals["ح"] },
      { label:"الملك الرابع",           source:"أ + ج + و + ب",   val: vals["أ"] + vals["ج"] + vals["و"] + vals["ب"] },
      ...(hasCtr ? [{ label:"الملك الخامس (الحاكم)", source:"الخانة الوسطى", val: ctr }] : []),
    ].map(k => ({ ...k, ...kingNameFromVal(k.val) }));

    // الأعوان
    const helpers = [
      { label:"العون الأول",            source:"بيت أ",           val: vals["أ"] },
      { label:"العون الثاني",           source:"بيت ح",           val: vals["ح"] },
      { label:"العون الثالث",           source:"أ + ح",           val: vals["أ"] + vals["ح"] },
      { label:"العون الرابع",           source:"أ + ج + و + ب",   val: vals["أ"] + vals["ج"] + vals["و"] + vals["ب"] },
      ...(hasCtr ? [{ label:"العون الخامس (الحاكم)", source:"الخانة الوسطى", val: ctr }] : []),
    ].map(h => ({ ...h, ...helperNameFromVal(h.val) }));

    return { key, fraction, vals, center: ctr, hasCtr, magicSum, rowSums, colSums, kings, helpers, rawNum, iktNum: num, iktSteps };
  }, [original, center]);

  return (
    <div className="task-card">
      <h2 className="task-title">🔺 المثلث خالي الوسط واستخراج الأملاك</h2>
      <div className="section-note">
        المفتاح = العدد ÷ 12 &nbsp;|&nbsp; الكسر = باقي القسمة &nbsp;|&nbsp;
        بيوت الكسر: أ، د، ز &nbsp;|&nbsp; الاستنطاق: من الأصغر إلى الأكبر + يال
      </div>

      <div className="inputs-row" dir="rtl">
        <div className="input-group">
          <label>العدد الأصلي</label>
          <input type="number" className="num-input" value={original}
            onChange={(e) => setOriginal(e.target.value)} placeholder="أدخل العدد" />
        </div>
        <div className="input-group">
          <label>رقم الحاكم / الخانة الوسطى</label>
          <input type="number" className="num-input" value={center}
            onChange={(e) => setCenter(e.target.value)} placeholder="رقم الحاكم" style={{width:"160px"}} />
        </div>
        {result && (
          <div className="calc-info" dir="rtl">
            <span>المفتاح: <b>{result.key}</b></span>
            <span>الكسر: <b>{result.fraction}</b></span>
            <span>المجموع السحري: <b>{result.magicSum}</b></span>
            {result.iktSteps.length > 0 && (
              <span style={{color:"var(--gold-light)"}}>
                العدد بعد الاختزال: <b>{result.iktNum}</b>
              </span>
            )}
          </div>
        )}
      </div>

      <label className="checkbox-label" dir="rtl">
        <input type="checkbox" checked={showAngels} onChange={(e) => setShowAngels(e.target.checked)} />
        إظهار الأملاك والأعوان
      </label>

      {result && (
        <>
          {/* خطوات الاختزال إن وُجدت */}
          {result.iktSteps.length > 0 && (
            <div style={{marginBottom:"18px"}}>
              <h3 className="sub-title">🔢 خطوات الاختزال ({result.rawNum} ← {result.iktNum})</h3>
              <div className="table-wrap">
                <table className="data-table" dir="rtl">
                  <thead>
                    <tr><th>العدد</th><th>المحتفظ به</th><th>الباقي</th><th>بعد حذف الأصفار</th><th>الناتج</th></tr>
                  </thead>
                  <tbody>
                    {result.iktSteps.map((s, i) => (
                      <tr key={i}>
                        <td>{s.from}</td>
                        <td style={{color:"var(--blue-light)",fontWeight:700}}>{s.kept}</td>
                        <td>{s.remOrig}</td>
                        <td>{s.rem}</td>
                        <td style={{color:"var(--gold-light)",fontWeight:800}}>{s.next}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {/* شبكة المثلث 3×3 مع مجاميع */}
          <div className="tri-wrap">
            <table className="wafq-table" dir="rtl">
              <tbody>
                {TRI_ROWS.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((ch, ci) => {
                      const isCenter = ch === null;
                      const isKasr   = TRI_KASR.includes(ch);
                      return (
                        <td key={ci} className={`wafq-cell ${isCenter ? "tri-center-td" : ""} ${isKasr ? "kasr-cell" : ""}`}>
                          {isCenter ? (
                            <span className="tri-center-num">
                              {result.center !== null ? result.center : "—"}
                            </span>
                          ) : (
                            <>
                              <span className="sf-ch">{ch}</span>
                              <span className="sf-vl">{result.vals[ch]}</span>
                            </>
                          )}
                        </td>
                      );
                    })}
                    <td className="sum-cell">{result.rowSums[ri] !== null ? result.rowSums[ri] : "—"}</td>
                  </tr>
                ))}
                <tr>
                  {result.colSums.map((s, i) => (
                    <td key={i} className="sum-cell">{s !== null ? s : "—"}</td>
                  ))}
                  <td className="grand-cell">{result.magicSum}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* جدول الملوك */}
          {showAngels && (
            <>
              <h3 className="sub-title">👑 الملوك</h3>
              <div className="table-wrap">
                <table className="data-table" dir="rtl">
                  <thead>
                    <tr><th>الملك</th><th>المصدر</th><th>العدد</th><th>+ 1440 − 41</th><th>بعد الاختزال</th><th>الاسم</th></tr>
                  </thead>
                  <tbody>
                    {result.kings.map((k, i) => (
                      <tr key={i}>
                        <td>{k.label}</td>
                        <td style={{color:"var(--text-secondary)"}}>{k.source}</td>
                        <td>{k.val}</td>
                        <td>{k.adjusted}</td>
                        <td style={{color:"var(--blue-light)"}}>{k.reduced !== k.adjusted ? k.reduced : "—"}</td>
                        <td className="char-cell">{k.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* جدول الأعوان */}
              <h3 className="sub-title">🛡 الأعوان</h3>
              <div className="section-note" style={{marginBottom:"12px"}}>
                العدد + 1440 − 319 ثم استنطاق + طيش &nbsp;|&nbsp; قيمة "طيش" = 319
              </div>
              <div className="table-wrap">
                <table className="data-table" dir="rtl">
                  <thead>
                    <tr><th>العون</th><th>المصدر</th><th>العدد</th><th>+ 1440 − 319</th><th>بعد الاختزال</th><th>الاسم</th></tr>
                  </thead>
                  <tbody>
                    {result.helpers.map((h, i) => (
                      <tr key={i}>
                        <td>{h.label}</td>
                        <td style={{color:"var(--text-secondary)"}}>{h.source}</td>
                        <td>{h.val}</td>
                        <td>{h.adjusted}</td>
                        <td style={{color:"var(--blue-light)"}}>{h.reduced !== h.adjusted ? h.reduced : "—"}</td>
                        <td className="char-cell">{h.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ==================== مهمة 9: الاستنطاق ====================
function TaskIstintaq({ num, setNum, mode, setMode }) {
  const result = useMemo(() => {
    const n = parseInt(num) || 0;
    if (!n) return null;
    const threshold = mode === "41" ? 41 : 51;
    const suffix    = mode === "41" ? "يال" : "يايل";
    const needAdd   = n < threshold;
    const adjusted  = needAdd ? n + 1440 - threshold : n - threshold;
    return { n, threshold, suffix, needAdd, adjusted, letters: istintaq(adjusted), name: istintaq(adjusted) + suffix };
  }, [num, mode]);

  return (
    <div className="task-card">
      <h2 className="task-title">🔤 الاستنطاق</h2>
      <div className="section-note">
        الترتيب: من الأصغر إلى الأكبر &nbsp;|&nbsp;
        إذا كان العدد أصغر من قيمة الطرح: نضيف 1440 أولاً ثم نطرح
      </div>

      <div className="inputs-row" dir="rtl">
        <div className="input-group">
          <label>العدد</label>
          <input type="number" className="num-input" value={num}
            onChange={(e) => setNum(e.target.value)} placeholder="أدخل العدد" />
        </div>
        <div className="radio-group" dir="rtl" style={{alignSelf:"flex-end"}}>
          <label><input type="radio" checked={mode==="41"} onChange={() => setMode("41")} /> طرح 41 + يال</label>
          <label><input type="radio" checked={mode==="51"} onChange={() => setMode("51")} /> طرح 51 + يايل</label>
        </div>
      </div>

      {result && (
        <>
          {result.needAdd && (
            <div className="section-note" style={{marginBottom:"14px"}}>
              ⚠️ العدد ({result.n}) أصغر من {result.threshold} — تمت إضافة 1440:
              &nbsp;{result.n} + 1440 − {result.threshold} = {result.adjusted}
            </div>
          )}
          <div className="shifaa-summary" dir="rtl">
            <div className="shifaa-sum-item"><span>العدد الأصلي</span><b>{result.n}</b></div>
            <div className="shifaa-sum-item"><span>بعد المعالجة</span><b>{result.adjusted}</b></div>
            <div className="shifaa-sum-item gold">
              <span>الاستنطاق (الحروف)</span>
              <b style={{fontSize:"1.15rem",letterSpacing:"2px"}}>{result.letters}</b>
            </div>
            <div className="shifaa-sum-item gold">
              <span>الاسم الكامل</span>
              <b style={{fontSize:"1.15rem",letterSpacing:"2px"}}>{result.name}</b>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ==================== مهمة 10: الاختزال ====================
function TaskIktizal({ num, setNum, showIstintaq, setShowIstintaq }) {
  const result = useMemo(() => {
    const n = parseInt(num) || 0;
    if (!n) return null;
    if (n <= 1999) return { steps: [], final: n, noChange: true };

    const steps = [];
    let current = n;

    while (current > 1999 && steps.length < 15) {
      // المحتفظ به = 1000 + آخر 3 أرقام
      const kept = 1000 + (current % 1000);
      const remainingOrig = current - kept;
      let remaining = remainingOrig;
      while (remaining > 0 && remaining % 10 === 0) remaining /= 10;
      const next = kept + remaining;
      steps.push({ from: current, kept, remainingOrig, remaining, next });
      if (next >= current) break;
      current = next;
    }
    return { steps, final: current, noChange: false };
  }, [num]);

  return (
    <div className="task-card">
      <h2 className="task-title">🔢 الاختزال</h2>
      <div className="section-note">
        للأعداد الكبيرة أكبر من 1999 &nbsp;|&nbsp;
        نحتفظ بـ: (أول رقم × 1000) + آخر 3 أرقام &nbsp;|&nbsp;
        الباقي: نحذف أصفاره ونجمعه — نكرر حتى ≤ 1999
      </div>

      <div className="inputs-row" dir="rtl">
        <div className="input-group">
          <label>العدد الأصلي</label>
          <input type="number" className="num-input" value={num}
            onChange={(e) => setNum(e.target.value)} placeholder="أدخل عدداً > 1999" style={{width:"180px"}} />
        </div>
        {result && !result.noChange && result.final <= 1999 && (
          <label className="checkbox-label" style={{alignSelf:"flex-end",marginBottom:0,marginRight:"8px"}}>
            <input type="checkbox" checked={showIstintaq} onChange={(e) => setShowIstintaq(e.target.checked)} />
            استنطاق الناتج (−41 + يال)
          </label>
        )}
      </div>

      {result && (
        result.noChange ? (
          <div className="total-box">
            العدد {parseInt(num)} ≤ 1999 — لا حاجة للاختزال
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table" dir="rtl">
                <thead>
                  <tr>
                    <th>العدد</th>
                    <th>المحتفظ به</th>
                    <th>الباقي (قبل)</th>
                    <th>الباقي (بعد حذف الأصفار)</th>
                    <th>الناتج</th>
                  </tr>
                </thead>
                <tbody>
                  {result.steps.map((s, i) => (
                    <tr key={i}>
                      <td>{s.from}</td>
                      <td style={{color:"var(--blue-light)",fontWeight:700}}>{s.kept}</td>
                      <td>{s.remainingOrig}</td>
                      <td>{s.remaining}</td>
                      <td style={{color:"var(--gold-light)",fontWeight:800}}>{s.next}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="total-box">
              العدد المختزل النهائي: <span className="total-num">{result.final}</span>
            </div>

            {showIstintaq && result.final <= 1999 && (() => {
              const adj = result.final >= 41 ? result.final - 41 : result.final + 1440 - 41;
              return (
                <div className="total-box" style={{marginTop:"10px"}}>
                  الاستنطاق ({result.final} − 41 = {adj}) + يال:&nbsp;
                  <span className="total-num" style={{color:"var(--blue-light)"}}>{istintaq(adj)}يال</span>
                </div>
              );
            })()}
          </>
        )
      )}
    </div>
  );
}

// ==================== مهمة 7: مخمس الشفاء الروحاني ====================
const SHIFAA_NAME_CELLS    = ["خ","ح","ف","أ","س"];
const SHIFAA_REQUEST_CELLS = ["م","ت","و","ر","د"];

function TaskShifaa({ nameText, setNameText, requestText, setRequestText, ayahText, setAyahText }) {

  const result = useMemo(() => {
    if (!nameText && !requestText && !ayahText) return null;

    const nameVal    = calcTotal(nameText);
    const requestVal = calcTotal(requestText);
    const ayahVal    = calcTotal(ayahText);

    // الآية: اطرح 25، اقسم على 3
    const ayahBase = ayahVal - 25;
    const ayahKey  = ayahBase > 0 ? Math.floor(ayahBase / 3) : 0;
    const ayahKasr = ayahBase > 0 ? ayahBase % 3 : 0;

    const cells = {};

    // 1) اسم الله: خ=N، ح=N+1، ف=N+2، أ=N+3، س=N+4
    cells["خ"] = nameVal;
    cells["ح"] = nameVal + 1;
    cells["ف"] = nameVal + 2;
    cells["أ"] = nameVal + 3;
    cells["س"] = nameVal + 4;

    // 2) جملة الطلب: م=M، ت=M+1، و=M+2، ر=M+3، د=M+4
    cells["م"] = requestVal;
    cells["ت"] = requestVal + 1;
    cells["و"] = requestVal + 2;
    cells["ر"] = requestVal + 3;
    cells["د"] = requestVal + 4;

 // 3) الآية: كل انتقال +1، الكسر يُضاف لـ ب وكل الحروف بعده
    const bIndex = SHIFAA_AYAH_ORDER.indexOf("ب");
    SHIFAA_AYAH_ORDER.forEach((ch, i) => {
      cells[ch] = ayahKey + i + (i >= bIndex ? ayahKasr : 0);
    });
    // ---- مجاميع الصفوف ----
    const rowSums = SHIFAA_GRID.map(row =>
      row.reduce((s, ch) => s + (cells[ch] ?? 0), 0)
    );

    // ---- مجاميع الأعمدة ----
    // العمود المرئي i (في جدول RTL = من اليمين):
    //   العمود 0 (يمين) = GRID[r][4] = "أ"
    //   العمود 4 (يسار) = GRID[r][0] = "هـ"
    const colSums = [0,1,2,3,4].map(i =>
      SHIFAA_GRID.reduce((s, row) => s + (cells[row[4 - i]] ?? 0), 0)
    );

    const grandTotal = rowSums.reduce((s, v) => s + v, 0);

    return { nameVal, requestVal, ayahVal, ayahKey, ayahKasr, cells, rowSums, colSums, grandTotal };
  }, [nameText, requestText, ayahText]);

  return (
    <div className="task-card">
      <h2 className="task-title">💚 مخمس الشفاء الروحاني</h2>
      <div className="section-note" dir="rtl">
        اسم الله → خ، ح، ف، أ، س &nbsp;|&nbsp;
        جملة الطلب → م، ت، و، ر، د &nbsp;|&nbsp;
        الآية → (القيمة − 25) ÷ 3 ثم تعمير: ي، ق، ج، ل، ش، ع، هـ، ن، ث، ز، ب+كسر، ك، ذ، ط، ص
      </div>

      {/* حقول الإدخال */}
      <div className="shifaa-inputs" dir="rtl">
        <div className="shifaa-field">
          <label className="shifaa-label">🌟 اسم من أسماء الله الحسنى</label>
          <input type="text" className="shifaa-text-input" value={nameText}
            onChange={(e) => setNameText(e.target.value)} placeholder="مثال: الشافي" dir="rtl" />
        </div>
        <div className="shifaa-field">
          <label className="shifaa-label">📝 جملة الطلب</label>
          <input type="text" className="shifaa-text-input" value={requestText}
            onChange={(e) => setRequestText(e.target.value)} placeholder="اكتب جملة الطلب" dir="rtl" />
        </div>
        <div className="shifaa-field">
          <label className="shifaa-label">📖 الآية الكريمة</label>
          <textarea className="arabic-input" value={ayahText}
            onChange={(e) => setAyahText(e.target.value)}
            placeholder="اكتب الآية الكريمة" rows={3} dir="rtl" />
        </div>
      </div>

      {result && (
        <>
          {/* ملخص القيم */}
          <div className="shifaa-summary" dir="rtl">
            <div className="shifaa-sum-item"><span>قيمة اسم الله</span><b>{result.nameVal}</b></div>
            <div className="shifaa-sum-item"><span>قيمة جملة الطلب</span><b>{result.requestVal}</b></div>
            <div className="shifaa-sum-item"><span>قيمة الآية</span><b>{result.ayahVal}</b></div>
            <div className="shifaa-sum-item gold"><span>المفتاح (أساس)</span><b>{result.ayahKey}</b></div>
            <div className="shifaa-sum-item gold"><span>الكسر</span><b>{result.ayahKasr}</b></div>
          </div>

          {/* ========= المخمس 5×5 مع المجاميع ========= */}
          {/*
            المصفوفة الأصلية: ["هـ","د","ج","ب","أ"] → أول عنصر = يسار
            نعكسها قبل العرض في جدول RTL:
            → ["أ","ب","ج","د","هـ"] → في RTL: أ(يمين) ... هـ(يسار) ✓
            مجموع الصف يظهر في نهاية الصف → يسار (عربي صح) ✓
          */}
          <div className="wafq4-table-wrap" dir="rtl">
            <table className="wafq-table shifaa-tbl">
              <tbody>
                {SHIFAA_GRID.map((row, ri) => {
                  const displayRow = row.slice().reverse(); // عكس للعرض الصحيح RTL
                  return (
                    <tr key={ri}>
                      {displayRow.map((ch, ci) => {
                        const val    = result.cells[ch];
                        const isName = SHIFAA_NAME_CELLS.includes(ch);
                        const isReq  = SHIFAA_REQUEST_CELLS.includes(ch);
                        const isKasr = ch === "ب";
                        let cls = "wafq-cell shifaa-cell";
                        if (isName) cls += " sf-name";
                        else if (isReq) cls += " sf-req";
                        if (isKasr) cls += " kasr-cell";
                        return (
                          <td key={ci} className={cls}>
                            <span className="sf-ch">{ch}</span>
                            <span className="sf-vl">{val !== undefined ? val : "—"}</span>
                          </td>
                        );
                      })}
                      {/* مجموع الصف — يظهر على اليسار في RTL */}
                      <td className="sum-cell">{result.rowSums[ri]}</td>
                    </tr>
                  );
                })}

                {/* صف مجاميع الأعمدة */}
                <tr>
                  {result.colSums.map((s, i) => (
                    <td key={i} className="sum-cell">{s}</td>
                  ))}
                  <td className="grand-cell">{result.grandTotal}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* مفتاح الألوان */}
          <div className="shifaa-legend" dir="rtl">
            <span className="legend-item legend-name">■ اسم الله (خ،ح،ف،أ،س)</span>
            <span className="legend-item legend-req">■ جملة الطلب (م،ت،و،ر،د)</span>
            <span className="legend-item legend-ayah">■ الآية (15 بيت)</span>
            <span className="legend-item legend-kasr">■ بيت الكسر (ب)</span>
          </div>
        </>
      )}
    </div>
  );
}

// ==================== مهمة 11: المخمس العرشي ====================
const ARSHI_GRID = [
  ["هـ","د","ج","ب","أ"],
  ["ي","ط","ح","ز","و"],
  ["س","ن","م","ل","ك"],
  ["ر","ق","ص","ف","ع"],
  ["ذ","خ","ث","ت","ش"],
];
const ARSHI_INPUTS  = ["ب","د","و","ي","ع","ر","ت","خ"];
const ARSHI_CORNERS = ["أ","هـ","ش","ذ"];
const ARSHI_CROSS   = ["ج","ك","س","ث"];

const CENTER_ITEMS = [
  { key:"lafz",   label:"لفظ الجلالة" },
  { key:"malik",  label:"الملك" },
  { key:"talab",  label:"جملة الطلب" },
  { key:"hasw",   label:"حشو الضلع" },
  { key:"asmaa",  label:"الأسماء المناسبة" },
  { key:"ghatam", label:"غتم" },
];

function parseArshiVal(raw) {
  const s = (raw || "").trim();
  if (!s) return 0;
  const n = Number(s);
  return isNaN(n) ? calcTotal(s) : n;
}

function calcArshi(inputs) {
  const v = {};
  for (const ch of ARSHI_INPUTS) v[ch] = parseArshiVal(inputs[ch]);
  const B=v["ب"], D=v["د"], W=v["و"], Y=v["ي"], E=v["ع"], R=v["ر"], T=v["ت"], KH=v["خ"];

  // الصليب (المربعات الخضراء)
  v["ج"]  = W  + Y;    // و + ي
  v["س"]  = D  + KH;   // د + خ
  v["ث"]  = E  + R;    // ع + ر
  v["ك"]  = B  + T;    // ب + ت

  // المثلث الداخلي — ح يُحسب أولاً لأن أ تعتمد عليه
  v["ح"]  = T  + KH;   // ت + خ
  v["ط"]  = B  + R;    // ب + ر
  v["ز"]  = D  + E;    // د + ع
  v["ق"]  = Y  + T;    // ي + ت
  v["ف"]  = W  + KH;   // و + خ
  v["ن"]  = W  + E;    // و + ع
  v["ل"]  = Y  + R;    // ي + ر
  v["ص"]  = B  + D;    // ب + د

  // الأوتاد (الأركان الأربعة)
  v["ذ"]  = W  + B;        // و + ب
  v["ش"]  = D  + Y;        // د + ي
  v["هـ"] = E  + T;        // ع + ت
  v["أ"]  = KH + R;   // خ + ر

  v["م"] = null; // الوسط — من مدخل المستخدم
  return v;
}

function TaskArshi({ inputs, setInput, centerInputs, setCenterInput }) {
  const vals = useMemo(() => calcArshi(inputs), [inputs]);

  // قيمة الخانة الوسطى = مجموع جميع المدخلات المركزية
  const centerVal = useMemo(() => {
    return Object.values(centerInputs).reduce((sum, raw) => {
      return sum + parseArshiVal(raw);
    }, 0);
  }, [centerInputs]);

  // مجاميع الصفوف والأعمدة (الوسط م لا يُضاف)
  const { rowSums, colSums } = useMemo(() => {
    const rowSums = ARSHI_GRID.map(row =>
      row.reduce((s, ch) => s + (ch === "م" ? 0 : (vals[ch] ?? 0)), 0)
    );
    const colSums = [0,1,2,3,4].map(visualCol => {
      const origIdx = 4 - visualCol;
      return ARSHI_GRID.reduce((s, row) => {
        const ch = row[origIdx];
        return s + (ch === "م" ? 0 : (vals[ch] ?? 0));
      }, 0);
    });
    return { rowSums, colSums };
  }, [vals]);

  function showAbjad(raw) {
    const s = (raw || "").trim();
    if (!s || !isNaN(Number(s))) return null;
    const n = calcTotal(s);
    return n > 0 ? n : null;
  }

  return (
    <div className="task-card">
      <h2 className="task-title">⬟ المخمس العرشي</h2>
      <div className="section-note">
        الخانات البرتقالية: مدخلات يدوية &nbsp;|&nbsp;
        الصفراء: الأوتاد &nbsp;|&nbsp; الخضراء: الصليب &nbsp;|&nbsp; البيضاء: المثلث الداخلي
      </div>

      {/* ===== حقول الإدخال الـ 8 ===== */}
      <div className="arshi-inputs-wrap" dir="rtl">
        {ARSHI_INPUTS.map(ch => {
          const abjadVal = showAbjad(inputs[ch]);
          return (
            <div key={ch} className="arshi-field">
              <div className="arshi-letter">{ch}</div>
              <input type="text" className="arshi-inp"
                value={inputs[ch] || ""}
                onChange={e => setInput(ch, e.target.value)}
                placeholder="رقم أو نص" dir="rtl" />
              {abjadVal && <div className="arshi-abjad-hint">= {abjadVal}</div>}
            </div>
          );
        })}
      </div>

      {/* ===== الشبكة 5×5 مع المجاميع ===== */}
      <div style={{display:"flex",justifyContent:"center",marginTop:"8px",overflowX:"auto"}}>
        <table className="wafq-table">
          <tbody>
            {ARSHI_GRID.map((row, ri) => {
              const displayRow = row.slice().reverse();
              return (
                <tr key={ri}>
                  {displayRow.map((ch, ci) => {
                    const isCenter = ch === "م";
                    const isInput  = ARSHI_INPUTS.includes(ch);
                    const isCorner = ARSHI_CORNERS.includes(ch);
                    const isCross  = ARSHI_CROSS.includes(ch);
                    let cls = "wafq-cell arshi-cell";
                    if (isCenter)      cls += " arshi-center-cell";
                    else if (isInput)  cls += " arshi-input-cell";
                    else if (isCorner) cls += " arshi-corner-cell";
                    else if (isCross)  cls += " arshi-cross-cell";
                    const val = isCenter ? centerVal : vals[ch];
                    return (
                      <td key={ci} className={cls}>
                        {isCenter ? (
                          <span className="sf-vl" style={{color:"var(--gold-light)"}}>
                            {centerVal > 0 ? centerVal : "م"}
                          </span>
                        ) : (
                          <>
                            <span className="sf-ch">{ch}</span>
                            <span className="sf-vl">{val || ""}</span>
                          </>
                        )}
                      </td>
                    );
                  })}
                  <td className="sum-cell">{rowSums[ri]}</td>
                </tr>
              );
            })}
            <tr>
              {colSums.map((s, i) => <td key={i} className="sum-cell">{s}</td>)}
              <td className="grand-cell">—</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ===== الخانة الوسطى ===== */}
      <div className="center-inputs-section" dir="rtl">
        <h3 className="sub-title">🔵 مدخلات الخانة الوسطى (م)</h3>
        <div className="section-note" style={{marginBottom:"14px"}}>
          يمكن إدخال رقم أو نص عربي — لا تُضاف للمجاميع الطولية والعرضية
        </div>
        <div className="center-items-grid">
          {CENTER_ITEMS.map(item => {
            const raw = centerInputs[item.key] || "";
            const abjadV = showAbjad(raw);
            return (
              <div key={item.key} className="center-item">
                <label className="center-item-label">{item.label}</label>
                <input type="text" className="arshi-inp" style={{width:"100%"}}
                  value={raw}
                  onChange={e => setCenterInput(item.key, e.target.value)}
                  placeholder="رقم أو نص" dir="rtl" />
                {abjadV && <span className="arshi-abjad-hint">= {abjadV}</span>}
              </div>
            );
          })}
        </div>
        {centerVal > 0 && (
          <div className="total-box" style={{marginTop:"14px"}}>
            مجموع الخانة الوسطى: <span className="total-num">{centerVal}</span>
          </div>
        )}
      </div>

      {/* ===== مفتاح الألوان ===== */}
      <div className="shifaa-legend" dir="rtl" style={{marginTop:"14px"}}>
        <span className="legend-item" style={{color:"#f97316"}}>■ مدخلات المستخدم</span>
        <span className="legend-item" style={{color:"#eab308"}}>■ الأوتاد</span>
        <span className="legend-item" style={{color:"#22c55e"}}>■ الصليب</span>
        <span className="legend-item" style={{color:"var(--text-secondary)"}}>■ المثلث الداخلي</span>
      </div>
    </div>
  );
}

// ==================== مهمة 12: المثلث الطبيعي ====================
// ترتيب الشبكة (RTL: أول عنصر في كل صف = يمين)
const TRI2_GRID = [
  ["ب","ط","د"],
  ["ز","ه","ج"],
  ["و","ا","ح"],
];

function TaskTriangle2({ input, setInput, showAngels, setShowAngels }) {

  const rawNum = useMemo(() => {
    const s = (input || "").trim();
    if (!s) return 0;
    const n = Number(s);
    return (!isNaN(n) && s !== "") ? n : calcTotal(s);
  }, [input]);

  const result = useMemo(() => {
    if (!rawNum) return null;

    const diff     = rawNum - 12;
    const key      = Math.floor(diff / 3);
    const fraction = ((diff % 3) + 3) % 3;
    const isPerfect = diff % 3 === 0;

    // التعمير بالترتيب الأبجدي
    const vals = {};
    vals["ا"] = key;
    vals["ب"] = key + 1;
    vals["ج"] = key + 2;
    vals["د"] = key + 3;
    vals["ه"] = key + 4;
    vals["و"] = key + 5;
    vals["ز"] = key + 6 + fraction;           // يأخذ الكسر
    vals["ح"] = vals["ز"] + fraction + 1;     // ز + كسر + 1
    vals["ط"] = vals["ح"] + 1 + fraction;     // ح + 1 + كسر

    // مجاميع الصفوف
    const rowSums = TRI2_GRID.map(row =>
      row.reduce((s, ch) => s + (vals[ch] ?? 0), 0)
    );

    // مجاميع الأعمدة (الشبكة معكوسة للعرض: col0=يسار=أصلي[2]، col2=يمين=أصلي[0])
    const colSums = [
      vals["د"] + vals["ج"] + vals["ح"],  // col يسار  (أصلي[2])
      vals["ط"] + vals["ه"] + vals["ا"],  // col وسط   (أصلي[1])
      vals["ب"] + vals["ز"] + vals["و"],  // col يمين  (أصلي[0])
    ];

    const magicSum = 3 * key + 12;

    // الملوك والأعوان
    const cornersSum = vals["ب"] + vals["د"] + vals["و"] + vals["ح"];
    const kingsData = [
      { label:"الملك الأول",            source:"بيت ا (المفتاح)",    val: vals["ا"] },
      { label:"الملك الثاني (المغلاق)", source:"بيت ط",              val: vals["ط"] },
      { label:"الملك الثالث",           source:"ا + ط",              val: vals["ا"] + vals["ط"] },
      { label:"الملك الرابع",           source:"ب + د + و + ح",      val: cornersSum },
      { label:"الملك الخامس (الحاكم)", source:"العدد الأصلي",        val: rawNum },
    ];
    const kings   = kingsData.map(k => ({ ...k, ...kingNameFromVal(k.val) }));
    const helpers = kingsData.map((k, i) => ({
      ...k,
      label: k.label.replace("الملك","العون"),
      ...helperNameFromVal(k.val),
    }));

    return { key, fraction, isPerfect, vals, rowSums, colSums, magicSum, kings, helpers, rawNum };
  }, [rawNum]);

  return (
    <div className="task-card">
      <h2 className="task-title">🔷 المثلث الطبيعي واستخراج الأملاك</h2>
      <div className="section-note">
        المفتاح = (العدد − 12) ÷ 3 &nbsp;|&nbsp; الكسر = باقي القسمة &nbsp;|&nbsp;
        ترتيب التعمير: ا ← ب ← ج ← د ← ه ← و ← ز(+كسر) ← ح ← ط &nbsp;|&nbsp;
        الحاكم = العدد الأصلي
      </div>

      {/* الإدخال */}
      <div className="inputs-row" dir="rtl">
        <div className="input-group" style={{flex:1}}>
          <label>العدد أو الجملة</label>
          <input
            type="text"
            className="shifaa-text-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="أدخل عدداً أو جملة عربية"
            dir="rtl"
          />
        </div>
        {result && (
          <div className="calc-info" dir="rtl">
            <span>العدد: <b>{rawNum}</b></span>
            <span>المفتاح: <b>{result.key}</b></span>
            <span>الكسر: <b>{result.fraction}</b></span>
            <span>المجموع السحري: <b>{result.magicSum}</b></span>
            {!result.isPerfect && (
              <span style={{color:"#f97316"}}>⚠️ القسمة غير تامة</span>
            )}
          </div>
        )}
      </div>

      <label className="checkbox-label" dir="rtl">
        <input type="checkbox" checked={showAngels}
          onChange={e => setShowAngels(e.target.checked)} />
        إظهار الأملاك والأعوان
      </label>

      {result && (
        <>
          {/* شبكة المثلث 3×3 */}
          <div className="tri-wrap">
            <table className="wafq-table">
              <tbody>
                {TRI2_GRID.map((row, ri) => {
                  const displayRow = row.slice().reverse();
                  return (
                    <tr key={ri}>
                      {displayRow.map((ch, ci) => (
                        <td key={ci}
                          className={`wafq-cell ${["ز","ح","ط"].includes(ch) ? "kasr-cell" : ""}`}>
                          <span className="sf-ch">{ch}</span>
                          <span className="sf-vl">{result.vals[ch]}</span>
                        </td>
                      ))}
                      <td className="sum-cell">{result.rowSums[ri]}</td>
                    </tr>
                  );
                })}
                <tr>
                  {result.colSums.map((s, i) => (
                    <td key={i} className="sum-cell">{s}</td>
                  ))}
                  <td className="grand-cell">{result.magicSum}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* الملوك */}
          {showAngels && (
            <>
              <h3 className="sub-title">👑 الملوك</h3>
              <div className="table-wrap">
                <table className="data-table" dir="rtl">
                  <thead>
                    <tr><th>الملك</th><th>المصدر</th><th>العدد</th><th>+ 1440 − 41</th><th>بعد الاختزال</th><th>الاسم</th></tr>
                  </thead>
                  <tbody>
                    {result.kings.map((k, i) => (
                      <tr key={i}>
                        <td>{k.label}</td>
                        <td style={{color:"var(--text-secondary)"}}>{k.source}</td>
                        <td>{k.val}</td>
                        <td>{k.adjusted}</td>
                        <td style={{color:"var(--blue-light)"}}>
                          {k.reduced !== k.adjusted ? k.reduced : "—"}
                        </td>
                        <td className="char-cell">{k.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="sub-title">🛡 الأعوان</h3>
              <div className="section-note" style={{marginBottom:"12px"}}>
                العدد + 1440 − 319 ثم استنطاق + طيش
              </div>
              <div className="table-wrap">
                <table className="data-table" dir="rtl">
                  <thead>
                    <tr><th>العون</th><th>المصدر</th><th>العدد</th><th>+ 1440 − 319</th><th>بعد الاختزال</th><th>الاسم</th></tr>
                  </thead>
                  <tbody>
                    {result.helpers.map((h, i) => (
                      <tr key={i}>
                        <td>{h.label}</td>
                        <td style={{color:"var(--text-secondary)"}}>{h.source}</td>
                        <td>{h.val}</td>
                        <td>{h.adjusted}</td>
                        <td style={{color:"var(--blue-light)"}}>
                          {h.reduced !== h.adjusted ? h.reduced : "—"}
                        </td>
                        <td className="char-cell">{h.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ==================== بيانات المهام ====================
const TASK_DEFS = [
  { id:"abjad",    label:"حساب الجمّل",           icon:"📊", desc:"احسب قيمة الحروف العربية بحساب الجمّل الكبير" },
  { id:"natures",  label:"طبائع الحروف",           icon:"🌿", desc:"تصنيف الحروف: ناري، هوائي، مائي، ترابي" },
  { id:"wafq4",    label:"الوفق المربع 4×4",       icon:"◼", desc:"أربعة مربعات سحرية مع مجاميع الصفوف والأعمدة" },
  { id:"wafq5",    label:"الوفق المخمس 5×5",       icon:"⬠", desc:"مخمس خالي الوسط مع الحروف النورانية والظلمانية" },
  { id:"triangle", label:"المثلث والأملاك",         icon:"🔺", desc:"تعمير المثلث 3×3 واستخراج الملوك والأعوان" },
  { id:"istintaq", label:"الاستنطاق",               icon:"🔤", desc:"تحويل العدد إلى حروف أبجدية" },
  { id:"iktizal",  label:"الاختزال",                icon:"🔢", desc:"اختزال الأعداد الكبيرة أكثر من 1999" },
  { id:"shifaa",   label:"مخمس الشفاء الروحاني",   icon:"💚", desc:"تعمير مخمس الشفاء باسم الله والطلب والآية" },
  { id:"arshi",    label:"المخمس العرشي",           icon:"⬟", desc:"تعمير المخمس العرشي بالمدخلات الثمانية" },
  { id:"tri2",     label:"المثلث الطبيعي",           icon:"🔷", desc:"تعمير المثلث الطبيعي 3×3 واستخراج الأملاك والأعوان" },
];

// ==================== طباعة / تصدير PDF ====================
function printTask() {
  const el = document.getElementById("printable-content");
  if (!el) return;
  const win = window.open("", "_blank", "width=960,height=800");
  win.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head>
<meta charset="UTF-8"/>
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800;900&display=swap" rel="stylesheet"/>
<title>منصة الأوفاق</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Tajawal',sans-serif;direction:rtl;padding:24px;background:#fff;color:#111;font-size:13px}
h2{font-size:1.3rem;font-weight:900;margin-bottom:14px;padding-bottom:10px;border-bottom:2px solid #333}
h3{font-size:1rem;font-weight:800;margin:18px 0 10px;color:#333}
table{width:100%;border-collapse:collapse;margin-bottom:14px}
th{background:#eee;border:1px solid #bbb;padding:7px 10px;font-weight:700;text-align:center}
td{border:1px solid #bbb;padding:7px 10px;text-align:center}
.wafq-cell{width:54px;height:54px;vertical-align:middle;font-weight:600}
.kasr-cell{background:#fff3cd}
.sum-cell{background:#e8f0fe;font-weight:700;color:#1a56db}
.grand-cell{background:#fef9c3;font-weight:900}
.sf-ch{display:block;font-size:.75rem;color:#555}
.sf-vl{display:block;font-size:.95rem;font-weight:700}
.section-note{background:#f0f4ff;border:1px solid #c7d7f0;padding:8px 12px;border-radius:6px;margin-bottom:12px;font-size:.8rem}
.total-box{background:#f8f8f8;border:1px solid #ddd;padding:10px 16px;text-align:center;border-radius:6px;margin:10px 0}
.total-num{font-size:1.4rem;font-weight:900;margin-right:6px;color:#c9a84c}
.char-cell{font-size:1.1rem;font-weight:700;color:#c9a84c}
.calc-info{display:flex;gap:14px;background:#f5f5f5;border:1px solid #ddd;border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:.85rem}
.w4g{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.wsq{border:2px solid #ccc;border-radius:8px;padding:12px}
.wafq5-grid{display:grid;grid-template-columns:repeat(5,54px);gap:3px;margin:0 auto;width:fit-content}
.wafq5-cell{width:54px;height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid #bbb;border-radius:4px}
.center-cell{opacity:.2;border:2px dashed #bbb}
.tri-wrap table{width:auto;margin:0 auto}
.arshi-inputs-wrap{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.arshi-field{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:70px}
.arshi-letter{font-size:1.1rem;font-weight:900;color:#f97316}
.arshi-inp-print{border:1px solid #f97316;border-radius:4px;padding:5px;text-align:center;width:60px;font-size:.9rem;font-weight:700}
.shifaa-summary{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.shifaa-sum-item{background:#f5f5f5;border:1px solid #ddd;border-radius:6px;padding:8px 12px;text-align:center;font-size:.8rem}
.shifaa-sum-item b{display:block;font-size:1.1rem;font-weight:900}
.nd-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.natures-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.nature-card{border:2px solid #ccc;border-radius:8px;padding:10px}
.arshi-input-cell{background:#fff3e0;border:2px solid #f97316}
.arshi-corner-cell{background:#fefce8;border:2px solid #eab308}
.arshi-cross-cell{background:#f0fdf4;border:2px solid #22c55e}
.sub-title{font-size:.95rem;font-weight:800;margin:16px 0 10px;color:#333;padding-bottom:6px;border-bottom:1px solid #ccc}
@media print{body{padding:10px}@page{margin:1.5cm}}
</style></head><body>${el.innerHTML}</body></html>`);
  win.document.close();
  setTimeout(() => { win.focus(); win.print(); }, 600);
}

// ==================== الشاشة الرئيسية ====================
function HomeScreen({ onSelect, history, onDelete }) {
  const [showHistory, setShowHistory] = useState(false);
  return (
    <div className="home-wrap" dir="rtl">
      {/* شبكة المهام */}
      <div className="home-grid">
        {TASK_DEFS.map(t => (
          <button key={t.id} className="home-card" onClick={() => onSelect(t.id)}>
            <span className="home-card-icon">{t.icon}</span>
            <span className="home-card-title">{t.label}</span>
            <span className="home-card-desc">{t.desc}</span>
          </button>
        ))}
        {/* بطاقة السجل */}
        <button className="home-card home-card-history" onClick={() => setShowHistory(s => !s)}>
          <span className="home-card-icon">📋</span>
          <span className="home-card-title">السجل السابق</span>
          <span className="home-card-desc">{history.length} عملية محفوظة</span>
        </button>
      </div>

      {/* السجل */}
      {showHistory && (
        <div className="history-panel" dir="rtl">
          <h3 className="history-title">📋 السجل السابق</h3>
          {history.length === 0 ? (
            <p style={{color:"var(--text-secondary)",padding:"20px",textAlign:"center"}}>لا توجد عمليات محفوظة</p>
          ) : (
            <div className="history-list">
              {history.map(entry => (
                <div key={entry.id} className="history-entry">
                  <div className="history-info">
                    <span className="history-task-name">
                      {TASK_DEFS.find(t => t.id === entry.taskId)?.icon} {entry.taskLabel}
                    </span>
                    <span className="history-summary">{entry.summary}</span>
                    <span className="history-time">{new Date(entry.timestamp).toLocaleString("ar-SA")}</span>
                  </div>
                  <button className="hist-del-btn" onClick={() => onDelete(entry.id)}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==================== غلاف المهمة (شريط أدوات) ====================
function TaskWrapper({ taskId, onBack, onSave, children }) {
  const def = TASK_DEFS.find(t => t.id === taskId);
  return (
    <div>
      <div className="task-toolbar" dir="rtl">
        <button className="toolbar-btn back-btn" onClick={onBack}>
          ← الرئيسية
        </button>
        <span className="toolbar-title">{def?.icon} {def?.label}</span>
        <div className="toolbar-actions">
          <button className="toolbar-btn save-btn" onClick={onSave}>💾 حفظ</button>
          <button className="toolbar-btn print-btn" onClick={printTask}>🖨️ PDF</button>
        </div>
      </div>
      <div id="printable-content">
        {children}
      </div>
    </div>
  );
}

// ==================== التطبيق الرئيسي ====================
export default function App() {
  const [activeTask, setActiveTask] = useState(null); // null = الشاشة الرئيسية

  // ---- السجل ----
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("awfaq-history") || "[]"); }
    catch (e) { return []; }
  });

  function saveHistory(taskId, summary) {
    const def   = TASK_DEFS.find(t => t.id === taskId);
    const entry = { id: Date.now(), taskId, taskLabel: def?.label || taskId, summary, timestamp: new Date().toISOString() };
    const next  = [entry, ...history].slice(0, 40);
    setHistory(next);
    try { localStorage.setItem("awfaq-history", JSON.stringify(next)); } catch (e) {}
  }

  function deleteHistory(id) {
    const next = history.filter(h => h.id !== id);
    setHistory(next);
    try { localStorage.setItem("awfaq-history", JSON.stringify(next)); } catch (e) {}
  }

  // ---- state المهام ----
  const [abjadText,    setAbjadText]    = useState("");
  const [naturesText,  setNaturesText]  = useState("");
  const [w4Mode,  setW4Mode]   = useState("original");
  const [w4Orig,  setW4Orig]   = useState("");
  const [w4Key,   setW4Key]    = useState("");
  const [w4Kasr,  setW4Kasr]   = useState("");
  const [w5Mode,  setW5Mode]   = useState("original");
  const [w5Orig,  setW5Orig]   = useState("");
  const [w5Key,   setW5Key]    = useState("1");
  const [w5Kasr,  setW5Kasr]   = useState("0");
  const [w5ShowL, setW5ShowL]  = useState(false);
  const [triOrig,   setTriOrig]   = useState("");
  const [triCenter, setTriCenter] = useState("");
  const [triShowA,  setTriShowA]  = useState(true);
  const [shifaaName,    setShifaaName]    = useState("");
  const [shifaaRequest, setShifaaRequest] = useState("");
  const [shifaaAyah,    setShifaaAyah]    = useState("");
  const [istNum,  setIstNum]  = useState("");
  const [istMode, setIstMode] = useState("41");
  const [iktNum,     setIktNum]     = useState("");
  const [iktShowIst, setIktShowIst] = useState(false);
  const [tri2Input,  setTri2Input]  = useState("");
  const [tri2ShowA,  setTri2ShowA]  = useState(true);
  const [arshiInputs, setArshiInputs] = useState(
    Object.fromEntries(["ب","د","و","ي","ع","ر","ت","خ"].map(ch => [ch, ""]))
  );
  function setArshiInput(ch, val) {
    setArshiInputs(prev => ({ ...prev, [ch]: val }));
  }
  const [arshiCenter, setArshiCenter] = useState(
    Object.fromEntries(["lafz","malik","talab","hasw","asmaa","ghatam"].map(k => [k, ""]))
  );
  function setArshiCenterInput(key, val) {
    setArshiCenter(prev => ({ ...prev, [key]: val }));
  }

  // ---- ملخص للحفظ ----
  function handleSave() {
    if (!activeTask) return;
    const summaries = {
      abjad:    `نص: ${abjadText.slice(0, 30) || "—"}`,
      natures:  `نص: ${naturesText.slice(0, 30) || "—"}`,
      wafq4:    `العدد: ${w4Orig || `مفتاح ${w4Key}`}`,
      wafq5:    `العدد: ${w5Orig || `مفتاح ${w5Key}`}`,
      triangle: `العدد: ${triOrig || "—"} | الوسط: ${triCenter || "—"}`,
      istintaq: `العدد: ${istNum || "—"} | طرح ${istMode}`,
      iktizal:  `العدد: ${iktNum || "—"}`,
      shifaa:   `${shifaaName || "—"} | ${shifaaRequest.slice(0,20) || "—"}`,
      arshi:    Object.entries(arshiInputs).filter(([,v])=>v).map(([k,v])=>`${k}:${v}`).join(" ") || "—",
      tri2:     `العدد: ${tri2Input || "—"}`,
    };
    saveHistory(activeTask, summaries[activeTask] || "");
    alert("✅ تم الحفظ في السجل");
  }

  // ---- render المهمة النشطة ----
  function renderTask() {
    switch (activeTask) {
      case "abjad":    return <TaskAbjad text={abjadText} setText={setAbjadText} />;
      case "natures":  return <TaskNatures text={naturesText} setText={setNaturesText} />;
      case "wafq4":    return <TaskWafq4 inputMode={w4Mode} setInputMode={setW4Mode} original={w4Orig} setOriginal={setW4Orig} manualKey={w4Key} setManualKey={setW4Key} manualKasr={w4Kasr} setManualKasr={setW4Kasr} />;
      case "wafq5":    return <TaskWafq5 inputMode={w5Mode} setInputMode={setW5Mode} original={w5Orig} setOriginal={setW5Orig} manualKey={w5Key} setManualKey={setW5Key} manualKasr={w5Kasr} setManualKasr={setW5Kasr} showLetters={w5ShowL} setShowLetters={setW5ShowL} />;
      case "triangle": return <TaskTriangle original={triOrig} setOriginal={setTriOrig} center={triCenter} setCenter={setTriCenter} showAngels={triShowA} setShowAngels={setTriShowA} />;
      case "istintaq": return <TaskIstintaq num={istNum} setNum={setIstNum} mode={istMode} setMode={setIstMode} />;
      case "iktizal":  return <TaskIktizal num={iktNum} setNum={setIktNum} showIstintaq={iktShowIst} setShowIstintaq={setIktShowIst} />;
      case "shifaa":   return <TaskShifaa nameText={shifaaName} setNameText={setShifaaName} requestText={shifaaRequest} setRequestText={setShifaaRequest} ayahText={shifaaAyah} setAyahText={setShifaaAyah} />;
      case "arshi":    return <TaskArshi inputs={arshiInputs} setInput={setArshiInput} centerInputs={arshiCenter} setCenterInput={setArshiCenterInput} />;
      case "tri2":     return <TaskTriangle2 input={tri2Input} setInput={setTri2Input} showAngels={tri2ShowA} setShowAngels={setTri2ShowA} />;
      default:         return null;
    }
  }

  return (
    <div className="app" dir="rtl">
      <header className="header">
        <div className="header-inner">
          {activeTask && (
            <button className="header-back-btn" onClick={() => setActiveTask(null)}>← الرئيسية</button>
          )}
          <div className="logo">
            <span className="logo-icon">⬟</span>
            <div>
              <div className="logo-title">منصة الأوفاق</div>
              <div className="logo-sub">وحساب الحروف</div>
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        {activeTask === null ? (
          <HomeScreen onSelect={setActiveTask} history={history} onDelete={deleteHistory} />
        ) : (
          <TaskWrapper taskId={activeTask} onBack={() => setActiveTask(null)} onSave={handleSave}>
            {renderTask()}
          </TaskWrapper>
        )}
      </main>

      <footer className="footer">
        <p>منصة الأوفاق وحساب الحروف &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
