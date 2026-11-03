import { getAssetUrl } from '../../lib/assets-url.js';

/**
 * @import { AddonInfoStateBaseProperties } from '../../components/cc-addon-info/cc-addon-info.types.js'
 */

/** @type {AddonInfoStateBaseProperties} */
export const matomoInfo = {
  version: {
    installed: '5.3.0',
    stateType: 'up-to-date',
    latest: '5.3.0',
  },
  creationDate: '2025-06-15T10:30:00Z',
  openGrafanaLink: 'https://grafana.example.com',
  openScalabilityLink: 'https://scalability.example.com',
  linkedServices: [
    {
      type: 'app',
      name: 'PHP',
      logoUrl: getAssetUrl('/logos/php.svg'),
      link: 'https://example.com/app',
    },
    {
      type: 'addon',
      name: 'MySQL add-on',
      logoUrl: getAssetUrl('/logos/mysql.svg'),
      link: 'https://example.com/addon',
    },
    {
      type: 'addon',
      name: 'Redis add-on',
      logoUrl: getAssetUrl('/logos/redis.svg'),
      link: 'https://example.com/addon',
    },
  ],
}

/** @type {AddonInfoStateBaseProperties} */
export const metabaseInfo = {
  version: {
    installed: '55',
    stateType: 'up-to-date',
    latest: '55',
  },
  creationDate: '2025-06-15T10:30:00Z',
  openGrafanaLink: 'https://grafana.example.com',
  openScalabilityLink: 'https://scalability.example.com',
  linkedServices: [
    {
      type: 'app',
      name: 'Java',
      logoUrl: getAssetUrl('/logos/java-jar.svg'),
      link: 'https://example.com/app',
    },
    {
      type: 'addon',
      name: 'PostgreSQL add-on',
      logoUrl: getAssetUrl('/logos/pgsql.svg'),
      link: 'https://example.com/addon',
    },
  ],
}

/** @type {AddonInfoStateBaseProperties} */
export const keycloakInfo = {
  version: {
    installed: '26.3.0',
    stateType: 'up-to-date',
    latest: '26.3.0',
  },
  creationDate: '2025-06-15T10:30:00Z',
  openGrafanaLink: 'https://grafana.example.com',
  monthlyActiveUsers: 1234,
  linkedServices: [
    {
      type: 'app',
      name: 'Java',
      logoUrl: getAssetUrl('/logos/java-jar.svg'),
      link: 'https://example.com/app',
    },
    {
      type: 'addon',
      name: 'PostgreSQL add-on',
      logoUrl: getAssetUrl('/logos/pgsql.svg'),
      link: 'https://example.com/addon',
    },
    {
      type: 'addon',
      name: 'FS Bucket add-on',
      logoUrl: getAssetUrl('/logos/fsbucket.svg'),
      link: 'https://example.com/addon',
    },
  ],
}

/** @type {AddonInfoStateBaseProperties} */
export const otoroshiInfo = {
  version: {
    installed: '17.4.0',
    stateType: 'up-to-date',
    latest: '17.4.0',
  },
  creationDate: '2025-06-15T10:30:00Z',
  openGrafanaLink: 'https://grafana.example.com',
  openScalabilityLink: 'https://scalability.example.com',
  linkedServices: [
    {
      type: 'app',
      name: 'Java',
      logoUrl: getAssetUrl('/logos/java-jar.svg'),
      link: 'https://example.com/app',
    },
    {
      type: 'addon',
      name: 'Redis add-on',
      logoUrl: getAssetUrl('/logos/redis.svg'),
      link: 'https://example.com/addon',
    },
  ],
}

/** @type {AddonInfoStateBaseProperties} */
export const otoroshiWithOptionalAddonsInfo = {
  ...otoroshiInfo,
  linkedServices: [
    ...otoroshiInfo.linkedServices,
    {
      type: 'addon',
      name: 'Cellar',
      logoUrl: getAssetUrl('/logos/cellar.svg'),
      link: 'https://example.com/addon',
    },
    {
      type: 'addon',
      name: 'Pulsar',
      logoUrl: getAssetUrl('/logos/pulsar.svg'),
      link: 'https://example.com/addon',
    },
  ],
};

