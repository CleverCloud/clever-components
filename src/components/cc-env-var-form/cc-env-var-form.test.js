import { elementUpdated, expect, fixture } from '@open-wc/testing';
import { html } from 'lit';
import { CcEnvChangeEvent } from './cc-env-var-form.events.js';
import './cc-env-var-form.js';

/**
 * @import { CcEnvVarForm } from './cc-env-var-form.js'
 * @import { EnvVarFormMode } from './cc-env-var-form.types.js'
 */

const INITIAL_VARIABLES = [{ name: 'FOO', value: 'initial' }];
const EDITED_VARIABLES = [
  { name: 'BAR', value: 'new' },
  { name: 'FOO', value: 'edited' },
];

/** @type {Record<EnvVarFormMode, string>} */
const EDITORS = {
  SIMPLE: 'cc-env-var-editor-simple',
  EXPERT: 'cc-env-var-editor-expert',
  JSON: 'cc-env-var-editor-json',
};

/**
 * Helper: Render a form and edit its variables with the editor of the given mode
 * @param {EnvVarFormMode} [mode]
 * @returns {Promise<CcEnvVarForm>}
 */
async function getEditedForm(mode = 'SIMPLE') {
  const element = await fixture(html`
    <cc-env-var-form
      .state=${{ type: 'loaded', validationMode: 'simple', variables: INITIAL_VARIABLES }}
    ></cc-env-var-form>
  `);
  element._onToggleMode({ detail: mode });
  await elementUpdated(element);
  element.shadowRoot.querySelector(EDITORS[mode]).dispatchEvent(new CcEnvChangeEvent(EDITED_VARIABLES));
  await elementUpdated(element);
  expect(element.hasUnsavedModifications).to.equal(true);
  return element;
}

/**
 * Helper: Update the state like smart components do, only the given properties change
 * @param {CcEnvVarForm} element
 * @param {object} changes
 */
async function updateState(element, changes) {
  element.state = { ...element.state, ...changes };
  await elementUpdated(element);
}

// Helper: Submit the form and get the submitted variables
function submit(element) {
  let submittedVariables;
  element.addEventListener('cc-env-var-form-submit', (event) => (submittedVariables = event.detail), { once: true });
  element.shadowRoot.querySelector('cc-button[success]').shadowRoot.querySelector('button').click();
  return submittedVariables;
}

describe('cc-env-var-form component', () => {
  Object.keys(EDITORS).forEach((mode) => {
    it(`should keep unsaved variables when saving fails in ${mode} mode`, async () => {
      const element = await getEditedForm(mode);

      await updateState(element, { type: 'saving' });
      await updateState(element, { type: 'loaded' });

      expect(element.hasUnsavedModifications).to.equal(true);
      expect(submit(element)).to.deep.equal(EDITED_VARIABLES);
    });
  });

  it('should still reset to the initial variables on demand after saving failed', async () => {
    const element = await getEditedForm();
    await updateState(element, { type: 'saving' });
    await updateState(element, { type: 'loaded' });

    element.shadowRoot.querySelector('cc-button:not([success])').shadowRoot.querySelector('button').click();
    await elementUpdated(element);

    expect(element.hasUnsavedModifications).to.equal(false);
    expect(element.shadowRoot.querySelector(EDITORS.SIMPLE).state.variables).to.deep.equal(INITIAL_VARIABLES);
  });

  it('should have no unsaved variables when saving succeeds', async () => {
    const element = await getEditedForm();

    await updateState(element, { type: 'saving' });
    await updateState(element, { type: 'loaded', variables: EDITED_VARIABLES });

    expect(element.hasUnsavedModifications).to.equal(false);
    expect(element.shadowRoot.querySelector(EDITORS.SIMPLE).state.variables).to.deep.equal(EDITED_VARIABLES);
  });

  it('should have no unsaved variables when saving succeeds and variables are updated before the state type', async () => {
    const element = await getEditedForm();

    await updateState(element, { type: 'saving' });
    await updateState(element, { variables: EDITED_VARIABLES });
    await updateState(element, { type: 'loaded' });

    expect(element.hasUnsavedModifications).to.equal(false);
    expect(element.shadowRoot.querySelector(EDITORS.SIMPLE).state.variables).to.deep.equal(EDITED_VARIABLES);
  });

  it('should reset unsaved variables when a new loaded state is set', async () => {
    const element = await getEditedForm();

    await updateState(element, { type: 'loaded' });

    expect(element.hasUnsavedModifications).to.equal(false);
  });
});
