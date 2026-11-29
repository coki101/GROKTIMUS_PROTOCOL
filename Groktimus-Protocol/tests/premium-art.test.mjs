import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const root = new URL('../public/', import.meta.url);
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
  for (const name of assets) assert.ok(html.includes('img/premium/'+name)||js.includes('img/premium/'+name),name);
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

test('command center uses only its original artwork without duplicate humanoid overlays', async () => {
  const html = await readFile(new URL('index.html',root),'utf8');
  const css = await readFile(new URL('styles.css',root),'utf8');
  const hero = html.match(/<section id="home"[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero);
  assert.ok(!hero.includes('img/premium/hero.png'));
  assert.ok(!hero.includes('hero-visual'));
  assert.ok(!css.includes('.hero-visual'));
  assert.ok(html.includes('href="assets/command/command-center.webp" as="image"'));
  assert.equal((css.match(/url\("assets\/command\/command-center\.webp"\)/g)||[]).length,1);
  const data = await readFile(new URL('assets/command/command-center.webp',root));
  assert.equal(data.subarray(8,12).toString(),'WEBP');
});

test('panoramic hero uses a single responsive background and has valid generated exports', async () => {
  const css = await readFile(new URL('styles.css',root),'utf8');
  const js = await readFile(new URL('app.js',root),'utf8');
  assert.ok(css.includes('.hero.command-art-ready { background-image: var(--command-center-art); }'));
  assert.ok(js.includes("manifest['command-center']"));
  assert.ok(js.includes("commandCenter.style.setProperty('--command-center-art'"));
  let manifest;
  try { manifest=JSON.parse(await readFile(new URL('img/premium/manifest.json',root),'utf8')); }
  catch(e) { if(e.code==='ENOENT') return; throw e; }
  // Empty manifest is the documented fallback when the optional encoder is unavailable.
  if (!Object.keys(manifest).length) return;
  assert.ok(manifest['command-center'].some(v=>v.width===3840));
  assert.ok(manifest['command-center'].some(v=>v.width===1920));
});
