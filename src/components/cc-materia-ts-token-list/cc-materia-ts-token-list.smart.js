import { DeleteMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/delete-materia-ts-token-command.js';
import { GetMateriaTsInfoCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-info-command.js';
import { GetMateriaTsQuotaBoundsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/get-materia-ts-quota-bounds-command.js';
import { ListMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/list-materia-ts-token-command.js';
import { UpdateMateriaTsCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-command.js';
import { UpdateMateriaTsTokenCommand } from '@clevercloud/client/cc-api-commands/materia-ts/update-materia-ts-token-command.js';
import { parseDuration } from '@clevercloud/client/utils/duration-utils.js';
import { unlessAborted } from '../../lib/abortable.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { DAY } from '../../lib/date/date-utils.js';
import { notify, notifyError, notifySuccess } from '../../lib/notifications.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { i18n } from '../../translations/translation.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-materia-ts-token-list.js';

/**
 * @import { MateriaTsInfo, MateriaTsToken, MateriaTsTokenKind } from '@clevercloud/client/cc-api-commands/materia-ts/materia-ts.types.js'
 * @import { OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 * @import { CcMateriaTsTokenList } from './cc-materia-ts-token-list.js'
 * @import { MateriaTsAdditionalTokenState } from './cc-materia-ts-token-list.types.js'
 */

defineSmartComponent({
  selector: 'cc-materia-ts-token-list',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    addonId: { type: String },
  },
  /** @param {OnContextUpdateArgs<CcMateriaTsTokenList>} args */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, addonId } = context;
    const ccApiClient = getCcApiClientWithOAuth(apiConfig);

    updateComponent('state', { type: 'loading' });

    Promise.all([
      ccApiClient.send(new GetMateriaTsInfoCommand({ ownerId, addonId }), { signal }),
      ccApiClient.send(new ListMateriaTsTokenCommand({ ownerId, addonId, withExpired: true, withRevoked: true }), {
        signal,
      }),
      ccApiClient.send(new GetMateriaTsQuotaBoundsCommand(), { signal }),
    ])
      .then(([info, tokens, { tokenRenewalPeriod }]) => {
        updateComponent('state', {
          type: 'loaded',
          readToken: getManagedToken(tokens, 'READ'),
          writeToken: getManagedToken(tokens, 'WRITE'),
          ...getRenewal(info),
          minRenewalPeriod: toDays(tokenRenewalPeriod.min),
          maxRenewalPeriod: toDays(tokenRenewalPeriod.max),
          additionalTokens: getAdditionalTokens(tokens),
        });
      })
      .catch((error) =>
        unlessAborted(signal, error, () => {
          console.error(error);
          updateComponent('state', { type: 'error' });
        }),
      );

    onEvent('cc-materia-ts-token-renewal-period-change', (renewalPeriod) => {
      const state = component.state;
      if (state.type !== 'loaded') {
        return;
      }

      updateComponent('state', { ...state, type: 'updating-renewal-period' });

      ccApiClient
        .send(new UpdateMateriaTsCommand({ ownerId, addonId, tokenRenewalPeriod: renewalPeriod * DAY }), { signal })
        .then(async (info) => {
          // A shorter renewal period may trigger a renewal, so we fetch the tokens again
          // If this fails, the update itself succeeded so we keep the previous tokens and warn the user
          const tokens = await ccApiClient
            .send(new ListMateriaTsTokenCommand({ ownerId, addonId }), { signal })
            .then((tokens) => ({
              readToken: getManagedToken(tokens, 'READ'),
              writeToken: getManagedToken(tokens, 'WRITE'),
            }))
            .catch(
              /** @returns {null} */
              (error) => {
                unlessAborted(signal, error, () => console.error(error));
                return null;
              },
            );
          if (signal.aborted) {
            return;
          }
          // The additional tokens may have changed meanwhile (a revocation), so we keep the current ones
          const { additionalTokens } = /** @type {typeof state} */ (component.state);
          updateComponent('state', { ...state, ...tokens, ...getRenewal(info), additionalTokens });
          if (tokens != null) {
            notifySuccess(i18n('cc-materia-ts-token-list.renewal-period.update.success'));
          } else {
            notify({
              intent: 'warning',
              message: i18n('cc-materia-ts-token-list.renewal-period.update.token-refresh-error'),
            });
          }
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            updateComponent('state', state);
            notifyError(i18n('cc-materia-ts-token-list.renewal-period.update.error'));
          }),
        );
    });

    /**
     * @param {string} tokenId
     * @param {(token: MateriaTsAdditionalTokenState) => void} callback
     */
    const updateToken = (tokenId, callback) =>
      updateComponent('state', (state) => {
        if (state.type === 'loaded' || state.type === 'updating-renewal-period') {
          const token = state.additionalTokens.find((token) => token.id === tokenId);
          if (token != null) {
            callback(token);
          }
        }
      });

    onEvent('cc-materia-ts-token-tags-update', ({ tokenId, tags }) => {
      updateToken(tokenId, (token) => {
        token.type = 'updating-tags';
      });

      ccApiClient
        .send(new UpdateMateriaTsTokenCommand({ ownerId, addonId, tokenId, tags }), { signal })
        .then((updatedToken) => {
          updateToken(tokenId, (token) => {
            token.type = 'idle';
            token.tags = updatedToken.tags;
          });
          notifySuccess(i18n('cc-materia-ts-token-list.additional.tags-update.success'));
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            updateToken(tokenId, (token) => {
              token.type = 'idle';
            });
            notifyError(i18n('cc-materia-ts-token-list.additional.tags-update.error'));
          }),
        );
    });

    onEvent('cc-materia-ts-token-revoke', (tokenId) => {
      /** @param {'idle' | 'revoking'} type */
      const setTokenType = (type) =>
        updateToken(tokenId, (token) => {
          token.type = type;
        });

      setTokenType('revoking');

      ccApiClient
        .send(new DeleteMateriaTsTokenCommand({ ownerId, addonId, tokenId }), { signal })
        .then(() => {
          updateToken(tokenId, (token) => {
            token.type = 'idle';
            token.status = 'REVOKED';
          });
          notifySuccess(i18n('cc-materia-ts-token-list.additional.revoke.success'));
        })
        .catch((error) =>
          unlessAborted(signal, error, () => {
            console.error(error);
            setTokenType('idle');
            notifyError(i18n('cc-materia-ts-token-list.additional.revoke.error'));
          }),
        );
    });
  },
});

