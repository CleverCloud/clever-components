import { DeleteAddonCommand } from '@clevercloud/client/cc-api-commands/addon/delete-addon-command.js';
import { UpdateAddonCommand } from '@clevercloud/client/cc-api-commands/addon/update-addon-command.js';
import { ListTagCommand } from '@clevercloud/client/cc-api-commands/tag/list-tag-command.js';
import { UpdateTagCommand } from '@clevercloud/client/cc-api-commands/tag/update-tag-command.js';
import {
  CcAddonNameWasChangedEvent,
  CcAddonTagsWasChangedEvent,
  CcAddonWasDeletedEvent,
} from '../../components/cc-addon-admin/cc-addon-admin.events.js';
import { i18n } from '../../translations/translation.js';
import { unlessAborted } from '../abortable.js';
import { notifyError, notifySuccess } from '../notifications.js';

/**
 * @import { CcApiClient } from '@clevercloud/client/cc-api-client.js'
 * @import { AddonAdminState, AddonAdminStateSaving } from '../../components/cc-addon-admin/cc-addon-admin.types.js'
 * @import { CallbackOrObject, OnEventCallback } from '../smart/smart-component.types.js'
 */

/**
 * @param {object} options
 * @param {EventTarget} options.component
 * @param {OnEventCallback} options.onEvent
 * @param {(state: CallbackOrObject<AddonAdminState>) => void} options.updateAdminState
 * @param {CcApiClient} options.ccApiClient
 * @param {string} options.ownerId
 * @param {string} options.addonId
 * @param {Promise<{ id: string, name: string }>} options.addonPromise
 * @param {AbortSignal} options.signal
 * @param {(name: string) => void} [options.onNameChanged]
 */
export function setupAddonAdmin({
  component,
  onEvent,
  updateAdminState,
  ccApiClient,
  ownerId,
  addonId,
  addonPromise,
  signal,
  onNameChanged,
}) {
  updateAdminState({ type: 'loading' });

  const tagsPromise = ccApiClient.send(new ListTagCommand({ ownerId, addonId }), { signal });
  Promise.all([addonPromise, tagsPromise])
    .then(([addon, tags]) => {
      updateAdminState({ type: 'loaded', id: addon.id, name: addon.name, tags });
    })
    .catch((error) =>
      unlessAborted(signal, error, () => {
        console.error(error);
        updateAdminState({ type: 'error' });
      }),
    );

  /**
   * @param {'loaded' | AddonAdminStateSaving['type']} type
   * @param {{ name?: string, tags?: string[] }} [changes]
   */
  function updateActiveState(type, changes = {}) {
    updateAdminState((state) => {
      Object.assign(state, changes, { type });
    });
  }

  /**
   * @param {() => string} getMessage
   * @returns {(error: unknown) => void}
   */
  function onActionError(getMessage) {
    return (error) =>
      unlessAborted(signal, error, () => {
        console.error(error);
        updateActiveState('loaded');
        notifyError(getMessage());
      });
  }

  onEvent('cc-addon-name-change', ({ name }) => {
    updateActiveState('updating-name');

    ccApiClient
      .send(new UpdateAddonCommand({ ownerId, addonId, name }), { signal })
      .then(() => {
        updateActiveState('loaded', { name });
        onNameChanged?.(name);
        notifySuccess(i18n('cc-addon-admin.update-name.success'));
        component.dispatchEvent(new CcAddonNameWasChangedEvent({ id: addonId, name }));
      })
      .catch(onActionError(() => i18n('cc-addon-admin.update-name.error')));
  });

  onEvent('cc-addon-tags-change', ({ tags }) => {
    updateActiveState('updating-tags');

    ccApiClient
      .send(new UpdateTagCommand({ ownerId, addonId, tags }), { signal })
      .then(() => {
        updateActiveState('loaded', { tags });
        notifySuccess(i18n('cc-addon-admin.update-tags.success'));
        component.dispatchEvent(new CcAddonTagsWasChangedEvent({ id: addonId, tags }));
      })
      .catch(onActionError(() => i18n('cc-addon-admin.update-tags.error')));
  });

  onEvent('cc-addon-delete', ({ id, name }) => {
    updateActiveState('deleting');

    ccApiClient
      .send(new DeleteAddonCommand({ ownerId, addonId }), { signal })
      .then(() => {
        updateActiveState('loaded');
        notifySuccess(i18n('cc-addon-admin.delete.success', { name }));
        component.dispatchEvent(new CcAddonWasDeletedEvent({ id, name }));
      })
      .catch(onActionError(() => i18n('cc-addon-admin.delete.error', { name })));
  });
}
