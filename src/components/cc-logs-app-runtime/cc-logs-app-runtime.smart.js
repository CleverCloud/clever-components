import {
  GetDeploymentCommand,
  GetDeploymentCommandLegacy,
} from '@clevercloud/client/cc-api-commands/deployment/get-deployment-command.js';
import { GetApplicationInstanceCommand } from '@clevercloud/client/cc-api-commands/instance/get-application-instance-command.js';
import { ListApplicationInstanceCommand } from '@clevercloud/client/cc-api-commands/instance/list-application-instance-command.js';
import { StreamApplicationRuntimeLogCommand } from '@clevercloud/client/cc-api-commands/log/stream-application-runtime-log-command.js';
import { isCcHttpErrorWithStatus } from '@clevercloud/client/utils/error-utils.js';
import { getCcApiClientWithOAuth } from '../../lib/cc-api-client.js';
import { isLive, lastXDays } from '../../lib/date/date-range-utils.js';
import { LogsStream } from '../../lib/logs/logs-stream.js';
import { defineSmartComponent } from '../../lib/smart/define-smart-component.js';
import { unique } from '../../lib/utils.js';
import {
  dateRangeSelectionToDateRange,
  sanitizeDateRangeSelection,
} from '../cc-logs-date-range-selector/date-range-selection.js';
import '../cc-smart-container/cc-smart-container.js';
import './cc-logs-app-runtime.js';

/**
 * @import { CcLogsAppRuntime } from './cc-logs-app-runtime.js'
 * @import { LogsAppRuntimeState } from './cc-logs-app-runtime.types.js'
 * @import { Log, Metadata } from '../cc-logs/cc-logs.types.js'
 * @import { LogsDateRangeSelection } from '../cc-logs-date-range-selector/cc-logs-date-range-selector.types.js'
 * @import { DeploymentState } from '@clevercloud/client/cc-api-commands/deployment/deployment.types.js'
 * @import { Instance, GhostInstance, Deployment } from '../cc-logs-instances/cc-logs-instances.types.js'
 * @import { ApiConfig } from '../../lib/send-to-api.types.js'
 * @import { DateRange } from '../../lib/date/date-range.types.js'
 * @import { LogsStreamState } from '../../lib/logs/logs-stream.types.js'
 * @import { UpdateComponentCallback, OnContextUpdateArgs } from '../../lib/smart/smart-component.types.js'
 * @import { ApplicationRuntimeLog } from '@clevercloud/client/cc-api-commands/log/log.types.js'
 */

const INSTANCES_REFRESH_RATE = 2000;

defineSmartComponent({
  selector: 'cc-logs-app-runtime-beta',
  params: {
    apiConfig: { type: Object },
    ownerId: { type: String },
    appId: { type: String },
    deploymentId: { type: String, optional: true },
    dateRangeSelection: { type: Object, optional: true },
    messageFilter: { type: Object, optional: true },
  },
  /**
   * @param {OnContextUpdateArgs<CcLogsAppRuntime>} args
   */
  onContextUpdate({ component, context, onEvent, updateComponent, signal }) {
    const { apiConfig, ownerId, appId, deploymentId, dateRangeSelection, messageFilter } = context;

    if (messageFilter != null) {
      updateComponent('messageFilter', messageFilter);
    }

    const controller = new SmartController({
      apiConfig,
      ownerId,
      appId,
      component,
      updateComponent,
    });
    signal.onabort = () => {
      controller.clear();
    };

    onEvent('cc-logs-date-range-selection-change', ({ range }) => {
      controller.setNewDateRange(range);
    });

    onEvent('cc-logs-instances-selection-change', (instances) => {
      controller.setNewInstanceSelection(instances);
    });

    onEvent('cc-logs-clear', () => {
      controller.clearVisibleLogs();
    });

    onEvent('cc-logs-loading-pause', () => {
      controller.pause();
    });

    onEvent('cc-logs-loading-resume', () => {
      controller.resume();
    });

    onEvent('cc-logs-loading-overflow-accept', () => {
      controller.acceptOverflow();
    });

    onEvent('cc-logs-loading-overflow-discard', () => {
      controller.discardOverflow();
    });

    onEvent('cc-log-inspect', () => {
      controller.pause();
    });

    const validDateRangeSelection = deploymentId == null ? sanitizeDateRangeSelection(dateRangeSelection) : null;
    if (deploymentId != null) {
      controller.initByDeploymentId(deploymentId);
    } else if (validDateRangeSelection != null) {
      controller.initByDateRangeSelection(validDateRangeSelection);
    } else {
      controller.initByLastDeployment();
    }
  },
});

