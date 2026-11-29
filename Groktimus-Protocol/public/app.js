import { config } from './config.js';
import { validMint, pumpfunUrl } from './token.js?v=1';

const byId = id => document.getElementById(id);
// Original premium artwork, not the low-resolution command-center crops.
const premiumArt = {
  "hero": "img/premium/hero.png",
  "vision": "img/premium/vision.png",
  "strategist": "img/premium/strategist.png",
  "executor": "img/premium/executor.png",
  "guardian": "img/premium/guardian.png",
  "arena": "img/premium/arena.png",
  "neural": "img/premium/neural.png",
  "training": "img/premium/training.png",
  "combat": "img/premium/combat.png",
  "strategy": "img/premium/strategy.png",
};
const art = name => premiumArt[name] || `assets/command/${name}.webp`;

// Render's optional artwork build emits responsive WebP exports.
// Missing exports never prevent the original images from displaying.
const artManifest = fetch('img/premium/manifest.json', { cache: 'no-cache' })
  .then(response => response.ok ? response.json() : {})
  .catch(() => ({}));
function enhanceArtwork(img) {
  const name = img.getAttribute('src')?.match(/^img\/premium\/([^/]+)\.(?:png|webp)$/)?.[1];
  if (!name) return;
  img.decoding = 'async';
  artManifest.then(manifest => {
    const variants = manifest[name];
    if (!Array.isArray(variants) || !variants.length) return;
    img.addEventListener('error', () => { img.removeAttribute('srcset'); img.removeAttribute('sizes'); }, { once: true });
    img.sizes = img.classList.contains('agent-art') ? '(max-width: 760px) 48vw, 23vw' : '(max-width: 760px) 85vw, 48vw';
    img.srcset = variants.map(v => `${v.url} ${v.width}w`).join(', ');
  });
}
document.querySelectorAll('img[src^="img/premium/"]').forEach(enhanceArtwork);

// The Command Center background is loaded directly by CSS, without JavaScript.
const sections = [
  ['home', 'home', 'Command Center'], ['agents', 'brain', 'AI Agents'],
  ['arena', 'swords', 'The Arena'], ['lab', 'nodes', 'Neural Lab'],
  ['staking', 'layers', 'Staking Reactor'], ['signals', 'signal', 'Signal Network'],
  ['leaderboard', 'trophy', 'Leaderboard']
];

const agents = [
  { id: 'vision', name: 'Grok Vision', role: 'Perception', icon: 'eye', color: '#49d9e5',
    description: 'Perceives, analyzes, and understands the environment in real time.',
    detail: 'Vision interprets visual inputs, detects patterns, and maps changes in the environment for the other agents.' },
  { id: 'strategist', name: 'Grok Strategist', role: 'Strategy', icon: 'layers', color: '#ff7679',
    description: 'Analyzes data, predicts outcomes, and designs optimal strategies.',
    detail: 'Strategist evaluates alternative scenarios, sets priorities, and builds an adaptive plan for the team.' },
  { id: 'executor', name: 'Grok Executor', role: 'Execution', icon: 'bolt', color: '#ff686c',
    description: 'Turns strategy into action. Executes missions, trades, and operations.',
    detail: 'Executor translates a strategy into a sequence of mission objectives. Autonomous execution is awaiting engine integration.' },
  { id: 'guardian', name: 'Grok Guardian', role: 'Defense', icon: 'shield', color: '#47dde8',
    description: 'Protects the ecosystem, safeguards agents, and maintains system integrity.',
    detail: 'Guardian monitors operational integrity and coordinates risk assessment for the agent network.' }
];
const missions = [
  ['training', 'Training Scenario', 'Improve agent performance', 'Training', '#46c9d9'],
  ['combat', 'Combat Simulation', 'AI vs. AI / Community Events', 'PvP', '#fa5b65'],
  ['strategy', 'Strategy Challenge', 'Solve objectives with limited resources', 'Competitive', '#c292f3']
];
const tiers = [
  ['I', 'Basic Staking', '#93c3d3', ['Standard Rewards', 'Protocol Access', 'Community Perks']],
  ['II', 'Enhanced Staking', '#f76b71', ['Higher Rewards', 'Arena Priority', 'Early Features Access']],
  ['III', 'Elite Staking', '#45e6e9', ['Maximum Rewards', 'Exclusive Events', 'Governance Access']]
];
const channels = { x: ['X (Twitter)', 'x'] };
const states = { standby: 'Awaiting activation', live: 'Genesis event activated', online: 'Protocol online' };
const status = states[config.launchStatus] || states.standby;
const objectives = ['Perception', 'Strategy', 'Execution', 'Risk assessment'];

