/**
 * 熱血ちくわ大運動会 〜箱ひげ図と代表値4チーム対抗戦〜 (main.js)
 */
const sound = new LegoSoundEngine();
const clearedStages = { 1: false, 2: false, 3: false, 4: false };
const s1Ok = { 1: false, 2: false }, s2Ok = { 1: false, 2: false }, s3Ok = { 1: false, 2: false };
let chikuwaPts = 105;
let selectedTeam = 0;
let racePos = [22, 20, 18, 24];
const RACE_SPRITES = ['banana', 'shiba', 'penguin', 'chikuwa'];
const RACE_COLORS = ['#FACC15', '#FB923C', '#38BDF8', '#4ADE80'];
const RACE_SHOUTS = [
    '🔥 ちくわ組が爆走開始！IQRの狭さは安定力の証だぜ！',
    '💨 バナナ監督「くそっ、ちくわ組のIQR=12が安定しすぎてやがる…！」',
    '⚡ 柴犬組「平均値だけじゃねえ、中央値まで守られたら抜けねえぜ！」',
    '🐧 ペンギン組「外れ値が暴れても中央値62はビクともしないペン…」',
    '🏆 ちくわ組「残差の罠までぶち抜いてゴールテープ直前ちく！」',
];

const TEAMS = [
    { name: 'バナナ組', color: '#FACC15', min: 25, q1: 42, med: 56, q3: 70, max: 90, mean: 56 },
    { name: '柴犬組', color: '#FB923C', min: 18, q1: 36, med: 50, q3: 74, max: 96, mean: 58 },
    { name: 'ペンギン組', color: '#38BDF8', min: 30, q1: 44, med: 54, q3: 68, max: 84, mean: 55 },
    { name: 'ちくわ組', color: '#4ADE80', min: 40, q1: 48, med: 54, q3: 60, max: 72, mean: 54 },
];

function showScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); }
function toggleAudio() { const btn = document.getElementById('btn-audio'); if (sound && btn) sound.toggleMute(btn, 'main'); }
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); drawRaceTrack(); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); drawRaceTrack(); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
    if (num === 1) drawBoxPlot();
    if (num === 2) updateOutlier(document.getElementById('outlier-slider')?.value || 70);
    drawRaceTrack();
}

function drawRaceTrack(shoutText) {
    const cv = document.getElementById('race-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#92400E'; ctx.fillRect(0, 0, cv.width, cv.height);
    // レーン白線
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
        const y = i * (cv.height / 4);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cv.width, y); ctx.stroke();
    }
    // ゴールライン（白黒チェッカー）
    const gx = cv.width - 24;
    for (let r = 0; r < 8; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#FFFFFF' : '#111827';
        ctx.fillRect(gx, r * 7.5, 6, 7.5);
        ctx.fillStyle = r % 2 === 1 ? '#FFFFFF' : '#111827';
        ctx.fillRect(gx + 6, r * 7.5, 6, 7.5);
    }
    // 4チームランナー
    racePos.forEach((pct, i) => {
        const x = 14 + (Math.min(92, pct) / 100) * (gx - 28);
        const y = 3 + i * 13.5;
        ctx.fillStyle = RACE_COLORS[i];
        ctx.fillRect(4, y + 4, 8, 6);
        if (window.LegoPixelWorld) {
            window.LegoPixelWorld.drawSprite(ctx, RACE_SPRITES[i], x, y - 3, 1.0, 0, { mood: i === 3 ? 'doya' : 'normal' });
        } else {
            ctx.beginPath(); ctx.arc(x + 8, y + 6, 5, 0, Math.PI * 2); ctx.fill();
        }
    });
    if (shoutText) {
        const sh = document.getElementById('race-shout');
        if (sh) sh.textContent = shoutText;
    }
}

function advanceRace(customMsg) {
    racePos[3] = Math.min(92, racePos[3] + 9);
    racePos[0] = Math.min(84, racePos[0] + 2 + Math.floor(Math.random() * 3));
    racePos[1] = Math.min(82, racePos[1] + 2 + Math.floor(Math.random() * 3));
    racePos[2] = Math.min(80, racePos[2] + 2 + Math.floor(Math.random() * 3));
    const idx = Math.floor(Math.random() * (RACE_SHOUTS.length - 1)) + 1;
    drawRaceTrack(customMsg || RACE_SHOUTS[idx]);
}