/**
 * @extends {LogsStream<ApplicationRuntimeLog, Log>}
 */
class SmartController extends LogsStream {
  /**
   * @param {object} _
   * @param {ApiConfig} _.apiConfig
   * @param {string} _.ownerId
   * @param {string} _.appId
   * @param {CcLogsAppRuntime} _.component
   * @param {UpdateComponentCallback<CcLogsAppRuntime>} _.updateComponent
   */
  constructor({ apiConfig, ownerId, appId, component, updateComponent }) {
    super(component.limit);
    this._apiConfig = apiConfig;
    this._ownerId = ownerId;
    this._appId = appId;
    /** @type {Array<string>} */
    this._selection = [];
    /** @type {DateRange} */
    this._dateRange = null;
    /** @type {CcLogsAppRuntime} */
    this._component = component;
    this._updateComponent = updateComponent;
    this._instancesManager = new InstancesManager(
      new Api(apiConfig, ownerId, appId),
      this._onInstancesChanged.bind(this),
    );
  }

  /**
   * @param {DateRange} dateRange
   * @param {number} maxRetryCount
   * @param {number} throttleElements
   * @param {number} throttlePerInMilliseconds
   * @returns {Promise<import('../../lib/logs/logs-stream.types.js').LogsSse<ApplicationRuntimeLog>>}
   */
  async _createStream(dateRange, maxRetryCount, throttleElements, throttlePerInMilliseconds) {
    // This optimization should be done by the API.
    const optimizedRange = this._optimizeDateRange(dateRange);

    return getCcApiClientWithOAuth(this._apiConfig).stream(
      new StreamApplicationRuntimeLogCommand({
        ownerId: this._ownerId,
        applicationId: this._appId,
        since: optimizedRange.since,
        until: optimizedRange.until,
        instanceId: this._selection,
        throttleElements,
        throttlePerInMilliseconds,
      }),
      { retry: { maxRetryCount } },
    );
  }

  /**
   * @param {ApplicationRuntimeLog} rawLog Log coming from the API (already reshaped by the stream command)
   * @returns {Log|Promise<Log>}
   */
  _convertLog(rawLog) {
    // Synchronous once the instance is known, which is the case of almost every log: no promise per log.
    const instance = this._instancesManager.getInstance(rawLog.instanceId);
    if (instance != null) {
      return convertLog(rawLog, instance);
    }
    return this._instancesManager
      .getOrFetchInstance(rawLog.instanceId)
      .then((fetchedInstance) => convertLog(rawLog, fetchedInstance));
  }

  stop() {
    super.stop();

    this._component.clear();
  }

  discardOverflow() {
    super.discardOverflow();
    this._updateComponent('dateRangeSelection', {
      type: 'custom',
      since: dateRangeSelectionToDateRange(this._component.dateRangeSelection).since,
      until: this.getLastLogDate().toISOString(),
    });
  }

  /**
   * @param {LogsStreamState} streamState
   * @protected
   */
  _updateStreamState(streamState) {
    super._updateStreamState(streamState);

    this._updateState({
      type: 'loaded',
      streamState,
      instances: this._instancesManager.getInstances(),
      selection: this._selection,
    });
  }

  /**
   * @param {Array<Log>} logs
   * @protected
   */
  _appendLogs(logs) {
    super._appendLogs(logs);
    this._component.appendLogs(logs);
  }

  clear() {
    this.stop();
    this._instancesManager.clear();
    this._updateState({ type: 'loadingInstances' });
  }

  clearVisibleLogs() {
    this.resetVisible();
    this._component.clear();
  }

  /**
   * @param {DateRange} dateRange
   * @param {Array<string>} selection
   * @return {void}
   */
  init(dateRange, selection) {
    this._selection = selection;
    this.setNewDateRange(dateRange);
  }

