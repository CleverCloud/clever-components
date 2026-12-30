import { CreateMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/create-materia-ts-token-command.js';
import { isCcHttpErrorWithCode } from '@clevercloud/client/utils/error-utils.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { notifyError } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import { CcMateriaTsTokenCreationForm } from './cc-materia-ts-token-creation-form.js';

/**
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 * @import { MateriaTsTokenCreationFormStateCreating, MateriaTsTokenCreationFormStateLoadedCopy, MateriaTsTokenCreationFormStateLoadedOptions } from './cc-materia-ts-token-creation-form.types.js'
 */

defineSmartComponent({
  selector: 'cc-materia-ts-token-creation-form',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
  },
  /** @param {OnContextUpdateArgs<CcMateriaTsTokenCreationForm>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);

    updateComponent('state', {
      type: 'loaded',
      activeStep: 'configuration',
      values: CcMateriaTsTokenCreationForm.DEFAULT_FORM_VALUES,
    });

    onEvent('cc-materia-ts-token-create', ({ kind, name, description, tags, expirationDate, labels }) => {
      if (component.state.type !== 'loaded' || component.state.activeStep !== 'options') {
        return;
      }
      const { values } = component.state;

      /** @type {MateriaTsTokenCreationFormStateCreating} */
      const creatingState = { type: 'creating', activeStep: 'options', values };
      updateComponent('state', creatingState);

      ccApiClient
        .send(
          new CreateMateriaTsTokenCommand({
            ownerId,
            addonId,
            kind,
            name,
            description,
            tags,
            expiresAt: expirationDate,
            labels,
          }),
          { signal },
        )
        .then((token) => {
          /** @type {MateriaTsTokenCreationFormStateLoadedCopy} */
          const copyState = { type: 'loaded', activeStep: 'copy', values, token: token.token };
          updateComponent('state', copyState);
        })
        .catch((error) => {
          if (signal.aborted) {
            return;
          }
          console.error(error);
          /** @type {MateriaTsTokenCreationFormStateLoadedOptions} */
          const optionsState = { type: 'loaded', activeStep: 'options', values };
          updateComponent('state', optionsState);
          notifyError(getErrorMessage(error));
        });
    });
  },
});

/**
 * @param {unknown} error
 * @returns {string}
 */
function getErrorMessage(error) {
  if (isCcHttpErrorWithCode(error, 'clever.materiats.token.limit-reached')) {
    return i18n('cc-materia-ts-token-creation-form.error.too-many-tokens');
  }
  return i18n('cc-materia-ts-token-creation-form.error.generic');
}