function addScore(pts) {
    chikuwaPts += pts;
    document.getElementById('nk-s4') && (document.getElementById('nk-s4').textContent = String(chikuwaPts));
    document.getElementById('clear-score') && (document.getElementById('clear-score').textContent = String(chikuwaPts));
}

function updateProgress() {
    for (let i = 1; i <= 4; i++) {
        document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
        const b = document.getElementById(`badge-s${i}`);
        if (b && clearedStages[i] && i < 4) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); }
    }
    document.getElementById('clear-stages') && (document.getElementById('clear-stages').textContent = `${Object.values(clearedStages).filter(Boolean).length}/4`);
}

function showClear() {
    sound.playFanfare(); showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateProgress();
    LegoUI.mountPasscodeBox('passcode-slot', '四分位範囲と中央値と残差の罠を見抜いて熱血総合優勝ちく', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [{ icon: '★', label: '決勝4問以上', earned: qCnt >= 4 }, { icon: '👑', label: '熱血完全優勝', earned: qCnt === 6 }]
    });
}

/* タイトル競技場Canvas */
function drawTitleTrack() {
    const cv = document.getElementById('nk-title-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#2563EB'; ctx.fillRect(0, 0, cv.width, 76);
    ctx.fillStyle = '#D97706'; ctx.fillRect(0, 76, cv.width, 134);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    for (let y = 108; y < 200; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cv.width, y); ctx.stroke(); }
    if (window.LegoPixelWorld) {
        window.LegoPixelWorld.drawSprite(ctx, 'banana', 84, 68, 2.5, 0, { mood: 'doya' });
        window.LegoPixelWorld.drawSprite(ctx, 'shiba', 186, 98, 2.5, 0, { mood: 'normal' });
        window.LegoPixelWorld.drawSprite(ctx, 'penguin', 292, 128, 2.5, 0, { mood: 'kyomu' });
        window.LegoPixelWorld.drawSprite(ctx, 'chikuwa', 392, 152, 2.5, 0, { mood: 'doya' });
    }
}

/* 競技1: 4チーム箱ひげ図 */
function pickTeam(i) {
    selectedTeam = i; sound.playClick();
    document.querySelectorAll('#s1-team-btns .nk-chip').forEach(b => b.classList.toggle('active', Number(b.dataset.t) === i));
    drawBoxPlot();
}
function drawBoxPlot() {
    const cv = document.getElementById('box-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#14100E'; ctx.fillRect(0, 0, cv.width, cv.height);
    const sx = (v) => 110 + (v / 100) * 420;
    ctx.strokeStyle = '#78716C'; ctx.lineWidth = 1;
    for (let v = 0; v <= 100; v += 20) {
        const x = sx(v); ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, 182); ctx.stroke();
        ctx.fillStyle = '#D6D3C4'; ctx.font = 'bold 10px Consolas'; ctx.textAlign = 'center'; ctx.fillText(String(v), x, 198);
    }
    TEAMS.forEach((t, i) => {
        const y = 40 + i * 40;
        const hi = i === selectedTeam;
        ctx.fillStyle = hi ? '#FEF08A' : '#E7E5E4'; ctx.font = hi ? 'bold 12px sans-serif' : '11px sans-serif';
        ctx.textAlign = 'left'; ctx.fillText(t.name, 14, y + 4);
        ctx.strokeStyle = t.color; ctx.lineWidth = hi ? 3 : 2;
        ctx.beginPath(); ctx.moveTo(sx(t.min), y); ctx.lineTo(sx(t.max), y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx(t.min), y - 8); ctx.lineTo(sx(t.min), y + 8);
        ctx.moveTo(sx(t.max), y - 8); ctx.lineTo(sx(t.max), y + 8); ctx.stroke();
        ctx.fillStyle = hi ? t.color : 'rgba(255,255,255,0.16)';
        ctx.fillRect(sx(t.q1), y - 12, sx(t.q3) - sx(t.q1), 24);
        ctx.strokeRect(sx(t.q1), y - 12, sx(t.q3) - sx(t.q1), 24);
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(sx(t.med), y - 12); ctx.lineTo(sx(t.med), y + 12); ctx.stroke();
        // 平均×
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2;
        const mx = sx(t.mean);
        ctx.beginPath(); ctx.moveTo(mx - 4, y - 4); ctx.lineTo(mx + 4, y + 4); ctx.moveTo(mx + 4, y - 4); ctx.lineTo(mx - 4, y + 4); ctx.stroke();
    });
    const t = TEAMS[selectedTeam];
    const sl = document.getElementById('s1-stat-line');
    if (sl) sl.innerHTML = `<strong>${t.name}：</strong>最小${t.min} / Q1=${t.q1} / 中央値${t.med} / Q3=${t.q3} / 最大${t.max} / 平均(×)=${t.mean} ｜ 四分位範囲=<strong>${t.q3 - t.q1}</strong> / 範囲=<strong>${t.max - t.min}</strong>`;
}