  /**
   * @param {string} deploymentId
   */
  initByDeploymentId(deploymentId) {
    // todo: what should we do if deploymentId doesn't exist?

    this._instancesManager
      .fetchInstancesByDeployment(deploymentId)
      .then((instances) => {
        if (instances.length === 0) {
          this._selection = [];
          this.complete();
          return;
        }

        this._selection = instances.map((instance) => instance.id);

        const deployment = instances[0].deployment;

        // cold
        if (isCurrentDeployment(deployment)) {
          this._dateRange = {
            since: deployment.creationDate.toISOString(),
          };

          this._component.dateRangeSelection = {
            type: 'live',
          };
        } else {
          this._dateRange = {
            since: deployment.creationDate.toISOString(),
            until: deployment.endDate.toISOString(),
          };

          this._component.dateRangeSelection = {
            type: 'custom',
            since: this._dateRange.since,
            until: this._dateRange.until,
          };
        }

        // enable instance auto-refresh only for live mode
        this._instancesManager.toggleAutoRefresh(isLive(this._dateRange));

        // open the logs stream
        this.openLogsStream(this._dateRange);
      })
      .catch((e) => {
        console.error(e);
        this._updateState({ type: 'errorInstances' });
      });
  }

  initByLastDeployment() {
    // get last 7 days (which means, give me all instances and deployments within the whole log retention period)
    const last7DaysRange = lastXDays(7);

    this._instancesManager
      .fetchInstances(last7DaysRange.since, last7DaysRange.until)
      .then((instances) => {
        if (instances.length === 0) {
          this._dateRange = last7DaysRange;
          this._component.dateRangeSelection = {
            type: 'preset',
            preset: 'last7Days',
          };
          this._selection = [];
          this.complete();
          return;
        }

        const lastDeploymentInstances = this._instancesManager.getLastDeploymentInstances();
        const lastDeployment = lastDeploymentInstances[0].deployment;

        // live mode
        if (isCurrentDeployment(lastDeployment)) {
          this._component.dateRangeSelection = {
            type: 'live',
          };

          const liveRange = dateRangeSelectionToDateRange(this._component.dateRangeSelection);

          this.init(liveRange, []);
          return;
        }

        // cold mode with 7 days and last deployment selected.
        this._dateRange = last7DaysRange;
        this._component.dateRangeSelection = {
          type: 'preset',
          preset: 'last7Days',
        };

        // select the last deployment instances
        this._selection = lastDeploymentInstances.map((instance) => instance.id);

        // open the logs stream
        this.openLogsStream(this._dateRange);
      })
      .catch((e) => {
        console.error(e);
        this._updateState({ type: 'errorInstances' });
      });
  }

  /**
   * @param {LogsDateRangeSelection} dateRangeSelection
   */
  initByDateRangeSelection(dateRangeSelection) {
    this._component.dateRangeSelection = dateRangeSelection;
    const dateRange = dateRangeSelectionToDateRange(this._component.dateRangeSelection);
    this.init(dateRange, []);
  }

  /**
   * @param {DateRange} dateRange
   */
  setNewDateRange(dateRange) {
    // clear and close everything
    this.clear();

    const clearSelection =
      this._dateRange == null ||
      (isLive(this._dateRange) && !isLive(dateRange)) ||
      (!isLive(this._dateRange) && isLive(dateRange));

    // store the new date range
    this._dateRange = dateRange;

    this._instancesManager
      .fetchInstances(this._dateRange.since, this._dateRange.until)
      .then((instances) => {
        if (instances.length === 0) {
          this._selection = [];
          this.complete();
          return;
        }

        // enable instance auto-refresh only for live mode
        this._instancesManager.toggleAutoRefresh(isLive(this._dateRange));

        if (clearSelection) {
          this._selection = [];
        } else {
          // adapt the instances selection according to the new set of instances
          this._selection = this._selection.filter((id) => this._instancesManager.hasInstance(id));
        }

        // we don't want to load too many logs, so if no instance is selected, and for a 7-days range,
        // we automatically select the last deployment
        if (
          this._selection.length === 0 &&
          this._component.dateRangeSelection.type === 'preset' &&
          this._component.dateRangeSelection.preset === 'last7Days'
        ) {
          const lastDeploymentInstances = this._instancesManager.getLastDeploymentInstances();
          this._selection = lastDeploymentInstances.map((instance) => instance.id);
        }

        // open the logs stream
        this.openLogsStream(this._dateRange);
      })
      .catch((e) => {
        console.error(e);
        this._updateState({ type: 'errorInstances' });
      });
  }

