// 고침판 시연판. 판정은 Supabase Edge Function(sign-check)이 하고, 기록은 이 브라우저에만 둔다.
const API = "https://cesupqashxjjhsjcjhzn.supabase.co/functions/v1/sign-check";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlc3VwcWFzaHhqamhzamNqaHpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MDk2ODQsImV4cCI6MjExMzE4NTY4NH0.zTwAsY6D3rb2WpyYtqxiE1b9-QgUnxRQwvyt9miRPa8";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LANG = { en: "영어", zh: "중국어", ja: "일본어", other: "기타" };
const VERDICT = { ok: "문제 없음", error: "오류", unsure: "사람 확인" };

// ---------- storage (light, per browser) ----------
const KEY = "gochimpan.ledger.v1";
function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} renderCount(); }
let ledger = load();
function renderCount() { $("#ledgerCount").textContent = ledger.length; }
renderCount();

// ---------- tabs ----------
function show(v) {
  $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.v === v));
  $$(".view").forEach((s) => s.classList.toggle("on", s.id === "v-" + v));
  if (v === "ledger") renderLedger();
  if (v === "verify") renderHuman();
  if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v);
  window.scrollTo(0, 0);
}
$$("#tabs button").forEach((b) => (b.onclick = () => show(b.dataset.v)));

// ---------- API ----------
async function call(body) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch(API, { method: "POST", signal: ctl.signal, headers: { Authorization: "Bearer " + ANON, apikey: ANON, "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({ error: "응답을 읽지 못했습니다." }));
    if (!r.ok && !j.items) throw new Error(j.error || "점검에 실패했습니다 (" + r.status + ")");
    return j;
  } catch (e) {
    throw new Error(e.name === "AbortError" ? "응답이 늦어 멈췄습니다. 다시 시도해 주세요." : e.message);
  } finally { clearTimeout(t); }
}

// ---------- image: shrink before sending ----------
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(img.src);
      res({ url, data: url.split(",")[1] });
    };
    img.onerror = () => rej(new Error("사진을 열지 못했습니다."));
    img.src = URL.createObjectURL(file);
  });
}

// ---------- check view ----------
let mode = "image", shot = null, lastResult = null;
$$(".mode").forEach((b) => (b.onclick = () => {
  mode = b.dataset.m;
  $$(".mode").forEach((x) => x.classList.toggle("on", x === b));
  $("#m-image").classList.toggle("hide", mode !== "image");
  $("#m-pairs").classList.toggle("hide", mode !== "pairs");
}));
$("#file").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try { shot = await shrink(f); $("#preview").src = shot.url; $("#drop").classList.add("has"); status(""); }
  catch (err) { status(err.message, true); }
};
function addPair(p = { ko: "", foreign: "", lang: "en" }) {
  if ($$(".pair").length >= 20) return;
  const d = document.createElement("div"); d.className = "pair";
  d.innerHTML = `<input placeholder="한국어 원문" value="${esc(p.ko)}"><input placeholder="외국어 번역" value="${esc(p.foreign)}"><select><option value="en">영어</option><option value="zh">중국어</option><option value="ja">일본어</option></select><button title="지우기" aria-label="이 줄 지우기">×</button>`;
  $("select", d).value = p.lang; $("button", d).onclick = () => d.remove();
  $("#pairRows").append(d);
}
addPair(); addPair();
$("#addPair").onclick = () => addPair();
$("#samplePair").onclick = () => {
  $("#pairRows").innerHTML = "";
  [{ ko: "한라산 탐방로 입구", foreign: "Mt. Halla Trail Entrance", lang: "en" }, { ko: "무단횡단 금지", foreign: "Don't cross road please", lang: "en" }, { ko: "서귀포 버스터미널", foreign: "西归浦バスターミナル", lang: "ja" }, { ko: "출구", foreign: "出口", lang: "zh" }].forEach(addPair);
  $("#placeName").value ||= "시연 예시"; status("예시 문장은 제안자가 만든 것입니다.");
};
function status(t, err) { const s = $("#status"); s.textContent = t; s.classList.toggle("err", !!err); }

