import { formatVersionState } from '../../components/cc-addon-info/cc-addon-info.client.js';
import { i18n } from '../../translations/translation.js';
import { unlessAborted } from '../abortable.js';
import { notify, notifyError, notifySuccess } from '../notifications.js';

/**
 * @import { AddonVersionState, AddonVersionStateUpdateAvailable } from '../../components/cc-addon-info/cc-addon-info.types.js'
 */

/**
 * Updates the version of an add-on, then asks the API for the new version state.
 *
 * Both steps are reported separately: when only the second one fails, the update is still a success but users are told
 * that the displayed version could not be refreshed.
 *
 * @param {object} options
 * @param {AddonVersionStateUpdateAvailable} options.version - The version state before the update
 * @param {string} options.targetVersion
 * @param {(version: AddonVersionState) => void} options.setVersion
 * @param {() => Promise<unknown>} options.sendUpdate
 * @param {() => Promise<Parameters<typeof formatVersionState>[0]>} options.checkVersion
 * @param {() => string} options.getLogsUrl
 * @param {AbortSignal} options.signal
 */
export async function runAddonVersionUpdate({
  version,
  targetVersion,
  setVersion,
  sendUpdate,
  checkVersion,
  getLogsUrl,
  signal,
}) {
  setVersion({ ...version, stateType: 'requesting-update' });

  try {
    await sendUpdate();
  } catch (error) {
    console.error(error);
    setVersion(version);
    notifyError(i18n('cc-addon-info.version.update.error'));
    return;
  }

  notifySuccess(
    i18n('cc-addon-info.version.update.success.content', { logsUrl: getLogsUrl() }),
    i18n('cc-addon-info.version.update.success.heading', { version: targetVersion }),
  );

  try {
    setVersion(formatVersionState(await checkVersion()));
  } catch (refreshError) {
    unlessAborted(signal, refreshError, () => {
      console.error(refreshError);
      setVersion(getVersionAfterUpdate(version, targetVersion));
      notify({
        message: i18n('cc-addon-info.version.refresh.error'),
        intent: 'danger',
        options: { timeout: 0 },
      });
    });
  }
}

/**
 * Deduces the version state from what we knew before the update, when the API could not tell us.
 *
 * @param {AddonVersionStateUpdateAvailable} previousVersion
 * @param {string} installed - The version that has just been requested
 * @returns {AddonVersionState}
 */
function getVersionAfterUpdate({ available, latest }, installed) {
  return formatVersionState({
    installed,
    latest,
    availableVersions: available,
    needUpdate: installed !== latest,
  });
}
