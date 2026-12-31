// Browser proof of the live Heritage contact flow; never sends a real inquiry.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const port = 18743;
const local = `http://127.0.0.1:${port}/#/contact`;
const google = 'https://docs.google.com/forms/d/e/1FAIpQLSfNf5CVi4bFGkQpkJezmhysOhRoVF0zER6mVCW9rqsguHjkGA/formResponse';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {stdio: ['ignore','ignore','inherit']});
let browser;
try {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(local)).ok) break; } catch {} await new Promise(r=>setTimeout(r,100)); }
  browser = await chromium.launch({channel:'chrome'});
  for (const width of [1440,390]) {
    const page = await browser.newPage({viewport:{width,height:900}});
    let payloads=[];
    await page.route('https://docs.google.com/**', async route=>{
      assert.equal(route.request().url(),google);
      assert.equal(route.request().method(),'POST');
      payloads.push(Object.fromEntries(new URLSearchParams(route.request().postData()||'')));
      await route.fulfill({status:200,contentType:'text/html',body:'<h1>MOCK: response recorded</h1>'});
    });
    await page.goto(local);
    await page.getByRole('button',{name:'Send message'}).click();
    assert.equal(payloads.length,0);
    assert.ok(await page.getByText('Required',{exact:true}).count()>=1);
    await page.locator('[name="entry.106195570"]').fill('Website QA Test');
    await page.locator('[name="entry.1497148969"]').fill('invalid');
    await page.locator('[name="entry.108830052"]').fill('Synthetic QA only.');
    await page.getByRole('button',{name:'Send message'}).click();
    assert.equal(payloads.length,0);
    assert.ok(await page.getByText('Enter an email address',{exact:true}).isVisible());
    await page.locator('[name="entry.1497148969"]').fill('qa@example.com');
    await page.getByRole('button',{name:'Send message'}).click();
    assert.equal(payloads.length,0);
    assert.ok(await page.getByText('Choose a topic',{exact:true}).isVisible());
    await page.getByText('What is this about?',{exact:true}).click();
    await page.getByText('Council events',{exact:true}).click();
    if(width===1440) await page.locator('[name="entry.1315441223"]').fill('555-0100');
    const form=page.getByRole('form',{name:'Send a message'});
    const fields=await form.evaluate(f=>Object.fromEntries(new FormData(f)));
    const expected={'entry.106195570':'Website QA Test','entry.1497148969':'qa@example.com','entry.1315441223':width===1440?'555-0100':'','entry.1474877316':'Council events','entry.108830052':'Synthetic QA only.'};
    assert.deepEqual(fields,expected);
    assert.equal(await form.getAttribute('action'),google);
    assert.equal(await form.getAttribute('method'),'post');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await Promise.all([page.waitForURL(google),page.getByRole('button',{name:'Send message'}).click()]);
    assert.deepEqual(payloads,[expected]);
    assert.ok(await page.getByText('MOCK: response recorded').isVisible());
    console.log(`PASS ${width}px: required fields, malformed email, missing topic, exact POST mapping, optional phone, no overflow, actual navigation`);
    await page.close();
  }
} finally { await browser?.close(); server.kill(); }