  /**
   * @param {Array<string>} selection
   */
  setNewInstanceSelection(selection) {
    // store the new selection
    this._selection = selection;

    if (isLive(this._dateRange)) {
      // in live mode, we just change the component state
      this._updateState((state) => {
        if (state.type === 'loaded') {
          state.selection = selection;
        }
      });
    } else {
      // otherwise, we start a fresh new stream
      this.openLogsStream(this._dateRange);
    }
  }

  /**
   * @param {Array<Instance|GhostInstance>} instances
   */
  _onInstancesChanged(instances) {
    this._updateState((state) => {
      if (state.type === 'loaded') {
        state.instances = instances;
      } else if (state.type === 'loadingInstances') {
        this._updateState({
          type: 'loaded',
          streamState: { type: 'idle' },
          instances,
          selection: this._selection,
        });
      }
    });
  }

  /**
   * @param {DateRange} dateRange
   * @returns {DateRange}
   */
  _optimizeDateRange(dateRange) {
    // no optimization on live range because instance filtering is done on client side.
    if (isLive(dateRange)) {
      return dateRange;
    }

    // no optimization can be done if no selection
    if (this._selection.length === 0) {
      return dateRange;
    }
    const instances = this._selection.map((id) => this._instancesManager.getInstance(id));

    // no optimization can be done as soon as there are some ghost instances in selection
    if (instances.find((i) => isGhostInstance(i)) != null) {
      return dateRange;
    }

    const realInstances = /** @type {Array<Instance>} */ (instances);
    const now = new Date().getTime();

    const minSinceInstance = realInstances
      .map((i) => i.creationDate.getTime())
      .reduce((previous, current) => Math.min(previous, current), Infinity);
    let maxUntilInstance = realInstances
      .map((i) => i.deletionDate?.getTime() ?? now)
      .reduce((previous, current) => Math.max(previous, current), -Infinity);

    maxUntilInstance = maxUntilInstance === -Infinity ? Infinity : maxUntilInstance;
    const dateUntilFromDateRange = dateRange.until == null ? Infinity : new Date(dateRange.until).getTime();
    const optimizedUntil = Math.min(maxUntilInstance, dateUntilFromDateRange);

    return {
      since: new Date(Math.max(minSinceInstance, new Date(dateRange.since).getTime())).toISOString(),
      until: optimizedUntil === Infinity ? null : new Date(optimizedUntil).toISOString(),
    };
  }

  /**
   * @param {LogsAppRuntimeState|((state: LogsAppRuntimeState) => void)} state
   */
  _updateState(state) {
    this._updateComponent('state', state);
  }
}

class InstancesManager {
  /**
   * @param {Api} api
   * @param {(instances: Array<Instance | GhostInstance>) => void} onChange
   */
  constructor(api, onChange) {
    this._api = api;
    /** @type {Map<string, Instance | GhostInstance>} */
    this._instancesMap = new Map();
    this._onChange = onChange;
    this._deploymentsManager = new DeploymentsManager(api);
  }

  /**
   * @param {string} id
   * @return {Promise<Instance | GhostInstance>}
   */
  async getOrFetchInstance(id) {
    if (this._instancesMap.has(id)) {
      return this._instancesMap.get(id);
    }
    const instance = await this._fetchAndConvert(id);
    this._instancesMap.set(id, instance);
    this._fireChanged();
    return instance;
  }

  /**
   * @param {string} id
   * @returns {Instance | GhostInstance}
   */
  getInstance(id) {
    return this._instancesMap.get(id);
  }

  /**
   * @param {string} since
   * @param {string} until
   * @return {Promise<Array<Instance | GhostInstance>>}
   */
  async fetchInstances(since, until) {
    // Fetch instances that have been alive between the given date range.
    /** @type {Array<any>} */
    const rawInstances = await this._api.fetchInstances(since, until);

    // Fetch all deployments in advance (in an optimized way) instead of letting the instance converter do it one by one
    await this._deploymentsManager.fetchOrRefreshDeployments(rawInstances.map((instance) => instance.deploymentId));

    // Convert instances
    const instances = await Promise.all(rawInstances.map((rawInstance) => this._convert(rawInstance)));

    // Index them in our map of instances
    index(instances, (i) => i.id, this._instancesMap);

    return instances;
  }

