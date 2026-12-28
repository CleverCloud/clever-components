import { makeStory, storyWait } from '../../stories/lib/make-story.js';
import { CcMateriaTsTokenCreationForm } from './cc-materia-ts-token-creation-form.js';

export default {
  tags: ['autodocs'],
  title: '🛠 Addon/<cc-materia-ts-token-creation-form>',
  component: 'cc-materia-ts-token-creation-form',
};

const conf = {
  component: 'cc-materia-ts-token-creation-form',
};

/**
 * @import { FormValues } from './cc-materia-ts-token-creation-form.types.js'
 */

/** @type {FormValues} */
const filledValues = {
  name: 'Grafana',
  description: 'Read the production series from the dashboards.',
  tags: ['grafana', 'prod'],
  expiration: { type: 'preset', preset: 'six-months' },
  kind: 'READ',
  labels: [
    { key: 'site', value: 'lyon' },
    { key: 'env', value: 'prod' },
  ],
};

export const defaultStory = makeStory(conf, {
  items: [
    {
      tokenListHref: '#',
      state: { type: 'loaded', activeStep: 'configuration', values: CcMateriaTsTokenCreationForm.DEFAULT_FORM_VALUES },
    },
  ],
});

export const configurationStepFilled = makeStory(conf, {
  items: [{ tokenListHref: '#', state: { type: 'loaded', activeStep: 'configuration', values: filledValues } }],
});

export const configurationStepWithCustomExpiration = makeStory(conf, {
  items: [
    {
      tokenListHref: '#',
      state: {
        type: 'loaded',
        activeStep: 'configuration',
        values: {
          ...filledValues,
          expiration: { type: 'custom', date: new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString() },
        },
      },
    },
  ],
});

export const optionsStep = makeStory(conf, {
  items: [{ tokenListHref: '#', state: { type: 'loaded', activeStep: 'options', values: filledValues } }],
});

export const optionsStepWithNoLabels = makeStory(conf, {
  items: [
    { tokenListHref: '#', state: { type: 'loaded', activeStep: 'options', values: { ...filledValues, labels: [] } } },
  ],
});

export const creating = makeStory(conf, {
  items: [{ tokenListHref: '#', state: { type: 'creating', activeStep: 'options', values: filledValues } }],
});

export const copyStep = makeStory(conf, {
  items: [
    {
      tokenListHref: '#',
      state: { type: 'loaded', activeStep: 'copy', values: filledValues, token: 'fake-materia-ts-token' },
    },
  ],
});

export const simulationsWithCreationSuccess = makeStory(conf, {
  items: [{ tokenListHref: '#', state: { type: 'loaded', activeStep: 'options', values: filledValues } }],
  simulations: [
    storyWait(1000, ([component]) => {
      component.state = { type: 'creating', activeStep: 'options', values: filledValues };
    }),
    storyWait(2000, ([component]) => {
      component.state = { type: 'loaded', activeStep: 'copy', values: filledValues, token: 'fake-materia-ts-token' };
    }),
  ],
});

export const simulationsWithCreationError = makeStory(conf, {
  items: [{ tokenListHref: '#', state: { type: 'loaded', activeStep: 'options', values: filledValues } }],
  simulations: [
    storyWait(1000, ([component]) => {
      component.state = { type: 'creating', activeStep: 'options', values: filledValues };
    }),
    storyWait(2000, ([component]) => {
      component.state = { type: 'loaded', activeStep: 'options', values: filledValues };
    }),
  ],
});
