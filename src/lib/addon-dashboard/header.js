import { i18n } from '../../translations/translation.js';
import { notify, notifyError } from '../notifications.js';

/**
 * @import { Notification } from '../../components/common.types.js'
 */

/** @typedef {'loaded' | 'restarting' | 'rebuilding'} AddonHeaderActionState */

/**
 * @typedef {object} AddonHeaderActionOptions
 * @property {(type: AddonHeaderActionState) => void} setHeaderStateType
 * @property {() => string} getLogsUrl
 * @property {string} docsUrl
 */

/**
 * @param {AddonHeaderActionOptions} options
 * @param {() => Promise<unknown>} send
 */
export function runAddonHeaderRebuild({ setHeaderStateType, getLogsUrl, docsUrl }, send) {
  return runAddonHeaderAction(send, {
    setHeaderStateType,
    pendingState: 'rebuilding',
    getSuccessNotification: () => ({
      message: i18n('cc-addon-header.rebuild.success.message', { logsUrl: getLogsUrl(), docsUrl }),
      title: i18n('cc-addon-header.rebuild.success.title'),
    }),
    getErrorMessage: () => i18n('cc-addon-header.rebuild.error'),
  });
}

/**
 * @param {AddonHeaderActionOptions} options
 * @param {() => Promise<unknown>} send
 */
export function runAddonHeaderRestart({ setHeaderStateType, getLogsUrl, docsUrl }, send) {
  return runAddonHeaderAction(send, {
    setHeaderStateType,
    pendingState: 'restarting',
    getSuccessNotification: () => ({
      message: i18n('cc-addon-header.restart.success.message', { logsUrl: getLogsUrl(), docsUrl }),
      title: i18n('cc-addon-header.restart.success.title'),
    }),
    getErrorMessage: () => i18n('cc-addon-header.restart.error'),
  });
}

/**
 * @param {() => Promise<unknown>} send
 * @param {object} options
 * @param {AddonHeaderActionOptions['setHeaderStateType']} options.setHeaderStateType
 * @param {Exclude<AddonHeaderActionState, 'loaded'>} options.pendingState
 * @param {() => Pick<Notification, 'message' | 'title'>} options.getSuccessNotification
 * @param {() => string} options.getErrorMessage
 */
async function runAddonHeaderAction(
  send,
  { setHeaderStateType, pendingState, getSuccessNotification, getErrorMessage },
) {
  setHeaderStateType(pendingState);

  try {
    await send();
    notify({
      ...getSuccessNotification(),
      intent: 'success',
      options: { timeout: 0, closeable: true },
    });
  } catch (error) {
    console.error(error);
    notifyError(getErrorMessage());
  } finally {
    setHeaderStateType('loaded');
  }
}