$("#run").onclick = async () => {
  const place = $("#placeType").value;
  let body;
  if (mode === "image") {
    if (!shot) return status("사진을 먼저 골라 주세요.", true);
    body = { mode: "image", image: shot.data, media: "image/jpeg", place };
  } else {
    const pairs = $$(".pair").map((d, i) => { const [a, b] = $$("input", d); return { id: String(i + 1), ko: a.value.trim(), foreign: b.value.trim(), lang: $("select", d).value }; }).filter((p) => p.ko || p.foreign);
    if (!pairs.length) return status("점검할 문장을 넣어 주세요.", true);
    body = { mode: "pairs", pairs, place };
  }
  $("#run").disabled = true; status("AI가 읽고 규칙과 대조하는 중입니다… 보통 5~15초 걸립니다.");
  try {
    const j = await call(body);
    lastResult = j; renderResult(j); status(j.degraded ? j.note : `판정 ${(j.ms / 1000).toFixed(1)}초${j.cached ? " · 같은 요청 재사용" : ""}`, !!j.degraded);
  } catch (e) { status(e.message, true); }
  finally { $("#run").disabled = false; }
};

function itemHtml(it, i) {
  const f = (it.findings || []).map((x) => `<div class="finding">· <b>${esc(x.type)}</b> ${esc(x.detail)}<br><small>${x.rule_id ? esc(x.rule_id + " · " + (x.source || "")) : "근거 조항 없음 → 사람 확인"}</small></div>`).join("");
  return `<div class="item ${it.verdict}">
    <div class="head"><span class="tag ${it.verdict}">${VERDICT[it.verdict] || it.verdict}</span>${it.priority && it.priority.length === 1 ? `<span class="tag p${it.priority}">우선순위 ${it.priority}</span>` : ""}<span class="tag">${LANG[it.lang] || it.lang}</span><span class="tag">판정: ${esc((it.checked_by || []).join("+"))}</span>${it.verdict !== "ok" ? `<span class="tag">확신 ${Math.round((it.confidence || 0) * 100)}%</span>` : ""}</div>
    <dl class="grid2"><dt>한국어 원문</dt><dd>${esc(it.ko) || "<i>읽지 못함</i>"}</dd><dt>현재 번역</dt><dd>${esc(it.foreign) || "<i>없음</i>"}</dd>
    ${f ? `<dt>지적</dt><dd>${f}</dd>` : ""}${it.fix && it.verdict !== "ok" ? `<dt>수정안</dt><dd><span class="fix">${esc(it.fix)}</span></dd>` : ""}</dl></div>`;
}
function renderResult(j) {
  const items = j.items || [];
  const n = (v) => items.filter((x) => x.verdict === v).length;
  const a = items.filter((x) => x.priority === "A").length;
  $("#result").innerHTML = items.length ? `
    <div class="sum"><div><b>${items.length}</b>읽은 문장</div><div><b style="color:var(--err)">${n("error")}</b>오류</div><div><b style="color:var(--uns)">${n("unsure")}</b>사람 확인</div><div><b style="color:var(--a)">${a}</b>우선순위 A</div></div>
    ${items.map(itemHtml).join("")}
    <div class="actions"><button class="primary" id="keep">오류·사람 확인 ${n("error") + n("unsure")}건을 점검 대장에 담기</button></div>`
    : `<div class="card">${esc(j.unreadable || "읽을 수 있는 글자가 없습니다. 더 가까이, 반사 없이 찍어 주세요.")}</div>`;
  const keep = $("#keep");
  if (keep) keep.onclick = () => { const k = addToLedger(items, "점검"); keep.disabled = true; keep.textContent = `${k}건을 담았습니다`; };
}

function addToLedger(items, source, extra = {}) {
  const now = new Date().toISOString().slice(0, 10);
  let k = 0;
  for (const it of items) {
    if (it.verdict === "ok") continue;
    ledger.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: now,
      place: extra.place ?? ($("#placeName").value.trim() || "(장소 미기재)"), placeType: extra.placeType ?? $("#placeType").value, owner: extra.owner ?? $("#owner").value,
      lang: it.lang, ko: it.ko, foreign: it.foreign, verdict: it.verdict, types: (it.findings || []).map((f) => f.type).join(", "),
      rules: (it.findings || []).map((f) => f.rule_id).filter(Boolean).join(", "), fix: it.fix || "", priority: it.priority || "", status: "발견", source, human: "",
    });
    k++;
  }
  save(ledger); return k;
}

