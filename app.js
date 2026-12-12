// Kiryu Minwa Portal Interactive Engine (Sakaino Karuta 44 cards + 111 Minwa Files + Yoshiyuki Research)

const GOJUON_ROWS = {
  'あ行': ['あ', 'い', 'う', 'え', 'お'],
  'か行': ['か', 'き', 'く', 'け', 'こ'],
  'さ行': ['さ', 'し', 'す', 'せ', 'そ'],
  'た行': ['た', 'ち', 'つ', 'て', 'と'],
  'な行': ['な', 'に', 'ぬ', 'ね', 'の'],
  'は行': ['は', 'ひ', 'ふ', 'へ', 'ほ'],
  'ま行': ['ま', 'み', 'む', 'め', 'も'],
  'や行': ['や', 'ゆ', 'よ'],
  'ら行': ['ら', 'り', 'る', 'れ', 'ろ'],
  'わ行': ['わ']
};

let SAKAINO_KARUTA_ALL = [];
let KIRYU_MINWA_STORIES = [];
let ARCHIVE_DATABASE = [];

let filteredArchiveItems = [];
let currentPage = 1;
const ITEMS_PER_PAGE = 32;

let currentCategory = 'all';
let currentType = 'all';
let currentSearchQuery = '';

// 1. Generate 44 Sakaino Karuta Cards
function initSakainoKaruta() {
  const letters = ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ', 'た', 'ち', 'つ', 'て', 'と', 'な', 'に', 'ぬ', 'ね', 'の', 'は', 'ひ', 'ふ', 'へ', 'ほ', 'ま', 'み', 'む', 'め', 'も', 'や', 'ゆ', 'よ', 'ら', 'り', 'る', 'れ', 'ろ', 'わ'];
  
  SAKAINO_KARUTA_ALL = letters.map(letter => {
    return {
      letter: letter,
      id: `karuta_${letter}`,
      title: `境野かるた「${letter}」の札`,
      poem: `【${letter}】の札（境野かるた）`,
      desc: `清水義男 著『境野かるた』。境野の歴史、人物、自然、民話の数々を後世へ伝える大切な一枚です。`,
      efuda: `assets/images/karuta/efuda_${letter}.jpg`,
      yomifuda: `assets/images/karuta/yomi_${letter}_front.jpg`,
      yomifuda_back: `assets/images/karuta/yomi_${letter}_back.jpg`,
      audio: `assets/images/karuta/audio_${letter}.mp3`,
      category: '境野かるた'
    };
  });
  
  // Custom titles for known letters
  const titles = {
    'あ': '南の分署で火の用心',
    'い': '白いゆげと笑い声（いづみ湯）',
    'う': '今でも大好き境野小（大イチョウ）',
    'え': '松原の渡し・水難事故の歴史',
    'お': '親子三代渡って安全 松原の橋',
    'か': '境野区行政の歌',
    'き': '切り拓く初鍬ふるう高橋丹波',
    'さ': '散歩する姿ものどか遊歩道',
    'た': '大正のクレヨン画見事に再開花',
    'な': '夏祭り 暴れ神輿が話題呼ぶ',
    'ぬ': '抜きん出た万葉学者 橋本直香',
    'れ': '歴史をつなぐ境野の町並み',
    'ろ': '水処理センターの歌',
    'わ': '渡良瀬の清き流れとともに'
  };
  
  SAKAINO_KARUTA_ALL.forEach(k => {
    if (titles[k.letter]) {
      k.title = `境野かるた「${k.letter}」：${titles[k.letter]}`;
      k.poem = `${k.letter}〜 ${titles[k.letter]}`;
    }
  });
}

