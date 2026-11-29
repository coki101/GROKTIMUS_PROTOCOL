import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const root = new URL('../public/', import.meta.url);

// Read the current HTML stylesheet URL instead of coupling tests to a release tag.
function stylesheetHref(html) {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(match=>match[0]);
  const tag = links.find(link=>/\brel=["']stylesheet["']/i.test(link) && /\bhref=["']styles\.css(?:\?[^"']*)?["']/i.test(link));
  assert.ok(tag, 'Expected a local stylesheet link in index.html');
  const href = tag.match(/\bhref=["']([^"']+)["']/i)[1];
  const url = new URL(href,'http://localhost/');
  assert.equal(url.pathname,'/styles.css');
  assert.ok(url.searchParams.get('v'), 'Stylesheet must have a cache-busting version');
  return href;
}

const assets = ["hero.png","vision.png","strategist.png","executor.png","guardian.png","arena.png","neural.png","training.png","combat.png","strategy.png","reactor.webp","globe.webp","trophy.webp"];
test('all premium originals exist and have valid image signatures', async () => {
  for (const name of assets) {
    const data = await readFile(new URL('img/premium/' + name, root));
    if (name.endsWith('.png')) assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a',name);
    else assert.equal(data.subarray(8,12).toString(),'WEBP',name);
  }
});
test('homepage and client use premium sources without changing navigation', async () => {
  const html = await readFile(new URL('index.html',root),'utf8');
  const js = await readFile(new URL('app.js',root),'utf8');
  for (const id of ['home','agents','arena','lab','staking','signals','leaderboard']) assert.ok(html.includes('id="' + id + '"'),id);
  for (const name of assets.filter(name=>!['reactor.webp','globe.webp','trophy.webp'].includes(name))) assert.ok(html.includes('img/premium/'+name)||js.includes('img/premium/'+name),name);
  execFileSync(process.execPath,['--check',new URL('app.js',root).pathname]);
});
test('generated variants, when present, are valid and include 4K long-edge exports', async () => {
  let manifest;
  try { manifest=JSON.parse(await readFile(new URL('img/premium/manifest.json',root),'utf8')); }
  catch(e) { if(e.code==='ENOENT') return; throw e; }
  for(const [name,variants] of Object.entries(manifest)) {
    assert.ok(name==='command-center'||assets.some(a=>a.split('.')[0]===name),name);
    assert.ok(variants.some(v=>Math.max(v.width,v.height)===3840),name);
    for(const v of variants) {
      assert.ok(v.url.startsWith('img/premium/generated/'),v.url);
      const data=await readFile(new URL(v.url,root));
      assert.equal(data.subarray(8,12).toString(),'WEBP',v.url);
      assert.ok((await stat(new URL(v.url,root))).size>0);
    }
  }
});


test('Command Center loads the uploaded 4K artwork directly, without old artwork or avatar overlays', async () => {
  const html = await readFile(new URL('index.html',root),'utf8');
  const css = await readFile(new URL('styles.css',root),'utf8');
  const js = await readFile(new URL('app.js',root),'utf8');
  const hero = html.match(/<section id="home"[\s\S]*?<\/section>/)?.[0];
  const asset = 'img/premium/command-center.webp?v=bdd693fb';
  assert.ok(hero);
  assert.ok(!hero.includes('img/premium/hero.png'));
  assert.ok(!hero.includes('hero-visual'));
  assert.ok(!css.includes('.hero-visual'));
  assert.ok(!css.includes('assets/command/command-center.webp'));
  assert.ok(!js.includes('command-art-ready'));
  assert.ok(html.includes('href="'+asset+'" as="image"'));
  assert.ok(css.includes('url("'+asset+'")'));
  const data = await readFile(new URL('img/premium/command-center.webp',root));
  assert.equal(data.subarray(8,12).toString(),'WEBP');
  assert.ok(data.length > 1000000, 'Expected uploaded premium artwork');
});
test('HTTP server serves the exact uploaded artwork and versioned stylesheet', async () => {
  const {createServer} = await import('../server.mjs');
  const server = createServer();
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  try {
    const origin='http://127.0.0.1:'+server.address().port;
    const pageResponse=await fetch(origin+'/');
    assert.equal(pageResponse.status,200);
    const page=await pageResponse.text();
    const href=stylesheetHref(page);
    const cssResponse=await fetch(new URL(href,origin+'/'));
    assert.equal(cssResponse.status,200);
    const servedCss=await cssResponse.text();
    assert.match(cssResponse.headers.get('content-type'),/^text\/css/);
    assert.equal(servedCss,await readFile(new URL('styles.css',root),'utf8'));
    assert.ok(servedCss.includes('img/premium/command-center.webp?v=bdd693fb'));
    const imageResponse=await fetch(origin+'/img/premium/command-center.webp?v=bdd693fb');
    assert.equal(imageResponse.status,200);
    assert.equal(imageResponse.headers.get('content-type'),'image/webp');
    assert.deepEqual(Buffer.from(await imageResponse.arrayBuffer()),await readFile(new URL('img/premium/command-center.webp',root)));
  } finally { await new Promise(resolve=>server.close(resolve)); }
});

test('brand and hero title are standalone vector assets, not raster crops', async () => {
  const html = await readFile(new URL('index.html',root),'utf8');
  for(const name of ['brand','emblem','wordmark']) {
    assert.ok(!html.includes('assets/command/'+name+'.webp'));
    assert.ok(html.includes('assets/command/'+name+'-vector.svg'));
    const svg=await readFile(new URL('assets/command/'+name+'-vector.svg',root),'utf8');
    assert.ok(svg.startsWith('<svg '));
    assert.ok(svg.includes('viewBox='));
    assert.ok(!svg.includes('<image'));
  }
});

test('command center and sidebar are built from original artwork and CSS, not mockup crops', async () => {
  const html=await readFile(new URL('index.html',root),'utf8');
  const css=await readFile(new URL('styles.css',root),'utf8');
  for(const name of ['console.webp','sidebar-city.webp','wordmark.webp','brand.webp','emblem.webp']) {
    assert.ok(!html.includes('assets/command/'+name),name);
    assert.ok(!css.includes('assets/command/'+name),name);
  }
  stylesheetHref(html);
  assert.ok(css.includes('88% auto no-repeat'));
  assert.ok(css.includes('.launch-console::before'));
  assert.ok(css.includes('.launch-console::after'));
  const rail=await readFile(new URL('assets/command/rail-original.svg',root),'utf8');
  assert.ok(rail.startsWith('<svg '));
  assert.ok(!rail.includes('<image'));
});

test('staking uses independent original vector artwork, native APR and CSS card frames', async () => {
  const html=await readFile(new URL('index.html',root),'utf8');
  const css=await readFile(new URL('styles.css',root),'utf8');
  const section=html.match(/<section id="staking"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.ok(section.includes('assets/original/staking-reactor.svg'));
  assert.ok(!section.includes('img/premium/reactor.webp'));
  assert.ok(section.includes('class="gauge-art"'));
  assert.equal((section.match(/<line /g)||[]).length,64);
  for(const name of ['apr-dial.webp','frame-steel.webp','frame-ruby.webp','frame-aqua.webp']) assert.ok(!css.includes('assets/command/'+name),name);
  const original=await readFile(new URL('assets/original/staking-reactor.svg',root),'utf8');
  assert.ok(original.startsWith('<svg '));
  assert.ok(!original.includes('<image'));
  assert.ok(section.includes('id="tiers"'));
});

test('Signal Network, Leaderboard and footer use original assets with no legacy cropped art', async () => {
  const html=await readFile(new URL('index.html',root),'utf8');
  const css=await readFile(new URL('styles.css',root),'utf8');
  const js=await readFile(new URL('app.js',root),'utf8');
  const signal=html.match(/<section id="signals"[\s\S]*?<\/section>/)?.[0];
  const rank=html.match(/<section id="leaderboard"[\s\S]*?<\/section>/)?.[0];
  assert.ok(signal.includes('assets/original/signal-globe.svg'));
  assert.ok(rank.includes('assets/original/rank-trophy.svg'));
  assert.ok(!signal.includes('globe.webp'));
  assert.ok(!rank.includes('trophy.webp'));
  assert.ok(!js.includes('img/premium/globe.webp'));
  assert.ok(!js.includes('img/premium/trophy.webp'));
  for(const name of ['footer-edge.webp','footer-base.webp']) assert.ok(!css.includes('assets/command/'+name),name);
  for(const name of ['signal-globe.svg','rank-trophy.svg']) {
    const svg=await readFile(new URL('assets/original/'+name,root),'utf8');
    assert.ok(svg.startsWith('<svg '));
    assert.ok(!svg.includes('<image'));
  }
  assert.ok(signal.includes('id="signalsList"'));
  assert.ok(rank.includes('id="ranking"'));
  assert.ok(rank.includes('id="rankConnect"'));
  assert.ok(signal.includes('Preview'));
  assert.ok(rank.includes('preview'));
});


test('header exposes full contract, X only, shared wallet, and GTP buy button', async () => {
  const html=await readFile(new URL('index.html',root),'utf8');
  const js=await readFile(new URL('app.js',root),'utf8');
  const header=html.match(/<header class="topbar">[\s\S]*?<\/header>/)[0];
  assert.ok(header.includes('id="contractAddress"'));
  assert.ok(header.includes('id="headerConnect"'));
  assert.ok(!header.includes('data-action="launch"'));
  assert.ok(!header.includes('top-enter'));
  assert.ok(html.includes('id="buyGtp"'));
  assert.ok(!html.includes('data-channel="telegram"'));
  assert.ok(!html.includes('data-channel="discord"'));
  assert.ok(js.includes("const channels = { x:"));
  assert.ok(js.includes("ca.textContent = mint ||"));
  assert.ok(js.includes("[byId('headerConnect'), byId('rankConnect')]"));
  assert.ok(js.includes('navigator.clipboard.writeText(mint)'));
});
test('mint validation and purchase links never point to a wrong token', async () => {
  const {validMint,pumpfunUrl}=await import('../public/token.js');
  const mint='So11111111111111111111111111111111111111112';
  assert.equal(validMint(mint),true);
  assert.equal(validMint('eeeerrrttyu6778jjjjjjjj'),false);
  assert.equal(validMint(''),false);
  assert.equal(validMint('0'.repeat(44)),false);
  assert.equal(validMint('z'.repeat(44)),false);
  assert.equal(pumpfunUrl(''),null);
  assert.equal(pumpfunUrl(mint),'https://pump.fun/coin/'+mint);
  assert.equal(pumpfunUrl(mint,'https://pump.fun/coin/'+mint), 'https://pump.fun/coin/'+mint);
  assert.equal(pumpfunUrl(mint,'https://pump.fun/coin/11111111111111111111111111111111'),null);
  assert.equal(pumpfunUrl(mint,'https://example.com/coin/'+mint),null);
});


test('contract header is isolated from legacy token styles and uses readable pixel sizes', async () => {
  const html=await readFile(new URL('index.html',root),'utf8');
  const css=await readFile(new URL('header.css',root),'utf8');
  assert.match(html,/class="contract-card" id="contract"/);
  assert.match(html,/href="header\.css\?v=[^"]+"/);
  const rule=css.match(/#contract #contractAddress\s*\{[^}]+\}/)?.[0];
  assert.ok(rule);
  assert.match(rule,/font-size:24px/);
  assert.match(rule,/font-weight:700/);
  assert.match(rule,/overflow-wrap:anywhere/);
  assert.match(rule,/white-space:normal/);
  assert.ok(css.includes('#contract #contractAddress { font-size:18px; }'));
  const {createServer}=await import('../server.mjs');
  const server=createServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {
    const origin='http://127.0.0.1:'+server.address().port;
    const href=html.match(/href="(header\.css\?v=[^"]+)"/)[1];
    const response=await fetch(new URL(href,origin+'/'));
    assert.equal(response.status,200);
    assert.match(response.headers.get('content-type'),/^text\/css/);
    assert.equal(await response.text(),css);
  } finally { await new Promise(resolve=>server.close(resolve)); }
});