  /**
   * @param {string} deploymentId
   * @return {Promise<Array<Instance>>}
   */
  async fetchInstancesByDeployment(deploymentId) {
    // Fetch instances that have been alive between the given date range.
    const rawInstances = await this._api.fetchInstancesByDeployment(deploymentId);

    // Fetch all deployments in advance (in an optimized way) instead of letting the instance converter do it one by one
    await this._deploymentsManager.fetchOrRefreshDeployments(
      rawInstances.map((rawInstance) => rawInstance.deploymentId),
    );

    // Convert instances
    const instances = await Promise.all(rawInstances.map((rawInstance) => this._convert(rawInstance)));

    // Index them in our map of instances
    index(instances, (i) => i.id, this._instancesMap);

    return instances;
  }

  /**
   * @param {string} id
   * @return {boolean}
   */
  hasInstance(id) {
    return this._instancesMap.has(id);
  }

  /**
   * @return {Array<Instance | GhostInstance>}
   */
  getInstances() {
    return Array.from(this._instancesMap.values());
  }

  clear() {
    this._stopRefresher();
    this._instancesMap.clear();
  }

  /**
   * @param {boolean} enable
   */
  toggleAutoRefresh(enable) {
    if (enable && this._refresher == null) {
      this._startRefresher();
    } else if (!enable && this._refresher != null) {
      this._stopRefresher();
    }
  }

  /**
   * @returns {Array<Instance>}
   */
  getLastDeploymentInstances() {
    if (this._instancesMap.size === 0) {
      return [];
    }

    const lastDeployment = this._deploymentsManager.getLastDeployment();

    /** @type {Array<Instance>} */
    const instances = [];
    this._instancesMap.forEach((instance) => {
      if (!isGhostInstance(instance) && instance.deployment === lastDeployment) {
        instances.push(instance);
      }
    });

    return instances;
  }

  _startRefresher() {
    this._refresher = setInterval(async () => {
      // Find all instances that needs to be refreshed: instances with non-final state or ghost instances
      const instancesToRefresh = Array.from(this._instancesMap.values()).filter((instance) => {
        return isGhostInstance(instance) || instance.deployment.state !== 'SUCCEEDED' || instance.state !== 'DELETED';
      });

      // Fetch all deployments in advance (in an optimized way) instead of letting the instance converter do it one by one
      await this._deploymentsManager.fetchOrRefreshDeployments(
        instancesToRefresh
          .map((instance) => (isGhostInstance(instance) ? null : instance.deployment.id))
          .filter((instance) => instance != null),
      );

      // Fetch those instance
      const newInstances = await Promise.all(instancesToRefresh.map((instance) => this._fetchAndConvert(instance.id)));

      // If at least one has changed, index them all and notify the change by calling the `onChange` callback.
      if (newInstances.some((instance) => this._hasChanged(instance))) {
        index(newInstances, (i) => i.id, this._instancesMap);
        this._fireChanged();
      }
    }, INSTANCES_REFRESH_RATE);
  }

  _stopRefresher() {
    clearInterval(this._refresher);
    this._refresher = null;
  }

  /**
   * @param {string} id
   * @return {Promise<Instance | GhostInstance>}
   * @private
   */
  async _fetchAndConvert(id) {
    let rawInstance;
    try {
      rawInstance = await this._api.fetchInstance(id);
    } catch (e) {
      // an instance the API doesn't know about is a ghost instance
      if (isCcHttpErrorWithStatus(e, 404)) {
        return {
          ghost: true,
          id,
        };
      }
      throw e;
    }
    return this._convert(rawInstance);
  }

  /**
   * @param {any} raw
   * @return {Promise<Instance>}
   */
  async _convert(raw) {
    let deployment;
    if (raw.deploymentId == null) {
      console.error(`deploymentId is null! Could not get deployment for instance ${raw.id}.`);
      // todo, should we return null, or should we consider this as a ghost instance?
    } else {
      deployment = await this._deploymentsManager.getOrFetchDeployment(raw.deploymentId);
    }

    return {
      id: raw.id,
      ghost: false,
      name: raw.name,
      index: raw.index,
      deployment: deployment,
      state: raw.state,
      creationDate: new Date(raw.createdAt),
      deletionDate: raw.deletedAt != null ? new Date(raw.deletedAt) : null,
      kind: raw.isBuildVm ? 'BUILD' : 'RUN',
    };
  }

