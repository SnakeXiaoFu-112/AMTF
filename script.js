/* =========================================================
   0. 工具
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function tcToMs(str){
  if(!str) return 0;
  const m = String(str).trim().match(/(\d+):(\d{1,2}):(\d{1,2})[.,:](\d{1,3})/);
  if(!m) return 0;
  const cs = m[4].length === 3 ? +m[4] : +m[4] * 10;
  return ((+m[1]) * 3600 + (+m[2]) * 60 + (+m[3])) * 1000 + cs;
}
function msToTC(ms){
  ms = Math.max(0, Math.round(ms));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000), cs = Math.floor(ms % 1000 / 10);
  return h + ':' + String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0') + '.' + String(cs).padStart(2,'0');
}
function msToShort(ms){
  ms = Math.max(0, Math.round(ms));
  const m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000), cs = Math.floor(ms % 1000 / 10);
  return m + ':' + String(s).padStart(2,'0') + '.' + String(cs).padStart(2,'0');
}
function msToSrt(ms){
  ms = Math.max(0, Math.round(ms));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000), n = ms % 1000;
  return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0') + ',' + String(n).padStart(3,'0');
}
function toast(msg){
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}
function fmtSize(n){
  if(n < 1024) return n + ' B';
  if(n < 1048576) return (n/1024).toFixed(1) + ' KB';
  return (n/1048576).toFixed(2) + ' MB';
}
function hashStr(s){
  let h = 5381;
  for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
async function copyText(txt){
  try{ await navigator.clipboard.writeText(txt); toast('已复制到剪贴板'); }
  catch(e){
    const ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); toast('已复制到剪贴板'); }catch(err){ toast('复制失败，请手动选择'); }
    ta.remove();
  }
}
const LS = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};

/* =========================================================
   1. 主题
   ========================================================= */