// These rows illustrate the reference design. Verified operator data is not connected.
const rankings = [
  ['7aB4…9F2e', '4,982,300', '+26.8%', 'Protocol Elite', 'trophy', '#e77678'],
  ['3cD9…E71a', '4,412,760', '+19.4%', 'Arena Master', 'target', '#52cde8'],
  ['9fE2…4D8b', '3,978,420', '+17.9%', 'AI Strategist', 'brain', '#b58bed'],
  ['2bA7…C91d', '3,214,550', '+14.6%', 'High Operator', 'shield', '#44cdd8'],
  ['D8e1…7B3f', '2,980,110', '+12.8%', 'Rising Node', 'nodes', '#9eacb4']
];
const signals = [
  ['signal', '[Signal] Arena event incoming. Prep your agents.', '2m ago'],
  ['chart', '[Intel] Training metrics up +12.3% (global).', '8m ago'],
  ['swords', '[Event] New simulation scenario activated.', '15m ago'],
  ['chart', '[Update] Neural Lab v2.7.0 — live soon.', '25m ago']
];

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `assets/command/icons.svg#${id}`);
  svg.append(use);
  return svg;
}

function picture(name, alt, className) {
  const img = make('img', className);
  img.src = art(name);
  img.alt = alt;
  if (className === 'agent-art') img.loading = 'lazy';
  enhanceArtwork(img);
  return img;
}

function action(label, handler, className = 'btn') {
  const button = make('button', className, label);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}

function external(label, value, className = 'btn') {
  if (!value) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:') return null;
  const anchor = make('a', className, label);
  anchor.href = url.href;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  return anchor;
}