function renderS1Checks() {
    const w = document.getElementById('s1-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s1Ok[1] ? 'ok' : ''}"><strong>問1：</strong>4チーム中で<strong>四分位範囲（Q3−Q1）が最も狭い</strong>（一番安定している）組は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkSt(1,1,false,this)">柴犬組（38）</button><button type="button" class="opt-btn" onclick="chkSt(1,1,true,this)">ちくわ組（12）</button></div></div>
        <div class="chk-card ${s1Ok[2] ? 'ok' : ''}"><strong>問2：</strong>平均値(<code>×</code>)が中央値より<strong>明らかに大きい</strong>組は？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkSt(1,2,true,this)">柴犬組（平均58＞中央50）</button><button type="button" class="opt-btn" onclick="chkSt(1,2,false,this)">バナナ組（平均56＝中央56）</button></div></div>`;
}

/* 競技2: 外れ値スライダー（ドットプロット＋リアルタイム箱ひげ図2段連動） */
function updateOutlier(val) {
    const v = Number(val);
    document.getElementById('outlier-val') && (document.getElementById('outlier-val').textContent = String(v));
    const arr = [50, 55, 60, 62, 65, 68, v].sort((a, b) => a - b);
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const med = arr[3];
    const q1 = arr[1], q3 = arr[5];
    const iqr = q3 - q1;
    const upperFence = q3 + 1.5 * iqr;
    const lowerFence = q1 - 1.5 * iqr;
    const inliers = arr.filter(x => x >= lowerFence && x <= upperFence);
    const outliers = arr.filter(x => x < lowerFence || x > upperFence);

    document.getElementById('out-mean') && (document.getElementById('out-mean').textContent = mean.toFixed(1));
    document.getElementById('out-med') && (document.getElementById('out-med').textContent = String(med));
    document.getElementById('out-iqr') && (document.getElementById('out-iqr').textContent = String(iqr));
    document.getElementById('out-rng') && (document.getElementById('out-rng').textContent = String(arr[6] - arr[0]));
    document.getElementById('out-fence') && (document.getElementById('out-fence').textContent = upperFence.toFixed(1));

    const stEl = document.getElementById('out-status');
    if (stEl) {
        if (outliers.length > 0) {
            stEl.textContent = '🚨 外れ値発生！（ひげから分離）';
            stEl.classList.add('alert');
        } else {
            stEl.textContent = '✅ 通常範囲内';
            stEl.classList.remove('alert');
        }
    }

    const cv = document.getElementById('out-cv'); if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#14100E'; ctx.fillRect(0, 0, cv.width, cv.height);
    const sx = (x) => 36 + ((x - 40) / 210) * 490;

    // 外れ値判定ライン（Q3 + 1.5×IQR）
    const fx = sx(Math.min(250, upperFence));
    ctx.save();
    ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(fx, 18); ctx.lineTo(fx, 182); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#FCA5A5'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`上限 ${upperFence.toFixed(1)}`, fx + 4, 24);

    // 上段ラベル＆ドットプロット
    ctx.fillStyle = '#D6D3C4'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('ドットプロット', 10, 42);
    ctx.strokeStyle = '#57534E'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(36, 72); ctx.lineTo(526, 72); ctx.stroke();
    arr.forEach((x, idx) => {
        const isOut = x > upperFence || x < lowerFence;
        ctx.fillStyle = isOut ? '#EF4444' : '#38BDF8';
        ctx.beginPath(); ctx.arc(sx(x), 60, idx === 6 ? 7 : 5.5, 0, Math.PI * 2); ctx.fill();
        if (isOut) {
            ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.stroke();
        }
    });
    // 中央値(緑縦線) & 平均(黄×)
    ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(sx(med), 34); ctx.lineTo(sx(med), 78); ctx.stroke();
    ctx.fillStyle = '#86EFAC'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('中央値', sx(med), 28);
    ctx.fillStyle = '#FACC15'; ctx.font = 'bold 12px Consolas'; ctx.fillText('×平均', sx(mean), 46);

    // 下段：リアルタイム箱ひげ図
    ctx.fillStyle = '#D6D3C4'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('箱ひげ図', 10, 106);
    const by = 136;
    const wMin = inliers[0];
    const wMax = inliers[inliers.length - 1];
    ctx.strokeStyle = '#FDBA74'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(sx(wMin), by); ctx.lineTo(sx(wMax), by); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx(wMin), by - 9); ctx.lineTo(sx(wMin), by + 9);
    ctx.moveTo(sx(wMax), by - 9); ctx.lineTo(sx(wMax), by + 9); ctx.stroke();
    // 箱
    ctx.fillStyle = 'rgba(249,115,22,0.45)';
    ctx.fillRect(sx(q1), by - 14, Math.max(4, sx(q3) - sx(q1)), 28);
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
    ctx.strokeRect(sx(q1), by - 14, Math.max(4, sx(q3) - sx(q1)), 28);
    // 中央値線
    ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx(med), by - 14); ctx.lineTo(sx(med), by + 14); ctx.stroke();
    // 平均値×
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
    const mx = sx(mean);
    ctx.beginPath(); ctx.moveTo(mx - 4, by - 4); ctx.lineTo(mx + 4, by + 4); ctx.moveTo(mx + 4, by - 4); ctx.lineTo(mx - 4, by + 4); ctx.stroke();
    // 分離された外れ値○
    outliers.forEach(ox => {
        ctx.fillStyle = '#14100E';
        ctx.beginPath(); ctx.arc(sx(ox), by, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#FCA5A5'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`○ 外れ値！(${ox})`, Math.min(486, sx(ox)), by + 26);
    });

    // 共通目盛り
    ctx.strokeStyle = '#78716C'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(36, 182); ctx.lineTo(526, 182); ctx.stroke();
    [50, 100, 150, 200, 240].forEach(t => {
        ctx.fillStyle = '#D6D3C4'; ctx.font = 'bold 10px Consolas'; ctx.textAlign = 'center'; ctx.fillText(String(t), sx(t), 200);
    });
}