// ---------- ledger ----------
const OWNERS = ["모름", "제주특별자치도", "제주시", "서귀포시", "제주관광공사", "민간 사업자"];
$("#fOwner").innerHTML += OWNERS.map((o) => `<option>${o}</option>`).join("");
["#fOwner", "#fStatus", "#fPri"].forEach((s) => ($(s).onchange = renderLedger));
function filtered() { const o = $("#fOwner").value, s = $("#fStatus").value, p = $("#fPri").value; return ledger.filter((r) => (!o || r.owner === o) && (!s || r.status === s) && (!p || r.priority === p)); }
function renderLedger() {
  const rows = filtered();
  const by = (f) => ledger.filter(f).length;
  $("#ledgerStats").innerHTML = [["전체", ledger.length], ["우선순위 A", by((r) => r.priority === "A")], ["수정 요청", by((r) => r.status === "수정 요청")], ["수정 완료", by((r) => r.status === "수정 완료")], ["관광객 화면", by((r) => r.source === "관광객 화면")]].map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join("");
  $("#ledgerEmpty").classList.toggle("hide", ledger.length > 0);
  $("#ledgerTable").innerHTML = rows.length ? `<tr><th>우선</th><th>장소</th><th>관리 기관</th><th>언어</th><th>원문</th><th>오역</th><th>오류 유형</th><th>근거</th><th>수정안</th><th>상태</th><th>사람 확인</th></tr>` +
    rows.map((r) => `<tr data-id="${r.id}"><td>${r.priority.length === 1 ? `<span class="tag p${r.priority}">${r.priority}</span>` : esc(r.priority)}</td><td>${esc(r.place)}<br><small class="hint">${esc(r.placeType)} · ${esc(r.source)} · ${r.date}</small></td><td><select data-k="owner">${OWNERS.map((o) => `<option${o === r.owner ? " selected" : ""}>${o}</option>`).join("")}</select></td><td>${LANG[r.lang] || r.lang}</td><td>${esc(r.ko)}</td><td>${esc(r.foreign)}</td><td>${esc(r.types) || "-"}</td><td>${esc(r.rules) || "사람 확인"}</td><td>${esc(r.fix)}</td><td><select data-k="status">${["발견", "확인", "수정 요청", "수정 완료", "오탐"].map((s) => `<option${s === r.status ? " selected" : ""}>${s}</option>`).join("")}</select></td><td>${r.human ? `<b>${esc(r.human)}</b> <button class="mini" data-h="">취소</button>` : `<button class="mini" data-h="맞음">맞음</button><button class="mini" data-h="오탐">오탐</button>`}</td></tr>`).join("") : "";
  $$("#ledgerTable tr[data-id]").forEach((tr) => {
    const r = ledger.find((x) => x.id === tr.dataset.id);
    $$("select", tr).forEach((s) => (s.onchange = () => { r[s.dataset.k] = s.value; save(ledger); renderLedger(); }));
    $$("button[data-h]", tr).forEach((b) => (b.onclick = () => { r.human = b.dataset.h; if (r.human === "오탐") r.status = "오탐"; else if (r.human === "맞음" && r.status === "발견") r.status = "확인"; save(ledger); renderLedger(); }));
  });
}
$("#csv").onclick = () => {
  const head = ["번호", "점검일", "장소", "장소 유형", "관리 기관", "언어", "원문", "오역(현재 번역)", "오류 유형", "근거 규칙", "수정안", "우선순위", "처리 상태", "출처", "사람 확인"];
  const rows = filtered().map((r, i) => [i + 1, r.date, r.place, r.placeType, r.owner, LANG[r.lang] || r.lang, r.ko, r.foreign, r.types, r.rules, r.fix, r.priority, r.status, r.source, r.human]);
  const csv = "\ufeff" + [head, ...rows].map((a) => a.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "고침판_점검대장.csv"; a.click();
};
$("#clear").onclick = () => { if (!ledger.length) return; if (confirm("이 브라우저의 점검 대장을 모두 지울까요?")) { ledger = []; save(ledger); renderLedger(); } };
$("#letter").onclick = () => {
  const o = $("#fOwner").value || "관리 기관";
  const rows = filtered().filter((r) => !["오탐", "수정 완료"].includes(r.status));
  if (!rows.length) { alert("요청할 항목이 없습니다. 관리 기관을 고르거나 항목을 담아 주세요."); return; }
  const order = { A: 0, B: 1, C: 2 };
  rows.sort((a, b) => (order[a.priority] ?? 3) - (order[b.priority] ?? 3));
  const due = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
  $("#letterText").value = `수신: ${o} 담당자\n제목: 외국어 안내문 표기 수정 요청 (${rows.length}건)\n\n외국어 안내문 점검 결과, 아래 항목의 수정을 요청드립니다. 우선순위 A는 안전·교통·결제와 관련되어 먼저 처리를 부탁드립니다. ${due}까지 처리 방향(수정 일정, 또는 수정하지 않는 사유)을 알려 주시면 점검 대장에 반영하겠습니다.\n\n` +
    rows.map((r, i) => `${i + 1}. [${r.priority || "-"}] ${r.place} (${r.placeType})\n   원문: ${r.ko}\n   현재 번역: ${r.foreign}\n   오류 유형: ${r.types || "-"} / 근거: ${r.rules || "사람 확인 필요"}\n   수정안: ${r.fix || "(검수자 작성)"}`).join("\n\n") +
    `\n\n수정이 어려운 경우 안내문 위 보정 스티커, QR 안내 페이지 수정, 웹페이지 우선 수정 같은 방법도 함께 검토 부탁드립니다.`;
  $("#letterBox").classList.remove("hide");
  rows.forEach((r) => { if (r.status === "발견" || r.status === "확인") r.status = "수정 요청"; });
  save(ledger); renderLedger();
};

// ---------- verify ----------
let vResult = null;
function score(items) {
  const T = window.TESTSET; let tp = 0, fp = 0, fn = 0, tn = 0, un = 0, cited = 0, flagged = 0;
  for (const t of T) {
    const it = items.find((x) => x.id === t.id) || { verdict: "unsure", findings: [] };
    if (it.verdict === "unsure") un++;
    const hit = it.verdict === "error";
    if (hit) { flagged++; if ((it.findings || []).length && it.findings.every((f) => f.rule_id)) cited++; }
    if (t.expect === "error") hit ? tp++ : fn++; else hit ? fp++ : tn++;
  }
  return { tp, fp, fn, tn, un, cited, flagged, prec: tp + fp ? tp / (tp + fp) : 0, rec: tp + fn ? tp / (tp + fn) : 0 };
}
const pct = (x) => Math.round(x * 100) + "%";
function box(title, s, me) {
  return `<div class="box ${me ? "me" : ""}"><h4>${title}</h4><div class="nums"><div><b>${s.tp}/${s.tp + s.fn}</b><span>오류를 찾음</span></div><div><b>${s.fp}</b><span>멀쩡한 문장을 오류로 봄</span></div><div><b>${s.un}</b><span>사람 확인으로 넘김</span></div><div><b>${s.flagged ? pct(s.cited / s.flagged) : "-"}</b><span>지적에 근거 조항</span></div></div></div>`;
}
$("#runVerify").onclick = async () => {
  const pairs = window.TESTSET.map(({ id, ko, foreign, lang }) => ({ id, ko, foreign, lang }));
  $("#runVerify").disabled = true; $("#vStatus").textContent = "두 방식을 동시에 실행하는 중… 10초 안팎";
  try {
    const [a, b] = await Promise.all([call({ mode: "pairs", pairs, place: "관광지 안내판", kb: true }), call({ mode: "pairs", pairs, place: "관광지 안내판", kb: false })]);
    vResult = { a, b };
    const sa = score(a.items || []), sb = score(b.items || []);
    $("#vScore").innerHTML = box("고침판: 지침 근거 판정 + 규칙 대조", sa, true) + box("같은 AI, 지침 없이 묻기", sb, false);
    $("#vTable").innerHTML = `<tr><th>번호</th><th>원문</th><th>번역</th><th>정답</th><th>고침판</th><th>지침 없이</th><th>고침판 수정안</th></tr>` + window.TESTSET.map((t) => {
      const x = (a.items || []).find((i) => i.id === t.id) || {}, y = (b.items || []).find((i) => i.id === t.id) || {};
      const cls = (v) => (v === "unsure" ? "mid" : (v === "error") === (t.expect === "error") ? "ok" : "bad");
      const lab = (v, it) => `${VERDICT[v] || "-"}${it.findings && it.findings[0] ? " · " + esc(it.findings[0].type) : ""}`;
      return `<tr><td>${t.id}</td><td>${esc(t.ko)}</td><td>${esc(t.foreign)}</td><td>${t.expect === "error" ? "오류 · " + esc(t.type) : "문제 없음"}</td><td class="${cls(x.verdict)}">${lab(x.verdict, x)}</td><td class="${cls(y.verdict)}">${lab(y.verdict, y)}</td><td>${x.verdict === "ok" ? "" : esc(x.fix)}</td></tr>`;
    }).join("");
    $("#vStatus").textContent = `${a.model || ""} · ${(Math.max(a.ms || 0, b.ms || 0) / 1000).toFixed(1)}초${a.cached ? " · 같은 요청 재사용(서버 캐시)" : ""}. 한 번 실행한 결과이며 다시 돌리면 달라질 수 있습니다.`;
    $("#toLedger").disabled = false;
  } catch (e) { $("#vStatus").textContent = e.message; }
  finally { $("#runVerify").disabled = false; }
};
$("#toLedger").onclick = () => {
  if (!vResult) return;
  const k = addToLedger(vResult.a.items || [], "검증 예시", { place: "시연용 검증 예시", placeType: "관광지 안내판", owner: "모름" });
  $("#toLedger").disabled = true; $("#toLedger").textContent = `${k}건을 담았습니다`;
};
function renderHuman() {
  const h = ledger.filter((r) => r.human);
  const right = h.filter((r) => r.human === "맞음").length;
  $("#humanScore").innerHTML = h.length ? `<div class="box me"><h4>담당자 확인 ${h.length}건</h4><div class="nums"><div><b>${right}</b><span>맞음</span></div><div><b>${h.length - right}</b><span>오탐</span></div><div><b>${pct(right / h.length)}</b><span>확인된 정밀도</span></div><div><b>${ledger.length - h.length}</b><span>아직 미확인</span></div></div></div>` : `<p class="hint">아직 확인 기록이 없습니다.</p>`;
}

// ---------- visitor screen ----------
const RT = {
  zh: { t: "这个告示是什么意思？", b: "拍下告示，用中文告诉你意思和原因。无需注册。", p: "拍照或选择照片", s: "看看是什么意思", or: "或者直接选一个济州常见规定：", ok: "看懂了", bad: "翻译看不懂 / 有错", m: "意思", d: "可以这样做", w: "为什么", c: "如果违反", src: "依据", none: "这个告示与试点规定无关，只说明了意思。", thx: "谢谢，已转给负责部门检查。", busy: "正在查看…", fail: "暂时无法查看，请稍后再试。" },
  en: { t: "What does this sign mean?", b: "Take a photo of a sign. We explain what it means and why, in English. No sign-up.", p: "Take or choose a photo", s: "Explain this sign", or: "Or pick a common Jeju rule:", ok: "Got it", bad: "Translation is confusing / wrong", m: "Meaning", d: "What to do", w: "Why", c: "If you break it", src: "Based on", none: "This sign is not about a pilot rule, so only its meaning is shown.", thx: "Thank you. Sent to the office in charge for checking.", busy: "Checking…", fail: "Could not check right now. Please try again." },
  ja: { t: "この案内、どういう意味？", b: "案内表示を撮ると、意味と理由を日本語で説明します。登録不要。", p: "写真を撮る・選ぶ", s: "意味を見る", or: "済州でよくあるルールから選ぶこともできます：", ok: "わかりました", bad: "翻訳がわかりにくい・間違い", m: "意味", d: "こうしてください", w: "理由", c: "守らないと", src: "根拠", none: "試行ルールに関係しない案内なので、意味だけ表示します。", thx: "ありがとうございます。担当部署に確認を依頼しました。", busy: "確認中…", fail: "今は確認できません。少し後でもう一度お試しください。" },
};
const RULE_KO = [["J-WALK", "무단횡단 금지"], ["J-LITTER", "쓰레기 무단투기 금지"], ["J-SMOKE", "금연구역"], ["J-SWIM", "입수 금지"], ["J-SEAFOOD", "마을어장 해산물 채취 금지"]];
const RULE_LABEL = { zh: ["禁止乱穿马路", "禁止乱扔垃圾", "禁烟区", "禁止下水", "禁止采捞海产品"], en: ["No jaywalking", "No littering", "No smoking area", "No swimming", "No taking seafood"], ja: ["横断禁止", "ポイ捨て禁止", "禁煙区域", "遊泳禁止", "海産物採取禁止"] };
let rl = "zh", rShot = null, rLast = null;
function rLang(l) {
  rl = l; const t = RT[l];
  $$(".langs button").forEach((b) => b.classList.toggle("on", b.dataset.l === l));
  $("#rTitle").textContent = t.t; $("#rBody").textContent = t.b; $("#rPick").textContent = t.p; $("#rSend").textContent = t.s; $("#rOr").textContent = t.or;
  $("#rRules").innerHTML = RULE_KO.map(([id, ko], i) => `<button data-ko="${esc(ko)}">${esc(RULE_LABEL[l][i])}</button>`).join("");
  $$("#rRules button").forEach((b) => (b.onclick = () => explain({ text: b.dataset.ko })));
  $("#rOut").classList.add("hide");
}
$$(".langs button").forEach((b) => (b.onclick = () => rLang(b.dataset.l)));
rLang("zh");
$("#rFile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; rShot = await shrink(f).catch(() => null); if (rShot) { $("#rPreview").src = rShot.url; $("#rPreview").parentElement.classList.add("has"); } };
$("#rSend").onclick = () => { if (!rShot) { $("#rPick").parentElement.style.borderColor = "var(--err)"; return; } explain({ image: rShot.data }); };
async function explain(input) {
  const t = RT[rl], box = $("#rOut");
  box.classList.remove("hide"); box.innerHTML = `<p>${t.busy}</p>`;
  try {
    const j = await call({ mode: "explain", lang: rl, place: "관광객 화면", ...input });
    if (j.error) throw new Error(j.error);
    rLast = j;
    const row = (k, v) => (v ? `<div class="row"><b>${k}</b>${esc(v)}</div>` : "");
    box.innerHTML = `<h4>${esc(j.sign_foreign || j.sign_ko || "")}</h4>${row(t.m, j.meaning)}${row(t.d, j.do)}${row(t.w, j.why)}${row(t.c, j.consequence)}${j.rule_id ? `<div class="src">${t.src}: ${esc(j.source)}</div>` : `<div class="src">${t.none}</div>`}<div class="acts"><button id="rOk">${t.ok}</button><button id="rBad">${t.bad}</button></div>`;
    if (j.translation_issue && input.image) toLedger(j, "AI 자동 발견");
    $("#rOk").onclick = () => { $("#rOk").disabled = true; };
    $("#rBad").onclick = () => { toLedger(j, "관광객 '이해 안 됨'"); box.querySelector(".acts").innerHTML = `<p class="hint">${t.thx}</p>`; };
  } catch { box.innerHTML = `<p>${t.fail}</p>`; }
}
function toLedger(j, why) {
  addToLedger([{ ko: j.sign_ko || "(사진)", foreign: j.sign_foreign || "", lang: rl, verdict: "unsure", findings: [{ type: j.sign_foreign ? "오역" : "누락", detail: (j.translation_issue || why), rule_id: null }], fix: "", priority: j.rule_id ? "A" : "확인" }], "관광객 화면", { place: `관광객 화면 · ${why}`, placeType: "관광객 화면", owner: "모름" });
}

// ---------- rules page ----------
$("#ruleTable").innerHTML = `<tr><th>번호</th><th>언어</th><th>규칙</th><th>출처</th></tr>` + (window.RULES || []).map((r) => `<tr><td>${r.id}</td><td>${r.lang.map((l) => LANG[l]).join(", ")}</td><td>${esc(r.text)}</td><td>${esc(r.src)}</td></tr>`).join("");

// ---------- start ----------
const start = location.hash.slice(1);
show(["check", "ledger", "verify", "report", "about"].includes(start) ? start : "check");