const dialog = byId('modal');
let toastTimer;
function notify(message) {
  const toast = byId('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function openDialog(title, ...children) {
  const content = make('div', 'modal-content');
  for (const child of children) {
    if (typeof child === 'string') content.append(make('p', '', child));
    else if (child) content.append(child);
  }
  byId('modalTitle').textContent = title;
  byId('modalBody').replaceChildren(content);
  if (!dialog.open) dialog.showModal();
  byId('closeModal').focus({ preventScroll: true });
}
byId('closeModal').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

function closeDrawer(returnFocus = false) {
  byId('sidebar').classList.remove('open');
  byId('dismissMenu').hidden = true;
  byId('menu').setAttribute('aria-expanded', 'false');
  if (returnFocus) byId('menu').focus({ preventScroll: true });
}
for (const [id, symbol, name] of sections) {
  const anchor = make('a', 'navlink');
  anchor.href = '#' + id;
  anchor.dataset.section = id;
  anchor.append(icon(symbol), make('span', '', name));
  anchor.addEventListener('click', () => closeDrawer());
  byId('navigation').append(anchor);
}
byId('menu').addEventListener('click', () => {
  byId('sidebar').classList.add('open');
  byId('dismissMenu').hidden = false;
  byId('menu').setAttribute('aria-expanded', 'true');
  byId('navigation').querySelector('a').focus();
});
byId('sidebar').querySelector('.emblem').addEventListener('click', () => closeDrawer());
byId('dismissMenu').addEventListener('click', () => closeDrawer(true));
document.addEventListener('keydown', event => {
  if (!byId('sidebar').classList.contains('open')) return;
  if (event.key === 'Escape') closeDrawer(true);
  if (event.key === 'Tab') {
    const links = byId('sidebar').querySelectorAll('a');
    const first = links[0], last = links[links.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => closeDrawer());
let scrollPending = false;
function highlightSection() {
  let current = 'home';
  const threshold = Math.max(20, innerHeight * .12);
  for (const [id] of sections) {
    if (byId(id).getBoundingClientRect().top <= threshold) current = id;
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = 'leaderboard';
  document.querySelectorAll('.navlink').forEach(anchor => {
    const active = anchor.dataset.section === current;
    anchor.classList.toggle('active', active);
    if (active) anchor.setAttribute('aria-current', 'location');
    else anchor.removeAttribute('aria-current');
  });
  scrollPending = false;
}
window.addEventListener('scroll', () => {
  if (!scrollPending) { scrollPending = true; requestAnimationFrame(highlightSection); }
}, { passive: true });
highlightSection();

function agentProfile(agent) {
  openDialog(agent.name, picture(agent.id, agent.name, 'agent-preview'), agent.detail,
    action('Configure in Neural Lab', () => openLab(agent.id), 'btn cyan'));
}
for (const agent of agents) {
  const card = action('', () => agentProfile(agent), 'agent');
  card.style.setProperty('--accent', agent.color);
  card.style.setProperty('--trim', 'url(' + art(agent.id + '-trim') + ')');
  const content = make('span', 'agent-copy');
  const role = make('span', 'role');
  role.append(icon(agent.icon), agent.role);
  content.append(make('h3', '', agent.name), role, make('p', '', agent.description));
  card.append(picture(agent.id, '', 'agent-art'), content);
  byId('agentsGrid').append(card);
}

function missionInfo(mission) {
  openDialog(mission[1], picture(mission[0], '', 'agent-preview'), mission[2] + '.',
    'This mission opens when the Arena simulation engine is connected.',
    action('Configure an agent', () => openLab(), 'btn cyan'));
}
for (const mission of missions) {
  const [image, name, description, category, color] = mission;
  const row = action('', () => missionInfo(mission), 'mission');
  row.style.setProperty('--accent', color);
  const copy = make('span');
  copy.append(make('strong', '', name), make('small', '', description));
  row.append(picture(image, ''), copy, make('span', 'badge', category));
  byId('missions').append(row);
}

function selectField(id, label, options, selected) {
  const wrapper = make('label', '', label);
  const select = make('select');
  select.id = id;
  for (const [value, title] of options) select.add(new Option(title, value));
  if (options.some(([value]) => value === selected)) select.value = selected;
  wrapper.append(select);
  return wrapper;
}
// Preserve existing configurations stored by earlier dashboard versions.
function openLab(agentId) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('gtp-lab')) || {}; } catch { /* Storage is optional. */ }
  const agent = selectField('labAgent', 'Select agent', agents.map(a => [a.id, a.name]), agentId || saved.agent);
  const mode = selectField('labMode', 'Training objective', objectives.map(o => [o, o]), saved.objective);
  const save = action('Save configuration', () => {
    try {
      localStorage.setItem('gtp-lab', JSON.stringify({ agent: byId('labAgent').value, objective: byId('labMode').value }));
      dialog.close();
      notify('Local agent configuration saved.');
    } catch { openDialog('Neural Lab', 'Browser storage is unavailable. Your configuration could not be saved.'); }
  }, 'btn cyan');
  save.id = 'saveLab';
  openDialog('Neural Lab', 'Choose the agent and training objective for this browser. The command center shows example training telemetry.', agent, mode, save);
}

function stakingInfo(tier) {
  openDialog(tier ? 'Stake Tier ' + tier[0] : 'Staking Reactor',
    tier ? tier[1] + ' — ' + tier[3].join(' · ') : 'The reactor presents the three planned staking tiers.',
    'The 82% APR shown in the design is illustrative. Staking and rewards are pending deployment of the Solana program. Deposits are closed.');
}
for (const tier of tiers) {
  const [roman, label, color, perks] = tier;
  const card = make('article', 'instrument tier');
  card.style.setProperty('--accent', color);
  const heading = make('h3');
  heading.append(icon('bolt'), 'Tier ' + roman);
  const list = make('ul');
  for (const perk of perks) {
    const item = make('li');
    item.append(icon('check'), perk);
    list.append(item);
  }
  const button = action('Stake Tier ' + roman, () => stakingInfo(tier));
  button.append(icon('arrow'));
  card.append(heading, make('strong', '', label), list, button);
  byId('tiers').append(card);
}

for (const [symbol, text, elapsed] of signals) {
  const row = make('div', 'signal-row');
  row.append(icon(symbol), make('span', '', text), make('small', '', elapsed));
  byId('signalsList').append(row);
}

function fillRanking(body) {
  rankings.forEach(([address, score, gain, label, symbol, color], index) => {
    const row = make('tr');
    const position = make('td'), badgeCell = make('td');
    const medal = make('span', index < 3 ? 'award' : '', index + 1);
    if (index < 3) medal.style.color = ['#f3bc4f', '#c9d5df', '#f0ad67'][index];
    position.append(medal);
    const badge = make('span', 'badge');
    badge.style.setProperty('--accent', color);
    badge.append(icon(symbol), label);
    badgeCell.append(badge);
    row.append(position, make('td', 'wallet-sample', address), make('td', '', score), make('td', 'performance', gain), badgeCell);
    body.append(row);
  });
}
fillRanking(byId('ranking'));

function channelInfo(key) {
  const [label] = channels[key];
  openDialog(label, 'The official ' + label + ' link will appear here once configured.');
}
function channelControl(key, withIcon) {
  const [name, symbol] = channels[key];
  const control = external(name, config[key], withIcon ? '' : 'btn') ||
    action(name, () => channelInfo(key), withIcon ? '' : 'btn');
  if (withIcon) { control.replaceChildren(icon(symbol)); control.setAttribute('aria-label', name); control.title = name; }
  return control;
}
for (const key of Object.keys(channels)) {
  byId('socials').append(channelControl(key, true));
  byId('footerSocials').append(channelControl(key, true));
}
document.querySelectorAll('[data-channel]').forEach(original => {
  const control = channelControl(original.dataset.channel, false);
  control.className = '';
  control.textContent = original.textContent;
  original.replaceWith(control);
});

// Header shows the complete mint. Invalid or absent configuration is never advertised as a CA.
const mint = validMint(config.mint) ? config.mint : '';
const buyUrl = pumpfunUrl(mint, config.pumpfun);
byId('ticker').textContent = '$' + config.ticker;
const ca = byId('contractAddress');
const contractButton = byId('contract');
ca.textContent = mint || 'Awaiting token launch';
contractButton.title = mint ? 'Copy complete CA: ' + mint : 'Token contract not configured';
contractButton.setAttribute('aria-label', mint ? 'Copy token contract address ' + mint : 'Token contract not configured');
contractButton.addEventListener('click', async () => {
  if (!mint) { openDialog('Protocol token', 'The official Solana mint is not configured yet.'); return; }
  try {
    await navigator.clipboard.writeText(mint);
    notify('Contract address copied.');
  } catch {
    const field = make('input','ca-manual');
    field.value = mint;
    field.readOnly = true;
    field.setAttribute('aria-label','Complete token address');
    openDialog('Copy contract address', field, 'Select and copy the address manually.');
    field.focus(); field.select();
  }
});
const buyButton = byId('buyGtp');
if (buyUrl) {
  const link = external('Buy-in GTP', buyUrl, buyButton.className);
  link.id = buyButton.id;
  link.append(icon('arrow'));
  buyButton.replaceWith(link);
} else {
  buyButton.addEventListener('click', () => openDialog('Buy-in GTP',
    'The official GTP token purchase link is not available yet. Check the project announcement before buying.'));
}

for (const id of ['sideStatus', 'launchState', 'metricStatus']) byId(id).textContent = status;
if (config.launchStatus === 'online') byId('mainnetState').replaceChildren(icon('check'));
const actions = {
  launch: () => openDialog('Launch Status', status + '.', 'The planned launch follows the Groktimus livestream. The launch state is updated by the project team.',
    external('Original announcement', config.livestream)),
  agents: () => openDialog('AI Agents', ...agents.map(a => action(a.name + ' · ' + a.role, () => agentProfile(a)))),
  arena: () => openDialog('Available Missions', ...missions.map(m => action(m[1] + ' · ' + m[3], () => missionInfo(m)))),
  lab: () => openLab(),
  staking: () => stakingInfo(),
  community: () => openDialog('Signal Network', 'The feed and activity figures on the command center illustrate the network layout.',
    ...Object.keys(channels).map(key => channelControl(key, false))),
  leaderboard: () => openDialog('Operator Leaderboard', 'Preview standings. Verified operator scores will appear after scoring is connected.',
    ...rankings.map(([address,score,gain,badge],i) => make('p', '', `${i + 1}. ${address} · ${score} · ${gain} · ${badge}`))),
  docs: () => openDialog('Protocol Documentation', 'Explore the four agents from the command center. Open the Arena to inspect mission types, or enter the Neural Lab to save an agent and objective on this device.', action('Open Neural Lab', () => openLab())),
  faq: () => openDialog('Frequently Asked Questions', 'How do I configure an agent? Open Neural Lab, select an agent and training objective, then save.', 'Can I stake today? Staking is awaiting activation. The APR, training metrics, network activity and standings illustrate the dashboard design.'),
  terms: () => openDialog('Terms of Use', 'Groktimus Protocol is an independent community project. This pre-launch dashboard presents concept agents, sample missions and illustrative metrics.'),
  privacy: () => openDialog('Privacy Policy', 'Lab preferences are stored locally in your browser. Connecting Phantom shares your public address with this page for the session. The dashboard does not request private keys or transaction signatures.')
};
document.querySelectorAll('[data-action]').forEach(control => control.addEventListener('click', actions[control.dataset.action]));

// Both wallet controls share the same Phantom session; no transaction signing.
let address = '';
let connecting = false;
let walletRevision = 0;
const walletButtons = [byId('headerConnect'), byId('rankConnect')];
const phantom = () => {
  const candidate = window.phantom?.solana || window.solana;
  return candidate?.isPhantom ? candidate : null;
};
function renderWallet(key) {
  address = key?.toString() || '';
  for (const button of walletButtons) {
    const label = address ? 'Disconnect' : 'Connect Wallet';
    button.replaceChildren(label, icon('arrow'));
    button.title = address || 'Connect Phantom Wallet';
    button.setAttribute('aria-label', address ? 'Disconnect wallet ' + address : 'Connect Wallet');
  }
  const rank = byId('rankWallet');
  rank.textContent = address ? address.slice(0,5) + '…' + address.slice(-4) + ' · Unranked' : 'Connect Wallet to see your ranking';
  rank.title = address;
}
async function toggleWallet() {
  if (connecting) return;
  const wallet = phantom();
  if (!wallet) {
    openDialog('Connect Phantom', 'Open this site in the Phantom browser or install the wallet extension.', external('Get Phantom','https://phantom.com/download'));
    return;
  }
  connecting = true;
  walletRevision++;
  walletButtons.forEach(button => { button.disabled = true; button.setAttribute('aria-busy','true'); });
  try {
    if (address) { await wallet.disconnect(); renderWallet(null); }
    else { const result = await wallet.connect(); renderWallet(result.publicKey || wallet.publicKey); }
  } catch (error) {
    notify(error?.code === 4001 ? 'Connection cancelled.' : 'Wallet connection failed. Please try again.');
  } finally {
    connecting = false;
    walletButtons.forEach(button => { button.disabled = false; button.removeAttribute('aria-busy'); });
  }
}
walletButtons.forEach(button => button.addEventListener('click',toggleWallet));
const trustedWallet = phantom();
if (trustedWallet) {
  trustedWallet.on?.('accountChanged', key => { walletRevision++; renderWallet(key); });
  trustedWallet.on?.('disconnect', () => { walletRevision++; renderWallet(null); });
  const revision = walletRevision;
  trustedWallet.connect({ onlyIfTrusted:true }).then(result => {
    if (revision === walletRevision && !connecting) renderWallet(result.publicKey);
  }).catch(() => {});
}
