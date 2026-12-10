// Loads src/index.html in a fake browser (jsdom) with a pretend Rust backend,
// and checks the behaviour people rely on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const pageHtml = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');

// A stand-in for the Rust commands. `disk` plays the part of progress.json.
function fakeRust(disk) {
  return async (command, args) => {
    if (command === 'load_progress') return structuredClone(disk.saved ?? disk.defaults);
    if (command === 'save_progress') { disk.saved = structuredClone(args.subjects); return; }
    if (command === 'default_progress') return structuredClone(disk.defaults);
    throw new Error('unknown command ' + command);
  };
}

const sampleDefaults = () => [
  { id: 'phy', name: 'Physics', units: [{ id: 'phy-u1', name: 'Mechanics', chapters: [
    { id: 'phy-u1-c1', name: 'Kinematics', done: false, note: '', status: 0 },
    { id: 'phy-u1-c2', name: 'Dynamics', done: false, note: '', status: 0 },
  ] }] },
  { id: 'chem', name: 'Chemistry', units: [] },
  { id: 'math', name: 'Mathematics', units: [] },
];

// Opens the page (like launching the app) and waits for it to finish loading.
async function openApp(disk) {
  const dom = new JSDOM(pageHtml, {
    runScripts: 'dangerously',
    beforeParse(window) { window.__TAURI__ = { core: { invoke: fakeRust(disk) } }; window.alert = () => {}; },
  });
  await new Promise((resolve) => setTimeout(resolve, 20));
  return dom.window;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
const change = (window, element) => element.dispatchEvent(new window.Event('change', { bubbles: true }));

test('a ticked chapter is still ticked after reopening the app', async () => {
  const disk = { defaults: sampleDefaults() };
  let window = await openApp(disk);
  const box = window.document.querySelector('[data-id="phy-u1-c1"][data-a="chk"]');
  box.checked = true;
  change(window, box);
  await settle();
  assert.equal(window.document.getElementById('opct').textContent, '50%');

  window = await openApp(disk);
  assert.equal(window.document.querySelector('[data-id="phy-u1-c1"][data-a="chk"]').checked, true);
  assert.equal(window.document.getElementById('opct').textContent, '50%');
});

test('notes and names with HTML characters show as plain text', async () => {
  const disk = { defaults: sampleDefaults() };
  disk.defaults[0].units[0].chapters[0].name = '<img src=x onerror=boom()> & "Kinematics"';
  disk.defaults[0].units[0].chapters[0].note = '</textarea><b>bold</b>';
  const window = await openApp(disk);
  const doc = window.document;
  assert.equal(doc.querySelector('label[for="kphy-u1-c1"]').textContent, '<img src=x onerror=boom()> & "Kinematics"');
  assert.equal(doc.querySelector('#list img'), null);

  doc.querySelector('[data-a="note"][data-id="phy-u1-c1"]').click();
  assert.equal(doc.querySelector('textarea.note').value, '</textarea><b>bold</b>');
  assert.equal(doc.querySelector('#list b'), null);
});

test('clearing a chapter or unit name in edit mode keeps the old name', async () => {
  const disk = { defaults: sampleDefaults() };
  const window = await openApp(disk);
  const doc = window.document;
  doc.getElementById('editBtn').click();

  const chapterInput = doc.querySelector('[data-a="rename"][data-id="phy-u1-c1"]');
  chapterInput.value = '   ';
  change(window, chapterInput);
  const unitInput = doc.querySelector('[data-a="uname"][data-id="phy-u1"]');
  unitInput.value = '';
  change(window, unitInput);
  await settle();

  assert.equal(disk.saved[0].units[0].chapters[0].name, 'Kinematics');
  assert.equal(disk.saved[0].units[0].name, 'Mechanics');
});

test('reset asks first, and only resets after confirming', async () => {
  const disk = { defaults: sampleDefaults() };
  const window = await openApp(disk);
  const doc = window.document;
  const box = doc.querySelector('[data-id="phy-u1-c2"][data-a="chk"]');
  box.checked = true;
  change(window, box);

  doc.getElementById('resetBtn').click();
  assert.ok(doc.getElementById('modal').classList.contains('show'));
  doc.getElementById('mno').click();
  await settle();
  assert.equal(disk.saved[0].units[0].chapters[1].done, true, 'cancel must not reset');

  doc.getElementById('resetBtn').click();
  doc.getElementById('myes').click();
  await settle();
  assert.equal(disk.saved[0].units[0].chapters[1].done, false);
  assert.equal(doc.getElementById('opct').textContent, '0%');
});

test('in a plain browser it saves to browser storage instead', async () => {
  const dom = new JSDOM(pageHtml, { runScripts: 'dangerously', url: 'http://localhost/' });
  await settle();
  const doc = dom.window.document;
  const box = doc.querySelector('#list input[type=checkbox]');
  box.checked = true;
  change(dom.window, box);
  const saved = JSON.parse(dom.window.localStorage.getItem('2ndt-progress-v1'));
  assert.equal(saved.flatMap((s) => s.units).flatMap((u) => u.chapters).filter((c) => c.done).length, 1);
});

test('if saved progress cannot be read, the page says so and never saves over it', async () => {
  const saves = [];
  const dom = new JSDOM(pageHtml, {
    runScripts: 'dangerously',
    beforeParse(window) {
      window.alert = () => {};
      window.__TAURI__ = { core: { invoke: async (command, args) => {
        if (command === 'load_progress') throw 'Could not read progress.json: Access is denied.';
        if (command === 'save_progress') saves.push(args);
        if (command === 'default_progress') return sampleDefaults();
      } } };
    },
  });
  await settle();
  const doc = dom.window.document;
  assert.match(doc.getElementById('list').textContent, /Access is denied/);

  doc.getElementById('resetBtn').click();
  doc.getElementById('myes').click();
  await settle();
  const box = doc.querySelector('#list input[type=checkbox]');
  if (box) { box.checked = true; change(dom.window, box); }
  await settle();
  assert.equal(saves.length, 0, 'nothing may be saved after a failed load');
});