  _fireChanged() {
    this._onChange(this.getInstances());
  }

  /**
   * @param {Instance | GhostInstance} newInstance
   * @return {boolean}
   */
  _hasChanged(newInstance) {
    const currentInstance = this._instancesMap.get(newInstance.id);

    if (currentInstance == null) {
      return true;
    }

    if (isGhostInstance(currentInstance)) {
      return !isGhostInstance(newInstance);
    }

    if (isGhostInstance(newInstance)) {
      return !isGhostInstance(currentInstance);
    }

    return (
      currentInstance.state !== newInstance.state || currentInstance.deployment.state !== newInstance.deployment.state
    );
  }
}

class DeploymentsManager {
  /**
   * @param {Api} api
   */
  constructor(api) {
    this._api = api;
    /** @type {Map<string, Deployment>} */
    this._deploymentsMap = new Map();
  }

  /**
   * @param {string} id
   * @return {Promise<Deployment>}
   */
  async getOrFetchDeployment(id) {
    let deployment = this._deploymentsMap.get(id);
    if (deployment == null) {
      deployment = await this._fetchAndConvert(id);
      this._deploymentsMap.set(id, deployment);
    }
    return deployment;
  }

  /**
   * From the given array of ids, fetches or refreshes all deployments that are not in a final state.
   *
   * @param {Array<string>} ids
   * @return {Promise<void>}
   */
  async fetchOrRefreshDeployments(ids) {
    const idsToFetch = ids
      // We don't want to fetch twice the same id
      .flatMap(unique)
      // We want to fetch only deployments that we don't already know, or deployments that have a non-final state.
      .filter((id) => {
        const deployment = this._deploymentsMap.get(id);
        return deployment == null || !isFinalDeploymentState(deployment.state);
      });

    // We fetch and convert them all in parallel
    const fetchedDeployments = await Promise.all(idsToFetch.map((id) => this._fetchAndConvert(id)));

    // We add them to our deployments map.
    index(fetchedDeployments, (d) => d.id, this._deploymentsMap);
  }

  getLastDeployment() {
    if (this._deploymentsMap.size === 0) {
      return null;
    }

    const sortFn = /**
     * @param {Deployment} d1
     * @param {Deployment} d2
     */ (d1, d2) => {
      if (isCurrentDeployment(d1)) {
        return -1;
      }
      if (isCurrentDeployment(d2)) {
        return 1;
      }
      return d2.creationDate.getTime() - d1.creationDate.getTime();
    };

    const deployments = Array.from(this._deploymentsMap.values()).toSorted(sortFn);
    return deployments[0];
  }

  /**
   * @param {string} id
   * @return {Promise<Deployment>}
   */
  async _fetchAndConvert(id) {
    try {
      return await this._convertV4(await this._api.fetchDeployment(id));
    } catch (e) {
      // fallback to API v2. This is to be removed one day.
      if (isCcHttpErrorWithStatus(e, 404)) {
        return await this._convertV2(await this._api.fetchDeploymentV2(id));
      }
      throw e;
    }
  }

  /**
   * @param {any} raw
   * @return {Deployment}
   */
  _convertV4(raw) {
    /** @type {Deployment} */
    const result = {
      id: raw.id,
      state: raw.state,
      creationDate: new Date(raw.startsAt),
      commitId: raw.version.commitId,
    };

    if (isFinalDeploymentState(result.state)) {
      result.endDate = new Date(
        raw.steps.find(/** @param {any} rawStep */ (rawStep) => rawStep.state === result.state).date,
      );
    }

    return result;
  }

  /**
   * @param {any} raw
   * @return {Promise<Deployment>}
   */
  async _convertV2(raw) {
    let endTime = null;
    if (isFinalDeploymentState(raw.state)) {
      const instances = await this._api.fetchInstancesByDeployment(raw.id);

      for (const instance of instances) {
        if (instance.deletedAt == null) {
          endTime = null;
          break;
        }
        const deletionTime = new Date(instance.deletedAt).getTime();
        if (endTime == null) {
          endTime = deletionTime;
        } else {
          endTime = Math.max(endTime, deletionTime);
        }
      }
    }

    return {
      id: raw.id,
      state: raw.state,
      creationDate: new Date(raw.date),
      endDate: endTime == null ? null : new Date(endTime),
      commitId: raw.commit,
    };
  }
}