/**
 * @param {Array<MateriaTsToken>} tokens
 * @returns {Array<MateriaTsAdditionalTokenState>}
 */
function getAdditionalTokens(tokens) {
  return tokens
    .filter((token) => !token.isManaged)
    .map((token) => ({
      type: 'idle',
      id: token.id,
      kind: token.kind,
      name: token.name ?? token.id,
      description: token.description,
      tags: token.tags,
      labels: token.labels,
      status: token.status,
      creationDate: token.createdAt,
      expirationDate: token.expiresAt,
      token: token.token,
    }));
}

/**
 * @param {Array<MateriaTsToken>} tokens
 * @param {MateriaTsTokenKind} kind
 * @returns {string}
 */
function getManagedToken(tokens, kind) {
  const managedToken = tokens.find((token) => token.isManaged && token.status === 'ACTIVE' && token.kind === kind);
  if (managedToken == null) {
    throw new Error(`No active managed ${kind} token`);
  }
  return managedToken.token;
}

/** @param {MateriaTsInfo} info */
function getRenewal(info) {
  return {
    lastRenewalDate: info.lastTokenRenewalAt,
    nextRenewalDate: info.nextTokenRenewalAt,
    renewalPeriod: toDays(info.tokenRenewalPeriod),
  };
}

/**
 * @param {string} duration - ISO 8601 duration
 * @returns {number}
 */
function toDays(duration) {
  return parseDuration(duration) / DAY;
}