const PRESETS = [
  { id:'midnight', name:'午夜喵', mode:'dark',  bg:'#0A0710', accent:'#FF8FB1', accent2:'#7DE3C3' },
  { id:'sakura',   name:'樱雾',   mode:'light', bg:'#FBF3F4', accent:'#E4587F', accent2:'#6FBF9E' },
  { id:'mint',     name:'薄荷夜', mode:'dark',  bg:'#06110F', accent:'#7DE3C3', accent2:'#FFD166' },
  { id:'cyber',    name:'赛博紫', mode:'dark',  bg:'#0B0718', accent:'#B388FF', accent2:'#3DDCFF' },
  { id:'paper',    name:'纸质米', mode:'light', bg:'#F5EEE2', accent:'#C2703F', accent2:'#7A8F6B' },
  { id:'ocean',    name:'深海蓝', mode:'dark',  bg:'#050B18', accent:'#6FB6FF', accent2:'#7DE3C3' }
];
function hexA(hex, a){
  const h = String(hex).replace('#','');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const r = parseInt(n.slice(0,2),16), g = parseInt(n.slice(2,4),16), b = parseInt(n.slice(4,6),16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
function applyTheme(t){
  const R = document.documentElement.style;
  const light = t.mode === 'light';
  R.setProperty('--bg', t.bg);
  R.setProperty('--ink', light ? '#211A24' : '#F6F2EA');
  R.setProperty('--dim', light ? 'rgba(33,26,36,.78)' : '#A79FB6');
  R.setProperty('--dim2', light ? 'rgba(33,26,36,.56)' : '#6F6880');
  R.setProperty('--line', light ? 'rgba(20,10,25,.10)' : 'rgba(255,255,255,.09)');
  R.setProperty('--line2', light ? 'rgba(20,10,25,.18)' : 'rgba(255,255,255,.16)');
  R.setProperty('--panel', light ? 'rgba(255,255,255,.66)' : 'rgba(255,255,255,.036)');
  R.setProperty('--panel2', light ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.065)');
  R.setProperty('--accent', t.accent);
  R.setProperty('--accent2', t.accent2);
  R.setProperty('--gold', t.gold || t.accent2);
  R.setProperty('--accentSoft', hexA(t.accent, light ? .18 : .16));
  R.setProperty('--glow1', hexA(t.accent, light ? .26 : .20));
  R.setProperty('--glow2', hexA(t.accent2, light ? .20 : .15));
  R.setProperty('--glow3', hexA(t.accent2, light ? .12 : .10));
  R.setProperty('--navbg', light ? 'rgba(252,248,246,.88)' : 'rgba(10,7,16,.82)');
  R.setProperty('--btnink', '#1A0E17');
  R.setProperty('--input', light ? 'rgba(255,255,255,.72)' : 'rgba(0,0,0,.32)');
  R.setProperty('--shadow', light ? '0 24px 60px rgba(60,30,40,.18)' : '0 26px 60px rgba(0,0,0,.5)');
  document.body.dataset.mode = t.mode || 'dark';
  refreshSublineColor();
}
function accentNow(){
  return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#FF8FB1';
}
function refreshSublineColor(){
  const hl = SETTINGS.hl === 'theme' ? accentNow() : SETTINGS.hl;
  const box = $('#subline');
  if(box) box.style.setProperty('--hl', hl);
}

/* =========================================================
   2. 账号
   ========================================================= */
const users = LS.get('amf_users', {});
if(!users.demo){
  users.demo = { user:'demo', pass:hashStr('demo1234'), cn:'貓柚マル', bio:'一群爱 Furry 的人，认真做字幕。', created:Date.now(), points:120, records:[] };
  LS.set('amf_users', users);
}
const AUTH = { me: null };

function saveUsers(){ LS.set('amf_users', users); }
function curUser(){ return AUTH.me ? users[AUTH.me] : null; }
function uid(){ return AUTH.me || 'guest'; }
function themeKey(){ return 'amf_themes::' + uid(); }

const DEFAULT_SETTINGS = { size:34, hl:'theme', speed:1, anim:true, wm:true, beep:false, theme:'midnight' };
let SETTINGS = Object.assign({}, DEFAULT_SETTINGS, LS.get('amf_settings', {}));
let myThemes = LS.get(themeKey(), []);
function saveSettings(){ LS.set('amf_settings', SETTINGS); }
function saveThemes(){ LS.set(themeKey(), myThemes); }
function findTheme(id){
  return PRESETS.find(p => p.id === id) || myThemes.find(t => t.id === id) || PRESETS[0];
}
function applyThemeById(id){
  const t = findTheme(id);
  SETTINGS.theme = t.id;
  saveSettings();
  applyTheme(t);
  renderThemePicker();
  renderProfileThemes();
}

function renderThemePicker(){
  const g = $('#presetGrid');
  g.innerHTML = '';
  PRESETS.forEach(p => {
    const el = document.createElement('button');
    el.className = 'theme-card' + (SETTINGS.theme === p.id ? ' on' : '');
    el.innerHTML = '<div class="theme-dots"><i style="background:' + p.bg + '"></i><i style="background:' + p.accent + '"></i><i style="background:' + p.accent2 + '"></i></div><b></b><span></span>';
    el.querySelector('b').textContent = p.name;
    el.querySelector('span').textContent = p.mode === 'light' ? '亮色主题' : '暗色主题';
    el.onclick = () => { applyThemeById(p.id); toast('已应用「' + p.name + '」'); };
    g.appendChild(el);
  });

  const mg = $('#myThemeGrid');
  mg.innerHTML = '';
  $('#myThemeEmpty').style.display = myThemes.length ? 'none' : 'block';
  myThemes.forEach(t => {
    const el = document.createElement('button');
    el.className = 'theme-card' + (SETTINGS.theme === t.id ? ' on' : '');
    el.innerHTML = '<div class="theme-dots"><i style="background:' + t.bg + '"></i><i style="background:' + t.accent + '"></i><i style="background:' + t.accent2 + '"></i></div><b></b><span>我的主题</span><em class="theme-del" title="删除">✕</em>';
    el.querySelector('b').textContent = t.name;
    el.querySelector('.theme-del').onclick = e => {
      e.stopPropagation();
      myThemes = myThemes.filter(x => x.id !== t.id);
      saveThemes();
      if(SETTINGS.theme === t.id) applyThemeById('midnight');
      renderThemePicker();
      renderProfileThemes();
      toast('已删除主题');
    };
    el.onclick = () => { applyThemeById(t.id); toast('已应用「' + t.name + '」'); };
    mg.appendChild(el);
  });
}

$('#ctSave').onclick = () => {
  const name = $('#ctName').value.trim();
  if(!name){ toast('先给主题起个名字'); return; }
  const t = {
    id: 'c' + Date.now().toString(36),
    name: name,
    mode: $('#ctMode').value,
    bg: $('#ctBg').value,
    accent: $('#ctAccent').value,
    accent2: $('#ctAccent2').value,
    gold: $('#ctAccent2').value
  };
  myThemes.unshift(t);
  saveThemes();
  applyThemeById(t.id);
  renderThemePicker();
  renderProfileThemes();
  $('#ctName').value = '';
  toast('主题「' + name + '」已保存');
};

/* =========================================================
   3. 设置面板
   ========================================================= */
function setSwitch(el, on){
  el.classList.toggle('on', !!on);
  el.dataset.on = on ? '1' : '0';
}
function syncSettingsUI(){
  const s = SETTINGS.size;
  $('#setSize').value = s; $('#setSizeVal').textContent = s + ' px';
  $('#pvSize').value = s; $('#pvSizeVal').textContent = s + ' px';
  $('#setSpeed').value = SETTINGS.speed;
  $('#pvSpeed').value = SETTINGS.speed;
  $$('#setHl .chip').forEach(c => c.classList.toggle('on', c.dataset.hl === SETTINGS.hl));
  $$('#preview [data-hl]').forEach(c => c.classList.toggle('on', c.dataset.hl === SETTINGS.hl));
  setSwitch($('#setAnim'), SETTINGS.anim);
  setSwitch($('#setWm'), SETTINGS.wm);
  setSwitch($('#setBeep'), SETTINGS.beep);
  document.body.classList.toggle('no-anim', !SETTINGS.anim);
  document.body.classList.toggle('hide-wm', !SETTINGS.wm);
}
let ac = null;
function beep(freq){
  if(!SETTINGS.beep) return;
  try{
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq || 720;
    g.gain.value = .05;
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + .07);
  }catch(e){}
}
function bindSizeSliders(){
  const onChange = v => {
    SETTINGS.size = +v; saveSettings();
    $('#setSize').value = v; $('#pvSize').value = v;
    $('#setSizeVal').textContent = v + ' px'; $('#pvSizeVal').textContent = v + ' px';
    pv.size = +v; pvFit();
  };
  $('#setSize').oninput = e => onChange(e.target.value);
  $('#pvSize').oninput = e => onChange(e.target.value);
}
function bindHlChips(){
  const handler = e => {
    const btn = e.target.closest('[data-hl]');
    if(!btn) return;
    SETTINGS.hl = btn.dataset.hl;
    saveSettings();
    syncSettingsUI();
    refreshSublineColor();
    if(pv.activeIdx > -1) pvPaint();
  };
  $('#setHl').onclick = handler;
  $('#preview').addEventListener('click', e => { if(e.target.closest('[data-hl]')) handler(e); });
}
function bindSpeed(){
  const onSpeed = v => {
    SETTINGS.speed = parseFloat(v);
    saveSettings();
    pv.speed = SETTINGS.speed;
    if(pvAudioOn) pvAudio.playbackRate = pv.speed;
    $('#setSpeed').value = v; $('#pvSpeed').value = v;
  };
  $('#setSpeed').onchange = e => onSpeed(e.target.value);
  $('#pvSpeed').onchange = e => onSpeed(e.target.value);
}

const scrim = $('#scrim');
function openDrawer(){
  const t = findTheme(SETTINGS.theme);
  $('#ctAccent').value = t.accent;
  $('#ctAccent2').value = t.accent2;
  $('#ctBg').value = t.bg;
  $('#ctMode').value = t.mode || 'dark';
  $('#drawer').classList.add('on');
  scrim.classList.add('on');
  document.body.classList.add('locked');
}
function closeDrawer(){
  $('#drawer').classList.remove('on');
  if(!$$('.modal.on').length){ scrim.classList.remove('on'); document.body.classList.remove('locked'); }
}
function openModal(id){
  $('#' + id).classList.add('on');
  document.body.classList.add('locked');
  scrim.classList.add('on');
}
function closeAllModals(){
  $$('.modal').forEach(m => m.classList.remove('on'));
  if(!$('#drawer').classList.contains('on')){
    scrim.classList.remove('on');
    document.body.classList.remove('locked');
  }
}
$('#openSettings').onclick = openDrawer;
$$('[data-close-drawer]').forEach(b => b.onclick = closeDrawer);
$$('[data-close-modal]').forEach(b => b.onclick = closeAllModals);
scrim.onclick = () => { closeDrawer(); closeAllModals(); };

/* =========================================================
   4. 登录 / 注册
   ========================================================= */
let authMode = 'login';
$$('#authModal .tabs button').forEach(b => {
  b.onclick = () => {
    authMode = b.dataset.tab;
    $$('#authModal .tabs button').forEach(x => x.classList.toggle('on', x === b));
    $('#authTitle').textContent = authMode === 'login' ? '登录 AMF' : '注册 AMF';
    $('#auPass2Wrap').classList.toggle('hide', authMode === 'login');
    $('#auCnWrap').classList.toggle('hide', authMode === 'login');
    $('#authSubmit').textContent = authMode === 'login' ? '登录' : '注册并登录';
    $('#authMsg').textContent = '';
  };
});
$('#openAuth').onclick = () => { openModal('authModal'); $('#auUser').focus(); };

$('#authSubmit').onclick = () => {
  const u = $('#auUser').value.trim();
  const p = $('#auPass').value;
  const msg = $('#authMsg');
  msg.textContent = '';

  if(!/^[A-Za-z0-9_\u4e00-\u9fa5]{2,16}$/.test(u)){ msg.textContent = '用户名需 2-16 位，字母、数字、下划线或中文'; return; }
  if(p.length < 6){ msg.textContent = '密码至少 6 位'; return; }

  if(authMode === 'reg'){
    if(users[u]){ msg.textContent = '这个用户名已经被注册了'; return; }
    if($('#auPass2').value !== p){ msg.textContent = '两次输入的密码不一致'; return; }
    users[u] = { user:u, pass:hashStr(p), cn:($('#auCn').value.trim() || u), bio:'', created:Date.now(), points:0, records:[] };
    saveUsers();
  } else {
    if(!users[u] || users[u].pass !== hashStr(p)){ msg.textContent = '用户名或密码不正确'; return; }
  }

  AUTH.me = u;
  myThemes = LS.get(themeKey(), []);
  const guestThemes = LS.get('amf_themes::guest', []);
  if(!myThemes.length && guestThemes.length){ myThemes = guestThemes; saveThemes(); }
  if(!PRESETS.some(p => p.id === SETTINGS.theme) && !myThemes.some(t => t.id === SETTINGS.theme)){
    SETTINGS.theme = 'midnight';
    saveSettings();
  }
  applyTheme(findTheme(SETTINGS.theme));
  closeAllModals();
  syncAuthUI();
  renderThemePicker();
  renderProfileThemes();
  toast(authMode === 'login' ? '欢迎回来，' + users[u].cn : '注册成功，欢迎加入 AMF');
  $('#auPass').value = ''; $('#auPass2').value = '';
};

function syncAuthUI(){
  const me = curUser();
  document.body.classList.toggle('logged-in', !!me);
  if(me){
    const s = streakOf(me);
    $('#navAva').textContent = (me.cn || me.user).slice(0,1);
    $('#navCn').textContent = me.cn || me.user;
    $('#navStreak').textContent = '连续 ' + s + ' 天';
    const done = checkedToday(me);
    $('#openCheckin').textContent = done ? '已打卡' : '打卡';
    $('#openCheckin').classList.toggle('solid', !done);
    if($('#profileView').classList.contains('on')) renderProfile();
  } else {
    $('#openCheckin').textContent = '打卡';
    $('#openCheckin').classList.remove('solid');
  }
}

/* =========================================================
   5. 打卡
   ========================================================= */
const QUESTIONS = [
  {s:'数学',q:'12 × 8 = ?',o:['86','96','104','108'],a:1,e:'12 × 8 = 96。'},
  {s:'数学',q:'一根绳子长 24 米，平均剪成 6 段，每段多少米？',o:['3 米','4 米','5 米','6 米'],a:1,e:'24 ÷ 6 = 4 米。'},
  {s:'数学',q:'0.25 化成最简分数是？',o:['1/2','1/3','1/4','2/5'],a:2,e:'0.25 = 25/100 = 1/4。'},
  {s:'数学',q:'长方形长 8 cm、宽 5 cm，周长是多少？',o:['13 cm','26 cm','40 cm','80 cm'],a:1,e:'(8 + 5) × 2 = 26 cm。'},
  {s:'数学',q:'3/4 + 1/4 = ?',o:['1/2','3/4','1','4/8'],a:2,e:'同分母相加，4/4 = 1。'},
  {s:'数学',q:'甲乙两数之和是 36，甲是乙的 3 倍，乙是？',o:['6','9','12','27'],a:1,e:'设乙为 x，3x + x = 36，x = 9。'},
  {s:'数学',q:'一个数的 20% 是 15，这个数是？',o:['30','45','75','300'],a:2,e:'15 ÷ 0.2 = 75。'},
  {s:'数学',q:'圆的半径 3 cm，面积约是多少？（π 取 3.14）',o:['9.42 cm²','18.84 cm²','28.26 cm²','56.52 cm²'],a:2,e:'πr² = 3.14 × 9 = 28.26 cm²。'},
  {s:'数学',q:'5² − 3² = ?',o:['4','8','16','64'],a:2,e:'25 − 9 = 16。'},
  {s:'数学',q:'一件商品原价 200 元，打八折后是多少？',o:['140 元','160 元','180 元','120 元'],a:1,e:'200 × 0.8 = 160 元。'},
  {s:'数学',q:'1 小时 45 分钟等于多少分钟？',o:['85 分钟','95 分钟','105 分钟','145 分钟'],a:2,e:'60 + 45 = 105 分钟。'},
  {s:'数学',q:'若 2x + 5 = 17，则 x = ?',o:['5','6','7','11'],a:1,e:'2x = 12，x = 6。'},
  {s:'数学',q:'棱长 4 cm 的正方体，体积是多少？',o:['16 cm³','32 cm³','64 cm³','96 cm³'],a:2,e:'4³ = 64 cm³。'},
  {s:'数学',q:'12 和 18 的最大公因数是？',o:['2','3','6','36'],a:2,e:'12 = 2²×3，18 = 2×3²，公因数 2×3 = 6。'},
  {s:'语文',q:'“投笔从戎”讲的是哪位历史人物？',o:['张骞','班超','苏武','卫青'],a:1,e:'班超投笔从戎，出使西域。'},
  {s:'语文',q:'“春眠不觉晓”的下一句是？',o:['夜来风雨声','处处闻啼鸟','花落知多少','床前明月光'],a:1,e:'《春晓》：春眠不觉晓，处处闻啼鸟。'},
  {s:'语文',q:'下列词语没有错别字的是？',o:['再接再励','再接再厉','再接再利','再接再力'],a:1,e:'正确写法是“再接再厉”。'},
  {s:'语文',q:'“三人行，必有我师焉”出自哪部典籍？',o:['《孟子》','《论语》','《庄子》','《大学》'],a:1,e:'出自《论语·述而》。'},
  {s:'语文',q:'“锲而不舍”的意思是？',o:['半途而废','坚持不懈','犹豫不决','急于求成'],a:1,e:'锲而不舍比喻有恒心、有毅力。'},
  {s:'语文',q:'《西游记》的作者是？',o:['罗贯中','施耐庵','吴承恩','曹雪芹'],a:2,e:'《西游记》作者是明代吴承恩。'},
  {s:'语文',q:'“落红不是无情物”的下一句是？',o:['化作春泥更护花','只是当时已惘然','天涯何处无芳草','春风吹又生'],a:0,e:'龚自珍《己亥杂诗》：落红不是无情物，化作春泥更护花。'},
  {s:'语文',q:'成语“守株待兔”比喻？',o:['勤劳致富','死守经验不知变通','善于等待时机','团结互助'],a:1,e:'比喻不主动努力，只想靠侥幸得到收获。'},
  {s:'语文',q:'“他跑得比风还快”用了什么修辞手法？',o:['比喻','拟人','夸张','排比'],a:2,e:'用“比风还快”故意夸大，是夸张。'},
  {s:'语文',q:'《静夜思》的作者是？',o:['杜甫','李白','王维','白居易'],a:1,e:'《静夜思》是李白的名作。'},
  {s:'语文',q:'“目不转睛”形容什么？',o:['眼睛有疾病','注意力高度集中','动作很慢','四处张望'],a:1,e:'形容注意力非常集中。'},
  {s:'语文',q:'下列属于近义词的一组是？',o:['美丽 / 漂亮','高兴 / 伤心','宽阔 / 狭窄','明亮 / 昏暗'],a:0,e:'“美丽”和“漂亮”意思相近。'},
  {s:'语文',q:'“吾日三省吾身”中的“吾”是什么意思？',o:['你','他','我','我们'],a:2,e:'“吾”是古汉语中的第一人称“我”。'},
  {s:'语文',q:'“画蛇添足”这个成语告诉我们？',o:['做事要多加修饰','做多余的事反而坏事','要善于模仿','做事要快'],a:1,e:'比喻做了多余的事，反而把事情弄糟。'},
  {s:'英语',q:'She ___ to school every day.',o:['go','goes','going','gone'],a:1,e:'主语是第三人称单数，一般现在时用 goes。'},
  {s:'英语',q:'I have ___ apple in my bag.',o:['a','an','the','/'],a:1,e:'apple 以元音音素开头，用 an。'},
  {s:'英语',q:'“go”的过去式是？',o:['goed','went','gone','going'],a:1,e:'go 的过去式是 went，过去分词是 gone。'},
  {s:'英语',q:'There ___ some milk in the glass.',o:['are','is','be','am'],a:1,e:'milk 不可数，用 is。'},
  {s:'英语',q:'“图书馆”的英文是？',o:['labrary','library','librery','libary'],a:1,e:'library /ˈlaɪbrəri/。'},
  {s:'英语',q:'He is good ___ playing football.',o:['in','at','on','for'],a:1,e:'be good at 表示擅长。'},
  {s:'英语',q:'“child”的复数形式是？',o:['childs','childrenes','children','child'],a:2,e:'child 的复数是不规则形式 children。'},
  {s:'英语',q:'Yesterday I ___ my homework.',o:['do','does','did','doing'],a:2,e:'yesterday 表示过去，用 did。'},
  {s:'英语',q:'哪个单词表示“高兴的”？',o:['angry','happy','hungry','heavy'],a:1,e:'happy 高兴的；angry 生气的；hungry 饿的。'},
  {s:'英语',q:'“How ___ you?” 应该填？',o:['is','am','are','be'],a:2,e:'主语是 you，用 are。'},
  {s:'英语',q:'The book is ___ the table.（在桌子上）',o:['in','on','at','under'],a:1,e:'on 表示在……表面上。'},
  {s:'英语',q:'“big”的反义词是？',o:['tall','small','long','short'],a:1,e:'big（大）的反义词是 small（小）。'},
  {s:'英语',q:'She ___ TV now.',o:['watch','watches','is watching','watched'],a:2,e:'now 提示现在进行时，用 is watching。'},
  {s:'英语',q:'“Thank you.” 的常见回答是？',o:['You are welcome.','No thanks.','Sorry.','Good bye.'],a:0,e:'You are welcome. 表示“不客气”。'}
];

function dayKey(d){
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function checkedToday(u){ return u.records.some(r => r.d === dayKey()); }
function streakOf(u){
  const set = new Set(u.records.map(r => r.d));
  let n = 0;
  const d = new Date();
  if(!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while(set.has(dayKey(d))){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
function todayQuestion(u){
  return QUESTIONS[hashStr(dayKey() + u.user) % QUESTIONS.length];
}

let currentQ = null, picked = -1;
$('#openCheckin').onclick = () => {
  if(!AUTH.me){ toast('先登录再打卡'); openModal('authModal'); return; }
  openCheckin();
};
function openCheckin(){
  const me = curUser();
  if(!me) return;
  const body = $('#checkBody');

  if(checkedToday(me)){
    const rec = me.records.find(r => r.d === dayKey());
    $('#checkSub').textContent = '今天已经打过卡啦，明天再来';
    body.innerHTML = '<div class="res"><div class="big">' + (rec && rec.ok ? '✅' : '📌') + '</div><h4>' + (rec && rec.ok ? '今日答对，打卡成功' : '今日已打卡') + '</h4><p>连续打卡 <b>' + streakOf(me) + '</b> 天 · 累计 <b>' + me.records.length + '</b> 次 · 积分 <b>' + (me.points || 0) + '</b></p><div style="display:flex;gap:10px;margin-top:16px"><button class="btn btn-ghost btn-sm" style="flex:1" id="ckClose">关闭</button><button class="btn btn-primary btn-sm" style="flex:1" id="ckGo">查看主页</button></div></div>';
    $('#ckClose').onclick = closeAllModals;
    $('#ckGo').onclick = () => { closeAllModals(); openProfile(); };
    openModal('checkModal');
    return;
  }

  currentQ = todayQuestion(me);
  picked = -1;
  $('#checkSub').textContent = '答完自动打卡，答错也算参与';
  body.innerHTML = '<div class="qmeta"><span class="qtag" id="qSub"></span><span class="qtag" style="background:var(--panel2);color:var(--dim)" id="qDate"></span></div><div class="qtext" id="qtext"></div><div id="opts"></div><div class="form-msg" id="qmsg"></div><button class="btn btn-primary" id="qSubmit" style="width:100%;margin-top:6px">提交并打卡</button>';
  $('#qSub').textContent = currentQ.s;
  $('#qDate').textContent = dayKey();
  $('#qtext').textContent = currentQ.q;

  const opts = $('#opts');
  currentQ.o.forEach((text, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = '<span class="k">' + 'ABCD'[i] + '</span><span></span>';
    b.querySelector('span:last-child').textContent = text;
    b.onclick = () => {
      picked = i;
      $$('.opt', opts).forEach((x, j) => x.classList.toggle('sel', j === i));
    };
    opts.appendChild(b);
  });
  $('#qSubmit').onclick = submitCheckin;
  openModal('checkModal');
}

function submitCheckin(){
  const me = curUser();
  if(picked < 0){ $('#qmsg').textContent = '先选一个答案吧'; return; }
  const ok = picked === currentQ.a;
  const gain = ok ? 10 : 2;
  me.points = (me.points || 0) + gain;
  me.records.unshift({ d: dayKey(), s: currentQ.s, ok: ok });
  saveUsers();

  $$('.opt').forEach((x, i) => {
    if(i === currentQ.a) x.classList.add('ok');
    else if(i === picked) x.classList.add('bad');
    x.style.pointerEvents = 'none';
  });
  $('#qSubmit').remove();
  const res = document.createElement('div');
  res.className = 'res';
  res.style.marginTop = '14px';
  res.innerHTML = '<div class="big">' + (ok ? '🎉' : '📌') + '</div><h4>' + (ok ? '答对了，打卡成功' : '打卡成功，下次加油') + '</h4><p>获得 <b>+' + gain + '</b> 积分 · 连续 <b>' + streakOf(me) + '</b> 天</p><div class="exp"></div><div style="display:flex;gap:10px;margin-top:14px"><button class="btn btn-ghost btn-sm" style="flex:1" id="ckClose2">关闭</button><button class="btn btn-primary btn-sm" style="flex:1" id="ckGo2">查看主页</button></div>';
  res.querySelector('.exp').textContent = '解析：' + currentQ.e;
  $('#checkBody').appendChild(res);
  $('#ckClose2').onclick = closeAllModals;
  $('#ckGo2').onclick = () => { closeAllModals(); openProfile(); };

  syncAuthUI();
  if($('#profileView').classList.contains('on')) renderProfile();
}

/* =========================================================
   6. 个人中心
   ========================================================= */
function openProfile(){
  if(!AUTH.me){ toast('先登录'); openModal('authModal'); return; }
  renderProfile();
  $('#profileView').classList.add('on');
  document.body.classList.add('locked');
  if(location.hash !== '#/me') history.replaceState(null, '', '#/me');
}
function closeProfile(){
  $('#profileView').classList.remove('on');
  document.body.classList.remove('locked');
  if(location.hash === '#/me') history.replaceState(null, '', '#top');
}
$('#profBack').onclick = closeProfile;
$('#goProfileBtn').onclick = () => { closeAllModals(); openProfile(); };

function renderProfile(){
  const me = curUser();
  if(!me) return;
  const st = streakOf(me);
  $('#profAva').textContent = (me.cn || me.user).slice(0,1);
  $('#profCn').textContent = me.cn || me.user;
  const d = new Date(me.created);
  $('#profHandle').textContent = '@' + me.user + ' · ' + d.getFullYear() + ' 年加入';
  $('#profBio').textContent = me.bio || '还没有写简介。';
  $('#profCnInput').value = me.cn || '';
  $('#profBioInput').value = me.bio || '';

  const total = me.records.length;
  const right = me.records.filter(r => r.ok).length;
  $('#stStreak').textContent = st;
  $('#stTotal').textContent = total;
  $('#stPoint').textContent = me.points || 0;
  $('#stRate').textContent = total ? Math.round(right / total * 100) + '%' : '0%';

  const badges = [];
  if(total >= 1) badges.push('首卡');
  if(st >= 3) badges.push('连击 3');
  if(st >= 7) badges.push('星火 7');
  if(st >= 30) badges.push('传奇 30');
  if(right >= 10) badges.push('答题手');
  $('#profBadges').innerHTML = badges.length ? badges.map(b => '<span class="badge">' + b + '</span>').join('') : '<span class="mini">还没有徽章，打个卡就有啦</span>';

  const cal = $('#profCal');
  cal.innerHTML = '';
  const set = new Set(me.records.map(r => r.d));
  for(let i = 20; i >= 0; i--){
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const k = dayKey(dt);
    const el = document.createElement('i');
    el.textContent = dt.getDate();
    el.title = k + (set.has(k) ? ' 已打卡' : ' 未打卡');
    if(set.has(k)) el.classList.add('has');
    if(i === 0) el.classList.add('today');
    cal.appendChild(el);
  }

  const recs = $('#profRecs');
  if(!me.records.length){
    recs.innerHTML = '<p class="mini">还没有打卡记录，去完成今天的第一题吧。</p>';
  } else {
    recs.innerHTML = '';
    me.records.slice(0, 8).forEach(r => {
      const row = document.createElement('div');
      row.className = 'rec';
      row.innerHTML = '<span class="d"></span><span class="t"></span><span class="s' + (r.ok ? ' ok' : '') + '">' + (r.ok ? '答对' : '已打卡') + '</span>';
      row.querySelector('.d').textContent = r.d;
      row.querySelector('.t').textContent = r.s;
      recs.appendChild(row);
    });
  }

  const done = checkedToday(me);
  $('#profCheckBtn').textContent = done ? '今日已打卡' : '今日打卡';
  $('#profCheckBtn').disabled = done;
  renderProfileThemes();
}

$('#profCheckBtn').onclick = () => { const me = curUser(); if(me && !checkedToday(me)) openCheckin(); };
$('#profSave').onclick = () => {
  const me = curUser();
  const cn = $('#profCnInput').value.trim();
  if(!cn){ toast('圈名不能为空'); return; }
  me.cn = cn;
  me.bio = $('#profBioInput').value.trim();
  saveUsers();
  syncAuthUI();
  renderProfile();
  toast('资料已保存');
};
$('#profLogout').onclick = () => {
  AUTH.me = null;
  closeProfile();
  syncAuthUI();
  myThemes = LS.get(themeKey(), []);
  renderThemePicker();
  renderProfileThemes();
  toast('已退出登录');
};
$('#profThemeBtn').onclick = () => { closeProfile(); openDrawer(); };
$('#profThemeBtn2').onclick = () => { closeProfile(); openDrawer(); };

function renderProfileThemes(){
  const g = $('#profThemes');
  if(!g) return;
  g.innerHTML = '';
  $('#profThemeEmpty').style.display = myThemes.length ? 'none' : 'block';
  myThemes.forEach(t => {
    const el = document.createElement('button');
    el.className = 'theme-card' + (SETTINGS.theme === t.id ? ' on' : '');
    el.innerHTML = '<div class="theme-dots"><i style="background:' + t.bg + '"></i><i style="background:' + t.accent + '"></i><i style="background:' + t.accent2 + '"></i></div><b></b><span>我的主题</span>';
    el.querySelector('b').textContent = t.name;
    el.onclick = () => { applyThemeById(t.id); toast('已应用「' + t.name + '」'); };
    g.appendChild(el);
  });
}

/* =========================================================
   7. 悬浮卡
   ========================================================= */
const chip = $('#userChip');
const ucard = $('#ucard');
let hoverTimer = null, stayTimer = null, goShown = false;

chip.addEventListener('mouseenter', () => {
  if(!AUTH.me) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(showUCard, 220);
  clearTimeout(stayTimer);
  if(!goShown){
    stayTimer = setTimeout(() => { goShown = true; openModal('goModal'); }, 10000);
  }
});
chip.addEventListener('mouseleave', () => {
  clearTimeout(hoverTimer);
  clearTimeout(stayTimer);
  hoverTimer = setTimeout(() => ucard.classList.remove('on'), 140);
});
chip.addEventListener('click', () => { if(AUTH.me) openProfile(); });

function showUCard(){
  const me = curUser();
  if(!me) return;
  const st = streakOf(me);
  $('#ucAva').textContent = (me.cn || me.user).slice(0,1);
  $('#ucName').textContent = me.cn || me.user;
  $('#ucHandle').textContent = '@' + me.user;
  $('#ucStreak').textContent = st;
  $('#ucTotal').textContent = me.records.length;
  $('#ucPoint').textContent = me.points || 0;
  const bar = $('#ucBar');
  bar.style.width = '0%';
  const r = chip.getBoundingClientRect();
  const w = 268;
  ucard.style.left = Math.min(window.innerWidth - w - 12, Math.max(12, r.right - w)) + 'px';
  ucard.style.top = (r.bottom + 10) + 'px';
  ucard.classList.add('on');
  setTimeout(() => { bar.style.width = Math.min(100, st / 7 * 100) + '%'; }, 30);
}

/* =========================================================
   8. 字幕解析
   ========================================================= */
const DEMO_ASS = String.raw`[Script Info]
Title: AMF 卡拉OK示例
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: AMF,思源黑体 CN,64,&H00FFFFFF,&H00FF8FB1,&H00140F1C,&H80000000,0,0,0,0,100,100,1.5,0,1,3,1,2,60,60,56,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:04.60,AMF,,0,0,0,,{\k33}毛{\k33}茸{\k33}茸{\k33}的{\k35}夜{\k35}晚{\k20}，{\k35}灯{\k35}一{\k35}盏{\k35}盏{\k35}亮{\k35}起
Dialogue: 0,0:00:04.70,0:00:09.30,AMF,,0,0,0,,{\k38}尾{\k38}巴{\k38}摇{\k38}起{\k38}来{\k20}，{\k38}别{\k38}害{\k38}怕{\k38}摔{\k38}跤
Dialogue: 0,0:00:09.40,0:00:14.10,AMF,,0,0,0,,{\k36}猫{\k36}柚{\k36}丸{\k36}在{\k36}台{\k36}上{\k20}，{\k36}数{\k36}到{\k36}三{\k36}就{\k36}跳
Dialogue: 0,0:00:14.20,0:00:19.20,AMF,,0,0,0,,{\k40}一{\k40}跳{\k40}跳{\k40}到{\k40}天{\k40}亮{\k20}，{\k40}谁{\k40}也{\k40}不{\k40}许{\k40}停`;

const DEMO_LRC = `[ti:毛茸茸的夜晚]
[ar:Amazing Meowtale Fansub]
[00:00.50]毛茸茸的夜晚，灯一盏盏亮起
[00:04.70]尾巴摇起来，别害怕摔跤
[00:09.40]猫柚丸在台上，数到三就跳
[00:14.20]一跳跳到天亮，谁也不许停
[00:18.60]神奇喵喵物语，字幕组在这里`;

const DEMO_TXT = `毛茸茸的夜晚，灯一盏盏亮起
尾巴摇起来，别害怕摔跤
猫柚丸在台上，数到三就跳
一跳跳到天亮，谁也不许停
神奇喵喵物语，字幕组在这里`;

function parseASS(text){
  const rows = String(text).replace(/\uFEFF/g, '').split(/\r?\n/);
  let inEvents = false, fmt = null;
  const out = [];
  for(const raw of rows){
    const line = raw.replace(/^\s+/, '');
    const sec = line.match(/^\[(.+?)\]/);
    if(sec){ inEvents = /^events$/i.test(sec[1].trim()); continue; }
    if(!inEvents) continue;
    if(/^format\s*:/i.test(line)){
      fmt = line.slice(line.indexOf(':') + 1).split(',').map(s => s.trim().toLowerCase());
      continue;
    }
    if(/^dialogue\s*:/i.test(line)){
      const body = line.slice(line.indexOf(':') + 1);
      const cols = fmt && fmt.length ? fmt : ['layer','start','end','style','name','marginl','marginr','marginv','effect','text'];
      const parts = body.split(',');
      const head = parts.slice(0, cols.length - 1);
      const txt = parts.slice(cols.length - 1).join(',');
      const get = k => { const i = cols.indexOf(k); return i > -1 ? (head[i] || '') : ''; };
      const content = txt.trim();
      if(!content) continue;
      out.push({ start: tcToMs(get('start')), end: tcToMs(get('end')), text: content, plain: stripTags(content), syls: parseKaraoke(content) });
    }
  }
  out.sort((a, b) => a.start - b.start);
  return out;
}

function parseKaraoke(raw){
  const tokens = [];
  const re = /\{([^}]*)\}/g;
  let pos = 0, m;
  while((m = re.exec(raw))){
    if(m.index > pos) tokens.push({ tag: false, v: raw.slice(pos, m.index) });
    tokens.push({ tag: true, v: m[1] });
    pos = m.index + m[0].length;
  }
  if(pos < raw.length) tokens.push({ tag: false, v: raw.slice(pos) });

  const syls = [];
  let dur = 0;
  for(const tk of tokens){
    if(tk.tag){
      const km = tk.v.match(/\\[kK][fo]?(\d+)/);
      if(km) dur = parseInt(km[1], 10) * 10;
    } else {
      const txt = tk.v.replace(/\\N/g, '\n').replace(/\\n/g, '\n').replace(/\\h/g, ' ');
      if(!txt) continue;
      syls.push({ text: txt, k: dur });
      dur = 0;
    }
  }
  return syls;
}

function stripTags(raw){
  return raw.replace(/\{[^}]*\}/g, '').replace(/\\N|\\n/g, ' ').trim();
}

function lrcTime(m, s, ms){
  return (+m) * 60000 + (+s) * 1000 + (ms ? +String(ms).padEnd(3, '0').slice(0,3) : 0);
}
function parseLRC(text){
  const out = [];
  String(text).split(/\r?\n/).forEach(line => {
    const tags = Array.from(line.matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g));
    if(!tags.length) return;
    const body = line.replace(/\[[^\]]*\]/g, '').trim();
    if(!body) return;

    const syls = [];
    if(/<\d+:\d+(?:[.:]\d+)?>/.test(body)){
      const parts = Array.from(body.matchAll(/<(\d+):(\d+)(?:[.:](\d+))?>([^<]*)/g));
      let last = null;
      parts.forEach(p => {
        const t = lrcTime(p[1], p[2], p[3]);
        if(last !== null) syls.push({ text: last.txt, k: Math.max(80, t - last.t) });
        last = { t: t, txt: p[4] };
      });
      if(last) syls.push({ text: last.txt, k: 420 });
    }
    const plain = body.replace(/<[^>]*>/g, '');
    tags.forEach(tg => {
      out.push({ start: lrcTime(tg[1], tg[2], tg[3]), text: plain, syls: syls.length ? syls.map(s => ({ text: s.text, k: s.k })) : [] });
    });
  });
  out.sort((a, b) => a.start - b.start);
  out.forEach((ev, i) => {
    ev.end = out[i + 1] ? Math.min(out[i + 1].start, ev.start + 7000) : ev.start + 4500;
  });
  return out;
}

function parseSRT(text){
  const out = [];
  const blocks = String(text).replace(/\uFEFF/g, '').replace(/\r/g, '').split(/\n{2,}/);
  blocks.forEach(b => {
    const lines = b.split('\n').filter(l => l.trim() !== '');
    if(lines.length < 2) return;
    const ti = lines.findIndex(l => l.indexOf('-->') > -1);
    if(ti < 0) return;
    const m = lines[ti].match(/(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)/);
    if(!m) return;
    const body = lines.slice(ti + 1).join(' ').replace(/<[^>]*>/g, '');
    out.push({ start: tcToMs(m[1]), end: tcToMs(m[2]), text: body, syls: [] });
  });
  out.sort((a, b) => a.start - b.start);
  return out;
}

function parseTXT(text){
  const rows = String(text).replace(/\uFEFF/g, '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const out = [];
  const timed = rows.filter(r => /^\[?\d+:\d+(?:[.:]\d+)?\]?\s*\S/.test(r)).length;
  if(timed > rows.length * 0.6){
    rows.forEach(r => {
      const m = r.match(/^\[?(\d+):(\d+)(?:[.:](\d+))?\]?\s*(.*)$/);
      if(m) out.push({ start: lrcTime(m[1], m[2], m[3]), text: m[4], syls: [] });
    });
    out.forEach((ev, i) => { ev.end = out[i + 1] ? out[i + 1].start : ev.start + 4000; });
  } else {
    rows.forEach((r, i) => out.push({ start: i * 3600, end: (i + 1) * 3600, text: r, syls: [] }));
  }
  return out;
}

function splitText(t){
  return (t.match(/[\u4e00-\u9fff\u3040-\u30ff]|[A-Za-z0-9'’\-]+|[ ]+|[^\s]/g) || []).filter(Boolean);
}

function normalize(events){
  const out = [];
  for(const ev of events){
    const syls = ev.syls && ev.syls.length
      ? ev.syls.map(s => ({ text: s.text, k: s.k }))
      : splitText(ev.text).map(t => ({ text: t, k: 0 }));
    if(!syls.length) continue;
    const dur = Math.max(400, ev.end - ev.start);
    const sum = syls.reduce((a, s) => a + s.k, 0);
    if(sum <= 0){ const per = dur / syls.length; syls.forEach(s => s.k = per); }
    else if(sum < dur){ const r = dur / sum; syls.forEach(s => s.k *= r); }
    let off = 0;
    syls.forEach(s => { s.off = off; off += s.k; });
    out.push({ start: ev.start, end: Math.max(ev.end, ev.start + off), syls: syls, plain: ev.plain || stripTags(ev.text) });
  }
  return out;
}

function parseSubtitle(text, name){
  const ext = (String(name).split('.').pop() || '').toLowerCase();
  const t = String(text);
  const looksASS = /\[events\]/i.test(t) && /dialogue\s*:/i.test(t);
  const looksLRC = /(^|\n)\s*\[\d{1,3}:\d{1,2}([.:]\d{1,3})?\]/.test(t);
  const looksSRT = /\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}\s*-->/.test(t);
  if(ext === 'ass' || ext === 'ssa' || looksASS) return parseASS(text);
  if(ext === 'lrc' || looksLRC) return parseLRC(text);
  if(ext === 'srt' || looksSRT) return parseSRT(text);
  return parseTXT(text);
}

/* =========================================================
   9. 预览
   ========================================================= */
const pv = { lines: [], t: 0, dur: 0, playing: false, speed: 1, raf: null, last: 0, activeIdx: -1, size: 34 };

function pvLoad(text, name){
  let events = [];
  try{ events = parseSubtitle(text, name); }catch(e){ events = []; }
  if(!events.length){ toast('没有解析到字幕行'); return; }
  pv.lines = normalize(events);
  pv.dur = Math.max.apply(null, pv.lines.map(l => l.end));
  pv.t = 0; pv.playing = false; pv.activeIdx = -1;
  pvUpdatePlayIcon(); pvPaint();
  $('#stagePh').style.display = 'none';
  $('#subline').style.display = 'block';
  $('#pvName').textContent = name;
  $('#pvCount').textContent = pv.lines.length + ' 句';
  toast('已载入 ' + pv.lines.length + ' 句');
}

function pvBuildLine(line){
  const el = document.createElement('div');
  el.style.cssText = 'position:relative;z-index:2;text-align:center;font-weight:800;letter-spacing:.05em;line-height:1.45';
  line.syls.forEach(s => {
    if(s.text === '\n'){ el.appendChild(document.createElement('br')); return; }
    const sp = document.createElement('span');
    sp.className = 'syl';
    sp.textContent = s.text;
    sp.style.setProperty('--p', '0%');
    el.appendChild(sp);
    s.el = sp;
  });
  return el;
}

function pvFit(){
  const stage = $('#stage');
  if(!stage) return;
  const w = stage.clientWidth * 0.86;
  const line = pv.activeIdx > -1 ? pv.lines[pv.activeIdx] : null;
  let units = 0;
  if(line){
    line.syls.forEach(s => {
      const cjk = /[\u3000-\u9fff\uff00-\uffef]/.test(s.text);
      units += s.text.length * (cjk ? 1 : 0.58);
    });
  }
  let size = pv.size;
  if(units > 0 && w > 0) size = Math.min(size, w / (units * 1.12));
  size = Math.max(13, size);
  $('#subline').style.fontSize = size.toFixed(1) + 'px';
  $('#nextline').style.fontSize = Math.max(10, size * 0.46).toFixed(1) + 'px';
}

function pvPaint(){
  const t = pv.t;
  let idx = -1;
  for(let i = 0; i < pv.lines.length; i++){
    if(t >= pv.lines[i].start && t < pv.lines[i].end){ idx = i; break; }
  }
  const box = $('#subline');
  if(idx !== pv.activeIdx){
    box.innerHTML = '';
    pv.activeIdx = idx;
    if(idx > -1) box.appendChild(pvBuildLine(pv.lines[idx]));
    pvFit();
  }
  if(idx > -1){
    const line = pv.lines[idx];
    line.syls.forEach(s => {
      if(!s.el) return;
      const local = t - (line.start + s.off);
      const p = s.k > 0 ? clamp(local / s.k, 0, 1) : (local >= 0 ? 1 : 0);
      s.el.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    });
  }
  const nx = pv.lines.find(l => l.start > t);
  $('#nextline').textContent = nx ? nx.plain : '';
  const pct = pv.dur ? (t / pv.dur) * 100 : 0;
  $('#pvFill').style.width = pct + '%';
  $('#pvKnob').style.left = pct + '%';
  $('#pvNow').textContent = msToShort(t);
  $('#pvDur').textContent = msToShort(pv.dur);
}

function pvUpdatePlayIcon(){
  $('#pvIcon').innerHTML = pv.playing
    ? '<path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"/>'
    : '<path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4a1 1 0 0 0 0-1.7l-10-6.4A1 1 0 0 0 8 5.6Z"/>';
}
function pvLoop(ts){
  if(!pv.playing) return;
  if(pvAudioOn && !pvAudio.paused){
    pv.t = pvAudio.currentTime * 1000;
  } else {
    if(!pv.last) pv.last = ts;
    const dt = (ts - pv.last) / 1000;
    pv.last = ts;
    pv.t += dt * 1000 * pv.speed;
  }
  if(pv.t >= pv.dur){ pv.t = pv.dur; pv.playing = false; pvUpdatePlayIcon(); if(pvAudioOn) pvAudio.pause(); }
  pvPaint();
  if(pv.playing) pv.raf = requestAnimationFrame(pvLoop);
}
function pvToggle(){
  if(!pv.lines.length){ toast('先载入一份字幕文件'); return; }
  if(document.body.classList.contains('locked')) return;
  pv.playing = !pv.playing;
  pv.last = 0;
  pvUpdatePlayIcon();
  if(pv.playing){
    if(pv.t >= pv.dur) pv.t = 0;
    if(pvAudioOn){
      pvAudio.currentTime = clamp(pv.t / 1000, 0, pvAudio.duration || pv.dur / 1000);
      pvAudio.playbackRate = pv.speed;
      pvAudio.play().catch(function(){});
    }
    pv.raf = requestAnimationFrame(pvLoop);
  } else {
    if(pvAudioOn) pvAudio.pause();
    cancelAnimationFrame(pv.raf);
  }
}
function pvSeek(clientX){
  const r = $('#pvTrack').getBoundingClientRect();
  pv.t = clamp((clientX - r.left) / r.width, 0, 1) * pv.dur;
  if(pvAudioOn) pvAudio.currentTime = pv.t / 1000;
  pvPaint();
}
$('#pvPlay').onclick = e => { e.stopPropagation(); pvToggle(); };
$('#stage').onclick = () => pvToggle();
$('#pvDemo').onclick = () => {
  const k = $('#pvDemoSel').value;
  if(k === 'lrc') pvLoad(DEMO_LRC, '示例 · LRC');
  else if(k === 'txt') pvLoad(DEMO_TXT, '示例 · TXT');
  else pvLoad(DEMO_ASS, '示例 · ASS 卡拉OK');
};
$('#pvClear').onclick = () => {
  pv.playing = false; cancelAnimationFrame(pv.raf);
  if(pvAudioOn) pvAudio.pause();
  pv.lines = []; pv.t = 0; pv.dur = 0; pv.activeIdx = -1;
  $('#subline').innerHTML = ''; $('#subline').style.display = 'none';
  $('#nextline').textContent = '';
  $('#stagePh').style.display = 'block';
  $('#pvName').textContent = '尚未载入文件';
  $('#pvCount').textContent = '0 句';
  $('#pvNow').textContent = '0:00.00'; $('#pvDur').textContent = '0:00.00';
  $('#pvFill').style.width = '0%'; $('#pvKnob').style.left = '0%';
  pvUpdatePlayIcon();
};
$('#pvFile').onchange = e => {
  const f = e.target.files && e.target.files[0];
  if(f) readPvFile(f);
  e.target.value = '';
};
function readPvFile(f){
  const rd = new FileReader();
  rd.onload = () => { pvLoad(rd.result, f.name); addFile(f.name, f, true); };
  rd.readAsText(f, 'utf-8');
}
const pvDrop = $('#pvDrop');
['dragenter','dragover'].forEach(ev => pvDrop.addEventListener(ev, e => { e.preventDefault(); pvDrop.classList.add('over'); }));
['dragleave','drop'].forEach(ev => pvDrop.addEventListener(ev, e => { e.preventDefault(); pvDrop.classList.remove('over'); }));
pvDrop.addEventListener('drop', e => {
  const f = e.dataTransfer.files && e.dataTransfer.files[0];
  if(f) readPvFile(f);
});
$('#pvTrack').onclick = e => pvSeek(e.clientX);
let pvDrag = false;
$('#pvTrack').addEventListener('pointerdown', e => { pvDrag = true; pvSeek(e.clientX); });
window.addEventListener('pointermove', e => { if(pvDrag) pvSeek(e.clientX); });
window.addEventListener('pointerup', () => { pvDrag = false; });
window.addEventListener('resize', () => {
  if(pv.lines.length) pvFit();
  if(tm.kind === 'audio' && tm.ready){ setupWaveCanvas(); drawWave(); }
});

/* =========================================================
   10. 打点
   ========================================================= */
const tm = { lines: [], cur: -1, ready: false, kind: null, duration: 0, playing: false };
const vEl = $('#tmVideo'), aEl = $('#tmAudio'), waveCanvas = $('#waveCanvas');
const wave = { peaks: null, ctx: null };

function activeMedia(){ return tm.kind === 'audio' ? aEl : vEl; }
function nowMs(){ const m = activeMedia(); return m ? m.currentTime * 1000 : 0; }

$('#tmPick').onclick = pickMedia;
function pickMedia(){
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'video/*,audio/*,.wav,.mp3,.m4a,.flac,.ogg,.aac';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if(f) loadMedia(f); };
  inp.click();
}

async function loadMedia(f){
  const isAudio = /^audio\//.test(f.type) || /\.(wav|mp3|m4a|flac|ogg|aac)$/i.test(f.name);
  const url = URL.createObjectURL(f);
  tm.kind = isAudio ? 'audio' : 'video';
  $('#mediaBox').classList.toggle('audio', isAudio);
  tm.ready = true; tm.duration = 0;
  $('#mediaEmpty').style.display = 'none';
  vEl.style.display = 'none'; aEl.style.display = 'none'; waveCanvas.style.display = 'none';
  vEl.removeAttribute('src'); aEl.removeAttribute('src');

  const m = activeMedia();
  m.src = url;
  m.onloadedmetadata = () => {
    tm.duration = m.duration;
    $('#tmState').textContent = f.name + ' · ' + msToShort(m.duration * 1000);
  };
  m.onerror = () => { $('#tmState').textContent = '这个格式浏览器解不开，换一个试试'; };

  if(isAudio){
    waveCanvas.style.display = 'block';
    setupWaveCanvas();
    drawWave();
    try{
      const buf = await f.arrayBuffer();
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const audioBuf = await new Promise((res, rej) => ctx.decodeAudioData(buf.slice(0), res, rej));
      const data = audioBuf.getChannelData(0);
      const N = 320, step = Math.max(1, Math.floor(data.length / N));
      const peaks = [];
      for(let i = 0; i < N; i++){
        let max = 0;
        for(let j = 0; j < step; j++){
          const v = Math.abs(data[i * step + j] || 0);
          if(v > max) max = v;
        }
        peaks.push(max);
      }
      const mx = Math.max.apply(null, peaks) || 1;
      wave.peaks = peaks.map(p => p / mx);
      if(ctx.close) ctx.close();
      drawWave();
    }catch(e){ wave.peaks = null; drawWave(); }
  } else {
    vEl.style.display = 'block';
    waveCanvas.style.display = 'none';
  }
  addFile(f.name, f, true);
  toast('已载入' + (isAudio ? '音频' : '视频') + '：' + f.name);
}

function setupWaveCanvas(){
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = waveCanvas.clientWidth || 600;
  const h = waveCanvas.clientHeight || 104;
  waveCanvas.width = Math.floor(w * dpr);
  waveCanvas.height = Math.floor(h * dpr);
  wave.ctx = waveCanvas.getContext('2d');
  wave.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  waveCanvas._w = w;
  waveCanvas._h = h;
}

function drawWave(){
  if(!wave.ctx) return;
  const ctx = wave.ctx, w = waveCanvas._w || 600, h = waveCanvas._h || 104;
  ctx.clearRect(0, 0, w, h);
  const accent = accentNow();
  const dim = document.body.dataset.mode === 'light' ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.18)';
  const pct = tm.duration ? clamp(nowMs() / (tm.duration * 1000), 0, 1) : 0;

  if(wave.peaks){
    const n = wave.peaks.length, bw = w / n;
    for(let i = 0; i < n; i++){
      const v = Math.max(.05, wave.peaks[i]);
      const bh = v * (h - 34);
      ctx.fillStyle = (i / n) <= pct ? accent : dim;
      ctx.fillRect(i * bw + bw * .15, (h - bh) / 2, Math.max(1, bw * .7), bh);
    }
  } else {
    ctx.fillStyle = dim;
    ctx.fillRect(0, h / 2 - 2, w, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(0, h / 2 - 2, w * pct, 4);
  }
  ctx.fillStyle = accent;
  ctx.fillRect(w * pct - 1, 8, 2, h - 16);
}

waveCanvas.addEventListener('click', e => {
  if(!tm.duration) return;
  const r = waveCanvas.getBoundingClientRect();
  const p = clamp((e.clientX - r.left) / r.width, 0, 1);
  const m = activeMedia();
  if(m) m.currentTime = p * tm.duration;
  drawWave();
});

function tick(){
  const m = activeMedia();
  if(m && tm.ready){
    $('#tmClock').textContent = msToShort(m.currentTime * 1000);
    if(tm.kind === 'audio') drawWave();
  }
  if(tm.playing) requestAnimationFrame(tick);
}

[vEl, aEl].forEach(m => {
  m.addEventListener('play', () => { tm.playing = true; $('#tapPlayTxt').textContent = '暂停'; setPlayIcon(true); tick(); });
  m.addEventListener('pause', () => { tm.playing = false; $('#tapPlayTxt').textContent = '播放'; setPlayIcon(false); });
  m.addEventListener('timeupdate', () => { $('#tmClock').textContent = msToShort(m.currentTime * 1000); if(tm.kind === 'audio') drawWave(); });
});
function setPlayIcon(playing){
  $('#tmPlayIcon').innerHTML = playing
    ? '<path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"/>'
    : '<path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4a1 1 0 0 0 0-1.7l-10-6.4A1 1 0 0 0 8 5.6Z"/>';
}
function toggleMedia(){
  if(!tm.ready){ pickMedia(); return; }
  const m = activeMedia();
  if(m.paused) m.play(); else m.pause();
}
$('#tmPlay').onclick = toggleMedia;

$('#tmApply').onclick = () => {
  const raw = $('#tmScript').value.trim();
  if(!raw){ toast('先粘贴台词'); return; }
  tm.lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(t => ({ text: t, start: null, end: null }));
  tm.cur = 0;
  renderLines();
  toast('已生成 ' + tm.lines.length + ' 句');
};

$('#tmLoadAss').onclick = () => {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.ass,.ssa,.lrc,.txt,.srt';
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if(!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      let evts = [];
      try{ evts = parseSubtitle(rd.result, f.name); }catch(e){}
      if(!evts.length){ toast('没读到字幕行'); return; }
      tm.lines = evts.map(p => ({ text: stripTags(p.text), start: p.start, end: p.end }));
      tm.cur = 0;
      renderLines();
      addFile(f.name, f, true);
      toast('已读取 ' + tm.lines.length + ' 句');
    };
    rd.readAsText(f, 'utf-8');
  };
  inp.click();
};

function renderLines(){
  const box = $('#tmLines');
  if(!tm.lines.length){ box.innerHTML = '<div class="empty">生成列表后在这里打点</div>'; return; }
  box.innerHTML = '';
  tm.lines.forEach((l, i) => {
    const row = document.createElement('div');
    row.className = 'ln' + (i === tm.cur ? ' on' : '');
    const has = l.start !== null && l.end !== null;
    row.innerHTML = '<span class="idx">' + String(i + 1).padStart(2, '0') + '</span><span class="txt"></span><span class="t' + (has ? ' has' : '') + '">' + (has ? msToShort(l.start) + '→' + msToShort(l.end) : '未打点') + '</span>';
    row.querySelector('.txt').textContent = l.text;
    row.onclick = () => { tm.cur = i; renderLines(); seekToLine(i); };
    box.appendChild(row);
  });
  const done = tm.lines.filter(l => l.start !== null && l.end !== null).length;
  $('#tmCount').textContent = done + ' / ' + tm.lines.length + ' 句已打点';
  $('#tmCur').textContent = tm.cur > -1 ? (tm.cur + 1) + '. ' + tm.lines[tm.cur].text : '—';
  const on = box.querySelector('.ln.on');
  if(on) on.scrollIntoView({ block: 'nearest' });
}

function seekToLine(i){
  const l = tm.lines[i];
  if(!l || l.start === null || !tm.ready) return;
  activeMedia().currentTime = l.start / 1000;
}
function setIn(){
  if(tm.cur < 0){ toast('先生成列表'); return; }
  const l = tm.lines[tm.cur];
  l.start = Math.round(nowMs());
  if(l.end !== null && l.end <= l.start) l.end = null;
  renderLines(); beep(760);
}
function setOut(){
  if(tm.cur < 0){ toast('先生成列表'); return; }
  const t = nowMs();
  const l = tm.lines[tm.cur];
  if(l.start === null) l.start = Math.round(Math.max(0, t - 1500));
  l.end = Math.round(Math.max(l.start + 200, t));
  if(tm.cur < tm.lines.length - 1) tm.cur++;
  renderLines(); beep(980);
}
function moveCur(d){
  if(!tm.lines.length) return;
  tm.cur = clamp(tm.cur + d, 0, tm.lines.length - 1);
  renderLines(); seekToLine(tm.cur);
}
$('#tapIn').onclick = setIn;
$('#tapOut').onclick = setOut;
$('#tapPrev').onclick = () => moveCur(-1);
$('#tapNext').onclick = () => moveCur(1);
$('#tapPlay').onclick = toggleMedia;
$('#tmReset').onclick = () => {
  tm.lines.forEach(l => { l.start = null; l.end = null; });
  tm.cur = 0; renderLines(); toast('已清空打点');
};

function assHeader(){
  return '[Script Info]\n'
    + 'Title: 神奇喵喵物语字幕组（AMF）\n'
    + 'ScriptType: v4.00+\n'
    + 'PlayResX: 1920\n'
    + 'PlayResY: 1080\n'
    + 'WrapStyle: 0\n'
    + 'ScaledBorderAndShadow: yes\n'
    + 'YCbCr Matrix: TV.709\n\n'
    + '[V4+ Styles]\n'
    + 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
    + 'Style: AMF,思源黑体 CN,64,&H00FFFFFF,&H00FF8FB1,&H00140F1C,&H80000000,0,0,0,0,100,100,1.5,0,1,3,1,2,60,60,56,1\n\n'
    + '[Events]\n'
    + 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n';
}
function buildASS(){
  const rows = tm.lines.filter(l => l.start !== null && l.end !== null)
    .map(l => 'Dialogue: 0,' + msToTC(l.start) + ',' + msToTC(l.end) + ',AMF,,0,0,0,,' + l.text.replace(/\n/g, '\\N'));
  return rows.length ? assHeader() + rows.join('\n') + '\n' : null;
}
function buildSRT(){
  const rows = tm.lines.filter(l => l.start !== null && l.end !== null);
  return rows.length ? rows.map((l, i) => (i + 1) + '\n' + msToSrt(l.start) + ' --> ' + msToSrt(l.end) + '\n' + l.text).join('\n\n') + '\n' : null;
}
function buildTXT(){
  const rows = tm.lines.filter(l => l.start !== null && l.end !== null);
  return rows.length ? rows.map(l => msToShort(l.start) + ' - ' + msToShort(l.end) + '\t' + l.text).join('\n') : null;
}
function stamp(){
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes());
}
function download(blob, name){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  addFile(name, blob);
}
function saveAs(kind){
  let content = null, name = '';
  if(kind === 'ass'){ content = buildASS(); name = 'AMF_字幕_' + stamp() + '.ass'; }
  if(kind === 'srt'){ content = buildSRT(); name = 'AMF_字幕_' + stamp() + '.srt'; }
  if(kind === 'txt'){ content = buildTXT(); name = 'AMF_时间轴_' + stamp() + '.txt'; }
  if(!content){ toast('还没有打好点的句子'); return false; }
  download(new Blob([content], { type: 'text/plain;charset=utf-8' }), name);
  return true;
}
let exportKind = 'ass';
function pickExport(k, sel){
  exportKind = k;
  ['#exAss','#exSrt','#exTxt'].forEach(s => $(s).classList.remove('on'));
  $(sel).classList.add('on');
}
$('#exAss').onclick = () => pickExport('ass', '#exAss');
$('#exSrt').onclick = () => pickExport('srt', '#exSrt');
$('#exTxt').onclick = () => pickExport('txt', '#exTxt');
$('#tmExport').onclick = () => { if(saveAs(exportKind)) toast('已导出 ' + exportKind.toUpperCase()); };
$('#tmDownload').onclick = () => { if(saveAs(exportKind)) toast('已导出并收进文件柜'); };

$('#dlAss').onclick = () => saveAs('ass');
$('#dlSrt').onclick = () => saveAs('srt');
$('#dlTpl').onclick = () => {
  download(new Blob([assHeader() + 'Dialogue: 0,0:00:00.00,0:00:03.00,AMF,,0,0,0,,示例文本\n'], { type: 'text/plain;charset=utf-8' }), 'AMF_空白模板.ass');
  toast('模板已下载');
};
$('#dlDemo').onclick = () => {
  download(new Blob([DEMO_LRC], { type: 'text/plain;charset=utf-8' }), 'AMF_示例.lrc');
  pvLoad(DEMO_LRC, '示例 · LRC');
  toast('示例已下载并载入预览');
};

/* =========================================================
   11. 文件柜
   ========================================================= */
const files = [];
function addFile(name, blob, silent){
  files.push({ name: name, blob: blob, size: blob.size || 0 });
  renderFiles();
  if(!silent) toast('已收进文件柜');
}
function renderFiles(){
  const box = $('#fileList');
  $('#filesCount').textContent = files.length + ' 个文件';
  if(!files.length){ box.innerHTML = '<div class="empty">还没有文件，上传或导出后会自动收进来</div>'; return; }
  box.innerHTML = '';
  files.forEach(f => {
    const row = document.createElement('div');
    row.className = 'file-row';
    row.innerHTML = '<span class="nm"></span><span class="sz">' + fmtSize(f.size) + '</span>';
    row.querySelector('.nm').textContent = f.name;
    const btn = document.createElement('button');
    btn.className = 'btn btn-ghost btn-sm';
    btn.textContent = '下载';
    btn.onclick = () => {
      const url = URL.createObjectURL(f.blob);
      const a = document.createElement('a');
      a.href = url; a.download = f.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    };
    row.appendChild(btn);
    box.appendChild(row);
  });
}

/* =========================================================
   12. 键盘 / 路由
   ========================================================= */
$$('[data-copy]').forEach(b => b.onclick = () => copyText($(b.dataset.copy).textContent));

window.addEventListener('keydown', e => {
  if(document.body.classList.contains('locked')) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if(tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
  const key = (e.key || '').toLowerCase();

  if(key === ' ' || e.code === 'Space'){
    e.preventDefault();
    if(isTimingVisible() && tm.ready) toggleMedia();
    else pvToggle();
    return;
  }
  if(!isTimingVisible()) return;
  if(key === 'i'){ e.preventDefault(); setIn(); }
  if(key === 'o'){ e.preventDefault(); setOut(); }
  if(key === 'n'){ e.preventDefault(); moveCur(1); }
  if(key === 'p'){ e.preventDefault(); moveCur(-1); }
  if(key === 'arrowright' && tm.ready){ activeMedia().currentTime = Math.min(tm.duration || 0, activeMedia().currentTime + 1); }
  if(key === 'arrowleft' && tm.ready){ activeMedia().currentTime = Math.max(0, activeMedia().currentTime - 1); }
});
function isTimingVisible(){
  const r = $('#timing').getBoundingClientRect();
  return r.top < window.innerHeight * .7 && r.bottom > window.innerHeight * .2;
}

window.addEventListener('hashchange', () => {
  if(location.hash === '#/me') openProfile();
  else if($('#profileView').classList.contains('on')) closeProfile();
});

$('#clearData').onclick = () => {
  LS.del('amf_users');
  LS.del('amf_settings');
  Object.keys(localStorage).filter(k => k.indexOf('amf_themes::') === 0).forEach(k => LS.del(k));
  toast('已清除，正在重载');
  setTimeout(() => location.reload(), 700);
};

/* =========================================================
   13. 初始化
   ========================================================= */
function initAll(){
  applyTheme(findTheme(SETTINGS.theme));
  syncSettingsUI();
  bindSizeSliders();
  bindHlChips();
  bindSpeed();
  ['#setAnim:anim', '#setWm:wm', '#setBeep:beep'].forEach(pair => {
    const parts = pair.split(':');
    const el = $(parts[0]);
    el.onclick = () => {
      SETTINGS[parts[1]] = !SETTINGS[parts[1]];
      saveSettings();
      syncSettingsUI();
      if(parts[1] === 'beep' && SETTINGS.beep) beep(660);
    };
  });
  renderThemePicker();
  renderFiles();
  pv.size = SETTINGS.size;
  pv.speed = SETTINGS.speed;
  pvPaint();
  syncAuthUI();
  refreshSublineColor();
  if(location.hash === '#/me' && AUTH.me) openProfile();
}
initAll();

/* =========================================================
   SECTION: pv-audio 预览音频同步
   ========================================================= */
const pvAudio = $('#pvAudio');
let pvAudioOn = false;
function pvAudioSetName(txt, on){
  $('#pvAudioName').textContent = txt;
  $('#pvAudioBar').classList.toggle('on', !!on);
  $('#pvAudioRemove').classList.toggle('hide', !on);
}
$('#pvAudioFile').onchange = e => {
  const f = e.target.files && e.target.files[0];
  if(!f) return;
  if(pvAudio.objectURL) URL.revokeObjectURL(pvAudio.objectURL);
  pvAudio.objectURL = URL.createObjectURL(f);
  pvAudio.src = pvAudio.objectURL;
  pvAudio.playbackRate = pv.speed;
  pvAudioOn = true;
  pvAudioSetName(f.name + ' · 播放预览将跟随音频进度', true);
  toast('已载入音频，点播放即可与字幕同步预览');
  e.target.value = '';
};
$('#pvAudioRemove').onclick = () => {
  pvAudio.pause();
  pvAudioOn = false;
  pvAudio.removeAttribute('src');
  if(pvAudio.objectURL){ URL.revokeObjectURL(pvAudio.objectURL); pvAudio.objectURL = null; }
  pvAudio.load();
  pvAudioSetName('未载入音频 · 预览按内置时间轴播放', false);
};
pvAudio.addEventListener('ended', () => {
  if(pv.playing){ pv.playing = false; pv.last = 0; pvUpdatePlayIcon(); cancelAnimationFrame(pv.raf); }
});
pvAudio.addEventListener('play', () => { pv.last = 0; });

/* =========================================================
   SECTION: lazy-timing 懒人一键打点
   ========================================================= */
function lazyStatus(msg, cls){
  const el = $('#lazyState');
  el.textContent = msg;
  el.className = 'mini lazy-state' + (cls ? ' ' + cls : '');
}
function lazyReady(){
  if(!tm.ready || !tm.duration){ toast('先载入音频或视频'); return false; }
  if(!tm.lines.length){ toast('先粘贴台词并生成列表'); return false; }
  return true;
}
async function lazyDecode(){
  const m = activeMedia();
  const url = m.currentSrc || m.src;
  const ab = await (await fetch(url)).arrayBuffer();
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  try{
    return await new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej));
  } finally { if(ctx.close) ctx.close(); }
}
function lazySegments(buf){
  const sr = buf.sampleRate;
  const data = buf.getChannelData(0);
  const win = Math.max(1, Math.floor(sr * 0.05));
  const n = Math.floor(data.length / win);
  const rms = new Float32Array(n);
  for(let i = 0; i < n; i++){
    let sum = 0;
    for(let j = 0; j < win; j++){ const v = data[i * win + j]; sum += v * v; }
    rms[i] = Math.sqrt(sum / win);
  }
  const sorted = Array.from(rms).sort((a, b) => a - b);
  const p95 = sorted[Math.floor(n * 0.95)] || 0;
  const thr = Math.max(0.008, p95 * 0.18);
  const gapMax = Math.round(0.28 / 0.05);
  const segs = [];
  let start = -1, gap = 0;
  for(let i = 0; i < n; i++){
    if(rms[i] > thr){
      if(start < 0) start = i;
      gap = 0;
    } else if(start >= 0){
      gap++;
      if(gap > gapMax){ segs.push([start * 0.05, (i - gap) * 0.05]); start = -1; gap = 0; }
    }
  }
  if(start >= 0) segs.push([start * 0.05, n * 0.05]);
  return segs.filter(sg => sg[1] - sg[0] >= 0.35);
}
function lazyAssign(segs, lines, durMs){
  const N = lines.length;
  const weights = lines.map(l => Math.max(2, l.text.replace(/\s/g, '').length));
  const total = weights.reduce((a, b) => a + b, 0);
  if(segs.length >= N){
    const ss = segs.map(sg => [sg[0] * 1000, sg[1] * 1000]);
    while(ss.length > N){
      let bi = 0, bg = Infinity;
      for(let i = 0; i < ss.length - 1; i++){
        const g = ss[i + 1][0] - ss[i][1];
        if(g < bg){ bg = g; bi = i; }
      }
      ss[bi] = [ss[bi][0], ss[bi + 1][1]];
      ss.splice(bi + 1, 1);
    }
    const bounds = [ss[0][0]];
    for(let i = 0; i < N; i++){
      bounds.push(i < N - 1 ? (ss[i][1] + ss[i + 1][0]) / 2 : ss[i][1]);
    }
    return { bounds: bounds, mode: 'silence' };
  }
  const bounds = [0];
  let acc = 0;
  for(let i = 0; i < N; i++){ acc += weights[i]; bounds.push(durMs * acc / total); }
  return { bounds: bounds, mode: 'even' };
}
async function lazyRun(alsoExport){
  if(!lazyReady()) return;
  const btn = $('#lazyAuto');
  btn.disabled = true;
  lazyStatus('正在分析音频停顿…');
  try{
    let res;
    try{
      const buf = await lazyDecode();
      res = lazyAssign(lazySegments(buf), tm.lines, tm.duration * 1000);
    }catch(e){
      res = lazyAssign([], tm.lines, tm.duration * 1000);
    }
    const b = res.bounds;
    tm.lines.forEach((l, i) => {
      l.start = Math.round(b[i]);
      l.end = Math.round(Math.max(b[i + 1], b[i] + 200));
    });
    tm.cur = 0;
    renderLines();
    if(res.mode === 'silence'){
      lazyStatus('完成：按音频停顿为 ' + tm.lines.length + ' 句分配了起止时间，可微调或直接导出', 'ok');
      toast('懒人打点完成（停顿检测）');
    } else {
      lazyStatus('完成：停顿不足，已按句长均分估算，建议试听后微调', 'warn');
      toast('懒人打点完成（均分估算）');
    }
    if(alsoExport && saveAs(exportKind)) toast('已导出 ' + exportKind.toUpperCase());
  } finally { btn.disabled = false; }
}
$('#lazyAuto').onclick = () => lazyRun(false);
$('#lazyAutoExport').onclick = () => lazyRun(true);