class Api {
  /**
   * @param {ApiConfig} apiConfig
   * @param {string} ownerId
   * @param {string} appId
   */
  constructor(apiConfig, ownerId, appId) {
    this._apiConfig = apiConfig;
    this._applicationRef = { ownerId, applicationId: appId };
  }

  /**
   * @param {string} deploymentId
   * @returns {Promise<any>}
   */
  fetchDeployment(deploymentId) {
    return getCcApiClientWithOAuth(this._apiConfig).send(
      new GetDeploymentCommand({ ...this._applicationRef, deploymentId }),
    );
  }

  /**
   * @param {string} deploymentId
   * @returns {Promise<any>}
   */
  fetchDeploymentV2(deploymentId) {
    return getCcApiClientWithOAuth(this._apiConfig).send(
      new GetDeploymentCommandLegacy({ ...this._applicationRef, deploymentId }),
    );
  }

  /**
   * @param {string} since
   * @param {string} until
   * @returns {Promise<Array<any>>}
   */
  fetchInstances(since, until) {
    return getCcApiClientWithOAuth(this._apiConfig).send(
      new ListApplicationInstanceCommand({ ...this._applicationRef, limit: 100, since, until }),
    );
  }

  /**
   * @param {string} deploymentId
   * @returns {Promise<Array<any>>}
   */
  fetchInstancesByDeployment(deploymentId) {
    return getCcApiClientWithOAuth(this._apiConfig).send(
      new ListApplicationInstanceCommand({ ...this._applicationRef, limit: 100, deploymentId }),
    );
  }

  /**
   * @param {string} instanceId
   * @returns {Promise<any>}
   */
  fetchInstance(instanceId) {
    return getCcApiClientWithOAuth(this._apiConfig).send(
      new GetApplicationInstanceCommand({ ...this._applicationRef, instanceId }),
    );
  }
}

// --- utils ------

/**
 * @param {Array<T>} objects
 * @param {(o: T) => V} key
 * @param {Map<V, T>} map
 * @template V
 * @template T
 */
function index(objects, key, map) {
  objects.forEach((o) => {
    map.set(key(o), o);
  });
}

/**
 * @param {Instance | GhostInstance} instance
 * @return {instance is GhostInstance}
 */
function isGhostInstance(instance) {
  return instance.ghost === true;
}

/**
 * A deployment in a final state will never change again: it can be cached and it has an end date.
 *
 * @param {DeploymentState} state
 * @returns {boolean}
 */
function isFinalDeploymentState(state) {
  return state === 'SUCCEEDED' || state === 'FAILED' || state === 'CANCELLED';
}

/**
 * @param {Deployment} deployment
 * @returns {boolean}
 */
function isCurrentDeployment(deployment) {
  return !isFinalDeploymentState(deployment.state) || deployment.endDate == null;
}

/**
 * The metadata of the logs of each instance. All the logs of an instance share the same array: `cc-logs` only reads
 * it, and a copy per log would cost more than the rest of the log, its message aside.
 *
 * @type {WeakMap<Instance|GhostInstance, Array<Metadata>>}
 */
const METADATA_BY_INSTANCE = new WeakMap();

/**
 * @param {Instance|GhostInstance} instance
 * @return {Array<Metadata>}
 */
function getInstanceMetadata(instance) {
  let metadata = METADATA_BY_INSTANCE.get(instance);
  if (metadata == null) {
    // Frozen: shared by many logs, a change would show on all of them.
    metadata = /** @type {Array<Metadata>} */ (
      Object.freeze([
        Object.freeze({ name: 'instance', value: instance.ghost === true ? '?' : instance.name }),
        Object.freeze({ name: 'instanceId', value: instance.id }),
      ])
    );
    METADATA_BY_INSTANCE.set(instance, metadata);
  }
  return metadata;
}

/**
 * Converts a log of the stream command into a log for `cc-logs`.
 *
 * @param {ApplicationRuntimeLog} rawLog Log coming from the API (already reshaped by the stream command)
 * @param {Instance|GhostInstance} instance The instance that emitted the log
 * @return {Log}
 */
function convertLog(rawLog, instance) {
  return {
    // A timestamp: lighter than a `Date`.
    date: Date.parse(rawLog.date),
    message: rawLog.message,
    metadata: getInstanceMetadata(instance),
  };
}
