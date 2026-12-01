// AI-generated tests: see docs/ai/applied-roles-ai-usage.md for prompt and scope.
import test from 'node:test';
import assert from 'node:assert/strict';
import {browser, job} from './helpers/browser.js';

const id = item => `${item.company}|${item.title}|${item.url}`;
const button = ui => ui.nodes.get('cards').children[0].children.find(node => node.className?.startsWith('mark-applied'));
function hide(ui, checked) {
  ui.nodes.get('hide-applied').checked = checked;
  ui.nodes.get('hide-applied').listeners.change();
}

test('applied button toggles accessible state, persists across reload, and can be undone', async () => {
  const jobs = [job('Software Intern')];
  const ui = browser({jobs});
  await ui.run('load()');
  assert.equal(button(ui).textContent, 'Mark as applied');
  assert.equal(button(ui).attributes['aria-pressed'], 'false');
  const originalButton = button(ui);
  originalButton.onclick();
  assert.notEqual(button(ui), originalButton, 'render replaces the button');
  assert.equal(button(ui).focused, true, 'focus follows the replacement applied button');
  assert.equal(button(ui).textContent, '✓ Applied');
  assert.equal(button(ui).attributes['aria-pressed'], 'true');
  assert.match(button(ui).className, /is-applied/);
  assert.deepEqual(JSON.parse(ui.storage.get('skynet-applied')), [id(jobs[0])]);
  const restored = browser({jobs, stored: Object.fromEntries(ui.storage)});
  await restored.run('load()');
  assert.equal(button(restored).attributes['aria-pressed'], 'true');
  button(restored).onclick();
  assert.equal(button(restored).attributes['aria-pressed'], 'false');
  assert.equal(button(restored).focused, true, 'undo also restores focus');
  assert.deepEqual(JSON.parse(restored.storage.get('skynet-applied')), []);
});

test('hide applied combines with saved mode and keyword/location filters; clear preserves applications', async () => {
  const jobs = [job('Software Intern'), job('Data Intern'), job('Sales Intern'), job('Other Software Intern', {location: 'NY'})];
  const ui = browser({jobs, stored: {'skynet-saved': JSON.stringify(jobs.slice(0, 2).map(id))}});
  await ui.run('load()');
  button(ui).onclick();
  hide(ui, true);
  assert.equal(ui.titles().includes('Software Intern'), false);
  ui.click('nav-saved');
  assert.deepEqual(ui.titles(), ['Data Intern']);
  ui.input('include', 'data');
  ui.input('location', 'Remote');
  assert.deepEqual(ui.titles(), ['Data Intern']);
  ui.input('exclude', 'data');
  assert.deepEqual(ui.titles(), []);
  ui.click('reset');
  assert.deepEqual(ui.titles(), ['Software Intern', 'Data Intern']);
  assert.equal(ui.nodes.get('hide-applied').checked, false);
  assert.equal(ui.storage.get('skynet-hide-applied'), 'false');
  assert.equal(button(ui).attributes['aria-pressed'], 'true');
  assert.equal(ui.nodes.get('section-title').textContent, 'Saved opportunities');
});

test('hide preference persists and marking the last page clamps pagination and moves focus', async () => {
  const jobs = Array.from({length: 13}, (_, i) => job(`Intern ${i}`));
  const ui = browser({jobs});
  await ui.run('load()');
  ui.click('next');
  hide(ui, true);
  assert.equal(ui.nodes.get('page').textContent, 'Page 1 of 2');
  ui.click('next');
  button(ui).onclick();
  assert.equal(ui.nodes.get('page').textContent, 'Page 1 of 1');
  assert.equal(ui.nodes.get('next').disabled, true);
  assert.equal(ui.nodes.get('hide-applied').focused, true);
  assert.equal(ui.nodes.get('matches').textContent, '12');
  const restored = browser({jobs, stored: Object.fromEntries(ui.storage)});
  await restored.run('load()');
  assert.equal(restored.nodes.get('hide-applied').checked, true);
  assert.equal(restored.titles().length, 12);
  hide(restored, false);
  assert.equal(restored.nodes.get('matches').textContent, '13');
});

test('malformed applied preferences do not break loading', async () => {
  for (const value of ['not json', '{}', 'null', '42', '"text"', '[null,42,{}]']) {
    const ui = browser({jobs: [job('Software Intern')], stored: {'skynet-applied': value, 'skynet-hide-applied': '"true"'}});
    await ui.run('load()');
    assert.deepEqual(ui.titles(), ['Software Intern']);
    assert.equal(button(ui).attributes['aria-pressed'], 'false');
    assert.equal(ui.nodes.get('hide-applied').checked, false);
  }
});

test('blocked storage writes keep applied controls functional and explain session-only changes', async () => {
  const ui = browser({jobs: [job('Software Intern')]});
  await ui.run('load()');
  ui.context.localStorage.setItem = () => { throw new Error('Storage blocked'); };
  assert.doesNotThrow(() => button(ui).onclick());
  assert.equal(button(ui).attributes['aria-pressed'], 'true');
  assert.match(ui.nodes.get('applied-storage-status').textContent, /this visit only/);
  hide(ui, true);
  assert.deepEqual(ui.titles(), []);
  assert.doesNotThrow(() => ui.click('reset'));
  assert.equal(button(ui).attributes['aria-pressed'], 'true');
  button(ui).onclick();
  assert.equal(button(ui).attributes['aria-pressed'], 'false');
});