function renderS2Checks() {
    const w = document.getElementById('s2-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s2Ok[1] ? 'ok' : ''}"><strong>問1：</strong>7人目を240点にしたとき、<strong>全く動かなかった</strong>値はどれ？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkSt(2,1,true,this)">中央値（62）と四分位範囲（13）</button><button type="button" class="opt-btn" onclick="chkSt(2,1,false,this)">平均値と範囲</button></div></div>
        <div class="chk-card ${s2Ok[2] ? 'ok' : ''}"><strong>問2：</strong>外れ値が混ざるデータの代表値として頑健（影響を受けにくい）なのは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkSt(2,2,true,this)">中央値</button><button type="button" class="opt-btn" onclick="chkSt(2,2,false,this)">平均値</button></div></div>`;
}

function renderS3Checks() {
    const w = document.getElementById('s3-checks'); if (!w) return;
    w.innerHTML = `
        <div class="chk-card ${s3Ok[1] ? 'ok' : ''}"><strong>問1（2025プレ共テ型）：</strong>図が「残差（実測−推定）の箱ひげ図」のとき、販売数そのものの大小を直接比較できる？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkSt(3,1,false,this)">直接比較できる</button><button type="button" class="opt-btn" onclick="chkSt(3,1,true,this)">できない（ずれの比較だけ）</button></div></div>
        <div class="chk-card ${s3Ok[2] ? 'ok' : ''}"><strong>問2：</strong>「残差の中央値が0」が意味することは？
            <div class="opts-row"><button type="button" class="opt-btn" onclick="chkSt(3,2,true,this)">予測値からのずれが半分ずつ上下</button><button type="button" class="opt-btn" onclick="chkSt(3,2,false,this)">売り上げが0個だった</button></div></div>`;
}

function chkSt(st, id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) {
        sound.playSuccess(); addScore(20);
        if (st === 1) { s1Ok[id] = true; if (s1Ok[1] && s1Ok[2]) clearedStages[1] = true; }
        if (st === 2) { s2Ok[id] = true; if (s2Ok[1] && s2Ok[2]) clearedStages[2] = true; }
        if (st === 3) { s3Ok[id] = true; if (s3Ok[1] && s3Ok[2]) clearedStages[3] = true; }
        advanceRace();
        updateProgress();
    } else sound.playAlert();
}

