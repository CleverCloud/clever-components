import { elementUpdated, expect, fixture, oneEvent } from '@open-wc/testing';
import { sendKeys } from '@web/test-runner-commands';
import { html } from 'lit';
import { findActiveElement } from '../../lib/shadow-dom-utils.js';
import './cc-addon-version.js';

const update = {
  type: 'update-available',
  installed: '26.2.5',
  latest: '26.3.0',
  available: ['26.3.0', '26.2.6'],
  changelogLink: 'https://example.com/changelog',
};

async function openDialog() {
  const version = await fixture(html`<cc-addon-version .state=${update}></cc-addon-version>`);
  const root = version.shadowRoot;
  const opener = root.querySelector('cc-button').shadowRoot.querySelector('button');
  opener.focus();
  await sendKeys({ press: 'Enter' });
  await elementUpdated(version);
  expect(root.querySelector('cc-dialog').open).to.equal(true);
  return { version, root, opener };
}

describe('cc-addon-version', () => {
  it('restores focus to the update button on Escape', async () => {
    const { version, root, opener } = await openDialog();
    await sendKeys({ press: 'Escape' });
    await elementUpdated(version);
    expect(root.querySelector('cc-dialog')).to.equal(null);
    expect(findActiveElement()).to.equal(opener);
  });

  it('requests the selected version, waits for the result and resets the dialog for a retry', async () => {
    const { version, root, opener } = await openDialog();
    const select = root.querySelector('cc-select');
    select.focus();
    await sendKeys({ press: 'ArrowDown' });
    const change = oneEvent(version.parentNode, 'cc-addon-version-change');
    await sendKeys({ press: 'Tab' });
    await sendKeys({ press: 'Tab' });
    await sendKeys({ press: 'Enter' });
    const event = await change;
    expect(event.detail).to.equal('26.2.6');
    expect(event.composed).to.equal(true);

    version.state = { ...update, type: 'requesting-update' };
    await elementUpdated(version);
    expect(select.disabled).to.equal(true);
    expect(root.querySelector('cc-dialog-confirm-actions').waiting).to.equal(true);
    expect(root.querySelector('cc-button').waiting).to.equal(true);

    version.state = update;
    await elementUpdated(version);
    expect(root.querySelector('cc-dialog')).to.equal(null);
    expect(findActiveElement()).to.equal(opener);
    await sendKeys({ press: 'Enter' });
    expect(root.querySelector('cc-select').value).to.equal(update.latest);
  });

  it('focuses the installed version when the update button disappears', async () => {
    const { version, root } = await openDialog();
    version.state = { ...update, type: 'requesting-update' };
    await elementUpdated(version);
    version.state = { type: 'up-to-date', installed: update.latest, latest: update.latest };
    await elementUpdated(version);
    expect(root.querySelector('cc-dialog')).to.equal(null);
    expect(root.querySelector('cc-button')).to.equal(null);
    expect(findActiveElement()).to.equal(root.querySelector('p'));
    expect(findActiveElement().textContent.trim()).to.equal(update.latest);
  });
});