/** @type {AddonInfoStateBaseProperties} */
export const materiaInfo = {
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const jenkinsInfo = {
  version: {
    installed: '2.516.2',
    stateType: 'up-to-date',
    latest: '2.516.2',
  },
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'XXS',
    },
    {
      code: 'cpu',
      type: 'number',
      value: '2',
    },
    {
      code: 'memory',
      type: 'bytes',
      value: '4294967296',
    },
    {
      code: 'disk-size',
      type: 'bytes',
      value: '42949672960',
    },
  ],
  encryption: true,
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const elasticInfo = {
  version: {
    installed: '9.1.2',
    stateType: 'up-to-date',
    latest: '9.1.2',
  },
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'M',
    },
    {
      code: 'cpu',
      type: 'number',
      value: '2',
    },
    {
      code: 'memory',
      type: 'bytes',
      value: '4294967296',
    },
    {
      code: 'disk-size',
      type: 'bytes',
      value: '128849018880',
    },
  ],
  encryption: true,
  creationDate: '2025-06-15T10:30:00Z',
  openGrafanaLink: 'https://grafana.example.com',
  linkedServices: [
    {
      type: 'app',
      name: 'APM',
      logoUrl: getAssetUrl('/logos/elasticsearch-apm.svg'),
      link: 'https://example.com/addon',
    },
    {
      type: 'app',
      name: 'Kibana',
      logoUrl: getAssetUrl('/logos/elasticsearch-kibana.svg'),
      link: 'https://example.com/app',
    },
  ],
}

/** @type {AddonInfoStateBaseProperties} */
export const pulsarInfo = {
  version: {
    installed: '4.0.6',
    stateType: 'up-to-date',
    latest: '4.0.6',
  },
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const cellarInfo = {
  creationDate: '2025-08-06T15:03:00Z',
  totalContent: {
    buckets: 12,
    objects: 97332478,
  },
  traffic: {
    inbound: 10737418240,
    outbound: 5368709120,
  },
  usedSpaces: {
    size: 549755813888,
  },
}

/** @type {AddonInfoStateBaseProperties} */
export const fsBucketInfo = {
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'Basic',
    },
    {
      code: 'mounts',
      type: 'string',
      value: 'Unlimited',
    },
  ],
  creationDate: '2025-08-06T15:03:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const configInfo = {
  creationDate: '2025-06-15T10:30:00Z',
}

export const mailpaceInfo = {
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const mysqlInfo = {
  version: {
    installed: '8.0.44',
    stateType: 'up-to-date',
    latest: '8.0.44',
  },
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'XXS_SML',
    },
    {
      code: 'cpu',
      type: 'number',
      value: '1',
    },
    {
      code: 'memory',
      type: 'bytes',
      value: '536870912',
    },
    {
      code: 'connection-limit',
      type: 'number',
      value: '15',
    },
    {
      code: 'max-db-size',
      type: 'bytes',
      value: '536870912',
    },
  ],
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const postgresqlInfo = {
  version: {
    installed: '17.6',
    stateType: 'up-to-date',
    latest: '17.6',
  },
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'XXS_SML',
    },
    {
      code: 'cpu',
      type: 'number',
      value: '1',
    },
    {
      code: 'memory',
      type: 'bytes',
      value: '536870912',
    },
    {
      code: 'connection-limit',
      type: 'number',
      value: '45',
    },
    {
      code: 'max-db-size',
      type: 'bytes',
      value: '1073741824',
    },
  ],
  encryption: true,
  creationDate: '2025-06-15T10:30:00Z',
  replicationRole: 'Primary',
}

/** @type {AddonInfoStateBaseProperties} */
export const redisInfo = {
  version: {
    installed: '8.2.1',
    stateType: 'up-to-date',
    latest: '8.2.1',
  },
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'S',
    },
    {
      code: 'cpu',
      type: 'number',
      value: '1',
    },
    {
      code: 'disk-size',
      type: 'bytes',
      value: '134217728',
    },
    {
      code: 'connection-limit',
      type: 'number',
      value: '100',
    },
    {
      code: 'databases',
      type: 'number',
      value: '1',
    },
  ],
  encryption: true,
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const mongodbInfo = {
  version: {
    installed: '8.0',
    stateType: 'up-to-date',
    latest: '8.0',
  },
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'S',
    },
    {
      code: 'cpu',
      type: 'number',
      value: '2',
    },
    {
      code: 'memory',
      type: 'bytes',
      value: '2147483648',
    },
    {
      code: 'max-db-size',
      type: 'bytes',
      value: '16106127360',
    },
  ],
  encryption: true,
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const azimuttInfo = {
  specifications: [
    {
      code: 'plan',
      type: 'string',
      value: 'BASIC',
    },
    {
      code: 'users',
      type: 'number',
      value: '1',
    },
    {
      code: 'data-exploration',
      type: 'boolean',
      value: 'true',
    },
    {
      code: 'db-analysis',
      type: 'string',
      value: 'PREVIEW',
    },
  ],
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const kubernetesInfo = {
  version: {
    installed: '1.33',
    stateType: 'up-to-date',
    latest: '1.33',
  },
  creationDate: '2025-06-15T10:30:00Z',
}

/** @type {AddonInfoStateBaseProperties} */
export const networkGroupInfo = {
  description: 'Internal network for staging environment - connects API services, databases, and caching layer.',
  subnet: '10.0.0.1/24',
  lastIp: '10.0.0.1/22',
  numberOfMembers: 4,
  numberOfPeers: 16,
}
