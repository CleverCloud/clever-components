import { CcEvent } from '../../lib/events.js';

/**
 * Dispatched when the user confirms deletion of a Kubernetes cluster.
 * @extends {CcEvent<string>}
 */
export class CcKubernetesClusterDeleteEvent extends CcEvent {
  static TYPE = 'cc-kubernetes-cluster-delete';

  /** @param {string} detail The cluster ID. */
  constructor(detail) {
    super(CcKubernetesClusterDeleteEvent.TYPE, detail);
  }
}

/**
 * Dispatched when the API accepts the deletion of a Kubernetes cluster.
 * @extends {CcEvent<string>}
 */
export class CcKubernetesClusterWasDeletedEvent extends CcEvent {
  static TYPE = 'cc-kubernetes-cluster-was-deleted';

  /** @param {string} detail The cluster ID. */
  constructor(detail) {
    super(CcKubernetesClusterWasDeletedEvent.TYPE, detail);
  }
}