function renderSakainoKaruta(rowFilter = 'all') {
  const grid = document.getElementById('sakainoKarutaGrid');
  grid.innerHTML = '';
  
  let targetLetters = [];
  if (rowFilter === 'all') {
    targetLetters = SAKAINO_KARUTA_ALL;
  } else if (GOJUON_ROWS[rowFilter]) {
    const list = GOJUON_ROWS[rowFilter];
    targetLetters = SAKAINO_KARUTA_ALL.filter(k => list.includes(k.letter));
  }
  
  targetLetters.forEach(k => {
    const card = document.createElement('div');
    card.className = 'karuta-card';
    card.onclick = () => openKarutaModal(k);
    
    card.innerHTML = `
      <div class="card-thumb-wrapper">
        <img src="${k.efuda}" alt="${k.title}" class="card-thumb" onerror="this.src='assets/images/scene1.jpg'">
        <span class="card-letter-badge">${k.letter}</span>
      </div>
      <div class="card-info">
        <h4 class="card-poem">${k.poem}</h4>
        <div class="card-category">
          <span>境野かるた</span>
          <span class="card-has-audio">🔊 タップで開く</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function openKarutaModal(k) {
  const modal = document.getElementById('karutaModal');
  const body = document.getElementById('modalBody');
  
  body.innerHTML = `
    <div class="modal-karuta-view">
      <div class="modal-img-box">
        <img src="${k.efuda}" alt="${k.title}" onerror="this.src='assets/images/scene1.jpg'">
        <div style="margin-top:12px; display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <img src="${k.yomifuda}" alt="読み札 表面" onerror="this.style.display='none'">
          <img src="${k.yomifuda_back}" alt="読み札 裏面解説" onerror="this.style.display='none'">
        </div>
      </div>
      <div class="modal-details">
        <span class="section-tag">境野かるた「${k.letter}」の札</span>
        <h3>${k.title}</h3>
        <div class="poem-large">${k.poem}</div>
        <p>${k.desc}</p>
        
        <div style="margin-top:16px;">
          <label style="font-weight:700;font-size:0.85rem;color:#c84b31;display:block;margin-bottom:6px;">🎵 朗読・楽曲を再生：</label>
          ${[].includes(k.letter) ? `<p style="color:#888;font-size:0.85rem;">※ この札の朗読音声は準備中です。</p>` : `<audio controls src="${k.audio}" autoplay style="width:100%;" onerror="this.outerHTML='<p style=\\'color:#888;font-size:0.85rem;\\'>※ 音声は現在準備・整理中です。</p>'"></audio>`}
        </div>
      </div>
    </div>
  `;
  modal.classList.add('active');
}

// 2. Kiryu Minwa Files Engine
async function loadMinwaStories() {
  try {
    const res = await fetch('kiryu_minwa_files_list.json');
    if (res.ok) {
      KIRYU_MINWA_STORIES = await res.json();
      const minwaOnly = KIRYU_MINWA_STORIES.filter(s => s.corner !== '義之の調査');
      document.getElementById('navStoryCount').innerText = `${minwaOnly.length}話`;
      renderMinwaStories('');
      renderResearchStories();
    }
  } catch (e) {
    console.log('Stories json not found or offline');
  }
}

function renderMinwaStories(query = '') {
  const grid = document.getElementById('storyGridContainer');
  grid.innerHTML = '';
  
  const q = query.toLowerCase().trim();
  const filtered = KIRYU_MINWA_STORIES.filter(s => {
    if (s.corner === '義之の調査') return false;
    if (!q) return true;
    return s.title.toLowerCase().includes(q) || s.folder.toLowerCase().includes(q) || s.number.includes(q);
  });
  
  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:#888;">該当する民話が見つかりませんでした。</div>`;
    return;
  }
  
  filtered.forEach(s => {
    const card = document.createElement('div');
    card.className = 'story-card';
    card.onclick = () => openStoryModal(s);
    
    card.innerHTML = `
      <div class="story-header-row">
        ${s.badge ? `<span class="story-num-badge">${s.badge}</span>` : (s.number && s.number !== '特集' ? `<span class="story-num-badge">第${s.number}話</span>` : `<span class="story-num-badge">特集</span>`)}
        <h4>${s.title}</h4>
      </div>
      <div class="story-assets-bar">
        ${(() => { const c = s.counts || { pdf: (s.pdfs||[]).length, video: (s.mp4s||[]).length, audio: (s.mp3s||[]).length, text: (s.docxs||[]).length, image: s.img_count || 0 }; return '' +
          (c.pdf ? `<span class="asset-pill asset-pdf">📄 PDF (${c.pdf})</span>` : '') +
          (c.video ? `<span class="asset-pill asset-mp4">🎬 動画 (${c.video})</span>` : '') +
          (c.audio ? `<span class="asset-pill asset-mp3">🎧 音声 (${c.audio})</span>` : '') +
          (c.text ? `<span class="asset-pill asset-docx">📝 原稿 (${c.text})</span>` : '') +
          `<span class="asset-pill asset-img">🖼️ 画像 (${c.image || 0})</span>`; })()}
      </div>
    `;
    grid.appendChild(card);
  });
}

// 義之の調査コーナー（民話一覧とは別に表示）
function renderResearchStories() {
  const grid = document.getElementById('researchGridContainer');
  if (!grid) return;
  grid.innerHTML = '';
  const research = KIRYU_MINWA_STORIES.filter(s => s.corner === '義之の調査');
  if (research.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:#888;">調査資料は準備中です。</div>`;
    return;
  }
  research.forEach(s => {
    const card = document.createElement('div');
    card.className = 'story-card';
    card.onclick = () => openStoryModal(s);
    card.innerHTML = `
      <div class="story-header-row">
        <span class="story-num-badge">義之の調査</span>
        <h4>${s.title}</h4>
      </div>
      <div class="story-assets-bar">
        ${(() => { const c = s.counts || {}; return '' +
          (c.pdf ? `<span class="asset-pill asset-pdf">📄 PDF (${c.pdf})</span>` : '') +
          (c.video ? `<span class="asset-pill asset-mp4">🎬 動画 (${c.video})</span>` : '') +
          (c.audio ? `<span class="asset-pill asset-mp3">🎧 音声 (${c.audio})</span>` : '') +
          (c.text ? `<span class="asset-pill asset-docx">📝 資料 (${c.text})</span>` : '') +
          `<span class="asset-pill asset-img">🖼️ 画像 (${c.image || 0})</span>`; })()}
      </div>
    `;
    grid.appendChild(card);
  });
}

function openStoryModal(s) {
  const modal = document.getElementById('karutaModal');
  const body = document.getElementById('modalBody');
  
  // Format manuscript text
  let manuscriptHtml = '';
  if (s.text && s.text.trim().length > 0) {
    const formattedParagraphs = s.text.split('\n').map(p => {
      const trimmed = p.trim();
      return trimmed ? `<p style="margin-bottom:1.1em;text-indent:1em;line-height:1.9;color:#2c3e50;">${trimmed}</p>` : '';
    }).filter(Boolean).join('');
    
    manuscriptHtml = `
      <div style="background:#fffcf5;border:1px solid #e2d9c8;border-radius:10px;padding:24px;margin-bottom:24px;box-shadow:0 2px 10px rgba(0,0,0,0.03);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px dashed #d5c8b2;padding-bottom:10px;">
          <h4 style="font-size:1.15rem;color:#78350f;margin:0;display:flex;align-items:center;gap:8px;">
            📖 <strong>民話原稿・本文</strong>
            <span style="font-size:0.8rem;color:#8f7b66;font-weight:normal;">(${s.text_length.toLocaleString()}文字 / 原典: ${s.text_source || '保存会原稿'})</span>
          </h4>
          <button onclick="navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(s.text)}')).then(()=>alert('本文をコピーしました！'))" style="background:#fef3c7;border:1px solid #f59e0b;color:#92400e;padding:4px 12px;border-radius:6px;font-size:0.85rem;cursor:pointer;font-weight:bold;">
            📋 本文をコピー
          </button>
        </div>
        <div class="story-manuscript-viewer" style="max-height:380px;overflow-y:auto;padding-right:12px;font-size:1.02rem;font-family:'Noto Serif JP', serif;">
          ${formattedParagraphs}
        </div>
      </div>
    `;
  } else {
    manuscriptHtml = `
      <div style="background:#f9f9f9;border:1px dashed #ccc;border-radius:8px;padding:20px;margin-bottom:20px;text-align:center;color:#666;">
        <p style="margin:0 0 8px;font-weight:bold;">📖 原稿データは原本PDF/画像資料として保管されています</p>
        <p style="margin:0;font-size:0.85rem;">下記の収蔵PDFファイル・音声資料より内容をご確認いただけます。</p>
      </div>
    `;
  }
  
  const counts = s.counts || { pdf: (s.pdfs||[]).length, audio: (s.mp3s||[]).length, video: (s.mp4s||[]).length, text: (s.docxs||[]).length, total: s.total_files || 0 };
  const samples = s.sample_files || { pdf: (s.pdfs||[]).slice(0,3), audio: (s.mp3s||[]).slice(0,3), video: (s.mp4s||[]).slice(0,3), text: [] };
  
  // Synopsis & external links (note / YouTube / Romancer)
  let synopsisHtml = '';
  if (s.synopsis) {
    synopsisHtml = `
      <div style="background:#fdf6e3;border:1px solid #e8d5a8;border-radius:10px;padding:18px 20px;margin-bottom:20px;">
        <h4 style="font-size:1.05rem;color:#78350f;margin:0 0 8px;">📝 あらすじ</h4>
        <p style="margin:0;line-height:1.9;color:#2c3e50;">${s.synopsis}</p>
      </div>
    `;
  }
  let linksHtml = '';
  if (s.links) {
    const L = s.links;
    const items = [];
    if (L.note) items.push(`<a href="${L.note}" target="_blank" style="display:inline-block;background:#41c9b4;color:#fff;padding:8px 16px;border-radius:20px;text-decoration:none;font-weight:bold;font-size:0.9rem;">📖 note記事を読む</a>`);
    if (L.youtube) items.push(`<a href="${L.youtube}" target="_blank" style="display:inline-block;background:#c4302b;color:#fff;padding:8px 16px;border-radius:20px;text-decoration:none;font-weight:bold;font-size:0.9rem;">▶️ YouTube本編</a>`);
    if (L.short) items.push(`<a href="${L.short}" target="_blank" style="display:inline-block;background:#e62117;color:#fff;padding:8px 16px;border-radius:20px;text-decoration:none;font-weight:bold;font-size:0.9rem;">▶️ YouTubeショート</a>`);
    if (L.romancer) items.push(`<a href="${L.romancer}" target="_blank" style="display:inline-block;background:#78350f;color:#fff;padding:8px 16px;border-radius:20px;text-decoration:none;font-weight:bold;font-size:0.9rem;">📄 Romancer翻刻版</a>`);
    if (items.length) {
      linksHtml = `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px;">${items.join('')}</div>`;
    }
  }
  
  body.innerHTML = `
    <div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <span class="section-tag" style="margin:0;">${s.corner === '義之の調査' ? '義之の調査（特集）' : '桐生の民話ファイル ' + (s.badge ? s.badge : (s.number && s.number !== '特集' ? '第' + s.number + '話' : '特集'))}</span>
        <span style="font-size:0.85rem;color:#888;">📂 <code>@桐生の民話ファイル/${s.folder}</code></span>
      </div>
      <h3 style="font-size:1.8rem;color:#1b2a4a;margin:8px 0 20px;font-family:'Noto Serif JP', serif;border-bottom:2px solid #b91c1c;padding-bottom:8px;">
        ${s.title}
      </h3>
      
      <!-- Synopsis & Links -->
      ${synopsisHtml}
      ${linksHtml}
      
      <!-- Manuscript Section -->
      ${manuscriptHtml}
      
      <!-- Archives Details Accordion -->
      <details style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;margin-bottom:16px;">
        <summary style="font-weight:bold;color:#334155;cursor:pointer;font-size:0.95rem;">
          📦 収蔵原本資料の内訳（計 ${counts.total} 点）を確認する
        </summary>
        <ul style="padding-left:20px;font-size:0.88rem;color:#475569;line-height:1.8;margin-top:10px;">
          <li>📄 PDF原本: <strong>${counts.pdf}</strong> 件 ${samples.pdf ? '(' + samples.pdf.join(', ') + ')' : ''}</li>
          <li>🎬 映像・動画: <strong>${counts.video}</strong> 件 ${samples.video ? '(' + samples.video.join(', ') + ')' : ''}</li>
          <li>🎧 朗読・楽曲: <strong>${counts.audio}</strong> 件 ${samples.audio ? '(' + samples.audio.join(', ') + ')' : ''}</li>
          <li>📝 原稿・文書: <strong>${counts.text}</strong> 件</li>
          <li>🖼️ 写真・図版: <strong>${counts.image || 0}</strong> 点</li>
        </ul>
      </details>
      
      <p style="font-size:0.82rem;color:#94a3b8;text-align:right;margin:0;">
        ※ 本資料の完全原本は保存会アーカイブに永久保管されています。
      </p>
    </div>
  `;
  modal.classList.add('active');
}

// 3. Digital Archive Explorer (8,000+ items)
async function loadArchiveDatabase() {
  try {
    const res = await fetch('minwa_database.json');
    if (!res.ok) throw new Error('Database file not found');
    const data = await res.json();
    
    ARCHIVE_DATABASE = data.items || [];
    document.getElementById('totalBadge').innerText = data.total_count.toLocaleString();
    document.getElementById('navTotalCount').innerText = `${data.total_count.toLocaleString()}点`;
    document.getElementById('syncStatus').innerText = `最終同期: ${data.generated_at}`;
    
    applyArchiveFilters();
  } catch (err) {
    console.warn('Could not load minwa_database.json:', err);
    document.getElementById('syncStatus').innerText = 'データベース読み込み中（ローカル環境）';
  }
}

function getTypeClass(type) {
  if (type === 'PDF文書') return 'type-pdf';
  if (type === '動画') return 'type-video';
  if (type === '音声・朗読') return 'type-audio';
  if (type === '原稿・テキスト') return 'type-text';
  if (type === '画像・写真') return 'type-image';
  return '';
}

function applyArchiveFilters() {
  const query = currentSearchQuery.toLowerCase().trim();
  
  filteredArchiveItems = ARCHIVE_DATABASE.filter(item => {
    if (currentCategory !== 'all' && item.category !== currentCategory) return false;
    if (currentType !== 'all' && item.type !== currentType) return false;
    if (query) {
      const targetStr = (item.title + ' ' + item.folder + ' ' + item.category + ' ' + item.type + ' ' + item.ext).toLowerCase();
      if (!targetStr.includes(query)) return false;
    }
    return true;
  });
  
  document.getElementById('resultCount').innerText = filteredArchiveItems.length.toLocaleString();
  currentPage = 1;
  renderArchivePage();
}

function renderArchivePage() {
  const container = document.getElementById('archiveItemsContainer');
  container.innerHTML = '';
  
  if (filteredArchiveItems.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 40px; color:#888;">
        該当する資料が見つかりませんでした。別のキーワードやカテゴリをお試しください。
      </div>
    `;
    document.getElementById('paginationControls').innerHTML = '';
    return;
  }
  
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = filteredArchiveItems.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  
  pageItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'archive-item-card';
    
    const sizeStr = item.size > 1048576 
      ? (item.size / 1048576).toFixed(1) + ' MB'
      : (item.size / 1024).toFixed(0) + ' KB';
      
    card.innerHTML = `
      <div class="item-badge-row">
        <span class="item-cat-badge">${item.category}</span>
        <span class="item-type-badge ${getTypeClass(item.type)}">${item.type}</span>
      </div>
      <h4 class="item-title" title="${item.title}">${item.name}</h4>
      <div class="item-meta-info">
        <span>📂 ${item.folder}</span>
        <span>${sizeStr}</span>
      </div>
    `;
    container.appendChild(card);
  });
  
  renderPagination();
}

function renderPagination() {
  const container = document.getElementById('paginationControls');
  container.innerHTML = '';
  
  const totalPages = Math.ceil(filteredArchiveItems.length / ITEMS_PER_PAGE);
  if (totalPages <= 1) return;
  
  const maxButtons = 7;
  let startP = Math.max(1, currentPage - 3);
  let endP = Math.min(totalPages, startP + maxButtons - 1);
  if (endP - startP < maxButtons - 1) {
    startP = Math.max(1, endP - maxButtons + 1);
  }
  
  if (currentPage > 1) {
    const prev = document.createElement('button');
    prev.className = 'page-btn';
    prev.innerText = '‹';
    prev.onclick = () => { currentPage--; renderArchivePage(); };
    container.appendChild(prev);
  }
  
  for (let p = startP; p <= endP; p++) {
    const btn = document.createElement('button');
    btn.className = `page-btn ${p === currentPage ? 'active' : ''}`;
    btn.innerText = p;
    btn.onclick = () => { currentPage = p; renderArchivePage(); };
    container.appendChild(btn);
  }
  
  if (currentPage < totalPages) {
    const next = document.createElement('button');
    next.className = 'page-btn';
    next.innerText = '›';
    next.onclick = () => { currentPage++; renderArchivePage(); };
    container.appendChild(next);
  }
}

function clearSearch() {
  const input = document.getElementById('archiveSearchInput');
  input.value = '';
  document.getElementById('searchClearBtn').style.display = 'none';
  currentSearchQuery = '';
  applyArchiveFilters();
}

function openVideoModal(videoSrc, title) {
  const modal = document.getElementById('karutaModal');
  const body = document.getElementById('modalBody');
  
  body.innerHTML = `
    <div style="text-align:center;">
      <h3 style="margin-bottom:16px;color:#1b2a4a;">${title}</h3>
      <video controls autoplay style="width:100%;max-height:70vh;border-radius:12px;background:#000;">
        <source src="${videoSrc}" type="video/mp4">
      </video>
    </div>
  `;
  modal.classList.add('active');
}

function closeModal(e) {
  const modal = document.getElementById('karutaModal');
  const audios = modal.querySelectorAll('audio, video');
  audios.forEach(a => a.pause());
  modal.classList.remove('active');
}

function switchVideo(src, title, desc) {
  const v = document.getElementById('mainVideoPlayer');
  v.src = src;
  v.play();
  document.getElementById('currentVideoTitle').innerText = title;
  document.getElementById('currentVideoDesc').innerText = desc;
}

function switchAudio(src, title, desc) {
  const v = document.getElementById('mainVideoPlayer');
  v.pause();
  document.getElementById('currentVideoTitle').innerText = title;
  document.getElementById('currentVideoDesc').innerHTML = `
    <span style="color:#f59e0b;">🎵 朗読音声を再生中</span><br>${desc}<br>
    <audio controls autoplay src="${src}" style="width:100%;margin-top:12px;"></audio>
  `;
}

function copyEmbedCode() {
  const t = document.getElementById('embedTextarea');
  t.select();
  document.execCommand('copy');
  alert('Googleサイト埋め込み用コードをコピーしました！');
}

// Event Listeners
window.addEventListener('DOMContentLoaded', () => {
  initSakainoKaruta();
  renderSakainoKaruta('all');
  loadMinwaStories();
  loadArchiveDatabase();
  
  // Row buttons
  document.querySelectorAll('.row-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.row-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      renderSakainoKaruta(e.target.getAttribute('data-row'));
    });
  });
  
  // Story Search input
  const storySearch = document.getElementById('storySearchInput');
  storySearch.addEventListener('input', (e) => {
    renderMinwaStories(e.target.value);
  });
  
  // Explorer search
  const searchInput = document.getElementById('archiveSearchInput');
  const clearBtn = document.getElementById('searchClearBtn');
  searchInput.addEventListener('input', (e) => {
    currentSearchQuery = e.target.value;
    clearBtn.style.display = currentSearchQuery ? 'block' : 'none';
    applyArchiveFilters();
  });
  
  // Category tabs
  document.querySelectorAll('.cat-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      currentCategory = e.target.getAttribute('data-cat');
      applyArchiveFilters();
    });
  });
  
  // Type buttons
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentType = e.target.getAttribute('data-type');
      applyArchiveFilters();
    });
  });
});