const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora', title: '📘 虎の巻：箱ひげ図・代表値・残差', soundEngine: sound,
    tabs: [
        { label: '1. 5数要約と四分位範囲', html: '<p>最小値・第1四分位数(Q1)・中央値(Q2)・第3四分位数(Q3)・最大値。<strong>四分位範囲 = Q3 − Q1</strong>（中央50%の幅）。</p>' },
        { label: '2. 外れ値への強さ', html: '<p><strong>平均値・範囲・標準偏差</strong>は極端な外れ値に強く引っ張られる！<strong>中央値・四分位範囲</strong>は外れ値に強い！</p>' },
        { label: '3. 残差の箱ひげ図', html: '<p><code>残差 = 実測値 − 推定値</code>。残差の箱ひげ図から「元の販売数」の大小は直接読めないのが超定番の罠！</p>' },
    ]
});

const quizDataRaw = [
    {
        title: 'Q1. 四分位範囲 Q3 − Q1 の計算',
        conceptCard: {"img": "./card_outlier_boxplot.jpg", "title": "⚖️ 1コマ図解：外れ値に弱い平均 vs びくともしない中央値", "caption": "巨大な外れ値（右端おにぎり）が乗ると平均（黄玉）は右へ大きく動くけど、中央のハムスター（中央値）は安定！"},
        miniLab: {"type": "outlier"},
        text: '図の箱ひげ図（最小20・Q1=40・中央56・Q3=72・最大90）から四分位範囲を求めよ。',
        guideHint: '「箱の右端(Q3=72)」から「箱の左端(Q1=40)」を引き算しよう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図1：5数要約（最小20・Q1=40・中央56・Q3=72・最大90）の箱ひげ図</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 116" role="img" aria-label="最小20, Q1=40, 中央56, Q3=72, 最大90の箱ひげ図">
                <rect x="0" y="0" width="560" height="116" rx="6" fill="#0B152B"/>
                <line x1="80" y1="50" x2="480" y2="50" stroke="#FDBA74" stroke-width="2.5"/>
                <line x1="80" y1="36" x2="80" y2="64" stroke="#FDBA74" stroke-width="2.5"/>
                <line x1="480" y1="36" x2="480" y2="64" stroke="#FDBA74" stroke-width="2.5"/>
                <rect x="194" y="28" width="182" height="44" rx="4" fill="#7C2D12" stroke="#FACC15" stroke-width="2.2"/>
                <line x1="285" y1="28" x2="285" y2="72" stroke="#FFFFFF" stroke-width="2.5"/>
                <text x="80" y="92" fill="#CBD5E1" font-size="11" text-anchor="middle">最小20</text>
                <text x="194" y="92" fill="#FEF08A" font-size="11.5" font-weight="bold" text-anchor="middle">Q1=40</text>
                <text x="285" y="92" fill="#FFFFFF" font-size="11" text-anchor="middle">中央56</text>
                <text x="376" y="92" fill="#FEF08A" font-size="11.5" font-weight="bold" text-anchor="middle">Q3=72</text>
                <text x="480" y="92" fill="#CBD5E1" font-size="11" text-anchor="middle">最大90</text>
                <text x="285" y="18" fill="#FDE047" font-size="11" font-weight="bold" text-anchor="middle">← 箱全体の幅（Q3 − Q1）＝ 四分位範囲 →</text>
            </svg>
        </div>
    </div>`,
        opts: ['四分位範囲は 20 である', '四分位範囲は 32 である', '四分位範囲は 50 である', '四分位範囲は 16 である'],
        ans: 1, exp: '四分位範囲 = Q3 − Q1 = 72 − 40 = 32 です。',
        elimReasons: {
            '四分位範囲は 20 である': 'それは Q1 と最小値の差であり、箱全体の幅ではありません。',
            '四分位範囲は 50 である': 'それは最大値と Q1 の差にあたり、Q3 の位置を見ていません。',
            '四分位範囲は 16 である': 'それは箱の半分（中央値までの片側）だけの幅になっています。'
        }
    },
    {
        title: 'Q2. 範囲と平均値×の定義（2026年6月進研模試型）',
        text: '箱ひげ図における「範囲」および <code>×</code> 印の意味として正しいものはどれか。',
        guideHint: '「範囲」はデータ全体の広がり（一番右 − 一番左）、「四分位範囲」は箱の幅（Q3 − Q1）だよ！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表2：箱ひげ図の記号・指標の意味一覧</div>
        <table class="mock-tbl">
            <thead><tr><th>指標 / 記号</th><th>意味・計算式</th></tr></thead>
            <tbody>
                <tr><td><strong>範囲</strong></td><td class="q-blank" data-reveal="最大値 − 最小値">［ ？ ］</td></tr>
                <tr><td><strong>四分位範囲</strong></td><td>Q3（第3四分位数）− Q1（第1四分位数）</td></tr>
                <tr><td><strong>箱の中の縦線 ／ ×印</strong></td><td>縦線＝中央値 ／ ×印＝平均値</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['範囲は最大と中央の差', '範囲は最大と最小の差', '範囲はQ3とQ1の差', '×印は中央値を表すよ'],
        ans: 1, exp: '範囲 = 最大値 − 最小値、×印は平均値を表します（Q3−Q1は四分位範囲）。',
        elimReasons: {
            '範囲は最大と中央の差': 'データの片側だけになっており、全体の広がりを示しません。',
            '範囲はQ3とQ1の差': 'Q3 − Q1 は「四分位範囲」の定義であり、単なる範囲とは別です。',
            '×印は中央値を表すよ': '中央値は箱の中の縦線で示され、×印とは別の指標です。'
        }
    },
    {
        title: 'Q3. 外れ値が追加された時の代表値',
        text: '図のように極端に大きな外れ値が1個加わったとき、最も適切な説明はどれか。',
        guideHint: '極端に大きい1件が加わってもほとんど動かない「外れ値に強い代表値」を選ぼう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図3：右端に外れ値が1件追加されたときの各指標の変化</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 94" role="img" aria-label="外れ値1件追加時の分布図">
                <rect x="0" y="0" width="560" height="94" rx="6" fill="#0B152B"/>
                <line x1="36" y1="46" x2="524" y2="46" stroke="#64748B" stroke-width="2"/>
                <circle cx="70" cy="46" r="7" fill="#38BDF8"/><circle cx="94" cy="46" r="7" fill="#38BDF8"/>
                <circle cx="118" cy="46" r="7" fill="#38BDF8"/><circle cx="142" cy="46" r="7" fill="#38BDF8"/>
                <circle cx="486" cy="46" r="9" fill="#EF4444" stroke="#FEF08A" stroke-width="2"/>
                <text x="486" y="25" fill="#FCA5A5" font-size="11" font-weight="bold" text-anchor="middle">外れ値追加！</text>
                <text x="280" y="78" fill="#FEF08A" font-size="10.5" text-anchor="middle">平均値・範囲・標準偏差 → 大きく変化 ／ 中央値・IQR → 動きにくい</text>
            </svg>
        </div>
    </div>`,
        opts: ['平均値だけが動かず安定', '中央値は外れ値に強いよ', '範囲はまったく変化しない', '標準偏差が必ず半分になる'],
        ans: 1, exp: '極端な値があっても中央値と四分位範囲はほとんど動かないため外れ値に頑健です。',
        elimReasons: {
            '平均値だけが動かず安定': '平均値は全データの合計で割るため、極端な値に最も引っ張られます。',
            '範囲はまったく変化しない': '範囲は最大値 − 最小値なので、右端の外れ値で大きく広がります。',
            '標準偏差が必ず半分になる': 'ばらつきは縮小するどころか逆に大きく増加します。'
        }
    },
    {
        title: 'Q4. 残差の箱ひげ図（2025プレ共テ型）',
        text: '図のような「残差の箱ひげ図」を読み取る際の正しい理解はどれか。',
        guideHint: '残差 ＝ 「実測値 − 推定値（予測とのズレ）」！元の絶対量そのものは読み取れないよ。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図4：残差の定義と 0 ラインの箱ひげ図</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 100" role="img" aria-label="残差0ラインを基準にした箱ひげ図">
                <rect x="0" y="0" width="560" height="100" rx="6" fill="#0B152B"/>
                <line x1="280" y1="14" x2="280" y2="82" stroke="#FACC15" stroke-width="2" stroke-dasharray="5 3"/>
                <line x1="120" y1="48" x2="430" y2="48" stroke="#FDBA74" stroke-width="2"/>
                <rect x="190" y="32" width="170" height="32" rx="4" fill="#7C2D12" stroke="#FDE047" stroke-width="2"/>
                <line x1="265" y1="32" x2="265" y2="64" stroke="#FFF" stroke-width="2.2"/>
                <text x="280" y="94" fill="#FDE047" font-size="11" font-weight="bold" text-anchor="middle">残差 ＝ 0（予測ピッタリ）</text>
                <text x="115" y="24" fill="#93C5FD" font-size="10" text-anchor="middle">− 予測より低い</text>
                <text x="445" y="24" fill="#86EFAC" font-size="10" text-anchor="middle">＋ 予測より高い</text>
            </svg>
        </div>
    </div>`,
        opts: ['販売数そのものを比較可', '残差は実測−推定のずれ', '中央値が大きいほど売れた', '外れ値は常に0を示すよ'],
        ans: 1, exp: '残差 = 実測値 − 推定値（予測誤差）です。元の販売数そのものは直接読めません。',
        elimReasons: {
            '販売数そのものを比較可': '基準の推定値が消えているため、元の販売数の大小は分かりません。',
            '中央値が大きいほど売れた': '残差が大きいのは「予測より上振れた」だけで絶対量とは別です。',
            '外れ値は常に0を示すよ': '残差0は予測的中の意味であり、外れ値は大きく外れた値です。'
        }
    },
    {
        title: 'Q5. 平日vs週末の大小判定（2025年2月進研模試型）',
        text: '図のように「平日の最大値 ＜ 週末の最小値」となっているとき、確実に言えることはどれか。',
        guideHint: '平日のいちばん大きい値ですら、週末のいちばん小さい値より左側（小さい）にあるよ！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図5：平日と週末の箱ひげ図（一切重なりなし！）</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 112" role="img" aria-label="平日の最大値が週末の最小値を下回る箱ひげ図">
                <rect x="0" y="0" width="560" height="112" rx="6" fill="#0B152B"/>
                <text x="46" y="38" fill="#38BDF8" font-size="12" font-weight="bold">平日</text>
                <line x1="96" y1="34" x2="256" y2="34" stroke="#38BDF8" stroke-width="2.5"/>
                <rect x="132" y="22" width="82" height="24" rx="3" fill="#0E7490" stroke="#7DD3FC" stroke-width="1.8"/>
                <line x1="256" y1="16" x2="256" y2="92" stroke="#FACC15" stroke-width="1.5" stroke-dasharray="4 3"/>
                <text x="46" y="78" fill="#FACC15" font-size="12" font-weight="bold">週末</text>
                <line x1="296" y1="74" x2="510" y2="74" stroke="#FACC15" stroke-width="2.5"/>
                <rect x="346" y="62" width="108" height="24" rx="3" fill="#B45309" stroke="#FDE047" stroke-width="1.8"/>
                <text x="276" y="102" fill="#FEF08A" font-size="10.5" font-weight="bold" text-anchor="middle">平日の最大値 ＜ 週末の最小値（完全分離）</text>
            </svg>
        </div>
    </div>`,
        opts: ['平日の売上は週末より多い', '全平日が週末最小値を下回る', '平日と週末は同じ分布である', '週末の最大値より平日が上'],
        ans: 1, exp: '平日の最大値ですら週末の最小値より小さいため、すべての平日データが週末最小値を下回ります。',
        elimReasons: {
            '平日の売上は週末より多い': '図の横軸方向で平日は左側、週末は右側にあり大小が逆です。',
            '平日と週末は同じ分布である': '箱もひげも一切重なっていないため同じ分布ではありません。',
            '週末の最大値より平日が上': '平日の最大値は週末の最小値にすら届いていません。'
        }
    },
    {
        title: 'Q6. 2組の箱ひげ図比較（2026本試験型）',
        text: '図の G1（広め）と G2（狭め）の比較として最も適切な記述はどれか。',
        guideHint: '「ひげ全体の長さ（範囲）」も「箱の幅（四分位範囲）」も G1 と G2 のどちらが大きいかな？',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図6：G1 と G2 の箱ひげ図の広がり比較</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 112" role="img" aria-label="G1が広くG2が狭い2組の箱ひげ図">
                <rect x="0" y="0" width="560" height="112" rx="6" fill="#0B152B"/>
                <text x="46" y="38" fill="#FDBA74" font-size="12" font-weight="bold">G1</text>
                <line x1="88" y1="34" x2="510" y2="34" stroke="#FDBA74" stroke-width="2.5"/>
                <rect x="166" y="22" width="248" height="24" rx="3" fill="#7C2D12" stroke="#FDBA74" stroke-width="1.8"/>
                <text x="46" y="78" fill="#86EFAC" font-size="12" font-weight="bold">G2</text>
                <line x1="208" y1="74" x2="394" y2="74" stroke="#86EFAC" stroke-width="2.5"/>
                <rect x="252" y="62" width="94" height="24" rx="3" fill="#14532D" stroke="#86EFAC" stroke-width="1.8"/>
                <text x="296" y="102" fill="#CBD5E1" font-size="10.5" text-anchor="middle">※ 箱ひげ図は25%区切りの分布形状のみを示し、データ個数は分からない</text>
            </svg>
        </div>
    </div>`,
        opts: ['中央値は必ず平均値と一致', 'G1の方が散らばりが大きい', 'G2の最大値が一番大きいよ', '箱ひげ図で個数が確定する'],
        ans: 1, exp: '範囲も四分位範囲も G1 の方が大きいため、G1 の方がデータの散らばりが大きいです。',
        elimReasons: {
            '中央値は必ず平均値と一致': '分布が左右非対称であれば中央値と平均値は一致しません。',
            'G2の最大値が一番大きいよ': '図の右端（最大値）を比べると G1 の方がさらに右にあります。',
            '箱ひげ図で個数が確定する': '箱ひげ図は割合（25%区切り）のみを示し、データ個数は読めません。'
        }
    },
];

let quizData = [], quizAnswers = {};
function prepareQuiz() {
    const slots = LegoUI.buildBalancedSlots(quizDataRaw.length, 4);
    quizData = quizDataRaw.map((q, idx) => {
        const ansText = q.opts[q.ans], dist = q.opts.filter((_, i) => i !== q.ans);
        const slot = slots[idx] % 4, newOpts = []; let di = 0;
        for (let s = 0; s < 4; s++) newOpts.push(s === slot ? ansText : dist[di++]);
        return { ...q, opts: newOpts, ans: slot };
    });
}
function runQuizGuide(qi) {
    const q = quizData[qi]; if (!q) return;
    const wrongs = q.opts.map((_, idx) => idx).filter(idx => idx !== q.ans).slice(0, 2);
    const lines = wrongs.map(oi => {
        const row = document.getElementById(`qrow-${qi}-${oi}`);
        if (row) { row.classList.add('elim'); row.querySelector('.quiz-elim-btn')?.classList.add('active'); }
        const optText = q.opts[oi];
        const reason = (q.elimReasons && q.elimReasons[optText]) || '図や定義と矛盾する選択肢です。';
        return `<div>✂️ <strong>${oi + 1}. ${optText}</strong> を除外：${reason}</div>`;
    });
    const box = document.getElementById(`qguide-${qi}`);
    if (box) {
        box.innerHTML = '<strong>💡 絞込ガイド（誤答カット＆理由）：</strong>' + lines.join('');
        box.classList.add('show');
    }
    sound.playClick();
}
function renderQuiz() {
    const wrap = document.getElementById('quiz-list'); if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `<div class="quiz-card" id="qcard-${qi}">
        <div class="quiz-qtitle">${q.title}</div><div class="quiz-qtext">${q.text}</div>
        <div class="quiz-visual">${q.svg}</div>
        <div class="quiz-guide-row">
            <button type="button" class="quiz-guide-btn" data-qi="${qi}" onclick="runQuizGuide(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
            <div class="quiz-guide-box" id="qguide-${qi}"></div>
        </div>
        <div class="quiz-opts">${q.opts.map((opt, oi) => `<div class="quiz-opt-row" id="qrow-${qi}-${oi}">
            <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${opt}</button>
            <button type="button" class="quiz-elim-btn" onclick="toggleElim(${qi},${oi},this)">✂️</button>
        </div>`).join('')}</div>
        <div class="quiz-exp" id="qexp-${qi}"></div></div>`).join('');
}
function toggleElim(qi, oi, btn) { document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim'); btn.classList.toggle('active'); sound.playClick(); }
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi], card = document.getElementById(`qcard-${qi}`); if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    if (oi === q.ans) { sound.playSuccess(); addScore(10); advanceRace('🏃 正解！ちくわ組が決勝トラックでスパートちく！'); } else sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) { expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解ちく！</strong>' : '❌ <strong>不正解ちく！</strong>'} ${q.exp}`; expEl.classList.add('show'); }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) { b4.classList.add('ok'); clearedStages[4] = true; updateProgress(); } }
}

drawTitleTrack();
drawRaceTrack();
drawBoxPlot();
renderS1Checks();
updateOutlier(70);
renderS2Checks();
renderS3Checks();
prepareQuiz();
renderQuiz();
updateProgress();
