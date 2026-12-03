'use strict';
const byId = id => document.getElementById(id);
const entries = JSON.parse(byId('catalog-data').textContent);
const playerLibrary = new URL('assets/hls-1.6.13.light.min.js', document.currentScript.src).href;
const collection = document.body.dataset.collection;
const songLabels = {single: '单曲', compilation: '歌曲合集'};
const choices = collection ? [['', '全部'], ...Object.entries(songLabels)] : [['', '全部'], ['视频', '视频'], ['音频', '音频']];
const filterField = collection ? 'song_type' : 'type';
const pageSize = 40;
let selectedFilter = '', page = 0, activeHls, libPromise, playerId = 0, noticeTimer;

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
}
function action(label, callback, css = 'pill') {
  const b = element('button', label, css);
  b.type = 'button';
  b.addEventListener('click', callback);
  return b;
}
function link(label, url) {
  const a = element('a', label, 'pill');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}
function notice(message) {
  byId('notice').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { byId('notice').textContent = ''; }, 2400);
}
async function copyLink(url, button, prompt = '复制播放链接') {
  const value = new URL(url, document.baseURI).href;
  try {
    await navigator.clipboard.writeText(value);
    const old = button.textContent;
    button.textContent = '已复制';
    setTimeout(() => { button.textContent = old; }, 1600);
  } catch {
    window.prompt(prompt, value);
  }
}
function copyButton(url) {
  return action('复制链接', event => copyLink(url, event.currentTarget));
}
function loadHls() {
  if (!libPromise) {
    libPromise = new Promise((resolve, reject) => {
      const script = element('script');
      script.src = playerLibrary;
      script.onload = () => resolve(window.Hls);
      script.onerror = () => { libPromise = null; reject(Error('无法加载 HLS 播放器。')); };
      document.head.append(script);
    });
  }
  return libPromise;
}
function clearPlayer() {
  ++playerId;
  if (activeHls) { activeHls.destroy(); activeHls = null; }
  const old = byId('screen').firstChild;
  if (old) { old.pause(); old.removeAttribute('src'); old.load(); old.remove(); }
  byId('player-status').textContent = '';
}
function openPlayer(row) {
  const modal = byId('player');
  clearPlayer();
  const request = playerId;
  const media = element(row.type === '视频' ? 'video' : 'audio');
  media.controls = true;
  media.playsInline = true;
  media.preload = 'metadata';
  byId('screen').append(media);
  byId('player-title').textContent = row.title;
  byId('player-meta').textContent = [row.category, songLabels[row.song_type], row.type, row.mode, row.repo].filter(Boolean).join(' · ');
  const links = [link('打开播放链接 ↗', row.url), copyButton(row.url)];
  if (row.project_url) links.push(link('项目首页 ↗', row.project_url));
  if (row.repo_url) links.push(link('GitHub ↗', row.repo_url));
  byId('player-links').replaceChildren(...links);
  modal.showModal();
  const error = text => { if (request === playerId) byId('player-status').textContent = text; };
  const play = () => media.play().catch(e => {
    if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') error('浏览器未能播放此文件，可打开播放链接重试。');
  });
  const startHls = async () => {
    try {
      const Hls = await loadHls();
      if (request !== playerId) return;
      if (!Hls || !Hls.isSupported()) { error('该浏览器无法播放 HLS，请在支持 HLS 的播放器中打开链接。'); return; }
      const hls = new Hls();
      activeHls = hls;
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) error('分片加载失败，请检查网络后重新打开。'); });
      hls.on(Hls.Events.MEDIA_ATTACHED, () => hls.loadSource(row.url));
      hls.on(Hls.Events.MANIFEST_PARSED, play);
      hls.attachMedia(media);
    } catch { error('无法加载 HLS 播放器，请重新打开。'); }
  };
  if (row.mode === 'HLS' && !media.canPlayType('application/vnd.apple.mpegurl')) {
    startHls();
  } else {
    media.addEventListener('error', () => {
      if (request !== playerId) return;
      if (row.mode === 'HLS') { media.removeAttribute('src'); startHls(); }
      else error('浏览器未能解码此文件，可复制播放链接到外部播放器。');
    }, {once: true});
    media.src = row.url;
    play();
  }
}
function item(row) {
  const block = element('article', undefined, 'media-row');
  const content = element('div');
  const metadata = element('div', undefined, 'metadata');
  metadata.append(element('span', songLabels[row.song_type] || row.type, 'kind' + (row.type === '音频' ? ' audio' : '')),
    element('span', row.category + ' · ' + row.mode, 'meta'));
  content.append(metadata, action(row.title, () => openPlayer(row), 'row-title'));
  const buttons = element('div', undefined, 'floor');
  buttons.append(action('播放', () => openPlayer(row), 'pill primary'), link('直链 ↗', row.url), copyButton(row.url));
  block.append(content, buttons);
  return block;
}
function render() {
  const category = byId('category').value;
  const terms = byId('query').value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matching = entries.filter(row => (!category || row.category === category) && terms.every(term =>
    [row.title, row.category, row.repo, row.source, row.mode, songLabels[row.song_type]].some(value => value && value.toLocaleLowerCase().includes(term))));
  const filtered = selectedFilter ? matching.filter(row => row[filterField] === selectedFilter) : matching;
  const typeFilters = choices.map(([value, label]) => {
    const button = action('', () => { selectedFilter = value; page = 0; render(); byId('types').querySelector('[aria-pressed=true]').focus(); }, 'type-filter');
    button.setAttribute('aria-pressed', String(value === selectedFilter));
    button.append(element('span', label), element('span', value ? matching.filter(row => row[filterField] === value).length : matching.length));
    return button;
  });
  byId('types').replaceChildren(...typeFilters);
  byId('count').textContent = filtered.length.toLocaleString() + ' 项';
  const pages = Math.ceil(filtered.length / pageSize);
  page = Math.min(page, Math.max(0, pages - 1));
  const items = filtered.slice(page * pageSize, (page + 1) * pageSize).map(item);
  byId('rows').replaceChildren(...(items.length ? items : [element('p', entries.length ? '没有匹配的媒体。' : '暂无已部署的媒体。', 'empty')]));
  const nav = byId('pagination');
  nav.replaceChildren();
  if (pages > 1) {
    const go = delta => { page += delta; render(); window.scrollTo({top: Math.max(0, byId('rows').getBoundingClientRect().top + scrollY - 130)}); };
    const prev = action('上一页', () => go(-1)), next = action('下一页', () => go(1));
    prev.disabled = page === 0; next.disabled = page + 1 === pages;
    nav.append(prev, element('span', (page + 1) + ' / ' + pages), next);
  }
}
byId('query').addEventListener('input', () => { page = 0; render(); });
byId('category').addEventListener('change', () => { page = 0; render(); });
const copyFeed = byId('copy-feed');
if (copyFeed) {
  copyFeed.hidden = false;
  copyFeed.addEventListener('click', () => copyLink(document.querySelector('link[rel="alternate"][type="application/json"]').href, copyFeed, '复制 JSON 地址'));
}
byId('close-player').addEventListener('click', () => byId('player').close());
byId('player').addEventListener('close', clearPlayer);
render();
