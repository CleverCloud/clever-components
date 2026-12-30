---
kind: '🏡 Getting Started'
title: 'Changelog'
---

# Changelog

## [29.1.0](https://github.com/CleverCloud/clever-components/compare/29.0.0...29.1.0) (2026-12-30)


### 🚀 Features

* **cc-communications-dashboard:** init component ([0140151](https://github.com/CleverCloud/clever-components/commit/014015185a6aafd7484d34471ea5529130a0e585))
* **cc-communications-dashboard:** say what each channel is ([b9446f4](https://github.com/CleverCloud/clever-components/commit/b9446f445b215eaf1d5d98502423592bd4f78303))
* **cc-communications-dashboard:** show quotas, usage and campaigns ([038aefb](https://github.com/CleverCloud/clever-components/commit/038aefba97db9f9c6ffb1cec3c15e9551da0b8a7))


### 🐛 Bug Fixes

* **cc-communications-dashboard:** name states and categories, retry the usage ([71f34d9](https://github.com/CleverCloud/clever-components/commit/71f34d9e3faf16063d5c5f46970ef517741a4975))

## [29.0.0](https://github.com/CleverCloud/clever-components/compare/28.1.0...29.0.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* **@clevercloud/client:** the `@clevercloud/client` peer dependency is now `^13.0.1`.
* **cc-addon-info:** Remove cc-addon-info and its AddonInfoState type. Use the product dashboard, or compose cc-info-list and cc-info-row.
* **cc-addon-info:** Remove cc-addon-info.smart-kubernetes.js. Import cc-kubernetes-dashboard.smart.js and use <cc-kubernetes-dashboard> with the same smart context in place of <cc-addon-info smart-mode="kubernetes">. Listen for cc-kubernetes-cluster-was-deleted to refresh the cluster list and navigate away.
* **cc-addon-header:** Remove cc-addon-header.smart-kubernetes.js. Import cc-kubernetes-dashboard.smart.js and use <cc-kubernetes-dashboard> with the same smart context in place of <cc-addon-header smart-mode="kubernetes">.
* **cc-otoroshi-dashboard:** In infoState.version, rename the stateType property to type. Its values do not change. Import the AddonVersionState type from cc-addon-version instead of cc-addon-info.
* **cc-metabase-dashboard:** In infoState.version, rename the stateType property to type. Its values do not change. Import the AddonVersionState type from cc-addon-version instead of cc-addon-info.
* **cc-matomo-dashboard:** In infoState.version, rename the stateType property to type. Its values do not change. Import the AddonVersionState type from cc-addon-version instead of cc-addon-info.
* **cc-keycloak-dashboard:** In infoState.version, rename the stateType property to type. Its values do not change. Import the AddonVersionState type from cc-addon-version instead of cc-addon-info.
* **cc-addon-admin:** the `cc-addon-admin` smart component has been removed, use the dashboard component of each add-on instead. The UI component is still available.
* **cc-config-provider-dashboard:** the following smart components have been removed, use `cc-config-provider-dashboard` instead:
    - `cc-addon-header` with `smart-mode="config-provider"`
    - `cc-env-var-form` with `context="config-provider"`
* **cc-postgresql-dashboard:** the following smart components have been removed, use `cc-postgresql-dashboard` instead:
    - `cc-addon-header` with `smart-mode="postgresql"`
    - `cc-addon-info` with `smart-mode="postgresql"`
* **cc-fs-bucket-dashboard:** the following smart components have been removed, use `cc-fs-bucket-dashboard` instead:
    - `cc-addon-header` with `smart-mode="fs-bucket"`
    - `cc-addon-info` with `smart-mode="fs-bucket"`
* **cc-elasticsearch-dashboard:** the following smart components have been removed, use `cc-elasticsearch-dashboard` instead:
    - `cc-addon-header` with `smart-mode="elastic"`
    - `cc-addon-info` with `smart-mode="elastic"`
    - `cc-addon-credentials` with `smart-mode="elastic"`
* **cc-cellar-dashboard:** the following smart components have been removed, use `cc-cellar-dashboard` instead:
    - `cc-addon-header` with `smart-mode="cellar"`
    - `cc-addon-info` with `smart-mode="cellar"`
    - `cc-addon-credentials` with `smart-mode="cellar"`
* **cc-materia-kv-dashboard:** the following smart components have been removed, use `cc-materia-kv-dashboard` instead:
    - `cc-addon-header` with `smart-mode="materia-kv"`
    - `cc-addon-info` with `smart-mode="materia-kv"`
    - `cc-addon-credentials` with `smart-mode="materia-kv"`
* **cc-pulsar-dashboard:** the following smart components have been removed, use `cc-pulsar-dashboard` instead:
    - `cc-addon-header` with `smart-mode="pulsar"`
    - `cc-addon-info` with `smart-mode="pulsar"`
    - `cc-addon-credentials` with `smart-mode="pulsar"`
* **cc-redis-dashboard:** the following smart components have been removed, use `cc-redis-dashboard` instead:
    - `cc-addon-header` with `smart-mode="redis"`
    - `cc-addon-info` with `smart-mode="redis"`
* **cc-mongodb-dashboard:** the following smart components have been removed, use `cc-mongodb-dashboard` instead:
    - `cc-addon-header` with `smart-mode="mongodb"`
    - `cc-addon-info` with `smart-mode="mongodb"`
* **cc-mysql-dashboard:** the following smart components have been removed, use `cc-mysql-dashboard` instead:
    - `cc-addon-header` with `smart-mode="mysql"`
    - `cc-addon-info` with `smart-mode="mysql"`
* **cc-jenkins-dashboard:** the following smart components have been removed, use `cc-jenkins-dashboard` instead:
    - `cc-addon-header` with `smart-mode="jenkins"`
    - `cc-addon-info` with `smart-mode="jenkins"`
* **cc-kms-dashboard:** the following smart components have been removed, use `cc-kms-dashboard` instead:
    - `cc-addon-header` with `smart-mode="kms"`
    - `cc-addon-info` with `smart-mode="kms"`
* **cc-matomo-dashboard:** the following smart components have been removed, use `cc-matomo-dashboard` instead:
    - `cc-addon-header` with `smart-mode="matomo"`
    - `cc-addon-info` with `smart-mode="matomo"`
* **cc-metabase-dashboard:** the following smart components have been removed, use `cc-metabase-dashboard` instead:
    - `cc-addon-header` with `smart-mode="metabase"`
    - `cc-addon-info` with `smart-mode="metabase"`
* **cc-otoroshi-dashboard:** the following smart components have been removed, use `cc-otoroshi-dashboard` instead:
    - `cc-addon-header` with `smart-mode="otoroshi"`
    - `cc-addon-info` with `smart-mode="otoroshi"`
    - `cc-addon-credentials` with `smart-mode="otoroshi"`
* **cc-keycloak-dashboard:** the following smart components have been removed, use `cc-keycloak-dashboard` instead:
    - `cc-addon-header` with `smart-mode="keycloak"`
    - `cc-addon-info` with `smart-mode="keycloak"`
    - `cc-addon-credentials` with `smart-mode="keycloak"`

### 🚀 Features

* **@clevercloud/client:** upgrade peer dep to `13.0.1` ([f2fabc8](https://github.com/CleverCloud/clever-components/commit/f2fabc8b3c0c05833dc4059805968ad2bd3bef7a))
* **cc-addon-version:** init component ([397f685](https://github.com/CleverCloud/clever-components/commit/397f68562b5cac8472b284f8552a50734004bbf2))
* **cc-cellar-dashboard:** group all add-on blocks into one component ([fa366c2](https://github.com/CleverCloud/clever-components/commit/fa366c2f1687309860ed2152ed292c243710c335))
* **cc-config-provider-dashboard:** group all add-on blocks into one component ([ac6c40a](https://github.com/CleverCloud/clever-components/commit/ac6c40aeb42e8523a2606136dd5ac0cfd3e00422))
* **cc-elasticsearch-dashboard:** group all add-on blocks into one component ([76a0e03](https://github.com/CleverCloud/clever-components/commit/76a0e0323134091905e6aa9e4ebe29cb7e9e5111))
* **cc-fs-bucket-dashboard:** group all add-on blocks into one component ([a23d0b1](https://github.com/CleverCloud/clever-components/commit/a23d0b1ee30712ab7805a54be00003e7725cdbc6))
* **cc-info-list:** init component ([b4fc224](https://github.com/CleverCloud/clever-components/commit/b4fc2240de4de97395cb06ec41f08826d1c28a63))
* **cc-info-row:** add `--cc-info-row-align` to change the vertical alignment ([a01bf72](https://github.com/CleverCloud/clever-components/commit/a01bf72bf16ade7dbe62ec961d579ad7411e2fa2))
* **cc-info-row:** init component ([a35c27c](https://github.com/CleverCloud/clever-components/commit/a35c27c745bf8e8010223ad4c5c280e54d89307a))
* **cc-jenkins-dashboard:** group all add-on blocks into one component ([c025365](https://github.com/CleverCloud/clever-components/commit/c0253650d90c0d4d524761b29f547f16c6a6138c))
* **cc-keycloak-dashboard:** group all add-on blocks into one component ([68d79d9](https://github.com/CleverCloud/clever-components/commit/68d79d94315e3e1feb75ec39451c42b7a3ec973e))
* **cc-kms-dashboard:** group all add-on blocks into one component ([2d677ae](https://github.com/CleverCloud/clever-components/commit/2d677aea1f239e5a9a73a12dc88af20648b11baa))
* **cc-kubernetes-dashboard:** init component ([e262acc](https://github.com/CleverCloud/clever-components/commit/e262accd0d985ed0e160cd0a56c5b2e95d8cf625))
* **cc-materia-kv-dashboard:** group all add-on blocks into one component ([ce53ebe](https://github.com/CleverCloud/clever-components/commit/ce53ebefb1d19b75008008bf3770ba8893466a62))
* **cc-materia-ts-dashboard:** init component ([5abfb2e](https://github.com/CleverCloud/clever-components/commit/5abfb2ed540370e6f62c67e85112fd1083b8d686))
* **cc-materia-ts-token-list:** init component ([617cbe6](https://github.com/CleverCloud/clever-components/commit/617cbe60a83cf29e4eb2591ef4443a236dbfaa3e))
* **cc-matomo-dashboard:** group all add-on blocks into one component ([87f61ed](https://github.com/CleverCloud/clever-components/commit/87f61ed050555c24e2025205ffeeda9f5d54423f))
* **cc-metabase-dashboard:** group all add-on blocks into one component ([714ab9a](https://github.com/CleverCloud/clever-components/commit/714ab9aae566fa73b7f38168236c336f3ff06660))
* **cc-mongodb-dashboard:** group all add-on blocks into one component ([a8c6a0f](https://github.com/CleverCloud/clever-components/commit/a8c6a0f3f961d5ced880ed595136b285312de4da))
* **cc-mysql-dashboard:** group all add-on blocks into one component ([64a0ab7](https://github.com/CleverCloud/clever-components/commit/64a0ab7b5d6049823d440a6884be5073022c506c))
* **cc-otoroshi-dashboard:** group all add-on blocks into one component ([fd98920](https://github.com/CleverCloud/clever-components/commit/fd989205a2e3575bc09c09c1cb5245e93367f8f9))
* **cc-postgresql-dashboard:** group all add-on blocks into one component ([259b4d7](https://github.com/CleverCloud/clever-components/commit/259b4d7e2a7e7229f3d186107339f87af69c66e7))
* **cc-product-feature-list:** init component ([dfd317c](https://github.com/CleverCloud/clever-components/commit/dfd317ca25ea64c42137553d6e46effc063de9d1))
* **cc-product-feature-value:** init component ([d9b7287](https://github.com/CleverCloud/clever-components/commit/d9b7287268749ae87c81a34dbd7068967638175e))
* **cc-pulsar-dashboard:** group all add-on blocks into one component ([7538b66](https://github.com/CleverCloud/clever-components/commit/7538b663d53fa8e38ed9f94a869420544e45487c))
* **cc-redis-dashboard:** group all add-on blocks into one component ([5f05503](https://github.com/CleverCloud/clever-components/commit/5f05503e6ce2d2286941675af45421f5608d4350))


### 🐛 Bug Fixes

* **cc-addon-admin:** keep user input when an update fails ([c2a72fc](https://github.com/CleverCloud/clever-components/commit/c2a72fc2b8733434262fe9d21e715110517ba371))
* **cc-env-var-form:** keep unsaved variables when saving fails ([f64b7c7](https://github.com/CleverCloud/clever-components/commit/f64b7c734e4c93cb16d526a85d371f9e91074268))
* **cc-keycloak-dashboard:** hide monthly active users when the API does not provide them ([ce52979](https://github.com/CleverCloud/clever-components/commit/ce52979960ca667642ea75f7458572d410e1e0fb))


### 🛠 Code Refactoring

* **cc-addon-admin:** remove the smart component ([f267585](https://github.com/CleverCloud/clever-components/commit/f26758513a3ccff7177e4fd3eb1d0e4e9276c107))
* **cc-addon-header:** remove the Kubernetes smart component ([bc0227a](https://github.com/CleverCloud/clever-components/commit/bc0227a4d2414384821573c8dbe0938b3219a7b2))
* **cc-addon-info:** remove component ([8a7a8b5](https://github.com/CleverCloud/clever-components/commit/8a7a8b5973ac028ae0a6cf19a4cfb0aa8e20b0c4))
* **cc-addon-info:** remove the Kubernetes smart component ([bcc2d8d](https://github.com/CleverCloud/clever-components/commit/bcc2d8d89bdee9b7e02316ef963f76fa2a64cf14))
* **cc-keycloak-dashboard:** replace cc-addon-info with composable dashboard rows ([89f7117](https://github.com/CleverCloud/clever-components/commit/89f711781c627ea7ded10dcb0cf4c426aa2ba4cd))
* **cc-matomo-dashboard:** replace cc-addon-info with composable dashboard rows ([260938c](https://github.com/CleverCloud/clever-components/commit/260938c3ea4be770f6399aa80a29959838469731))
* **cc-metabase-dashboard:** replace cc-addon-info with composable dashboard rows ([3ea69bb](https://github.com/CleverCloud/clever-components/commit/3ea69bbb59c515baabb9e1ca669e79acf159fd8d))
* **cc-otoroshi-dashboard:** replace cc-addon-info with composable dashboard rows ([fd8d451](https://github.com/CleverCloud/clever-components/commit/fd8d4510d87880d047e2817b40a5147c372e66b5))

## [28.1.0](https://github.com/CleverCloud/clever-components/compare/28.0.1...28.1.0) (2026-12-17)


### 🚀 Features

* **cc-addon-header.smart-fs-bucket:** init ([9a96dfd](https://github.com/CleverCloud/clever-components/commit/9a96dfd82d7baed936ae421fd18f3da63b2b2dae))
* **cc-addon-header.smart-kms:** init ([ee3f64f](https://github.com/CleverCloud/clever-components/commit/ee3f64f8e91fc30f3045604d3f2b689da3d9c76e))
* **cc-addon-header.smart-mongodb:** init ([6fd08d7](https://github.com/CleverCloud/clever-components/commit/6fd08d7c8a6732a32655a894dc069e7363623527))
* **cc-addon-header.smart-mysql:** init ([e81470c](https://github.com/CleverCloud/clever-components/commit/e81470c4313c9a1dc46f70e44f1aecfa4977458d))
* **cc-addon-header.smart-postgresql:** init ([34719bb](https://github.com/CleverCloud/clever-components/commit/34719bb129f78ea3ebb0c7fcd6e5e120a090b08b))
* **cc-addon-header.smart-redis:** init ([127117f](https://github.com/CleverCloud/clever-components/commit/127117fe95815769edbb719d6becc9510c56500a))
* **cc-addon-info.smart-fs-bucket:** init ([8259bd0](https://github.com/CleverCloud/clever-components/commit/8259bd0e535fc9eff752bd3c1f8ab1a73c998c1f))
* **cc-addon-info.smart-kms:** init ([34930b3](https://github.com/CleverCloud/clever-components/commit/34930b33be2d5c22bb84e5caf316a3a2fd0c52e0))
* **cc-addon-info.smart-mongodb:** init ([c97a402](https://github.com/CleverCloud/clever-components/commit/c97a4029097ddedc6e8af2b03ee525bd306885a9))
* **cc-addon-info.smart-mysql:** init ([3378d7e](https://github.com/CleverCloud/clever-components/commit/3378d7eb0d1697aa0458f801d95a853c1d67eeae))
* **cc-addon-info.smart-postgresql:** init ([bc14002](https://github.com/CleverCloud/clever-components/commit/bc140024bfff2da06fa3e40d5b17882d0cd1350b))
* **cc-addon-info.smart-redis:** init ([f2c423a](https://github.com/CleverCloud/clever-components/commit/f2c423aeff50aff03aefd2af14022759b5535bc2))

## [28.0.1](https://github.com/CleverCloud/clever-components/compare/28.0.0...28.0.1) (2026-12-16)


### 🐛 Bug Fixes

* **cc-addon-header:** handle the updating, redeploying and reconciling kubernetes statuses ([0cc892b](https://github.com/CleverCloud/clever-components/commit/0cc892b6f2997f00dfcb6a831c0b754ddd1b3fb3))

## [28.0.0](https://github.com/CleverCloud/clever-components/compare/27.0.0...28.0.0) (2026-12-10)


### ⚠ BREAKING CHANGES

* **@clevercloud/client:** version `12.6.14` of `@clevercloud/client` parses the logs streams with much less garbage: it reads each chunk of an event stream at once, and builds the debug data of a message only when debug is on. The logs smart components rely on it to stream and load many logs without freezing the page, in Firefox above all: at 5,000 logs/s, its minor garbage collections go from 94 to 11 ms per second.

### 🚀 Features

* **@clevercloud/client:** upgrade peer dep to `12.6.14` ([9be1a19](https://github.com/CleverCloud/clever-components/commit/9be1a192cc62285985f2a34118fbeb11f9d145a0))
* **cc-addon-header:** add an `actions` slot ([a63503d](https://github.com/CleverCloud/clever-components/commit/a63503df3ff63053d4ee2a6e880b68c807f6bc12))
* **cc-order-summary:** register the component as cc-order-summary ([e435fb6](https://github.com/CleverCloud/clever-components/commit/e435fb6cbdc8a0245cd084b6ab04e812589f725b)), closes [#899](https://github.com/CleverCloud/clever-components/issues/899) [#1919](https://github.com/CleverCloud/clever-components/issues/1919)
* **cc-pricing-product-consumption, cc-pricing-estimation:** support Materia TS ([da44138](https://github.com/CleverCloud/clever-components/commit/da44138cb8487c7617ec8f34afb2a084e61e7b79))
* **cc-virtualizer:** add a virtualized list component ([c46963f](https://github.com/CleverCloud/clever-components/commit/c46963f70bc2902a205446902042f280445cf155))


### 🐛 Bug Fixes

* **cc-logs:** keep the dragged log when the first logs are removed ([7aee772](https://github.com/CleverCloud/clever-components/commit/7aee772067db7f8072d090a4a8fc034e609f94ce))
* **cc-logs:** keep the focus when given an equal filter ([cf56441](https://github.com/CleverCloud/clever-components/commit/cf564416567bbd409e7e7c57ab410bcf9c674f8a))
* **cc-logs:** keep the focused log at the edge of the view with the arrow keys ([8f6a114](https://github.com/CleverCloud/clever-components/commit/8f6a114097455838cd86c48e35fac59ef389631d))
* **cc-logs:** move by one log per arrow key press ([5d65b45](https://github.com/CleverCloud/clever-components/commit/5d65b455757f6c2c9e627c6d4b215869f688c732))
* **cc-product-card:** align descriptions in a row of cards ([028c860](https://github.com/CleverCloud/clever-components/commit/028c860867e4613b227fe7b513defbb7899bf5fc)), closes [#1920](https://github.com/CleverCloud/clever-components/issues/1920)


### 💪 Performance Improvements

* **cc-logs-app-access:** share the metadata objects of the logs ([66c9673](https://github.com/CleverCloud/clever-components/commit/66c9673b0ce8eb88f2d4a32ba73e7f54c2dea162))
* **cc-logs-app-runtime, cc-logs-addon-runtime, cc-logs-app-access:** cap history at 20k logs/s ([21a6f70](https://github.com/CleverCloud/clever-components/commit/21a6f702c0aa8ffb02d4cf31b5e6b85acc42c1a6))
* **cc-logs-app-runtime, cc-logs-addon-runtime, cc-logs-app-access:** flush the logs every 50 ms ([2cc61dc](https://github.com/CleverCloud/clever-components/commit/2cc61dcd9f370ba50dfb2f9e50afa58da0f667c2))
* **cc-logs-app-runtime, cc-logs-addon-runtime:** share the metadata array of the logs ([d882021](https://github.com/CleverCloud/clever-components/commit/d88202166f4f16f1104d8447d64185495b722974))
* **cc-logs-app-runtime:** convert the logs without a promise per log ([51afb40](https://github.com/CleverCloud/clever-components/commit/51afb4092b96cafee56ed4d86786892cd70434ae))
* **cc-logs:** accept a timestamp as the date of a log ([03d0735](https://github.com/CleverCloud/clever-components/commit/03d0735654988443cf01cfae320f38c86cd2406d))
* **cc-logs:** format the date of the logs once per second ([e0aa153](https://github.com/CleverCloud/clever-components/commit/e0aa153148cb868c39b3a7afb47991c150cfbb8a))
* **cc-logs:** keep a single array of logs while no filter applies ([9cf7192](https://github.com/CleverCloud/clever-components/commit/9cf7192ec7f72cf9ec7f52c6b6d1ef079ae9c7ed))
* **cc-logs:** render the logs with cc-virtualizer ([b8c7fa7](https://github.com/CleverCloud/clever-components/commit/b8c7fa7de02190b04a29fd0fe79b1f4bbd9f2704))
* **cc-logs:** tell the logs apart by identity, not by id ([a80e3cd](https://github.com/CleverCloud/clever-components/commit/a80e3cd019606008fa672ec9e2413cfc1b35caef))


### ↩ Reverts

* **bench:** drop the browser benchmarks of cc-virtualizer and cc-logs ([2164241](https://github.com/CleverCloud/clever-components/commit/21642413f9a4f72e103881c61fed37c4e34acaf3))

## [27.0.0](https://github.com/CleverCloud/clever-components/compare/26.11.0...27.0.0) (2026-12-01)


### ⚠ BREAKING CHANGES

* **@clevercloud/client:** version `12.6.13` of `@clevercloud/client` contains changes essential for the `cc-addon-header` and `cc-addon-info` smart components of following products:
    - Matomo (the client exposes new commands to allow updating the version),
    - Keycloak (the client now exposes the `monthlyActiveUsers` field),
    - Otoroshi (the client now exposes other linked services like Cellar)

### 🚀 Features

* **@clevercloud/client:** upgrade peer dep to `12.6.13` ([6fd1ca9](https://github.com/CleverCloud/clever-components/commit/6fd1ca917ccaffb188731aa6a16b9b2737cc2cf1))
* **cc-addon-info.smart-keycloak:** show `monthlyActiveUsers` ([7102137](https://github.com/CleverCloud/clever-components/commit/710213796a7885160a3cc0b808fa9229b9149aea)), closes [#1902](https://github.com/CleverCloud/clever-components/issues/1902)
* **cc-addon-info.smart-matomo:** support updating version ([6d01df6](https://github.com/CleverCloud/clever-components/commit/6d01df683dde69fe163ac5b5f5ac9ede7ad3f2f2)), closes [#1904](https://github.com/CleverCloud/clever-components/issues/1904)
* **cc-addon-info.smart-otoroshi:** add other possible add-ons to the list of linked services ([ac1099a](https://github.com/CleverCloud/clever-components/commit/ac1099a8040c61b7d8fe182e38aa19323ac22741)), closes [#1903](https://github.com/CleverCloud/clever-components/issues/1903)
* **cc-addon-info:** add `monthlyActiveUsers` field ([c517c6b](https://github.com/CleverCloud/clever-components/commit/c517c6b8ec8491c11fc0ad09c6929f1d3a9cb533)), closes [#1902](https://github.com/CleverCloud/clever-components/issues/1902)
* **cc-product-card, cc-product-list:** add badges and an additional text ([3490bed](https://github.com/CleverCloud/clever-components/commit/3490bedc3101753b0b2abf01d1cfa469c7ce31a9))


### 🐛 Bug Fixes

* **cc-logs-addon-runtime:** sanitize the `dateRangeSelection` property ([1c9555a](https://github.com/CleverCloud/clever-components/commit/1c9555ac278463b2daa506ff983ce07247513738)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-logs-addon-runtime:** sanitize the date range selection read from the context ([7b3dd78](https://github.com/CleverCloud/clever-components/commit/7b3dd78a3b96bea32ed173a1de84f4fa3b678f64)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-logs-app-access:** sanitize the `dateRangeSelection` property ([4d0e8c5](https://github.com/CleverCloud/clever-components/commit/4d0e8c52af045aa76e4ef3b5106616bf6e55bd6c)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-logs-app-access:** sanitize the date range selection read from the context ([85b1516](https://github.com/CleverCloud/clever-components/commit/85b151696b3ecabcc1c344ad12c78d239b0987a5)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-logs-app-runtime:** sanitize the `dateRangeSelection` property ([0fe8656](https://github.com/CleverCloud/clever-components/commit/0fe86565b63238ad27422c1159b9893ba50a1214)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-logs-app-runtime:** sanitize the date range selection read from the context ([c96c321](https://github.com/CleverCloud/clever-components/commit/c96c321216df7e5ef09a20ef37e2137c34f795d7)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-logs-date-range-selector:** never apply nor dispatch a malformed selection ([812c685](https://github.com/CleverCloud/clever-components/commit/812c685178d4df7a633c10275b81d68ac1ce87d9)), closes [#1911](https://github.com/CleverCloud/clever-components/issues/1911)
* **cc-picker, cc-product-list, cc-range-selector, cc-zone-picker:** anchor hidden inputs ([6ec4631](https://github.com/CleverCloud/clever-components/commit/6ec46316081c32ffa35f44f83fa68ed2c0391f75)), closes [#1858](https://github.com/CleverCloud/clever-components/issues/1858)
* **cc-picker, cc-range-selector:** drop the pointer cursor on the legend ([023feb6](https://github.com/CleverCloud/clever-components/commit/023feb65ad19d494327d4e9a24ac2c5929afed8d)), closes [#1901](https://github.com/CleverCloud/clever-components/issues/1901)
* **cc-token-api-list:** add message for non GitHub accounts with no passwords ([e24eb5e](https://github.com/CleverCloud/clever-components/commit/e24eb5ea2ae0370c0b665f5b81ac3bd115319485)), closes [#1905](https://github.com/CleverCloud/clever-components/issues/1905)

## [26.11.0](https://github.com/CleverCloud/clever-components/compare/26.10.1...26.11.0) (2026-11-25)


### 🚀 Features

* **cc-clipboard:** add a `secret` property to prevent exposing the value in the button title ([0afd9ce](https://github.com/CleverCloud/clever-components/commit/0afd9ce135ec7df7eb5fc361722355d1d38e7624))
* **cc-search-bar:** filter items by tag with `tag:&lt;tag&gt;` ([45e0244](https://github.com/CleverCloud/clever-components/commit/45e02443bdeecc7ea50b7f27fa35d6db3c5ee427))
* **filter-sections:** add a `tag:` keyword matched against the items' raw tags ([bc372e4](https://github.com/CleverCloud/clever-components/commit/bc372e42d1410927202c2ec350fcdbe501c1e713))


### 🐛 Bug Fixes

* **cc-addon-header:** allow base properties in the loading state type ([9363719](https://github.com/CleverCloud/clever-components/commit/9363719e0ec7c766d602b6d0d157120845c8bcaf)), closes [#1614](https://github.com/CleverCloud/clever-components/issues/1614)
* **cc-input-text:** do not expose the secret value in the clipboard button title ([f80bee5](https://github.com/CleverCloud/clever-components/commit/f80bee57d44e6cb485d713ea0ade929fade4b91d)), closes [#1514](https://github.com/CleverCloud/clever-components/issues/1514)
* **cc-link:** do not treat `mailto:` and `tel:` links as opening a new window ([c343de3](https://github.com/CleverCloud/clever-components/commit/c343de354e3eb62b53dd6a23802336fa48c4b5f6)), closes [#1460](https://github.com/CleverCloud/clever-components/issues/1460)
* **cc-logs-loading-progress:** make the pause/resume button name more explicit ([efc9219](https://github.com/CleverCloud/clever-components/commit/efc9219142dd42b72cf8597b2e925377ec99141f)), closes [#1035](https://github.com/CleverCloud/clever-components/issues/1035)
* **cc-map:** use dedicated types matching the actual points API ([ca5bf1f](https://github.com/CleverCloud/clever-components/commit/ca5bf1fa7efabf9def6323047a68f761c6f8a4ec)), closes [#1512](https://github.com/CleverCloud/clever-components/issues/1512)
* **cc-product-card:** keep a multi-word status badge on one line ([d6dd7eb](https://github.com/CleverCloud/clever-components/commit/d6dd7eb3a6a6129c0c5a910b5d2fd77f405f3768))
* **cc-toggle:** wrap instead of overflowing when the available width is reduced ([6a99cca](https://github.com/CleverCloud/clever-components/commit/6a99cca0f70544716a99fad08e31f074873d532e)), closes [#1497](https://github.com/CleverCloud/clever-components/issues/1497)

## [26.10.1](https://github.com/CleverCloud/clever-components/compare/26.10.0...26.10.1) (2026-11-05)


### 🐛 Bug Fixes

* **cc-dialog:** fall back to light dismiss without native closedby support ([8f7ff57](https://github.com/CleverCloud/clever-components/commit/8f7ff57220feaea1fc385f8aa8abb8a4a66fcdc4)), closes [#1882](https://github.com/CleverCloud/clever-components/issues/1882)
* **cc-dialog:** ignore escape when closed-by is none without native support ([ea8cc89](https://github.com/CleverCloud/clever-components/commit/ea8cc89a68c6814531f8e93a174a9b499073c4b6)), closes [#1882](https://github.com/CleverCloud/clever-components/issues/1882)

## [26.10.0](https://github.com/CleverCloud/clever-components/compare/26.9.1...26.10.0) (2026-11-04)


### 🚀 Features

* **cc-product-card:** make the name font-size customisable ([3fbaae6](https://github.com/CleverCloud/clever-components/commit/3fbaae6e631bd634e251fc4ddca8183098272c94))
* **cc-zone-picker:** make the option name font-size customisable ([c3ecde3](https://github.com/CleverCloud/clever-components/commit/c3ecde3ee3e5f416f54467dc67f6f860b8b99461))

## [26.9.1](https://github.com/CleverCloud/clever-components/compare/26.9.0...26.9.1) (2026-11-03)


### 🐛 Bug Fixes

* **cc-pricing-product-consumption:** make the layout fluid and able to leave the wide mode ([010eeb2](https://github.com/CleverCloud/clever-components/commit/010eeb2916b60c509b7b01cc17ade96007adfa6b)), closes [#1855](https://github.com/CleverCloud/clever-components/issues/1855)
* **cc-product-card:** do not reserve space for a missing icon ([7062b92](https://github.com/CleverCloud/clever-components/commit/7062b92b174644c4c5c314e9d55629b752e798dc))
* **cc-product-list:** do not turn an undefined iconUrl into an empty attribute ([0130062](https://github.com/CleverCloud/clever-components/commit/013006295ea5d5a67d3b2cb1bf21fff7f20d2a1e)), closes [#1866](https://github.com/CleverCloud/clever-components/issues/1866)
* **cdn:** resolve `@clevercloud/client` imports properly ([60b5dcf](https://github.com/CleverCloud/clever-components/commit/60b5dcfec0123c25b520bd248ca97ec5c363dbea)), closes [#1875](https://github.com/CleverCloud/clever-components/issues/1875)
* **deps:** make @clevercloud/client a peer dependency ([8effd41](https://github.com/CleverCloud/clever-components/commit/8effd410da455e711766e1e4de101a1583508783)), closes [#1871](https://github.com/CleverCloud/clever-components/issues/1871)

## [26.9.0](https://github.com/CleverCloud/clever-components/compare/26.8.0...26.9.0) (2026-10-28)


### 🚀 Features

* **cc-invoice-list:** add an `invoicePdfUrlPattern` smart param ([4e916ee](https://github.com/CleverCloud/clever-components/commit/4e916eef915ff9f8a7cac14f3247c925a238f77f))
* **cc-invoice-table:** allow PDF link from same-origin URL ([057e82e](https://github.com/CleverCloud/clever-components/commit/057e82eb272172988ed4d59442fc718e71c1a55a))
* **cc-invoice, cc-invoice-list:** stop falling back to the API for PDF links ([c599150](https://github.com/CleverCloud/clever-components/commit/c599150667d9f9e8675929ef827ffb02d31770c9))
* **cc-invoice:** add an `invoicePdfUrlPattern` smart param ([b0fadc5](https://github.com/CleverCloud/clever-components/commit/b0fadc5d16fbb0a9f8707b0d35510fce4ad92b38))


### 🐛 Bug Fixes

* **cc-token-api-list:** run the a11y tests of the revoking and deleting stories ([c163713](https://github.com/CleverCloud/clever-components/commit/c1637138de03a5ef1171fcc191a35f03b194129a))

## [26.8.0](https://github.com/CleverCloud/clever-components/compare/26.7.0...26.8.0) (2026-10-22)


### 🚀 Features

* **cc-logs-*:** show `retrying` status ([71e23ef](https://github.com/CleverCloud/clever-components/commit/71e23ef249f45ed39bfdadfecb0929fae2388798))

## [26.7.0](https://github.com/CleverCloud/clever-components/compare/26.6.0...26.7.0) (2026-10-21)


### 🚀 Features

* **utils:** add URL safety helpers ([b6bfbb0](https://github.com/CleverCloud/clever-components/commit/b6bfbb08264b69600710287dd4a4ac3df61f3845))


### 🐛 Bug Fixes

* **cc-link:** only allow safe URL schemes ([540c36f](https://github.com/CleverCloud/clever-components/commit/540c36feee08ca6d6cbbeef8ddad8cfa18869a41))
* **cc-oauth-consumer-form:** only accept http(s) URLs ([9fe45c4](https://github.com/CleverCloud/clever-components/commit/9fe45c4d1025c379d0e3ae9b9c679b0ce342db13))

## [26.6.0](https://github.com/CleverCloud/clever-components/compare/26.5.0...26.6.0) (2026-10-13)


### 🚀 Features

* **lib:** add a cached auth bridge client ([f17633c](https://github.com/CleverCloud/clever-components/commit/f17633c7453aeb76dcec0e3eea2fb66fe61ca510)), closes [#1816](https://github.com/CleverCloud/clever-components/issues/1816)
* **lib:** add the disabled OAuth consumer rights map ([59b9d68](https://github.com/CleverCloud/clever-components/commit/59b9d687ad642d242e0a068e483370ba7e8bb00f)), closes [#1816](https://github.com/CleverCloud/clever-components/issues/1816)
* **lib:** add the isAborted and unlessAborted helpers ([f1473f2](https://github.com/CleverCloud/clever-components/commit/f1473f222a95522b0774577ac50b947f0a252885))


### 🐛 Bug Fixes

* **cc-logs:** keep scrolled-up logs still with wrap-lines ([7c0bd2f](https://github.com/CleverCloud/clever-components/commit/7c0bd2f3cc84ad98de87d3d5fce2665a88c88eba)), closes [#1839](https://github.com/CleverCloud/clever-components/issues/1839)
* **cc-oauth-consumer-form:** grant only the right checked alone ([b757d8d](https://github.com/CleverCloud/clever-components/commit/b757d8dd45a611f0449bf363c2e807ece9fed3b1)), closes [#1842](https://github.com/CleverCloud/clever-components/issues/1842)
* **cc-oauth-consumer-form:** validate the rights again after a reset ([806df74](https://github.com/CleverCloud/clever-components/commit/806df74366a4fee613fa04ae6c78ee7f6bc97846)), closes [#1844](https://github.com/CleverCloud/clever-components/issues/1844)
* **cc-plan-picker:** dispatch a single `cc-select` per click ([db465f1](https://github.com/CleverCloud/clever-components/commit/db465f112dc5d069a416565b02168af65d327998))
* **cc-plan-picker:** follow `plans` and `value` when one changes alone ([c9fe538](https://github.com/CleverCloud/clever-components/commit/c9fe538734a57c493e9fadc2264417750453e73f)), closes [#1847](https://github.com/CleverCloud/clever-components/issues/1847)
* **cem:** resolve type imports coming from package exports ([195bed4](https://github.com/CleverCloud/clever-components/commit/195bed499a9ceb807ab7ccc00bf81b4b46ed009d))
* log errors with console.error ([4fdce0c](https://github.com/CleverCloud/clever-components/commit/4fdce0cbb8fd034563f21e1db2bf768b0b4c12e9))
* **smart:** ignore the errors raised after an abort ([9dcbe8f](https://github.com/CleverCloud/clever-components/commit/9dcbe8fd896991934a89c707aa6d1ca9e4427cbe))

## [26.5.0](https://github.com/CleverCloud/clever-components/compare/26.4.0...26.5.0) (2026-09-23)


### 🚀 Features

* **cc-logs:** allow to set the initial log message filter ([757c976](https://github.com/CleverCloud/clever-components/commit/757c9764f797af4273595bc88224c2ddaf7c626d))
* **cc-picker:** add `hiddenLabel` prop ([755cefe](https://github.com/CleverCloud/clever-components/commit/755cefecb85f75e344fbdea94000f2befe4e7fee)), closes [#1833](https://github.com/CleverCloud/clever-components/issues/1833)
* **cc-product-list:** dispatch cc-product-list-filter-change on filter change ([bf5a759](https://github.com/CleverCloud/clever-components/commit/bf5a7590d467e43419ce03ac603bf16035b705d7))
* **cc-product-list:** filter categories by id ([074a780](https://github.com/CleverCloud/clever-components/commit/074a7801cbdce489132f5f8f513871c6511715cb))
* **cc-range-selector:** add `hiddenLabel` prop ([2db3719](https://github.com/CleverCloud/clever-components/commit/2db3719103ceb881b404181b54cb044fdb5b9b7d)), closes [#1833](https://github.com/CleverCloud/clever-components/issues/1833)


### 🐛 Bug Fixes

* **cc-logs:** do not fire message filter change event when filter is already empty ([46d983d](https://github.com/CleverCloud/clever-components/commit/46d983d57abb198a57d0a86f50fe04828e6a3f67))
* **cc-picker:** select the option by its position instead of the radio value ([4eb206a](https://github.com/CleverCloud/clever-components/commit/4eb206a17877b41f6350d5df1afc35bf0b4b4ec6)), closes [#1831](https://github.com/CleverCloud/clever-components/issues/1831)
* **cc-product-list:** build category radio ids from their position ([4631ab3](https://github.com/CleverCloud/clever-components/commit/4631ab38be4148fc423e52c710a6dd4a738557e2))
* **cc-product-list:** check the radio of the applied category ([dd93adf](https://github.com/CleverCloud/clever-components/commit/dd93adf3677e684ff59cfeed361a7ebe8b671955))
* **cc-product-list:** keep the category filter when products change ([24b2b6d](https://github.com/CleverCloud/clever-components/commit/24b2b6d139a553e696c040ec7e558b467c131738))
* **cc-range-selector-option:** stop clipping the border at the corners ([20588c3](https://github.com/CleverCloud/clever-components/commit/20588c32d3b3f6879dd2f428d5f99aaa14613def))

## [26.4.0](https://github.com/CleverCloud/clever-components/compare/26.3.0...26.4.0) (2026-09-15)


### 🚀 Features

* **cc-order-summary:** allow a title icon and title styling ([ac3ad2d](https://github.com/CleverCloud/clever-components/commit/ac3ad2d6233075a23d17b30bf01312cd75c3a585))
* **cc-order-summary:** move the tags to their own section ([43ee3be](https://github.com/CleverCloud/clever-components/commit/43ee3bee701a1bb5f2d3d2ab028c4797b8bb9f0f))
* **cc-order-summary:** restyle the summary as a sectioned card ([a25e789](https://github.com/CleverCloud/clever-components/commit/a25e78987b0f6f087338e7181d9812bff7eefa78))
* **cc-order-summary:** show the product name beside the logo ([b16f318](https://github.com/CleverCloud/clever-components/commit/b16f31875de9b3affce476f462a07a6a23a4ef0c))
* **cc-order-summary:** split the price out as a dedicated total ([8f3da9c](https://github.com/CleverCloud/clever-components/commit/8f3da9c340ac7ca871153e3461a48c8725396f1e))
* **cc-order-summary:** use a grid layout on wide cards ([bf0698e](https://github.com/CleverCloud/clever-components/commit/bf0698eee8716bae06693e7408bdf783bf10b06c))
* **cc-search-bar:** match items on an optional aliases field ([8978d6d](https://github.com/CleverCloud/clever-components/commit/8978d6dc67507be89232e72168d42cac565592b5))


### 🐛 Bug Fixes

* **cc-logs:** estimate unrendered log lines at their real height ([7065c6a](https://github.com/CleverCloud/clever-components/commit/7065c6a3b9c94d913d63c229947e4c3fac047376)), closes [#1818](https://github.com/CleverCloud/clever-components/issues/1818)
* **cc-logs:** keep the scroll on the same log when older logs are trimmed ([16154b3](https://github.com/CleverCloud/clever-components/commit/16154b361cba25b53bfed5c2d0f45c7eab621157)), closes [#1818](https://github.com/CleverCloud/clever-components/issues/1818)

## [26.3.0](https://github.com/CleverCloud/clever-components/compare/26.2.0...26.3.0) (2026-09-03)


### 🚀 Features

* **cc-orga-member-list:** dispatch cc-orga-member-was-updated after a role change ([b2a3083](https://github.com/CleverCloud/clever-components/commit/b2a3083349f28fe69db906753285bf308b601bd5))
* **cc-orga-member-list:** let consumers deny member management ([12730c8](https://github.com/CleverCloud/clever-components/commit/12730c8e689514f9a242ba3d7e5b30b72a016cf0)), closes [#1807](https://github.com/CleverCloud/clever-components/issues/1807)


### 🐛 Bug Fixes

* **cc-domain-management:** prevent selecting the domain link with triple click ([3129afd](https://github.com/CleverCloud/clever-components/commit/3129afd2edf6d74c73256cefc05511567b9cc8d5))
* **cc-search-bar:** virtually focus the first result so Enter opens it ([20cb9c8](https://github.com/CleverCloud/clever-components/commit/20cb9c889fa20859ff293a698003de7176a09478))
* **cc-zone-input:** separate selection visual from focus outline ([d057fe9](https://github.com/CleverCloud/clever-components/commit/d057fe9b7f8c7d1f86dd531367a774c9be160a2e)), closes [#1810](https://github.com/CleverCloud/clever-components/issues/1810)


### ↩ Reverts

* **cc-domain-management:** drop the de-emphasis of repeated hostnames ([cbfca46](https://github.com/CleverCloud/clever-components/commit/cbfca46adc79aadb5b0d07248b44b48b644e0355))

## [26.2.0](https://github.com/CleverCloud/clever-components/compare/26.1.0...26.2.0) (2026-08-13)


### 🚀 Features

* **cc-domain-management:** de-emphasize repeated hostnames in the domain list ([ba4d683](https://github.com/CleverCloud/clever-components/commit/ba4d683978acfbb7d9f0750b3b2a70352625a3a7))
* **cc-domain-management:** dispatch cc-domain-list-change after add and delete ([0acafb4](https://github.com/CleverCloud/clever-components/commit/0acafb43e3ccdc572f49c6a4c98e106748b0e497))
* **filter-sections:** share the search and sidebar filter grammar ([700d7b0](https://github.com/CleverCloud/clever-components/commit/700d7b0a30effe0f982558e7894a19a63f2aa74b))


### 🐛 Bug Fixes

* **cc-domain-management:** fill the domain list column by column ([1d6a7c4](https://github.com/CleverCloud/clever-components/commit/1d6a7c40ab2fd154f1ae1f89d1f29f70eb499810))
* **cc-domain-management:** keep waiting domains out of the hostname de-emphasis ([668f9e4](https://github.com/CleverCloud/clever-components/commit/668f9e4da3e8b4fc72789c671de46e00c25ffc2c))
* **cc-search-bar:** advertise the project: keyword where users look for it ([703f448](https://github.com/CleverCloud/clever-components/commit/703f44854075b48686dc7506151f44fce471b565))

## [26.1.0](https://github.com/CleverCloud/clever-components/compare/26.0.0...26.1.0) (2026-07-28)


### 🚀 Features

* **cc-search-bar:** add keyboard navigation and footer ([a1a457b](https://github.com/CleverCloud/clever-components/commit/a1a457bf8891872313b2635d3d01e6647853c8cb))


### 🐛 Bug Fixes

* **cc-addon-info:** format numbers for total content info (Cellar) ([e52d96f](https://github.com/CleverCloud/clever-components/commit/e52d96f67e3c41dd7d67e80ea80b9bb701a290e8)), closes [#1787](https://github.com/CleverCloud/clever-components/issues/1787)
* **cc-tile-requests:** align the chart with the current hour ([e07ca0d](https://github.com/CleverCloud/clever-components/commit/e07ca0d4fb5d81f10a14bc85cdb2b7181e648c6c))

## [26.0.0](https://github.com/CleverCloud/clever-components/compare/25.6.3...26.0.0) (2026-07-20)


### ⚠ BREAKING CHANGES

* **design-tokens:** the border-radius tokens have been renamed. The `--cc-border-radius-default` token (0.25em) has been removed, use `--cc-border-radius-small` instead. The previous `--cc-border-radius-small` (0.15em) is now `--cc-border-radius-xs`.

### 🚀 Features

* **cc-feature-list:** add select display mode for features with many options ([c6a2be7](https://github.com/CleverCloud/clever-components/commit/c6a2be7a1612ed3610180f958dff4cf20964a206))
* **cc-select:** add hidden-label property to visually hide the label ([28463c6](https://github.com/CleverCloud/clever-components/commit/28463c688aec973c94b3f932d18f203c0a3a88a6))


### 🐛 Bug Fixes

* **cc-network-group-list:** specify --org flag in CLI examples ([38c6bfc](https://github.com/CleverCloud/clever-components/commit/38c6bfcdee0f3a6d8f08bf68bda92dd9f9c9acab))
* **cc-network-group-member-list:** remove unknown flag from CLI examples ([88b216c](https://github.com/CleverCloud/clever-components/commit/88b216cce267a51a5c4b461ee69fade3cfa303ea))
* **cc-network-group-member-list:** specify --org flag in CLI examples ([fdeebee](https://github.com/CleverCloud/clever-components/commit/fdeebee05dd2da321347b9dd06ac2cdc4878f1c7))


### 🛠 Code Refactoring

* **design-tokens:** rework border-radius scale ([293c69b](https://github.com/CleverCloud/clever-components/commit/293c69b87ae3b177fa96cd8c7b0493312b7ff8bf))

## [25.6.3](https://github.com/CleverCloud/clever-components/compare/25.6.2...25.6.3) (2026-06-30)


### 🐛 Bug Fixes

* **cc-logs-addon-runtime:** scroll within logs box instead of whole page ([0219b18](https://github.com/CleverCloud/clever-components/commit/0219b185cece469a89356cbf95af1611be9309c0))
* **cc-logs-app-access:** scroll within logs box instead of whole page ([30add57](https://github.com/CleverCloud/clever-components/commit/30add5778374a2286e7d5ede5a4df12f46cdaa94))

## [25.6.2](https://github.com/CleverCloud/clever-components/compare/25.6.1...25.6.2) (2026-06-29)


### 🐛 Bug Fixes

* **cc-link:** collapse inner whitespace in inferred title ([58e7bdf](https://github.com/CleverCloud/clever-components/commit/58e7bdf842cde8ccce4fbe7f8de350f8beb809f9)), closes [#1476](https://github.com/CleverCloud/clever-components/issues/1476)

## [25.6.1](https://github.com/CleverCloud/clever-components/compare/25.6.0...25.6.1) (2026-06-26)


### 🐛 Bug Fixes

* **cc-network-group-member-list:** prevent all members from being shown as deleted ([d1e27ca](https://github.com/CleverCloud/clever-components/commit/d1e27cafeeb16b4fb9c0327fdd1f20bb5bdc6b62))

## [25.6.0](https://github.com/CleverCloud/clever-components/compare/25.5.0...25.6.0) (2026-06-23)


### 🚀 Features

* **cc-search-bar:** add oauth-consumer and addon-provider item types ([eade294](https://github.com/CleverCloud/clever-components/commit/eade294a82495e5bef07c58260236adc0fe873c1))


### 🐛 Bug Fixes

* **cc-search-bar:** stop translating oauth consumer and add-on provider ([cf1d6d6](https://github.com/CleverCloud/clever-components/commit/cf1d6d69a007bbb01cd76c5b5284ebdd79a6931b))

## [25.5.0](https://github.com/CleverCloud/clever-components/compare/25.4.0...25.5.0) (2026-06-17)


### 🚀 Features

* **cc-addon-admin:** emit cc-addon-tags-was-changed after tags save ([30532fe](https://github.com/CleverCloud/clever-components/commit/30532fe3188e24619eeb19f7774c341056af7e45))


### 🐛 Bug Fixes

* **cc-plan-picker:** prevent detail icon from shrinking when description wraps ([ddffcf5](https://github.com/CleverCloud/clever-components/commit/ddffcf5e07be1754da204ca633043af45f081aa0))
* **cc-search-bar:** widen dialog and add tabindex to sections ([33da402](https://github.com/CleverCloud/clever-components/commit/33da40254934998e9456a0ec896bee5afa18f19a))

## [25.4.0](https://github.com/CleverCloud/clever-components/compare/25.3.1...25.4.0) (2026-06-02)


### 🚀 Features

* **cc-logs-addon-runtime:** handle cc-logs-clear event to clear displayed logs ([7ca4cc9](https://github.com/CleverCloud/clever-components/commit/7ca4cc95d3b0929f7bd976657fb65a3c4445dced))
* **cc-logs-app-access:** handle cc-logs-clear event to clear displayed logs ([ef3b11c](https://github.com/CleverCloud/clever-components/commit/ef3b11c56053d5bcc025f8d1791dfef9893b81e6))
* **cc-logs-app-runtime:** handle cc-logs-clear event to clear displayed logs ([efbf0b3](https://github.com/CleverCloud/clever-components/commit/efbf0b3d75b7a2dbe5421ddf05b1ba5b9602c4fb))
* **cc-logs-control:** add button to request log clearing ([740ef7d](https://github.com/CleverCloud/clever-components/commit/740ef7d4eb76f8329b442f6e365da1e8cf8aa8c0))
* **cc-logsmap:** add smart component using the new cc-api-client ([d39696e](https://github.com/CleverCloud/clever-components/commit/d39696e5dd428ec3fd4530cbed105c6d0fda9e9b))
* **cc-search-bar:** init component ([025bfda](https://github.com/CleverCloud/clever-components/commit/025bfdac4606b98444b0aeece9400c22577824df))
* **cc-tile-requests:** add smart component using the new cc-api-client ([d88176f](https://github.com/CleverCloud/clever-components/commit/d88176f3632bb76b0cd77c1ba41b80383d417b10))
* **logs:** track visible-log count separately for overflow detection ([dcca11f](https://github.com/CleverCloud/clever-components/commit/dcca11f70aaabfeb5bc6441233f669bcc3dabfe2))


### 🐛 Bug Fixes

* **cc-domain-management:** include path prefix in delete and mark-as-primary buttons a11y-name ([25a595a](https://github.com/CleverCloud/clever-components/commit/25a595a8cf1d930e6ce2f701b6d37e02bc6f9944))
* **cc-homepage-onboarding:** enclose the component in a cc-block ([45ad7a8](https://github.com/CleverCloud/clever-components/commit/45ad7a851aad7a37dbe9bcd331bd4fc7ea417415))
* **cc-network-group-dashboard:** prevent error when 404 ([f4ee959](https://github.com/CleverCloud/clever-components/commit/f4ee9593e562bcc64dd9b1f95acf239ae9d5e876))

## [25.3.1](https://github.com/CleverCloud/clever-components/compare/25.3.0...25.3.1) (2026-05-13)


### 🐛 Bug Fixes

* **network-group:** prevent load failure when users have `ftp` apps ([6408439](https://github.com/CleverCloud/clever-components/commit/6408439fdbde48e24cfa0eeb10ab9d0ebdb74b8f))

## [25.3.0](https://github.com/CleverCloud/clever-components/compare/25.2.0...25.3.0) (2026-05-12)


### 🚀 Features

* **cc-block, cc-block-details, cc-visual-tests-report-menu:** rotate toggle icon ([4e5cd1e](https://github.com/CleverCloud/clever-components/commit/4e5cd1ef612b6d7294b9fa5233a9c40e1fbff1ba))

## [25.2.0](https://github.com/CleverCloud/clever-components/compare/25.1.0...25.2.0) (2026-04-29)


### 🚀 Features

* **cc-addon-credentials:** add `swagger-ui` for Otoroshi ([c792e4a](https://github.com/CleverCloud/clever-components/commit/c792e4aa75c1405cb720083a5ff394a2eed62d31)), closes [#1730](https://github.com/CleverCloud/clever-components/issues/1730)
* **cc-api-client:** enable `resourceIdResolverStore` (localStorage) ([2cff2b7](https://github.com/CleverCloud/clever-components/commit/2cff2b7865466bdbddd8933fbf61d8a5ba421cfb))
* **cc-cellar-explorer:** add directory creation ([5e35a22](https://github.com/CleverCloud/clever-components/commit/5e35a2291cdaeaa3b0207e7c7fc967ce1bbd62da))
* **cc-cellar-explorer:** add objects upload ([c99f755](https://github.com/CleverCloud/clever-components/commit/c99f755154a1cbdbed3d24aacc6964ed7d3712cf))
* **cc-grid:** add `cc-badge` display on text and link cells ([0d55416](https://github.com/CleverCloud/clever-components/commit/0d5541667da3ec83e07d055bd998249ba411497c))
* **cc-network-group-list:** show notice if add-on plan is dev ([8db21d8](https://github.com/CleverCloud/clever-components/commit/8db21d892f7cead5162accfcde90f66f46c78e57))
* **cc-network-group-member-list:** only allow specific providers ([6147e4e](https://github.com/CleverCloud/clever-components/commit/6147e4eb71af050cbdc5c7336e9e27a842280a2c))


### 🐛 Bug Fixes

* **cc-addon-info:** remove border-top when first section is after billing slot ([cd8a496](https://github.com/CleverCloud/clever-components/commit/cd8a49688724e6f817d930c67df123b1fdc61e59))
* **cc-cellar-*:** update translations ([4709888](https://github.com/CleverCloud/clever-components/commit/470988812de6199c3d621c843b03db4045025b89))
* **cc-homepage-template-project:** open project links in a new tab ([bb2b717](https://github.com/CleverCloud/clever-components/commit/bb2b717220a23ba093ea1ad3f50c376d157d42fa))
* **cc-network-group-*:** update translations ([e90900b](https://github.com/CleverCloud/clever-components/commit/e90900ba0f4951a59bf228dc75b9e17747e2848f))
* **cc-visual-tests-report-menu:** move default stories first ([ce1f576](https://github.com/CleverCloud/clever-components/commit/ce1f576c14885d36ebdb205f1c3673d9eb830d24)), closes [#1555](https://github.com/CleverCloud/clever-components/issues/1555)

## [25.1.0](https://github.com/CleverCloud/clever-components/compare/25.0.0...25.1.0) (2026-04-16)


### 🚀 Features

* **cc-addon-info:** support description for Network Groups ([a8217fc](https://github.com/CleverCloud/clever-components/commit/a8217fcafe8b759639959a944e2a4725018f50b8))
* **cc-homepage-template-project:** add support for a specified height ([640971d](https://github.com/CleverCloud/clever-components/commit/640971d78858d306ade1887733e1c596c7b6787b))
* **cc-network-group-dashboard:** support description ([e1ff874](https://github.com/CleverCloud/clever-components/commit/e1ff874f4dc823cb1a1c4387440c13d86ad53180))
* **cc-network-group-list:** support unlinking Network Groups ([91ccbbf](https://github.com/CleverCloud/clever-components/commit/91ccbbfc5f78db01bcbf54236ad99b10cc64fb9d))
* **cc-network-group-member-card:** support `DELETED` resources ([10fa432](https://github.com/CleverCloud/clever-components/commit/10fa432e0b41dc3c8a33bb583988faf184040305))
* **cc-network-group-member-list:** support `DELETED` resources ([b48f5ea](https://github.com/CleverCloud/clever-components/commit/b48f5ea825c0b31e3d0881aee8f5e6d09da05579))
* **cc-picker:** add CSS parts for radio input and label styling ([b7c3801](https://github.com/CleverCloud/clever-components/commit/b7c380185dac8dbfe05f278c4ec8d20f54bbd02a))


### 🐛 Bug Fixes

* **cc-homepage-onboarding:** change newResource card to firstResource and update text ([c7190d1](https://github.com/CleverCloud/clever-components/commit/c7190d17453820b84e476bd349ed6158d86f6b0f))
* **cc-homepage-onboarding:** pass the card links as parameters ([306c880](https://github.com/CleverCloud/clever-components/commit/306c880be935d22cecf1f379f8a12ab68a14327f))
* **cc-homepage-template-project:** fix the loading issue ([ae6ce62](https://github.com/CleverCloud/clever-components/commit/ae6ce62496febcfcf35dd463d8894c208cdbdd34))
* **cc-homepage-video:** add of URL management www.youtube-nocookie.com ([3836430](https://github.com/CleverCloud/clever-components/commit/3836430827bf26c837c90163ee8c251c3f0edb5a))
* **cc-network-group-list:** improve Network Group link translation ([245c25b](https://github.com/CleverCloud/clever-components/commit/245c25b1efdbca067800c9d01f01dc786a473eb8))
* **cc-token-api-*:** pass API bridge URL as a prop instead of hardcoding it ([7c1f0b1](https://github.com/CleverCloud/clever-components/commit/7c1f0b193035729dc76ccf453f3b10c066f09c67)), closes [#1714](https://github.com/CleverCloud/clever-components/issues/1714)

## [25.0.0](https://github.com/CleverCloud/clever-components/compare/24.1.0...25.0.0) (2026-03-26)


### ⚠ BREAKING CHANGES

* **cc-addon-features:** delete component
* **cc-addon-credentials:** - adapt code
* **cc-matomo-info:** this component is no longer used has it has been replaced by `cc-addon-info` with `cc-addon-info.smart-matomo`
* **cc-jenkins-info:** this component is no longer used has it has been replaced by `cc-addon-info` with `cc-addon-info.smart-jenkins`
* **cc-header-addon:** this component is no longer used has it has been replaced by `cc-addon-header`

### 🚀 Features

* **cc-addon-*:** adapt old `cc-header-addon` mentions ([2a168cc](https://github.com/CleverCloud/clever-components/commit/2a168ccdf2760ea2891a2566cbffdcafa6fad843))
* **cc-addon-credentials:** replace old `cc-addon-credentials` with new one ([a3ae3ea](https://github.com/CleverCloud/clever-components/commit/a3ae3ead43f66ee84647dade6588a59be0462ea2))
* **cc-addon-features:** delete component ([7ce9eb6](https://github.com/CleverCloud/clever-components/commit/7ce9eb6eb1d66ba0b2c2c536bfead063be70cd8c))
* **cc-header-addon:** delete component ([e8b6f26](https://github.com/CleverCloud/clever-components/commit/e8b6f261c8991c498b790225ace1634a26e3daf1))
* **cc-jenkins-info:** delete component ([a747d39](https://github.com/CleverCloud/clever-components/commit/a747d39c37e23b3ea43151a6f74a84b9971855da))
* **cc-matomo-info:** delete component ([be3ffd8](https://github.com/CleverCloud/clever-components/commit/be3ffd89a068cd460fc37d87beb44580883e2100))


### 🐛 Bug Fixes

* **cc-addon-credentials-content:** fix translation label ([4802013](https://github.com/CleverCloud/clever-components/commit/4802013c0703643e9b9c9e84972470b0a16c302f))
* **cc-picker:** link description to options for a11y ([6b9ee1f](https://github.com/CleverCloud/clever-components/commit/6b9ee1f9709d2dfb28c3c752e429b1ae2d66e2a3))

## [24.1.0](https://github.com/CleverCloud/clever-components/compare/24.0.0...24.1.0) (2026-03-20)


### 🚀 Features

* **cc-addon-header:** make `state.zone` optional ([10741ae](https://github.com/CleverCloud/clever-components/commit/10741ae238ba15328ddd90ed3fa44f951e31f53e))
* **cc-addon-info:** make `state.creationDate` optional ([e6af76f](https://github.com/CleverCloud/clever-components/commit/e6af76f8f84bc4608918c6779d3d334913f7ea24))
* **cc-addon-info:** support `Network Group` data ([712aec5](https://github.com/CleverCloud/clever-components/commit/712aec5cf47f468cf55ba12512797c330c7b4f79))
* **cc-homepage-template-project:** init component ([0aa4d29](https://github.com/CleverCloud/clever-components/commit/0aa4d29bf5a3cf221960982c6687dbebfc2c99df))
* **cc-network-group-dashboard:** init ([eac2335](https://github.com/CleverCloud/clever-components/commit/eac23357979677fd4ee4048dc7f764d7731039ec))
* **cc-network-group-list:** init ([2422aeb](https://github.com/CleverCloud/clever-components/commit/2422aeb8e01a9c55ec9f3b5ea2354ea10a9321cb))
* **cc-network-group-member-card:** init ([641a5c5](https://github.com/CleverCloud/clever-components/commit/641a5c574676dc11dc156599195505a21d77c90e))
* **cc-network-group-member-list:** init ([cf16086](https://github.com/CleverCloud/clever-components/commit/cf16086ac398e630111f82da5511e58ca478f706))
* **cc-network-group-peer-card:** init ([97cc22c](https://github.com/CleverCloud/clever-components/commit/97cc22c1d1555eb7800276852b81b12ffa047559))
* **cc-picker:** add description slot between legend and tiles ([a4fd0b4](https://github.com/CleverCloud/clever-components/commit/a4fd0b43f9064c4dc4bb3863553cdc9fe63f5219))
* **cc-product-list:** refine layout and expose category title color ([681056b](https://github.com/CleverCloud/clever-components/commit/681056b2cf64e782d9ccc9d708eed4664bf652bf))
* **pickers:** consolidate indent styles ([1fdcd0d](https://github.com/CleverCloud/clever-components/commit/1fdcd0de3d9f9e665b7fb39c779a538097da6eec))
* **pickers:** expose tiles part ([a97eb3a](https://github.com/CleverCloud/clever-components/commit/a97eb3aeb625db4f3e9feb02509928295a2807f6))


### 🐛 Bug Fixes

* **cc-addon-info:** remove obsolete `state.docLink` ([64f5f2a](https://github.com/CleverCloud/clever-components/commit/64f5f2ae411ba7c717cddbe4212905de97b5d99f))
* **cc-block-details:** prevent overflow when space is reduced ([ce679b5](https://github.com/CleverCloud/clever-components/commit/ce679b57e8120e937d435f311b590c483447bf85)), closes [#1693](https://github.com/CleverCloud/clever-components/issues/1693)
* **cc-homepage-onboarding:** update card list ([ae715d6](https://github.com/CleverCloud/clever-components/commit/ae715d69899fef906b100bd681d517ae94900482))
* **cc-homepage-onboarding:** update text ([8adf815](https://github.com/CleverCloud/clever-components/commit/8adf81514be4125da131ee8a3dfd794eccc2da70))
* **cc-homepage-template-project:** update text ([51ba3e1](https://github.com/CleverCloud/clever-components/commit/51ba3e10ee3b42f65ba821d293baf9de7950fd46))
* **cc-homepage-video:** update text ([aff7535](https://github.com/CleverCloud/clever-components/commit/aff75352f5e9914f8390d99c9b9478e382b0c9d1))

## [24.0.0](https://github.com/CleverCloud/clever-components/compare/23.3.0...24.0.0) (2026-03-05)


### ⚠ BREAKING CHANGES

* **cc-range-selector:** renamed export CcRangeSelectorSelectCustom to CcRangeSelectorSelectCustomEvent

### 🚀 Features

* **cc-homepage-onboarding:** init component ([4e119c3](https://github.com/CleverCloud/clever-components/commit/4e119c3e08a0be9643dec12e0aec2f79aef15c58))
* **cc-homepage-video:** init component ([2c1ae53](https://github.com/CleverCloud/clever-components/commit/2c1ae53c896230a0084d371ffc1608fd5d37f81c))


### 🐛 Bug Fixes

* **cc-addon-info:** update translations ([f478d53](https://github.com/CleverCloud/clever-components/commit/f478d53d1c7d4d7920084037ed00682bd3d153a6))
* **cc-domain-management:** change `clever diag` to `clever domain diag` ([3f60b76](https://github.com/CleverCloud/clever-components/commit/3f60b76a21ef70bf1420325c8961350f7cebccec))
* **cc-picker:** replace `fieldset` with `ARIA` equivalent ([3324c3e](https://github.com/CleverCloud/clever-components/commit/3324c3e0fad58b882f813b6316ecba0a405b3ed4)), closes [#1679](https://github.com/CleverCloud/clever-components/issues/1679)
* **cc-range-selector-option:** make padding customizable ([8f6d89d](https://github.com/CleverCloud/clever-components/commit/8f6d89de13e4d549a8bc073737eed2d00c1d1fe9))
* **cc-range-selector-option:** remove unnecessary CSS custom property ([2a69d56](https://github.com/CleverCloud/clever-components/commit/2a69d56b51838f8a754c22c8446269487b1f3602))
* **cc-range-selector:** ensure validation re-runs when mode changes ([329ab8a](https://github.com/CleverCloud/clever-components/commit/329ab8ada6aa9536660d758a60b691016932cac8))
* **cc-range-selector:** only clear relevant property on custom select ([b7840d1](https://github.com/CleverCloud/clever-components/commit/b7840d13fe3505e3bc77b31a4c75f9dd46970650))
* **cc-range-selector:** reduce padding for better density ([1149c1d](https://github.com/CleverCloud/clever-components/commit/1149c1dbefca2c57cd59ce7689452b4a3b68ab36))
* **cc-range-selector:** sync form value on mode change ([d9b41e4](https://github.com/CleverCloud/clever-components/commit/d9b41e40060492450f5d9a10e40631056f6dd6ea))
* **i18n:** invert cc-input-number range-overflow/underflow FR translations ([93c2060](https://github.com/CleverCloud/clever-components/commit/93c2060f51b35d288f28ebbfd5c666bbb5d9802d))


### 🛠 Code Refactoring

* **cc-range-selector:** rename custom select event to follow convention ([c69b5a3](https://github.com/CleverCloud/clever-components/commit/c69b5a35f46add6784fdc82907e95f35984dc0d0))

## [23.3.0](https://github.com/CleverCloud/clever-components/compare/23.2.0...23.3.0) (2026-02-19)


### 🚀 Features

* **cc-addon-credentials-beta.smart-cellar:** init ([d33a013](https://github.com/CleverCloud/clever-components/commit/d33a0136cd3d4edb8a54a3778a0b5b77c1c3498d))
* **cc-addon-header.smart-cellar:** init ([098adf7](https://github.com/CleverCloud/clever-components/commit/098adf7a335058088d4de0f603989e5d374fbbfc))
* **cc-addon-info.smart-cellar:** init ([830bd09](https://github.com/CleverCloud/clever-components/commit/830bd09d18ff9a229ecf26e8226c65022be9e221))
* **cc-breadcrumbs:** init component ([3833eae](https://github.com/CleverCloud/clever-components/commit/3833eaee0b230fcea958f5984ec490f4845c8aa3))
* **cc-cellar-explorer:** add `abortable` mechanism for smart request cancellation ([b2d2aec](https://github.com/CleverCloud/clever-components/commit/b2d2aec3a694d16e7c5a8fd7201f90949fa541f4))
* **cc-cellar-explorer:** integrate `cc-cellar-object-list` ([9651936](https://github.com/CleverCloud/clever-components/commit/9651936f47986fba5bd247b3af82c901ce6eb8bc))
* **cc-cellar-object-list:** init component ([3ecc11b](https://github.com/CleverCloud/clever-components/commit/3ecc11b465c75acbc9f93a3b4bc21aaf19ff8bf1))
* **cc-grid:** add `enableCopyToClipboard` to `link` grid cell ([c56d3ff](https://github.com/CleverCloud/clever-components/commit/c56d3ffe5b09442726f94c510e31998fe268f56d))
* **cc-grid:** add `focusFirstCell` method ([ba8c43e](https://github.com/CleverCloud/clever-components/commit/ba8c43ee20d78d2e66e371bacf49c2932b3551c2))
* **cc-grid:** add the ability to set an `iconA11yName` property to cells ([4d66a89](https://github.com/CleverCloud/clever-components/commit/4d66a898c3d42c94852cf4b97d899f4e5dcaf82c))
* **cc-link:** enable focus delegation ([cf32b0c](https://github.com/CleverCloud/clever-components/commit/cf32b0c9821589b1cb9edc60de24185f7e0ca2f8))
* **logs:** augment first log waiting timeout in cold mode ([fa9905a](https://github.com/CleverCloud/clever-components/commit/fa9905afe9e13b896c624f4abaf8019be3cb6429))


### 🐛 Bug Fixes

* **cc-addon-info.client:** use app's `entrypoint` instead of operator's `realId` ([5fe44c9](https://github.com/CleverCloud/clever-components/commit/5fe44c9d57a93889bd6283fab669a10d3edab03f))
* **cc-link:** align `button` mode layout with `cc-button` ([b5dabbc](https://github.com/CleverCloud/clever-components/commit/b5dabbcd148b8b0fd835255e00b52e71473a7836))
* **cc-link:** default href should be `null` ([0735d83](https://github.com/CleverCloud/clever-components/commit/0735d837915e42024d456a550a25cc2ef16e0bc0))
* **cc-link:** fix icon color in `button` mode ([d13a1a3](https://github.com/CleverCloud/clever-components/commit/d13a1a3074446accd60d224daffac7c491e93a1d))
* **cc-logs-instances:** support null commitId ([b7d19bd](https://github.com/CleverCloud/clever-components/commit/b7d19bd43a8beda67b93c6d310853006847465ac))

## [23.2.0](https://github.com/CleverCloud/clever-components/compare/23.1.0...23.2.0) (2026-01-27)


### 🚀 Features

* **cc-button:** enable focus delegation ([2c2565f](https://github.com/CleverCloud/clever-components/commit/2c2565fc653878f5720635dc4c759e77f693eaf5))
* **cc-cellar-explorer:** init component ([cb06a97](https://github.com/CleverCloud/clever-components/commit/cb06a977281a94ea224f67a35b57b2b56e935567))
* **cc-clipboard:** add `skeleton` state ([b7e5c74](https://github.com/CleverCloud/clever-components/commit/b7e5c7436cad9b2bccd9fe3c9a7315c4971fe8c5))
* **cc-clipboard:** enable focus delegation ([ad98756](https://github.com/CleverCloud/clever-components/commit/ad987562eabab4ba68ff09685c256262d93d078d))
* **cc-drawer:** init component ([b52a813](https://github.com/CleverCloud/clever-components/commit/b52a813ca2cb86547830c093ce1106cf19879bc0))
* **cc-grid:** init component ([9ca06e0](https://github.com/CleverCloud/clever-components/commit/9ca06e008bee6d69522fd290cd7ae0fcbfe557b9))

## [23.1.0](https://github.com/CleverCloud/clever-components/compare/23.0.1...23.1.0) (2026-01-26)


### 🚀 Features

* **cc-range-selector-option:** init component ([ef87b87](https://github.com/CleverCloud/clever-components/commit/ef87b8700889f537b4eed72c1704296236c04176))
* **cc-range-selector:** init component ([0dd4450](https://github.com/CleverCloud/clever-components/commit/0dd4450cdffe48b42ee61c2266a58bb008d99cf9))
* **pricing:** update Pulsar plan intervals and pricing logic ([ca01933](https://github.com/CleverCloud/clever-components/commit/ca0193396b610aa15bdba7e10aa94620e6ac3e5f))

## [23.0.1](https://github.com/CleverCloud/clever-components/compare/23.0.0...23.0.1) (2026-01-16)


### 🐛 Bug Fixes

* **cc-addon-credentials-beta.smart-pulsar:** use `url` credential code ([67a3e88](https://github.com/CleverCloud/clever-components/commit/67a3e88f40b0b71b375438181c8feb1d929c7321))
* **cc-addon-info.smart-elastic:** use `_getGrafanaClusterLink` to redirect to the proper dashboard ([f3210a7](https://github.com/CleverCloud/clever-components/commit/f3210a7c92733800b3e4bb1fe4fa0fd6c9ebb951))
* fix date formatting by handling inconsistent timezone output format ([9edee97](https://github.com/CleverCloud/clever-components/commit/9edee97cd00b7a4f42afadaca5eaddf30050b447))
* **translation:** rework `cc-env-var-form.description.config-provider` translations ([78ec8b2](https://github.com/CleverCloud/clever-components/commit/78ec8b243531020a36cb37485bd9c2c818ca9129))

## [23.0.0](https://github.com/CleverCloud/clever-components/compare/22.8.2...23.0.0) (2026-01-13)


### ⚠ BREAKING CHANGES

* **cc-addon-info.*:** rework features section
* **cc-addon-info.smart-config-provider:** remove smart component for Config Provider

### 🚀 Features

* **addon-info.stories:** remove billing section from Pulsar info block ([d0196f5](https://github.com/CleverCloud/clever-components/commit/d0196f59dd29615aad21620f8a3c00e84737246c))
* **cc-addon-*.smart-elastic:** display `APM` before `Kibana` ([b3c219d](https://github.com/CleverCloud/clever-components/commit/b3c219d3d21aef9c2f0ac8448fb9c5e90bab952d))
* **cc-addon-credentials-beta.*:** remove the doc link in Materia access block ([1de6fd9](https://github.com/CleverCloud/clever-components/commit/1de6fd9508660a83ecebd9014532feb928f923bd))
* **cc-addon-credentials-beta.smart-elastic:** remove doc link ([2265d72](https://github.com/CleverCloud/clever-components/commit/2265d7279f19d2489457908b94d7ef33512669b8))
* **cc-addon-credentials-beta.smart-pulsar:** move `tenant/namespace` before `token` ([d5f3fc8](https://github.com/CleverCloud/clever-components/commit/d5f3fc8da4169dcf174511fb1d44537ea455adaf))
* **cc-addon-credentials-beta.smart-pulsar:** remove doc link ([9375320](https://github.com/CleverCloud/clever-components/commit/9375320a702adb5e9275cb875b094516b0139117))
* **cc-addon-credentials-beta*:** add `api` and `cli` tabs in Pulsar credentials block ([d5afdcb](https://github.com/CleverCloud/clever-components/commit/d5afdcbe23da81197f97cb60e650dccf074f8949))
* **cc-addon-info.*:** rework features section ([86c5225](https://github.com/CleverCloud/clever-components/commit/86c522536cc9194c91f384528c22372a0fda62ef))
* **cc-addon-info.smart-config-provider:** remove smart component for Config Provider ([d1c6830](https://github.com/CleverCloud/clever-components/commit/d1c683098b8a9a609a9eb5fae626a7337010dbc6))
* **cc-addon-info.smart-elastic:** remove `scalability` ([5a49115](https://github.com/CleverCloud/clever-components/commit/5a49115b308d4b30193767f0660da937675355c7))
* **cc-addon-info:** move `Creation date` up ([c14d6fa](https://github.com/CleverCloud/clever-components/commit/c14d6fa7584a84bac0c1115224e35a91bed99a45))


### 🐛 Bug Fixes

* **cc-addon-credentials-content:** update French `token` translation ([b66e567](https://github.com/CleverCloud/clever-components/commit/b66e5675adcccd48fdded4b59f142e75c58f8808))
* **cc-addon-info.smart-elastic:** use `realId` in Granafa link to redirect to the proper dashboard ([c0351c2](https://github.com/CleverCloud/clever-components/commit/c0351c235d660f888d1e5701b4f0886f803ad3b5))
* **cc-dialog:** make --cc-dialog-padding actually work ([85d5ae6](https://github.com/CleverCloud/clever-components/commit/85d5ae6997c634de681b68ae43d439ad9fa25442))
* **cc-dialog:** make close button position responsive on narrow screens ([eed38b7](https://github.com/CleverCloud/clever-components/commit/eed38b7e07263896fe391609fc0e40672ce66fb3))
* **logs:** refactor buffering to use time-based throttling only ([448b784](https://github.com/CleverCloud/clever-components/commit/448b784cec25ed5a594083727c0af82a0e9dd77d)), closes [#1627](https://github.com/CleverCloud/clever-components/issues/1627)

## [22.8.2](https://github.com/CleverCloud/clever-components/compare/22.8.1...22.8.2) (2025-12-22)


### 🐛 Bug Fixes

* **cc-addon-backups:** fix english translations ([1efb2bd](https://github.com/CleverCloud/clever-components/commit/1efb2bdb34b7911b56dcab58406699a5fb512472))

## [22.8.1](https://github.com/CleverCloud/clever-components/compare/22.8.0...22.8.1) (2025-12-19)


### 🐛 Bug Fixes

* **cc-addon-backups:** prevent console error on dialog close ([972a9d6](https://github.com/CleverCloud/clever-components/commit/972a9d6f4762d9e945356327d3c4179d6e8003d1))

## [22.8.0](https://github.com/CleverCloud/clever-components/compare/22.7.0...22.8.0) (2025-12-19)


### 🚀 Features

* **cc-domain-management:** add dialog for HTTP only domain creation ([12ff6ed](https://github.com/CleverCloud/clever-components/commit/12ff6ed0efe8779a8ff23496e6a4a0a64cbf812d))

## [22.7.0](https://github.com/CleverCloud/clever-components/compare/22.6.0...22.7.0) (2025-12-17)


### 🚀 Features

* **cc-addon-admin:** rely on dialog components ([b89b3c1](https://github.com/CleverCloud/clever-components/commit/b89b3c1e50f0135cccf0541ec59eb419faf60ddf)), closes [#1577](https://github.com/CleverCloud/clever-components/issues/1577)
* **cc-addon-backups:** rely on dialog components ([2129637](https://github.com/CleverCloud/clever-components/commit/21296372d2f6b11de14ea78b32ab3a2721e46326)), closes [#1577](https://github.com/CleverCloud/clever-components/issues/1577)
* **cc-button:** support `autofocus` ([6afaaae](https://github.com/CleverCloud/clever-components/commit/6afaaae7380e702da4d4415339b788445bac976e))
* **cc-dialog-confirm-actions:** init component ([7e31038](https://github.com/CleverCloud/clever-components/commit/7e3103808874f8b4ae21c39b3affd294ee31a1ed)), closes [#1577](https://github.com/CleverCloud/clever-components/issues/1577)
* **cc-dialog-confirm-form:** init component ([acf9179](https://github.com/CleverCloud/clever-components/commit/acf9179916bbe013208e69f43dd9090aa285fa4d)), closes [#1577](https://github.com/CleverCloud/clever-components/issues/1577)
* **cc-input-date:** support `autofocus` ([4b9d07b](https://github.com/CleverCloud/clever-components/commit/4b9d07b33c08b5fd88b344fa26d88af18eeedbfe))
* **cc-input-number:** support `autofocus` ([df50b20](https://github.com/CleverCloud/clever-components/commit/df50b2076280193d68ddcec15447933c76dc2c08))
* **cc-input-text:** support `autofocus` ([df3dbb3](https://github.com/CleverCloud/clever-components/commit/df3dbb3c5eaaef97aaa5b360e57fc4f9461ffce8))
* **cc-picker:** support `autofocus` ([f840209](https://github.com/CleverCloud/clever-components/commit/f840209f4c58042a33c9f69cbbe4b14c10bf2339))
* **cc-select:** support `autofocus` ([c9cfeba](https://github.com/CleverCloud/clever-components/commit/c9cfeba295a0e8629c75e8d9b435d1ba7dc45d3c))
* **cc-toggle:** support `autofocus` ([fd16997](https://github.com/CleverCloud/clever-components/commit/fd16997d6d77ebb9bb19ab4e5f9ecd39a2161572))
* **dialog:** add `&lt;cc-dialog&gt;` modal component ([fe35ed0](https://github.com/CleverCloud/clever-components/commit/fe35ed0d75c9a0158b352e1d7c0ab50eae2a67d8)), closes [#1577](https://github.com/CleverCloud/clever-components/issues/1577)
* **domain-management:** add domain deletion confirmation dialog ([738966a](https://github.com/CleverCloud/clever-components/commit/738966a2237ddfaf2bca21396c1c68c6d6225df9)), closes [#1577](https://github.com/CleverCloud/clever-components/issues/1577)
* **lost-focus-controller:** handle dialog focus restoration failure ([a62dd5d](https://github.com/CleverCloud/clever-components/commit/a62dd5d99ac314a20c22b7f457ee0ca06511f742))

## [22.6.0](https://github.com/CleverCloud/clever-components/compare/22.5.0...22.6.0) (2025-12-15)


### 🚀 Features

* **cc-addon-credentials-beta.smart-elastic:** init ([19ff8c7](https://github.com/CleverCloud/clever-components/commit/19ff8c7e425b29277854db086951f2c00c081cb1))
* **cc-addon-credentials-beta.smart-materia-kv:** init ([4cde367](https://github.com/CleverCloud/clever-components/commit/4cde367b5165292609cdf0e9f06656d58f346a78))
* **cc-addon-credentials-beta.smart-pulsar:** init ([3793377](https://github.com/CleverCloud/clever-components/commit/37933775952bc5aeff0359bd70e9445d493e0801))
* **cc-addon-header.smart-config-provider:** init ([d8e41af](https://github.com/CleverCloud/clever-components/commit/d8e41af87109aee16dd053dee4482f68ca85ab7a))
* **cc-addon-header.smart-elastic:** init ([4693c03](https://github.com/CleverCloud/clever-components/commit/4693c032a9653430436aa662ff49e454637d84c4))
* **cc-addon-header.smart-jenkins:** init ([3ee770b](https://github.com/CleverCloud/clever-components/commit/3ee770b9b1a0a8a5905a72423d23e45585094ba4))
* **cc-addon-header.smart-materia-kv:** init ([4666381](https://github.com/CleverCloud/clever-components/commit/4666381dccb370aa7b5581949562f025cc36d933))
* **cc-addon-header.smart-pulsar:** init ([42f8c8b](https://github.com/CleverCloud/clever-components/commit/42f8c8bcccf10773cb9e37fa61d01fe05603f34c))
* **cc-addon-info.smart-config-provider:** init ([eaf3b5d](https://github.com/CleverCloud/clever-components/commit/eaf3b5d5b9373bb02c694849299389e4ff5ba705))
* **cc-addon-info.smart-elastic:** init ([2891897](https://github.com/CleverCloud/clever-components/commit/28918971f6b77fc3d72fbea2dcd6921c7e7e0bc7))
* **cc-addon-info.smart-jenkins:** init ([efa7177](https://github.com/CleverCloud/clever-components/commit/efa71774a32852ae4200eb26000abc8eba5187f4))
* **cc-addon-info.smart-materia-kv:** init ([eb34bf1](https://github.com/CleverCloud/clever-components/commit/eb34bf1df9dcaa255483d74f2299090d7bf1443c))
* **cc-addon-info.smart-pulsar:** init ([a5690d9](https://github.com/CleverCloud/clever-components/commit/a5690d989e217b54ceb1d86dcbdfb27a28f9ce43))


### 🐛 Bug Fixes

* **cc-addon-header.smart-*:** use `ownerId` for the zone endpoint ([f3e1491](https://github.com/CleverCloud/clever-components/commit/f3e149159a5169e642f2eac254fe250f90de2f6a)), closes [#1607](https://github.com/CleverCloud/clever-components/issues/1607)

## [22.5.0](https://github.com/CleverCloud/clever-components/compare/22.4.1...22.5.0) (2025-11-27)


### 🚀 Features

* **cc-feature-list:** init component ([89474fd](https://github.com/CleverCloud/clever-components/commit/89474fd641803b4e251de1aaecc5b43d9a6f9a1a))
* **cc-logs-addon-runtime:** add log inspect feature ([c61d5ed](https://github.com/CleverCloud/clever-components/commit/c61d5ed4bd53047e0dc81c866e2a61ed9c39ce92)), closes [#1017](https://github.com/CleverCloud/clever-components/issues/1017)
* **cc-logs-app-access:** add log inspect feature ([06d8018](https://github.com/CleverCloud/clever-components/commit/06d8018acbe124ddaf0ee746ce4afab68b71923e)), closes [#1017](https://github.com/CleverCloud/clever-components/issues/1017)
* **cc-logs-app-runtime:** add log inspect feature ([6d16170](https://github.com/CleverCloud/clever-components/commit/6d1617041c79843a418e48d3981a808a971ca85b)), closes [#1017](https://github.com/CleverCloud/clever-components/issues/1017)
* **cc-logs:** add log inspect feature ([b82e012](https://github.com/CleverCloud/clever-components/commit/b82e0124b632bd24c2fbd2d156226ad7ee03136c)), closes [#1017](https://github.com/CleverCloud/clever-components/issues/1017)


### 🐛 Bug Fixes

* **cc-block-details:** improve focus outline and button transition ([4359f68](https://github.com/CleverCloud/clever-components/commit/4359f68a819aeeef59201b257be6b4b46a46d34b)), closes [#1547](https://github.com/CleverCloud/clever-components/issues/1547)
* **cc-notice:** set --cc-icon-color only on the icon controlled by the cc-notice ([5e22a30](https://github.com/CleverCloud/clever-components/commit/5e22a302db390b2b97c09c388bb2d2538c8a292e))
* **map:** update geojson features ([6fbf648](https://github.com/CleverCloud/clever-components/commit/6fbf648e81b72c365aabb71262d4bc3638bdf96b))
* **skeleton:** set `animation:none` for all elements by default ([451c49e](https://github.com/CleverCloud/clever-components/commit/451c49e8ba03de353c4cad8f9c7eff676765dbfe)), closes [#1111](https://github.com/CleverCloud/clever-components/issues/1111)
* **storybook:** update to proper group name ([2ba2877](https://github.com/CleverCloud/clever-components/commit/2ba2877c3974b2e0b39b1cc9900642979a40dfff))
* **translations:** typos ([c171e51](https://github.com/CleverCloud/clever-components/commit/c171e51b80317a04da48982340e2c5fd2556390d))
* **types:** use lowercase string primitive ([8fd08b3](https://github.com/CleverCloud/clever-components/commit/8fd08b3f304e82bd308433900d1a40c50f357f19))

## [22.4.1](https://github.com/CleverCloud/clever-components/compare/22.4.0...22.4.1) (2025-10-30)


### 🐛 Bug Fixes

* **cc-addon-header.smart-kubernetes:** set provider name in status message ([71256cf](https://github.com/CleverCloud/clever-components/commit/71256cff5855ca3123e52a170665f4e16502049a))

## [22.4.0](https://github.com/CleverCloud/clever-components/compare/22.3.2...22.4.0) (2025-10-30)


### 🚀 Features

* **cc-addon-credentials-beta:** remove add-on specificity from error messages ([2c77662](https://github.com/CleverCloud/clever-components/commit/2c77662ec6aed84cc7ec055dfb178c63289fb693))
* **cc-addon-header.smart-kubernetes:** init ([b1f8b92](https://github.com/CleverCloud/clever-components/commit/b1f8b9265a59e762b46ec8bcbc0471ed895da924))
* **cc-addon-header:** remove add-on specificity from error messages ([eaee5da](https://github.com/CleverCloud/clever-components/commit/eaee5da4beab7d20fbd2529a75f66fff217da499))
* **cc-addon-info.smart-kubernetes:** init ([6a0d37c](https://github.com/CleverCloud/clever-components/commit/6a0d37c716d5f74d81ae83b4add6415f3e0d16c7))
* **cc-addon-info:** remove add-on specificity from error messages ([dcfff02](https://github.com/CleverCloud/clever-components/commit/dcfff0232682e75bc421f5eafd68ec15882ae8db))
* **cem:** add support for [@import](https://github.com/import) JSDoc syntax ([ebef10b](https://github.com/CleverCloud/clever-components/commit/ebef10b33a2560f902a4e5fd0041798ef6ffbea1))
* **lib/dev-hub-url:** allow overriding dev hub & doc base URLs ([0d1f46d](https://github.com/CleverCloud/clever-components/commit/0d1f46de343cd03ebfc35612bce552a59720f7d5)), closes [#1579](https://github.com/CleverCloud/clever-components/issues/1579)

## [22.3.2](https://github.com/CleverCloud/clever-components/compare/22.3.1...22.3.2) (2025-10-24)


### 🐛 Bug Fixes

* **cc-article-list:** update article feed URLs to `clever.cloud` domain ([bef3b03](https://github.com/CleverCloud/clever-components/commit/bef3b03d40a9c51cc3834f48dbe90f27c0e92c5e))

## [22.3.1](https://github.com/CleverCloud/clever-components/compare/22.3.0...22.3.1) (2025-10-15)


### 🐛 Bug Fixes

* **cc-addon-header:** add missing `a11y-desc` on `cc-link` ([4efabb9](https://github.com/CleverCloud/clever-components/commit/4efabb96abedb8f9d83dd98792d88d1cf64ab83f))

## [22.3.0](https://github.com/CleverCloud/clever-components/compare/22.2.0...22.3.0) (2025-10-15)


### 🚀 Features

* **cc-addon-credentials-beta.smart-keycloak:** adapt to the new state shape ([c30e54c](https://github.com/CleverCloud/clever-components/commit/c30e54ca597b44747b82c490e6ee1c3fbfad3a55))
* **cc-addon-credentials-beta.smart-otoroshi:** adapt to the new state shape ([3690cac](https://github.com/CleverCloud/clever-components/commit/3690cac13e248bb3bc98d5b23e689990b3aa3918))
* **cc-addon-credentials-beta.smart-otoroshi:** set specific `docLink` per tab ([01437aa](https://github.com/CleverCloud/clever-components/commit/01437aa407c1e94761c2ce9a7e3f26306a12227c))
* **cc-addon-credentials-beta.smart:** add support for `open-api-url` credential ([57daf94](https://github.com/CleverCloud/clever-components/commit/57daf945410045c99147f4480263719fc490b60b))
* **cc-addon-credentials-beta:** allow specifying one `docLink` per tab ([524cf56](https://github.com/CleverCloud/clever-components/commit/524cf567c67c658ab19c29c9f40d44c83bd463c7))
* **cc-addon-credentials-content:** add support for `open-api-url` credential ([36bfa35](https://github.com/CleverCloud/clever-components/commit/36bfa35ae66a876c570da12669890b4afac623f9))

## [22.2.0](https://github.com/CleverCloud/clever-components/compare/22.1.0...22.2.0) (2025-10-09)


### 🚀 Features

* **cc-addon-credentials-beta:** add Otoroshi ([29550c1](https://github.com/CleverCloud/clever-components/commit/29550c1c828a986fb02b9ade6e6ac18a29381cb1))
* **cc-addon-header:** add Matomo ([1a2744f](https://github.com/CleverCloud/clever-components/commit/1a2744f3148e50b91e1c366dbc465b1c079f9479))
* **cc-addon-header:** add Metabase ([067b4c3](https://github.com/CleverCloud/clever-components/commit/067b4c3e51e31df2b2db3e9da80483074e872fd4))
* **cc-addon-header:** add Otoroshi ([74f87b6](https://github.com/CleverCloud/clever-components/commit/74f87b655645f39eb16619542b6276e8055a8061))
* **cc-addon-info:** add Matomo ([f3b2fe6](https://github.com/CleverCloud/clever-components/commit/f3b2fe6908114b09f43894fc0dcf8123e1f29b9d))
* **cc-addon-info:** add Metabase ([997ead8](https://github.com/CleverCloud/clever-components/commit/997ead825a9f364ff643020db4aeec452d5acc54))
* **cc-addon-info:** add Otoroshi ([d7be437](https://github.com/CleverCloud/clever-components/commit/d7be43765f1d2e096fa097fa172677233c324789))

## [22.1.0](https://github.com/CleverCloud/clever-components/compare/22.0.0...22.1.0) (2025-10-07)


### 🚀 Features

* **cc-addon-admin:** improve danger zone deletion texts ([9e41f2f](https://github.com/CleverCloud/clever-components/commit/9e41f2fc9dd09ff4ebccb41a1ed32a7df6f35199)), closes [#1564](https://github.com/CleverCloud/clever-components/issues/1564)
* **cc-addon-admin:** remove line breaks from danger zone texts ([b76ec1c](https://github.com/CleverCloud/clever-components/commit/b76ec1c4342a4bdda9a63c481c3b84b7b9a347c5)), closes [#1564](https://github.com/CleverCloud/clever-components/issues/1564)
* **cc-addon-credentials-beta.smart-keycloak:** use `initial-user` and `initial-password` ([4336c8d](https://github.com/CleverCloud/clever-components/commit/4336c8d0e95c3d332d80f151bb09b9b9e5c5f286))
* **cc-addon-credentials-beta:** change Keycloak docs URL and text ([9e59df4](https://github.com/CleverCloud/clever-components/commit/9e59df469cf13ae2e7433f89dc0fb0c920fc8564))
* **cc-addon-credentials-beta:** use multi-instances network group for Keycloak ([0502bbd](https://github.com/CleverCloud/clever-components/commit/0502bbd68b5073c35ce44179cd1eb94fd7a405df))
* **cc-addon-credentials-content:** add network group kind support ([391c46b](https://github.com/CleverCloud/clever-components/commit/391c46b16687eedd0e6ff8b394df25ed882b5375))
* **cc-addon-info:** i18n change ([8a44320](https://github.com/CleverCloud/clever-components/commit/8a4432064e3b53d18a0252307712a8e4eb293a0b))
* **cc-addon-info:** remove `openScalabilityLink` prop for Keycloak ([1d17494](https://github.com/CleverCloud/clever-components/commit/1d1749479342103414526e94c0e27d7c88604273))

## [22.0.0](https://github.com/CleverCloud/clever-components/compare/21.0.1...22.0.0) (2025-09-30)


### ⚠ BREAKING CHANGES

* **cc-addon-admin:** the `cc-addon-delete` event payload has changed
    - The `confirmed: boolean` property has been removed since it is not
      longer necessary
* **cc-addon-admin:** use snake-case for all state types
* **cc-env-var-linked-services:** split smart component by type
* **cc-env-var-linked-services:** the properties have changed
    * `state.servicesState` property has been renamed to `state.services`
    * `state.servicesState[].type` has been removed

### 🚀 Features

* **cc-addon-admin:** add modal to confirm deletion ([01645e7](https://github.com/CleverCloud/clever-components/commit/01645e72a3033467547aa809baebf3591f95362b))
* **cc-addon-admin:** dispatch `cc-addon-name-was-changed` event ([70a16ad](https://github.com/CleverCloud/clever-components/commit/70a16add07ac8aac8de2e6ca1f0028a3a6c954cc))
* **cc-addon-admin:** dispatch `cc-addon-was-deleted` event ([397ffb6](https://github.com/CleverCloud/clever-components/commit/397ffb6ff528fa8ac65d2374e394a64009e4656d))
* **cc-addon-credentials-content:** make credentials labels more responsive ([7d6e380](https://github.com/CleverCloud/clever-components/commit/7d6e38003adab1ff5549ce2b3236e37ff09b825a))
* **cc-addon-header:** add `configLink` property to the state ([9e85e89](https://github.com/CleverCloud/clever-components/commit/9e85e89f10219a41cd36d191caad5a1e0781ab10))
* **cc-addon-header:** add Kubernetes to the stories ([742eaed](https://github.com/CleverCloud/clever-components/commit/742eaed684c9639462d6a01ec26bf48ca2461832))
* **cc-addon-info:** init component ([2476db9](https://github.com/CleverCloud/clever-components/commit/2476db93e8704f3cdf268c84ed713d3424c09d91))
* **cc-env-var-form:** add `linked-app` and `linked-addon` context ([69668c1](https://github.com/CleverCloud/clever-components/commit/69668c13ab5872a7e9bcbd2a409f1b813ba526bd))
* **cc-env-var-linked-services:** display CLI examples ([2b51e0d](https://github.com/CleverCloud/clever-components/commit/2b51e0da24d6f27deeb89d86c2c13ca563bd3a99))
* **cc-expand:** support `prefers-reduced-motion` ([8d68b07](https://github.com/CleverCloud/clever-components/commit/8d68b074431994801149320824e334e67f95aaf0))
* **cc-img-comparator:** init component ([0dfd3d3](https://github.com/CleverCloud/clever-components/commit/0dfd3d30e4856181a2769bc79a91c7e4bb76b6a9))
* **cc-visual-tests-report-entry:** init component ([1c4b09c](https://github.com/CleverCloud/clever-components/commit/1c4b09c6eda3a2f613f0ba42a189008d61ed5aff))
* **cc-visual-tests-report-menu:** init component ([4e754b9](https://github.com/CleverCloud/clever-components/commit/4e754b98b1bb3d2baebb69c921bb1348616a1e86))
* **cc-visual-tests-report:** init component ([3c9511b](https://github.com/CleverCloud/clever-components/commit/3c9511bb332426560253fc8b4458e86a8df67db4))


### 🐛 Bug Fixes

* **cc-addon-admin.smart:** set component back to `loaded` after API error ([17c8255](https://github.com/CleverCloud/clever-components/commit/17c8255430e9a488b1ed2768daddcba631e54bda))
* **cc-addon-admin.smart:** set component in error when loading fails ([ebd13d3](https://github.com/CleverCloud/clever-components/commit/ebd13d37311f519125ca149f270c3fef05634eaa))
* **cc-addon-credentials-content:** improve alignment for long values ([7679034](https://github.com/CleverCloud/clever-components/commit/7679034b08c332431cba0eb99a7502e0450be3d6))
* **cc-addon-header:** make documentation link dynamic ([982cba2](https://github.com/CleverCloud/clever-components/commit/982cba2c56b775c49e1d15b904f87ffb6d62e45c))


### 🛠 Code Refactoring

* **cc-addon-admin:** use snake-case for all state types ([534a6c8](https://github.com/CleverCloud/clever-components/commit/534a6c86bef2dc77212a00a278213eb2125bac97))
* **cc-env-var-linked-services:** simplify state ([dae473a](https://github.com/CleverCloud/clever-components/commit/dae473a6922b4ef701fe7b1dd513ed417f4a5bb0))
* **cc-env-var-linked-services:** split smart component by type ([3ca8588](https://github.com/CleverCloud/clever-components/commit/3ca8588cb791869a54b68810a2f9e9cfac561a7b))

## [21.0.1](https://github.com/CleverCloud/clever-components/compare/21.0.0...21.0.1) (2025-09-12)


### 🐛 Bug Fixes

* stop minifying HTML & CSS ([33475a1](https://github.com/CleverCloud/clever-components/commit/33475a180315ed98cdaf035f564121ec5451859d)), closes [#1539](https://github.com/CleverCloud/clever-components/issues/1539)

## [21.0.0](https://github.com/CleverCloud/clever-components/compare/20.0.1...21.0.0) (2025-09-11)


### ⚠ BREAKING CHANGES

* **cc-zone-picker:** use `cc-picker-option` for the implementation
* **cc-plan-picker:** use `cc-picker` for the implementation

### 🚀 Features

* **cc-addon-admin:** add smart part ([d875908](https://github.com/CleverCloud/clever-components/commit/d875908dd2477fe4b38d9036d970d2d0012fbdaa))
* **cc-addon-credentials-beta:** init component ([5dc6fb4](https://github.com/CleverCloud/clever-components/commit/5dc6fb461b09160a9618e8b06748d9dbc7fa7a65))
* **cc-addon-credentials-content:** init component ([002f7a1](https://github.com/CleverCloud/clever-components/commit/002f7a17bd06ceae43658b8dea49b99c29f059b3))
* **cc-addon-elasticsearch-options:** allow customizing logo base URL ([ee2604f](https://github.com/CleverCloud/clever-components/commit/ee2604fa5e22000dd86bf5a1e5ad059332c3edfe)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-addon-header:** init component ([a1cce35](https://github.com/CleverCloud/clever-components/commit/a1cce353b20c56fd6ad6ba6476d672e4a34aa1c9))
* **cc-elasticsearch-info:** allow customizing logo base URL ([e116c39](https://github.com/CleverCloud/clever-components/commit/e116c399857c4cd42e3a0aa80ba16abf2ef08e60)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-env-var-linked-services:** add smart part ([bc31678](https://github.com/CleverCloud/clever-components/commit/bc316784cc1f0cdbb53ec1c66970c71707e544fd))
* **cc-grafana-info:** allow customizing logo base URL ([4d75eb6](https://github.com/CleverCloud/clever-components/commit/4d75eb660d57dab055416459d2052dfa3d33ae0c)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-heptapod-info:** allow customizing logo base URL ([82eeed9](https://github.com/CleverCloud/clever-components/commit/82eeed9413301129bd9dd620f218650a5f5452a4)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-jenkins-info:** allow customizing logo base URL ([7841408](https://github.com/CleverCloud/clever-components/commit/7841408ba32939bca5475f4f29de9fca47e193c5)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-link:** add `download` attribute to handle download links ([5f5adb6](https://github.com/CleverCloud/clever-components/commit/5f5adb605053fb219765b75659af057abb58dad7)), closes [#1461](https://github.com/CleverCloud/clever-components/issues/1461)
* **cc-logs-app-access:** fallback city and country to empty string ([4afb2a2](https://github.com/CleverCloud/clever-components/commit/4afb2a221db7caff5d1c9b2d33d1bec18c8e1c01))
* **cc-logs-app-access:** skip non-http access logs ([16ceb37](https://github.com/CleverCloud/clever-components/commit/16ceb37047acaec204b50dac5dc4a999e6b7c7db))
* **cc-logs-app-access:** truncate status to 3 chars ([d14b900](https://github.com/CleverCloud/clever-components/commit/d14b9008f574f5a7473c5f89236393e61316a8f0))
* **cc-logs-app-access:** use ellipsis char when truncating city ([f5ba839](https://github.com/CleverCloud/clever-components/commit/f5ba8393a5e0dfcf3f5791e1e458029f20a29e0c))
* **cc-logs-app-runtime:** use ellipsis char when truncating instance ([9ec8a97](https://github.com/CleverCloud/clever-components/commit/9ec8a97253ff8a95c24ce619ec6e3e9f139e073f))
* **cc-matomo-info:** allow customizing logo base URL ([a538e3b](https://github.com/CleverCloud/clever-components/commit/a538e3bd6a9f6e867493fbe5c0874d32b27b0fb3)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-picker-option:** init component ([2939f3b](https://github.com/CleverCloud/clever-components/commit/2939f3b9bd272912c37df4c63e4ab9cee52bbec6))
* **cc-picker:** init component ([f7e24b7](https://github.com/CleverCloud/clever-components/commit/f7e24b766e7d570fd0841eb60568b7096a45cbdd))
* **cc-pricing-*:** allow customizing logo base URL ([be409f3](https://github.com/CleverCloud/clever-components/commit/be409f3051775a3fb2349b7b27b6e87bd1b4dffe)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **cc-zone:** allow customizing logo base URL ([b6615cd](https://github.com/CleverCloud/clever-components/commit/b6615cda3f20c13b8089bc8c22e25bd4582bfd45)), closes [#1531](https://github.com/CleverCloud/clever-components/issues/1531)
* **tokens:** add & update border related tokens ([53e246b](https://github.com/CleverCloud/clever-components/commit/53e246b7ff6ea9c40cb8cf73aa8105d2a5b28e4a))
* **tokens:** add disabled text color token ([f3e7e8c](https://github.com/CleverCloud/clever-components/commit/f3e7e8cd67bb4cc7e22690af69ad4e9f9fa1e256))


### 🐛 Bug Fixes

* **cc-addon-backups:** allow using the delete feature in french ([a5be563](https://github.com/CleverCloud/clever-components/commit/a5be5630a51f05acd7916f9048303c791ce07b16)), closes [#1508](https://github.com/CleverCloud/clever-components/issues/1508)
* **cc-block-details:** improve responsive ([cf1c87a](https://github.com/CleverCloud/clever-components/commit/cf1c87a0d805227b58a6b49b80756bbd7ccdf604)), closes [#1450](https://github.com/CleverCloud/clever-components/issues/1450)
* **cc-env-var-form.smart-env-var-app:** set timeout for restart toast ([2fcd51e](https://github.com/CleverCloud/clever-components/commit/2fcd51e38277c0d25ac5aaf170bfea1c23466073)), closes [#1520](https://github.com/CleverCloud/clever-components/issues/1520)
* **cc-env-var-form:** display restart button only if app has already been deployed ([cd74765](https://github.com/CleverCloud/clever-components/commit/cd74765d9f93f719bc509c30d5d10a1bdd6c9014))
* **cc-link:** only display download `cc-icon` on default mode ([e5bc7d2](https://github.com/CleverCloud/clever-components/commit/e5bc7d2109a7de78d5d26b62f245feaf2b7b9f1a))
* **cc-logs-addon-runtime:** use real addon id ([5fd57db](https://github.com/CleverCloud/clever-components/commit/5fd57db0b8c28b20378b1ea4ee9dbe4294ea52f3))
* **cc-notice:** align icon to top when no heading is present ([1a4114c](https://github.com/CleverCloud/clever-components/commit/1a4114c2a50c6013452bdba2e826ca6ab5c3be6d)), closes [#828](https://github.com/CleverCloud/clever-components/issues/828)
* **tokens:** set proper design token implementation ([26304be](https://github.com/CleverCloud/clever-components/commit/26304bec3b67ffc7a90d32105b98877e4b1c9f57))
* **translations:** adjust typography for english translations ([2b70bc8](https://github.com/CleverCloud/clever-components/commit/2b70bc8bdcef6ce97749bd69e61430526b02b5a9))
* **translations:** adjust typography for french translations ([9fde9e7](https://github.com/CleverCloud/clever-components/commit/9fde9e73e0eac8ad6bde40c3f7260aaa440396aa))


### 🛠 Code Refactoring

* **cc-plan-picker:** use `cc-picker` for the implementation ([34e43be](https://github.com/CleverCloud/clever-components/commit/34e43bee4b8acea3303863fe94af080069f74ba5))
* **cc-zone-picker:** use `cc-picker-option` for the implementation ([9069de3](https://github.com/CleverCloud/clever-components/commit/9069de38faafb0bc5d159de10517e2abe4ae27b6))

## [20.0.1](https://github.com/CleverCloud/clever-components/compare/20.0.0...20.0.1) (2025-08-07)


### 🐛 Bug Fixes

* **cc-env-var-form.smart-env-var-app:** support restart app and dispatch event ([1bc2ab2](https://github.com/CleverCloud/clever-components/commit/1bc2ab2b5e7ceb2d92afff001ac96a7b0c9d98dd))

## [20.0.0](https://github.com/CleverCloud/clever-components/compare/19.4.0...20.0.0) (2025-08-07)


### ⚠ BREAKING CHANGES

* **cc-env-var-form:** update context `env-var` name to `env-var-app`
* **cc-tcp-redirection-form:** change name property ressourceId to applicationId
* **cc-domain-management:** change name property ressourceId to applicationId

### 🚀 Features

* **cc-addon-backups:** add smart part ([b9ce398](https://github.com/CleverCloud/clever-components/commit/b9ce398fbd88406b70b42e623c22eb5ae71c44e0))
* **cc-env-var-form:** add smart part to env-var-app context ([0900ede](https://github.com/CleverCloud/clever-components/commit/0900ede53ef51de2483a091ce2a201e08ddfbd70))


### 🐛 Bug Fixes

* **cc-domain-management:** change name property ressourceId to applicationId ([c5fc385](https://github.com/CleverCloud/clever-components/commit/c5fc385db5ed0065ad8b85b52f4647ad48082ef9))
* **cc-domain-management:** pass the param applicationId from the smart part to the component ([796298c](https://github.com/CleverCloud/clever-components/commit/796298c8c4e8a4e8951ebdd56665a809a61318f8))
* **cc-env-var-form:** pass the param applicationId from the smart part to the component ([c3d1b6c](https://github.com/CleverCloud/clever-components/commit/c3d1b6cd6c6152fcd81cf0217f4e9fe30f25046e))
* **cc-env-var-form:** update context `env-var` name to `env-var-app` ([d62496b](https://github.com/CleverCloud/clever-components/commit/d62496bcdd9f325b2c0a66e523f1f7b679dcc11a))
* **cc-env-var-form:** update resourceId default value ([57fdd61](https://github.com/CleverCloud/clever-components/commit/57fdd6159c575405120123da68d65d66e537b5be))
* **cc-link:** make button mode closer to `cc-button` ([5a77cb9](https://github.com/CleverCloud/clever-components/commit/5a77cb93e114f04580a7a0762827a46c0964c58a)), closes [#1499](https://github.com/CleverCloud/clever-components/issues/1499)
* **cc-tcp-redirection-form:** change name property ressourceId to applicationId ([0386dbb](https://github.com/CleverCloud/clever-components/commit/0386dbbec1a81dd860f2ddf3c7d9725f3b64a69d))
* **cc-tcp-redirection-form:** pass the param applicationId from the smart part to the component ([d588d30](https://github.com/CleverCloud/clever-components/commit/d588d30b1eaa077cbb488c51589619ef8a80858a))

## [19.4.0](https://github.com/CleverCloud/clever-components/compare/19.3.1...19.4.0) (2025-07-25)


### 🚀 Features

* **cc-addon-backups:** add text and cc-code in the cc-block-details ([071cc89](https://github.com/CleverCloud/clever-components/commit/071cc8902299cc0afa8a2bba909b420900cbb9af))
* **cc-code:** init component ([b825734](https://github.com/CleverCloud/clever-components/commit/b8257342fa99197bcf249721177afbf90840d012))
* **cc-domain-management:** add text and cc-code in the cc-block-details ([563421f](https://github.com/CleverCloud/clever-components/commit/563421f73f66f6a8384a99661b5a253e36624e3f))
* **cc-env-var-form:** add text and cc-code in the cc-block-details ([45fc725](https://github.com/CleverCloud/clever-components/commit/45fc72560e8a4d393bbe0452e92bb16f09cf2b7c))
* **cc-product-card:** replace keywords with a productStatus ([3afde19](https://github.com/CleverCloud/clever-components/commit/3afde198c51c4a0a03ab68cdfe031078fe08b6e0))
* **cc-tcp-redirection-form:** add text and cc-code in the cc-block-details ([04ccdc9](https://github.com/CleverCloud/clever-components/commit/04ccdc9320101b5fe1dc89fbac730a83c79dcfd5))
* **cc-token-api-creation-form:** add text and cc-code in the cc-block-details ([8adec53](https://github.com/CleverCloud/clever-components/commit/8adec53de6bd9b7d4e58ccd3c76a74db3d022339))
* **cc-token-api-list:** add text and cc-code in the cc-block-details ([ccdd3a2](https://github.com/CleverCloud/clever-components/commit/ccdd3a21ff8d78f7477bddeb37a08bde63c3e3be))
* **cc-token-api-update-form:** add text and cc-code in the cc-block-details ([ff0dcf0](https://github.com/CleverCloud/clever-components/commit/ff0dcf06cdc4c4e48e6beb5ccdaf599bc09c2551))


### 🐛 Bug Fixes

* **cc-code:** fix component refresh ([85eef0f](https://github.com/CleverCloud/clever-components/commit/85eef0f36eda420ce817e1ee820f4c51ba975d55))
* **cc-input-text:** align back button correctly on multi ([a38b95a](https://github.com/CleverCloud/clever-components/commit/a38b95aefaf90328eed32e3722ac16467a0d19a4))

## [19.3.1](https://github.com/CleverCloud/clever-components/compare/19.3.0...19.3.1) (2025-07-09)


### 🐛 Bug Fixes

* **cc-invoice:** fix invoice download URL ([6324e0b](https://github.com/CleverCloud/clever-components/commit/6324e0b70fd693e2d25ae8b1e7ecf3c6caf55497))

## [19.3.0](https://github.com/CleverCloud/clever-components/compare/19.2.0...19.3.0) (2025-07-04)


### 🚀 Features

* **cc-addon-backups:** add cc-block-details in the footer ([35dfa73](https://github.com/CleverCloud/clever-components/commit/35dfa732bba8bcdad84d6f041d1a5e97d3b0a452))
* **cc-clipboard:** init component ([4bc1d0b](https://github.com/CleverCloud/clever-components/commit/4bc1d0b887d5f523139f787330a257d1e0f8bc9d))
* **cc-domain-management:** add cc-block-details in the footer ([8c792ae](https://github.com/CleverCloud/clever-components/commit/8c792aeec54cbde46519e235484ec073f407e176))
* **cc-env-var-form:** add cc-block-details in the footer ([47696e2](https://github.com/CleverCloud/clever-components/commit/47696e2828b6aad4b0b16a78a2c5e551a4a262d3))
* **cc-input-date:** always show the expected format ([06a3a6a](https://github.com/CleverCloud/clever-components/commit/06a3a6a8206013eb970cd2784818174ca7815845)), closes [#1456](https://github.com/CleverCloud/clever-components/issues/1456)
* **cc-input-date:** improve overflow and underflow examples in error messages ([0d468e5](https://github.com/CleverCloud/clever-components/commit/0d468e59eaea6c2410247e13213187b29d248e13)), closes [#1455](https://github.com/CleverCloud/clever-components/issues/1455)
* **cc-link:** init component ([27c9427](https://github.com/CleverCloud/clever-components/commit/27c9427a44faafe059d313fb57cd60aee35acca8))
* **cc-link:** update sanitize and translations ([6390463](https://github.com/CleverCloud/clever-components/commit/6390463f6fc12658e62073c0730028b224b0684d))
* **cc-tcp-redirection-form:** add cc-block-details in the footer ([b685573](https://github.com/CleverCloud/clever-components/commit/b685573bc71a28bc5b643c95ba844521cab709ea))
* **cc-web-features-tracker:** init component ([706405b](https://github.com/CleverCloud/clever-components/commit/706405b56b05c3ef9d236d157e849fdca44ae7b6))


### 🐛 Bug Fixes

* **cc-block:** update animation on hover & toggle ([542cf9d](https://github.com/CleverCloud/clever-components/commit/542cf9d163186d4390a83fa811448139cd46a664))
* **cc-button:** update opacity with --cc-opacity-when-disabled var ([ef275c9](https://github.com/CleverCloud/clever-components/commit/ef275c93ae4295367f135d1b01fd58032ddc7405))
* **cc-input-date, date-displayer,...:** remove obsolete eslint comments that set mocha / node env ([ee7962d](https://github.com/CleverCloud/clever-components/commit/ee7962d1c6492a446695fb86be0521ea39c444c4))
* **cc-input-number:** update opacity with --cc-opacity-when-disabled var ([3870369](https://github.com/CleverCloud/clever-components/commit/3870369910a0ee7f32b612e7d16ad3d18a569ac3))
* **cc-input-text:** add the possibility to use command key on implicit submit ([3e9ebd0](https://github.com/CleverCloud/clever-components/commit/3e9ebd086d639c48870b9c7e6f17bbec758dfb66))
* **cc-toggle:** update opacity with --cc-opacity-when-disabled var ([f985309](https://github.com/CleverCloud/clever-components/commit/f985309a5bc20cf45f251db3f007234a080176f9))
* **translations:** remove the extra "s" on "information" word ([67095e5](https://github.com/CleverCloud/clever-components/commit/67095e5354e3a6cc36fe060230fe9b9aae16527b))

## [19.2.0](https://github.com/CleverCloud/clever-components/compare/19.1.0...19.2.0) (2025-06-05)


### 🚀 Features

* **cc-token-api-list:** handle users with no password set ([f4e644d](https://github.com/CleverCloud/clever-components/commit/f4e644d1fa216c44936ab7036bef768b275e0571)), closes [#1431](https://github.com/CleverCloud/clever-components/issues/1431)


### 🐛 Bug Fixes

* **cc-addon-encryption-at-rest-option:** update docs links to prevent ([a4d2327](https://github.com/CleverCloud/clever-components/commit/a4d2327b3c6a27db3db6bc38cd9b1afc3fb7be46)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-domain-management:** update docs links to prevent 404 ([27eda62](https://github.com/CleverCloud/clever-components/commit/27eda6216d90a9acfd382ec2b24fdc261ea26fdb)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425)
* **cc-elasticsearch-info:** update docs links to prevent 404 ([de4c832](https://github.com/CleverCloud/clever-components/commit/de4c832f70af700cb1c171dff5a8c28780319dec)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425)
* **cc-env-var-create:** update docs links to prevent 404 ([f0f1137](https://github.com/CleverCloud/clever-components/commit/f0f113701e053c0a670ad04a5114d0e7259d3a6e)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-env-var-editor-expert:** update docs links to prevent 404 ([889a2e5](https://github.com/CleverCloud/clever-components/commit/889a2e5a1dda58e30b1341ab2df81f7b14de369c)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-env-var-editor-json:** update docs links to prevent 404 ([e006f1c](https://github.com/CleverCloud/clever-components/commit/e006f1c821c8379cba95f3d8ce7cb5be166a286d)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-env-var-form:** update docs links to prevent 404 ([fb0ccbb](https://github.com/CleverCloud/clever-components/commit/fb0ccbbf5cf4a4f4fd984ff834a57b12760869e3)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425)
* **cc-grafana-info:** update docs links to prevent 404 ([a85af35](https://github.com/CleverCloud/clever-components/commit/a85af352dad897b4b41873e6eaa7dd8143b57a6b)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425)
* **cc-heptapod-info:** update docs links to prevent 404 ([b6d147e](https://github.com/CleverCloud/clever-components/commit/b6d147ed6b29c5b8a68fd2aa500e87e610015985)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-invoice-list:** update docs links to prevent 404 ([2a8a5c2](https://github.com/CleverCloud/clever-components/commit/2a8a5c2f72eaf9109c4149f50d9031e5b83ed928)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-jenkins-info:** update docs links to prevent 404 ([8586008](https://github.com/CleverCloud/clever-components/commit/85860087b5d24c88d6447c8bc5d2e602a9274f79)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-matomo-info:** update docs links to prevent 404 ([c69f5fc](https://github.com/CleverCloud/clever-components/commit/c69f5fc2490f766d1b7292d0c8e135a5ebda9f91)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-orga-member-list:** update docs links to prevent 404 ([dcbe75a](https://github.com/CleverCloud/clever-components/commit/dcbe75a496b5a5bb8efb0731f3b5d258c5dfee54)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-ssh-key-list:** update docs links to prevent 404 ([a091ee5](https://github.com/CleverCloud/clever-components/commit/a091ee51d63b9ea0c86f58e14a030127f1eb7ae6)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-tcp-redirection-form:** update docs links to prevent 404 ([2154d14](https://github.com/CleverCloud/clever-components/commit/2154d140f30cc0738fe9e7eb8676571dbe19760f)), closes [#1425](https://github.com/CleverCloud/clever-components/issues/1425) [#1430](https://github.com/CleverCloud/clever-components/issues/1430)
* **cc-token-api-list:** remove typo in french introduction text ([87baf70](https://github.com/CleverCloud/clever-components/commit/87baf704be81f1e596aed28fa4361d2fc67ea649))
* **cc-token-oauth-list:** prevent images from being cropped ([8a923e6](https://github.com/CleverCloud/clever-components/commit/8a923e68c479f568acbb7273df1737f13caab9c4)), closes [#1439](https://github.com/CleverCloud/clever-components/issues/1439)

## [19.1.0](https://github.com/CleverCloud/clever-components/compare/19.0.0...19.1.0) (2025-05-28)


### 🚀 Features

* **cc-oauth-consumer-form:** init component ([b0c3d97](https://github.com/CleverCloud/clever-components/commit/b0c3d97af4b248ce8f436d4d3114943d364df7f5))
* **cc-token-api-creation-form:** init ([a0e313d](https://github.com/CleverCloud/clever-components/commit/a0e313da067d98de6b3b89d5f280437dcb565259)), closes [#1395](https://github.com/CleverCloud/clever-components/issues/1395)
* **cc-token-api-list:** add `modify` feature ([52f0c5e](https://github.com/CleverCloud/clever-components/commit/52f0c5eda94e79cf3249938fc8411e559108c1f7)), closes [#1406](https://github.com/CleverCloud/clever-components/issues/1406)
* **cc-token-api-list:** add doc link & CLI commands to block footer ([22c602c](https://github.com/CleverCloud/clever-components/commit/22c602c9857a2e92543a065a9f916b9ff4577f6f))
* **cc-token-api-list:** change API tokens doc link ([aed807c](https://github.com/CleverCloud/clever-components/commit/aed807c2821dc376578a545ed68ec3f76e1447a2))
* **cc-token-api-list:** support expired tokens ([c744864](https://github.com/CleverCloud/clever-components/commit/c7448648fda20ef43e55e63c51e55d894345aa78)), closes [#1407](https://github.com/CleverCloud/clever-components/issues/1407)
* **cc-token-api-update-form:** init ([84df701](https://github.com/CleverCloud/clever-components/commit/84df701002fa0f348e2c4f5d775ce8eadf0e708b)), closes [#1398](https://github.com/CleverCloud/clever-components/issues/1398)
* **cc-token-oauth-list:** add doc link to `cc-block` footer ([d12b532](https://github.com/CleverCloud/clever-components/commit/d12b532b76bc3ce63898eaa243af7f0292179e31)), closes [#1416](https://github.com/CleverCloud/clever-components/issues/1416)


### 🐛 Bug Fixes

* **cc-token-api-list:** add link styles ([6a09003](https://github.com/CleverCloud/clever-components/commit/6a090031c1ea6baeb90ba500c8f0c3bfaa550f02)), closes [#1410](https://github.com/CleverCloud/clever-components/issues/1410)
* **cc-token-api-list:** add missing word in english translation ([a414ecf](https://github.com/CleverCloud/clever-components/commit/a414ecf4be9fdb244e54d408a46d9e31f8e4b175))
* **cc-token-api-list:** prevent overflow when viewport is reduced ([1f01b8f](https://github.com/CleverCloud/clever-components/commit/1f01b8fb7056951ac26e334b569a07da32f96f37)), closes [#1414](https://github.com/CleverCloud/clever-components/issues/1414)

## [19.0.0](https://github.com/CleverCloud/clever-components/compare/18.4.0...19.0.0) (2025-05-16)


### ⚠ BREAKING CHANGES

* **cc-button:** refactor events
* **cc-input-text:** refactor events
* **cc-input-number:** refactor events
* **cc-input-date:** refactor events
* **cc-select:** refactor events
* **send-to-api:** refactor events
* **notification:** refactor events
* **form-control-elements:** refactor events
* **form:** refactor events
* **cc-plan-picker:** refactor events
* **cc-zone-picker:** refactor events
* **cc-zone-input:** refactor events
* **cc-token-session-list:** refactor events
* **cc-toggle:** refactor events
* **cc-toast:** refactor events
* **cc-tcp-redirection:** refactor events
* **cc-ssh-key-list:** refactor events
* **cc-pricing-product-consumption:** refactor events
* **cc-pricing-product:** refactor events
* **cc-pricing-header:** refactor events
* **cc-pricing-estimation:** refactor events
* **cc-popover:** refactor events
* **cc-orga-member-list:** refactor events
* **cc-orga-member-card:** refactor events
* **cc-order-summary:** refactor events
* **cc-notice:** refactor events
* **cc-logsmap:** refactor events
* **cc-map:** refactor events
* **cc-logs-instances:** refactor events
* **cc-logs-message-filter:** refactor events
* **cc-logs-loading-progress:** refactor events
* **cc-logs-date-range-selector:** refactor events
* **cc-logs-control:** refactor events
* **cc-logs:** refactor events
* **cc-kv-explorer:** refactor events
* **cc-kv-terminal:** refactor events
* **cc-kv-string-editor:** refactor events
* **cc-kv-set-explorer:** refactor events
* **cc-kv-list-explorer:** refactor events
* **cc-kv-hash-explorer:** refactor events
* **cc-grafana-info:** refactor events
* **cc-email-list:** refactor events
* **cc-domain-management:** refactor events
* **cc-addon-credentials:** stop dispatching `cc-addon-credentials:toggle-change` event
* **cc-block:** refactor events
* **cc-block-detail:** refactor events
* **cc-env-var-form:** refactor events
* **cc-env-var-editor-expert:** refactor events
* **cc-env-var-editor-json:** refactor events
* **cc-env-var-editor-simple:** refactor events
* **cc-env-var-create:** refactor events
* **cc-env-var-input:** refactor events
* **cc-header-app:** refactor events
* **cc-addon-option-form:** refactor events
* **cc-addon-option:** refactor events
* **cc-addon-admin:** refactor events
* **cc-addon-redis-options:** stop dispatching `cc-addon-redis-options:submit` event
* **cc-addon-postgresql-options:** stop dispatching `cc-addon-postgresql-options:submit` event
* **cc-addon-mysql-options:** stop dispatching `cc-addon-mysql-options:submit` event
* **cc-addon-mongodb-options:** stop dispatching `cc-addon-mongodb-options:submit` event
* **cc-addon-jenkins-options:** stop dispatching `cc-addon-jenkins-options:submit` event
* **cc-addon-elasticsearch-options:** stop dispatching `cc-addon-elasticsearch-options:submit`
* **cc-logs-addon-runtime:** stop dispatching `cc-logs-addon-runtime:options-change` event
* **cc-logs-app-access:** stop dispatching `cc-logs-app-access:options-change` event
* **cc-logs-app-runtime:** stop dispatching `cc-logs-app-runtime:options-change` event
* **cc-logs-control:** change `cc-logs-control:option-change` event detail

### 🚀 Features

* **cc-token-api-list:** init ([74aeaf3](https://github.com/CleverCloud/clever-components/commit/74aeaf352889000832a571d46e705c3243371703)), closes [#1370](https://github.com/CleverCloud/clever-components/issues/1370)
* **cc-token-oauth-list:** init ([b613d77](https://github.com/CleverCloud/clever-components/commit/b613d777cf56e1d9e5cff27757e6e06841f47e03)), closes [#1369](https://github.com/CleverCloud/clever-components/issues/1369)


### 🐛 Bug Fixes

* **cc-block-details:** fix folder name and update style ([327739b](https://github.com/CleverCloud/clever-components/commit/327739b491dbbfa1c1269bd01f01a31aa66e0715))
* **smart-manager:** avoid triggering `updateEverything` too early ([2b89985](https://github.com/CleverCloud/clever-components/commit/2b89985525d0c63782c0a4da4563b0b5ca79de73)), closes [#1384](https://github.com/CleverCloud/clever-components/issues/1384)


### 🛠 Code Refactoring

* **cc-addon-admin:** refactor events ([c459075](https://github.com/CleverCloud/clever-components/commit/c45907580cc355f8382d0682a07c90251694fb6d))
* **cc-addon-credentials:** stop dispatching `cc-addon-credentials:toggle-change` event ([e6edfb5](https://github.com/CleverCloud/clever-components/commit/e6edfb5ade8a10580f68fb19d077ddd2140eef76))
* **cc-addon-elasticsearch-options:** stop dispatching `cc-addon-elasticsearch-options:submit` ([091e46e](https://github.com/CleverCloud/clever-components/commit/091e46e11ae29bc322924dc6dbd98a72fbe7bd2d))
* **cc-addon-jenkins-options:** stop dispatching `cc-addon-jenkins-options:submit` event ([07b9ff9](https://github.com/CleverCloud/clever-components/commit/07b9ff9ade82d4b9c5b7c00aaac363e4aca57425))
* **cc-addon-mongodb-options:** stop dispatching `cc-addon-mongodb-options:submit` event ([42efb72](https://github.com/CleverCloud/clever-components/commit/42efb724444f40b1fc78a29fe3088bcf478b3577))
* **cc-addon-mysql-options:** stop dispatching `cc-addon-mysql-options:submit` event ([714fc0f](https://github.com/CleverCloud/clever-components/commit/714fc0f03742842d979685f873e0fbb0c57cd4d3))
* **cc-addon-option-form:** refactor events ([e5ccfc3](https://github.com/CleverCloud/clever-components/commit/e5ccfc3f35fad085828f8b98b5e9676e97498d81))
* **cc-addon-option:** refactor events ([1690837](https://github.com/CleverCloud/clever-components/commit/169083785f7551bad731a8646ba5618f8aa4e364))
* **cc-addon-postgresql-options:** stop dispatching `cc-addon-postgresql-options:submit` event ([6cb7c6f](https://github.com/CleverCloud/clever-components/commit/6cb7c6fdd679494af1c093d784ffd92da2d7a35d))
* **cc-addon-redis-options:** stop dispatching `cc-addon-redis-options:submit` event ([94e4b7a](https://github.com/CleverCloud/clever-components/commit/94e4b7a24c937b58b9f5bbc0bbef2dd4309f486f))
* **cc-block-detail:** refactor events ([7ef4d8b](https://github.com/CleverCloud/clever-components/commit/7ef4d8bba7129b8e1d562559df6b5772ea771768))
* **cc-block:** refactor events ([b68445a](https://github.com/CleverCloud/clever-components/commit/b68445a35005c7758bb0d257e33235ebfa6e7611))
* **cc-button:** refactor events ([2fcf216](https://github.com/CleverCloud/clever-components/commit/2fcf2164d48469a8c2da654d550ae8e985b6d9f6))
* **cc-domain-management:** refactor events ([21d1b5f](https://github.com/CleverCloud/clever-components/commit/21d1b5f27082ccc236f97644ef205e984523cf0b))
* **cc-email-list:** refactor events ([539da37](https://github.com/CleverCloud/clever-components/commit/539da371bc1fc588ac473ef69f3c11959dd2451a))
* **cc-env-var-create:** refactor events ([5488374](https://github.com/CleverCloud/clever-components/commit/5488374af75c6bd308571e8c5006bbdf265cfce6))
* **cc-env-var-editor-expert:** refactor events ([ffb5a0c](https://github.com/CleverCloud/clever-components/commit/ffb5a0cdf2a8f75081c5cdfaf843e3c06edf6c5c))
* **cc-env-var-editor-json:** refactor events ([8d9c6ca](https://github.com/CleverCloud/clever-components/commit/8d9c6ca3d8382bc0166df1a65587d6e8db7b5df7))
* **cc-env-var-editor-simple:** refactor events ([a0fa283](https://github.com/CleverCloud/clever-components/commit/a0fa283b69d6af4f5c771a52590da7b89a35df92))
* **cc-env-var-form:** refactor events ([66f90db](https://github.com/CleverCloud/clever-components/commit/66f90db6a86e58e3fef1a9305254282e7f7f9d7d))
* **cc-env-var-input:** refactor events ([fefd870](https://github.com/CleverCloud/clever-components/commit/fefd870dfb992037a1b97d425c606b881a5fcbba))
* **cc-grafana-info:** refactor events ([08fe143](https://github.com/CleverCloud/clever-components/commit/08fe14362d1db144d53c753766bee11ad26a01c0))
* **cc-header-app:** refactor events ([b7da8f5](https://github.com/CleverCloud/clever-components/commit/b7da8f5b910bbefa02d54c96d1397edeed95668e))
* **cc-input-date:** refactor events ([11992f3](https://github.com/CleverCloud/clever-components/commit/11992f3b19d0cc9d664294e41a99d68727e746a9))
* **cc-input-number:** refactor events ([64bdace](https://github.com/CleverCloud/clever-components/commit/64bdace50e443e82a325b6645d66fae796c92f0b))
* **cc-input-text:** refactor events ([f57e2cb](https://github.com/CleverCloud/clever-components/commit/f57e2cb928855c079bd17632e535078e97d631ae))
* **cc-kv-explorer:** refactor events ([3012e48](https://github.com/CleverCloud/clever-components/commit/3012e48555f166ab5332bb0cae25848811d8de41))
* **cc-kv-hash-explorer:** refactor events ([d412b50](https://github.com/CleverCloud/clever-components/commit/d412b50c6039f4ecaa0fb86bd5e966f82780e5e4))
* **cc-kv-list-explorer:** refactor events ([08b2c24](https://github.com/CleverCloud/clever-components/commit/08b2c24b587fc2f89690f6d8181772eff4e2bced))
* **cc-kv-set-explorer:** refactor events ([f5d5d24](https://github.com/CleverCloud/clever-components/commit/f5d5d24cb4affa95f137a9cb0ed47e1e52a0d5d3))
* **cc-kv-string-editor:** refactor events ([5f0a1e9](https://github.com/CleverCloud/clever-components/commit/5f0a1e96af0770452f2752e61152825b7af3b810))
* **cc-kv-terminal:** refactor events ([7bdf299](https://github.com/CleverCloud/clever-components/commit/7bdf2999bcb98e71a28203eaf3445c676b47f26d))
* **cc-logs-addon-runtime:** stop dispatching `cc-logs-addon-runtime:options-change` event ([3e79a5f](https://github.com/CleverCloud/clever-components/commit/3e79a5fa2cb709b21ec61ad5089166da43171c23))
* **cc-logs-app-access:** stop dispatching `cc-logs-app-access:options-change` event ([705b520](https://github.com/CleverCloud/clever-components/commit/705b520aa0925096a7412440219028a0ef464140))
* **cc-logs-app-runtime:** stop dispatching `cc-logs-app-runtime:options-change` event ([33212b8](https://github.com/CleverCloud/clever-components/commit/33212b811f52719f09c2ef60b19bd2f3dc6b58c8))
* **cc-logs-control:** change `cc-logs-control:option-change` event detail ([608606e](https://github.com/CleverCloud/clever-components/commit/608606ef4e657ac3b86f6424151ef6a36766a41c))
* **cc-logs-control:** refactor events ([bc1af60](https://github.com/CleverCloud/clever-components/commit/bc1af602c1fbea330730f9677517f3fb2d6152c9))
* **cc-logs-date-range-selector:** refactor events ([2d589e3](https://github.com/CleverCloud/clever-components/commit/2d589e3f00d06606654e4c2b090ac5bdc384c562))
* **cc-logs-instances:** refactor events ([3389c98](https://github.com/CleverCloud/clever-components/commit/3389c98a4e9aa6caf495a2e97556750ea3486696))
* **cc-logs-loading-progress:** refactor events ([917aacc](https://github.com/CleverCloud/clever-components/commit/917aacc4fe7c78faa57250f99a33d2a86fcd7f2f))
* **cc-logs-message-filter:** refactor events ([60f4ad9](https://github.com/CleverCloud/clever-components/commit/60f4ad99d22c4f57d28acc08efb2a1265186608f))
* **cc-logsmap:** refactor events ([a00cb45](https://github.com/CleverCloud/clever-components/commit/a00cb45a21976cb75fcc6451747174d5b5f5bc4d))
* **cc-logs:** refactor events ([e12e8aa](https://github.com/CleverCloud/clever-components/commit/e12e8aad362b1b8c8b1352493b0c55d446859056))
* **cc-map:** refactor events ([f0d3820](https://github.com/CleverCloud/clever-components/commit/f0d3820dbf0cecb9ff6556336bfe0a67b911e6c0))
* **cc-notice:** refactor events ([fed73d2](https://github.com/CleverCloud/clever-components/commit/fed73d2dcee068b87806256370b12ec6aaaae52b))
* **cc-order-summary:** refactor events ([ab8197d](https://github.com/CleverCloud/clever-components/commit/ab8197d6da19980192b20b7307b61b6e7e249ff6))
* **cc-orga-member-card:** refactor events ([6d60d57](https://github.com/CleverCloud/clever-components/commit/6d60d5758114a8878d7606a7d0618ff03697d465))
* **cc-orga-member-list:** refactor events ([86ef9cb](https://github.com/CleverCloud/clever-components/commit/86ef9cb6f855892f67c941ce5dbd65c2f58a8848))
* **cc-plan-picker:** refactor events ([5d0737b](https://github.com/CleverCloud/clever-components/commit/5d0737b1b26f1ad8f860976b249ba6a90675cfa7))
* **cc-popover:** refactor events ([19de8bb](https://github.com/CleverCloud/clever-components/commit/19de8bbaf6bd424674bce5f4fc41382be556e25e))
* **cc-pricing-estimation:** refactor events ([36eb0d1](https://github.com/CleverCloud/clever-components/commit/36eb0d10579ad119131117ce70edd86395b408a3))
* **cc-pricing-header:** refactor events ([53df30c](https://github.com/CleverCloud/clever-components/commit/53df30cca6b4e364563342e46af439844d152912))
* **cc-pricing-product-consumption:** refactor events ([d1a9c38](https://github.com/CleverCloud/clever-components/commit/d1a9c383901cbfcf728e933285095f14bf3d5a5f))
* **cc-pricing-product:** refactor events ([6f77777](https://github.com/CleverCloud/clever-components/commit/6f77777e46ca8d8d1e9bd412b42487ed3cc6b74b))
* **cc-select:** refactor events ([2a47112](https://github.com/CleverCloud/clever-components/commit/2a47112dbae4e8fbd68a0efa8c985724691807ce))
* **cc-ssh-key-list:** refactor events ([1d61a34](https://github.com/CleverCloud/clever-components/commit/1d61a3498cdcebf6aaf6bcff83c905d5778e3e32))
* **cc-tcp-redirection:** refactor events ([ea6a033](https://github.com/CleverCloud/clever-components/commit/ea6a0331eab39cf96bce235bf1c5fb6215599f65))
* **cc-toast:** refactor events ([89fb1d7](https://github.com/CleverCloud/clever-components/commit/89fb1d779873bfc3da523cce8cc3346e7932614c))
* **cc-toggle:** refactor events ([b5e2e32](https://github.com/CleverCloud/clever-components/commit/b5e2e323a4fe5da998e163d44efdd7b2939efa07))
* **cc-token-session-list:** refactor events ([a8d0896](https://github.com/CleverCloud/clever-components/commit/a8d0896fdd2e9cd1fa1529ef7198d652183c0a59))
* **cc-zone-input:** refactor events ([e84e88e](https://github.com/CleverCloud/clever-components/commit/e84e88e5538bd91fbfd43cf3e200eca1842fbf56))
* **cc-zone-picker:** refactor events ([1d595cd](https://github.com/CleverCloud/clever-components/commit/1d595cde1136e5dfd65cbba9887cef7a6b9725db))
* **form-control-elements:** refactor events ([3bc4fd9](https://github.com/CleverCloud/clever-components/commit/3bc4fd9f28e6fb984200da443d6fb3b77f5f2974))
* **form:** refactor events ([d93b949](https://github.com/CleverCloud/clever-components/commit/d93b949268a0e80af49c5511b81efe23f484e51c))
* **notification:** refactor events ([71425c7](https://github.com/CleverCloud/clever-components/commit/71425c75ee52aaf89a6e38d28df23e3d30252179))
* **send-to-api:** refactor events ([285e67d](https://github.com/CleverCloud/clever-components/commit/285e67de32dd0e8bbcc64abbf99de50480fae6c2))

## [18.4.0](https://github.com/CleverCloud/clever-components/compare/18.3.0...18.4.0) (2025-04-15)


### 🚀 Features

* **cc-oauth-consumer-info:** init component ([8016150](https://github.com/CleverCloud/clever-components/commit/80161505e43811978f24045d734a69f14c2bbf65))
* **cc-zone:** use diplayName when it's defined ([da9b0a7](https://github.com/CleverCloud/clever-components/commit/da9b0a79f71db8e95810ce14ab882988c0502b1a))

## [18.3.0](https://github.com/CleverCloud/clever-components/compare/18.2.0...18.3.0) (2025-04-09)


### 🚀 Features

* **cc-addon-linked-apps:** update zones API call with `ownerId` ([1797718](https://github.com/CleverCloud/clever-components/commit/17977184b370213c82f9bf1d15c9eca8a88fdef4))
* **cc-logs-*:** set a longer timeout for first log in cold mode ([e751fc4](https://github.com/CleverCloud/clever-components/commit/e751fc484093535f5f2ef138d11434eccb06087b))
* **cc-token-session-list:** init ([b294142](https://github.com/CleverCloud/clever-components/commit/b2941425e17d382d0ef64fba4a71c3ce802201ba)), closes [#1360](https://github.com/CleverCloud/clever-components/issues/1360)

## [18.2.0](https://github.com/CleverCloud/clever-components/compare/18.1.0...18.2.0) (2025-03-31)


### 🚀 Features

* **cc-block-detail:** init cc-block-detail component ([7584903](https://github.com/CleverCloud/clever-components/commit/75849030a817dd643074dcc3d6d6a0306cfd0c89))
* **cc-input-date:** add `--cc-form-label-gap` CSS custom property ([f553e29](https://github.com/CleverCloud/clever-components/commit/f553e29d95941f7944128a4b5900e5ba20f3ec8c)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **cc-input-number:** add `--cc-form-label-gap` CSS custom property ([09f49d6](https://github.com/CleverCloud/clever-components/commit/09f49d602ce2c0f6d3697e45d5d3f091ef77800c)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **cc-input-text:** add `--cc-form-label-gap` CSS custom property ([a6bb3ac](https://github.com/CleverCloud/clever-components/commit/a6bb3ace5787083bbc9b56ceb5b659fd4e107ace)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **cc-logs-addon-runtime:** dispatch `cc-logs-addon-runtime:options-change` event ([f150ba8](https://github.com/CleverCloud/clever-components/commit/f150ba8370de31aff14b4f3e1871e44b69d9eeba))
* **cc-logs-addon-runtime:** init component ([822cd9f](https://github.com/CleverCloud/clever-components/commit/822cd9fefd7e1ad5471bc7a2c8a88e2adcc3ce26))
* **cc-logs-app-access:** add date range selector ([c04621e](https://github.com/CleverCloud/clever-components/commit/c04621e906511735a9d9408a587f1a873ba686db))
* **cc-logs-control:** add a slot on the left of the logs container ([59fd2c2](https://github.com/CleverCloud/clever-components/commit/59fd2c2082abb73be34aa2259b66f757458b6065))
* **cc-logs-date-range-selector:** move the custom date range panel inside popover ([1a3b74a](https://github.com/CleverCloud/clever-components/commit/1a3b74aabf46246ce5320cb904c01d80d01f56aa))
* **cc-order-summary:** improve configuration item implementation ([dbdcf15](https://github.com/CleverCloud/clever-components/commit/dbdcf150804c85f4bc5b4de3a03b7186b0acea5b))
* **cc-plan-picker:** add some CSS custom properties ([383568c](https://github.com/CleverCloud/clever-components/commit/383568c9d5928b56b74eaeedf62c3adcb89fc485)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **cc-popover:** add 2 new css custom props for the trigger button styling ([3a8376d](https://github.com/CleverCloud/clever-components/commit/3a8376da51be00cb32ec2a4b83dbf95485e528b1))
* **cc-popover:** make sure focus outline is not clipped ([ac6cfe5](https://github.com/CleverCloud/clever-components/commit/ac6cfe5add7c44a96c6723bd6f33d3f72ef9136f))
* **cc-select:** add `--cc-form-label-gap` CSS custom property ([182e9e0](https://github.com/CleverCloud/clever-components/commit/182e9e0366e721efd329f665690bd2546ef3291e)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **cc-toggle:** add `--cc-form-label-gap` CSS custom property ([a53bf8f](https://github.com/CleverCloud/clever-components/commit/a53bf8f610fa8dd3594a751a2e52f0de996710e4)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **cc-zone-picker:** add some CSS custom properties ([5e175ea](https://github.com/CleverCloud/clever-components/commit/5e175ea153be9f739b3fa87ee7881d28d48b7a39)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)
* **tokens:** add form related design tokens ([73b7eb1](https://github.com/CleverCloud/clever-components/commit/73b7eb156200175184d60fa14a07d411f2e01677))


### 🐛 Bug Fixes

* **cc-logs-app-runtime:** fix instance selection in live mode ([2730792](https://github.com/CleverCloud/clever-components/commit/2730792bd9162b37ccaea9e8f8658c9c147b7db9)), closes [#1366](https://github.com/CleverCloud/clever-components/issues/1366)
* **cc-logs-date-range-selector:** fix `since` and `until` dates edition ([4c33133](https://github.com/CleverCloud/clever-components/commit/4c331337dabd75aa903a857759b0695ca3ac1292)), closes [#1356](https://github.com/CleverCloud/clever-components/issues/1356)
* **cc-logs:** fix case where lit virtualizer requests to render a `null` item ([32a7f14](https://github.com/CleverCloud/clever-components/commit/32a7f143945000e40b8c8aab91a69e56f360b90a))
* **cc-plan-picker:** add gap between plans and related plans ([c138283](https://github.com/CleverCloud/clever-components/commit/c138283f6e2539993b0418aac85f4ce8d787f38f)), closes [#1362](https://github.com/CleverCloud/clever-components/issues/1362)

## [18.1.0](https://github.com/CleverCloud/clever-components/compare/18.0.0...18.1.0) (2025-03-04)


### 🚀 Features

* **cc-form-control-element:** add form getter ([d150982](https://github.com/CleverCloud/clever-components/commit/d15098262539581ed5c9e4f4f2c9efb261454636)), closes [#1206](https://github.com/CleverCloud/clever-components/issues/1206)
* **cc-logs-app-access:** init component ([d3cf10e](https://github.com/CleverCloud/clever-components/commit/d3cf10e38f61f19a919443c32a4784fa0c257f4f))
* **cc-logs-application-view:** adapt to inline layout of `cc-logs-loading-progress` ([53509f5](https://github.com/CleverCloud/clever-components/commit/53509f5f14cae85f59674fcca9691932c1966177))
* **cc-logs-date-range-selector:** init component ([09560d0](https://github.com/CleverCloud/clever-components/commit/09560d091e2fff80313f432398fdaf4311a1aa0d)), closes [#1205](https://github.com/CleverCloud/clever-components/issues/1205) [#1021](https://github.com/CleverCloud/clever-components/issues/1021) [#1013](https://github.com/CleverCloud/clever-components/issues/1013)
* **cc-logs-loading-progress:** init component ([1c5f823](https://github.com/CleverCloud/clever-components/commit/1c5f8236ead7f38ca8551d4a9adcb3c5bc3146ad))
* **cc-logs-loading-progress:** inline layout ([e6c0fe5](https://github.com/CleverCloud/clever-components/commit/e6c0fe5189347bbc6c0dd806dfbea39a97aef8c5))
* **cc-logs-message-filter:** init component ([8fc0a2e](https://github.com/CleverCloud/clever-components/commit/8fc0a2e7a648971cb9a282a6c2e4a7427078eb1a))
* **cc-popover:** add `--cc-popover-padding` css prop ([8b6ca74](https://github.com/CleverCloud/clever-components/commit/8b6ca74a76ed6f82adb5fa12486ae331ae9a72d8)), closes [#1208](https://github.com/CleverCloud/clever-components/issues/1208)
* **cc-popover:** add disabled property ([0e6c08e](https://github.com/CleverCloud/clever-components/commit/0e6c08ecb1bc2f2f8410ce82b5db31d14fc63edb)), closes [#1207](https://github.com/CleverCloud/clever-components/issues/1207)


### 🐛 Bug Fixes

* **cc-logs-sandbox:** fix sandbox ([21be3ba](https://github.com/CleverCloud/clever-components/commit/21be3ba42111a0efab843bb409395e336cf648e1))

## [18.0.0](https://github.com/CleverCloud/clever-components/compare/17.1.1...18.0.0) (2025-02-19)


### ⚠ BREAKING CHANGES

* **cc-tile-metrics:** the smart context has changed
    - `grafanaLink` optional object property has been added,
    - `consoleGrafanaLink` property has been moved to `grafanaLink.console`,
    - `grafanaBaseLink` property has been moved to `grafanaLink.base`.
* **cc-email-list:** the properties have changed
    - `emails` property has been renamed to `emailListState`,
    - `emails.state` property has been renamed to `emailListState.type`,
    - `emails.value` property has been renamed to
      `emailListState.emailList`,
    - same logic applies to `secondaryAddressState` where `state` has been
      renamed to `type`.
* **cc-ssh-key-list:** the properties have changed
    - `keyData` property has been renamed to `keyListState`,
    - `keyData.state` property has been renamed to `keyListState.type`,
    - same logic applies to `SshKeyState` where `state` has been
      renamed to `type`.
* **cc-orga-member-list:** the properties have changed
    - `members` property has been renamed to `memberListState`,
    - `members.state` property has been renamed to `memberListState.type`,
    - `members.value` property has been renamed to
      `memberListState.memberList`,
    - same logic applies to `memberList` items where:
      - `member` has been renamed to `state`,
      - `member.state` has been renamed to `state.type`.
* **cc-orga-member-card:** the properties have changed
    - `member` property has been renamed to `state`,
    - `member.state` property has been renamed to `state.type`.
* **cc-addon-elasticsearch-options:** the `monthlyCost` format in `flavor` has changed
    - `options[number].flavor.monthlyCost` is now an object with two
      properties:
        - `currency` like 'EUR' or 'USD',
        - `amount` for the actual cost number.

### 🚀 Features

* **cc-addon-elasticsearch-options:** support multi-currency & disabled billing ([5d738f9](https://github.com/CleverCloud/clever-components/commit/5d738f90cabbeda24ae3f8e86e5117586064ff49))
* **cc-env-var-form:** add public `hasUnsavedModifications` getter ([5eba26f](https://github.com/CleverCloud/clever-components/commit/5eba26fbb7114163ed9aad4b6e897bd73e800658)), closes [#1327](https://github.com/CleverCloud/clever-components/issues/1327)
* **cc-tile-metrics:** add the ability to hide the grafana link ([40078bc](https://github.com/CleverCloud/clever-components/commit/40078bc9744d239dfd4f337c1084f1d453bd1801))


### 🐛 Bug Fixes

* **cc-addon-backups:** make sure overlays are displayed on top of everything ([75cdd2d](https://github.com/CleverCloud/clever-components/commit/75cdd2d4e53bb2fe6908bdbb98fd1c3890704521)), closes [#1334](https://github.com/CleverCloud/clever-components/issues/1334)
* **cc-badge:** add border-radius on host ([7f5bd71](https://github.com/CleverCloud/clever-components/commit/7f5bd71c7c93091bebba4206f6f197179b36d826)), closes [#990](https://github.com/CleverCloud/clever-components/issues/990)
* **cc-env-var-form:** change exposed config link ([5f187a4](https://github.com/CleverCloud/clever-components/commit/5f187a4dbc5418bb376d7c2d2a82cc2919663909)), closes [#970](https://github.com/CleverCloud/clever-components/issues/970)
* **cc-orga-member-card:** change iconBin to iconDelete ([4492ce3](https://github.com/CleverCloud/clever-components/commit/4492ce3ea9e2e56a86ce1ce643b7d41e29a12097)), closes [#1096](https://github.com/CleverCloud/clever-components/issues/1096)
* **cc-ssh-key-list:** reduce spacing below the first section ([d722028](https://github.com/CleverCloud/clever-components/commit/d722028d1d6ca7f4d8fda07a727c50c6c89b1c23)), closes [#1262](https://github.com/CleverCloud/clever-components/issues/1262)


### 🛠 Code Refactoring

* **cc-email-list:** rework properties to avoid impossible states ([2f74dd6](https://github.com/CleverCloud/clever-components/commit/2f74dd6b5febab30b8f1c8b02e0a5c716f0afe70)), closes [#1163](https://github.com/CleverCloud/clever-components/issues/1163)
* **cc-orga-member-card:** rework properties to avoid impossible states ([924a494](https://github.com/CleverCloud/clever-components/commit/924a494def3cf40023c7a13f7a06d080cf4af02d))
* **cc-orga-member-list:** rework properties to avoid impossible states ([8634aa6](https://github.com/CleverCloud/clever-components/commit/8634aa6dc2b5e91ee8369c0bd3ba2fcb43932b97)), closes [#1164](https://github.com/CleverCloud/clever-components/issues/1164)
* **cc-ssh-key-list:** rework properties to avoid impossible states ([9d81a3e](https://github.com/CleverCloud/clever-components/commit/9d81a3e9e2c9793089c1d116b71cbc71d18ad95e)), closes [#1165](https://github.com/CleverCloud/clever-components/issues/1165)

## [17.1.1](https://github.com/CleverCloud/clever-components/compare/17.1.0...17.1.1) (2025-02-10)


### 🐛 Bug Fixes

* move the `smart-manager.js` file back to the build root directory ([a758c27](https://github.com/CleverCloud/clever-components/commit/a758c27066bdf467a84e99b095c80a809cd1a267))

## [17.1.0](https://github.com/CleverCloud/clever-components/compare/17.0.0...17.1.0) (2025-02-06)


### 🚀 Features

* **cc-button:** throw error if both `waiting` & `disabled` are `true` ([3a8f191](https://github.com/CleverCloud/clever-components/commit/3a8f191756cdfc47b47313c2bc76969fa371e44f)), closes [#1124](https://github.com/CleverCloud/clever-components/issues/1124)
* **cc-kv-explorer:** add error state when fetching keys fails ([040431c](https://github.com/CleverCloud/clever-components/commit/040431cf90c62face596c9b31803d8ba482b6795))
* **cc-kv-hash-explorer:** refine state with `filtering` type ([8fb6198](https://github.com/CleverCloud/clever-components/commit/8fb61988c16e0393ba085c7f00ef9dc06b632e90))
* **cc-kv-list-explorer:** refine state with `filtering` type ([8b75d78](https://github.com/CleverCloud/clever-components/commit/8b75d78382f937efe4623073991dce37ac143f55))
* **cc-kv-set-explorer:** refine state with `filtering` type ([4eb3547](https://github.com/CleverCloud/clever-components/commit/4eb3547e19fa58daf6fe927d3b0b6f1d59cd1abe))
* **cc-plan-item:** init component ([127e92e](https://github.com/CleverCloud/clever-components/commit/127e92efda9d082c1f0cff1585e3f29dec690af0))
* **cc-plan-picker:** init component ([e262014](https://github.com/CleverCloud/clever-components/commit/e262014d1b6c2478e4e153153e18820073089174))
* **creation-tunnel:** init order summary component ([1defa80](https://github.com/CleverCloud/clever-components/commit/1defa802e777e17b4a023076d4d31208649479ef))


### 🐛 Bug Fixes

* **cc-addon-admin:** avoid focus loss during API calls ([d220b19](https://github.com/CleverCloud/clever-components/commit/d220b19c2d59bdba8048838483c760788b3378d2)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-domain-management:** avoid focus loss during API calls ([0436033](https://github.com/CleverCloud/clever-components/commit/04360335eb5188c77d6b6334c3bb7269a84426c8)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-email-list:** avoid focus loss during API calls ([644c04e](https://github.com/CleverCloud/clever-components/commit/644c04ed6b7f4c744678e947e3e4a8eb8f60fa62)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-email-list:** fix initialization of the `addEmailFormState` property when smart context is updated ([9c87e32](https://github.com/CleverCloud/clever-components/commit/9c87e3279cc3b5ca7f8aa3d28767307221b4de90))
* **cc-env-var-create:** avoid focus loss during API calls ([044d87d](https://github.com/CleverCloud/clever-components/commit/044d87dea8075f857ae3ffd733009b8dc5c5420f)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-env-var-editor-expert:** avoid focus loss during API calls ([a2f683a](https://github.com/CleverCloud/clever-components/commit/a2f683ab3d3d4bfb42df8b11689bb153ff2e11a9)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-kv-explorer:** fix race condition on key details loading using a shared `Semaphore` ([1274365](https://github.com/CleverCloud/clever-components/commit/12743659380fcdf35a3918bcf94320964c35d9f9))
* **cc-kv-explorer:** fix race condition when changing key selection ([b72fbd0](https://github.com/CleverCloud/clever-components/commit/b72fbd08bcfeba2699a8800c41a386d3a9d4844b))
* **cc-kv-explorer:** string key value is not reset when changing key ([8483f66](https://github.com/CleverCloud/clever-components/commit/8483f66772e2ccca2bea1577a03c03cd2cd3a410)), closes [#1276](https://github.com/CleverCloud/clever-components/issues/1276)
* **cc-kv-terminal:** avoid keyboard interaction when command is running ([4fae15b](https://github.com/CleverCloud/clever-components/commit/4fae15bcb0de1ba6574b03c435964d5f66d847d1))
* **cc-kv-terminal:** handle huge command history using `lit-virtualizer` ([2b89f01](https://github.com/CleverCloud/clever-components/commit/2b89f019b88a6b6a005c850b63762d1c6a7a66e6))
* **cc-orga-member-list:** avoid focus loss during API calls ([aec0fbb](https://github.com/CleverCloud/clever-components/commit/aec0fbb6b02690f6c675b3178c0d9d21e4bbc26d)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-pricing-product-consumption:** fix component state handling in smart logic ([27b6afe](https://github.com/CleverCloud/clever-components/commit/27b6afe643fef8a06fb458f7ebacc2d835415b10))
* **cc-pricing-product-consumption:** fix component state handling in smart logic ([27f20ab](https://github.com/CleverCloud/clever-components/commit/27f20ab64f3a1e0c886d8717b1a5f08bac51727f))
* **cc-ssh-key-list:** avoid focus loss during API calls ([04777a9](https://github.com/CleverCloud/clever-components/commit/04777a928335258effbb7be7cacf74d701b997d4)), closes [#1102](https://github.com/CleverCloud/clever-components/issues/1102)
* **cc-tile-metrics:** fix initialization of the `metricsState` property when smart context is updated ([b37c631](https://github.com/CleverCloud/clever-components/commit/b37c63112ed94e71460583cc9ece4a9f8638cdf2))
* **cc-tile-status-codes.smart:** remove status codes that are below `100` ([6b0b1df](https://github.com/CleverCloud/clever-components/commit/6b0b1df44ec3707a8abf40c148479a5e637a1cef))
* **cc-tile-status-codes:** fix 6XX..9XX translations ([6e20c39](https://github.com/CleverCloud/clever-components/commit/6e20c39e8d1c826db5bee557241c0e856fb1a817))
* **cc-zone-picker:** use `[@input](https://github.com/input)` instead of `[@change](https://github.com/change)` for event ([5121a4c](https://github.com/CleverCloud/clever-components/commit/5121a4c2c997f65d473a3cc43ccb5b5edb0281bf))
* **cc-zone-picker:** use `checked` property instead of attribute ([fc7ac6d](https://github.com/CleverCloud/clever-components/commit/fc7ac6d8cea2a7852eba796e160b34b28063a302)), closes [#1265](https://github.com/CleverCloud/clever-components/issues/1265)
* fix french Matomo loading error translation ([9468c45](https://github.com/CleverCloud/clever-components/commit/9468c45e08c60f9c25d3864732326d33f3ab3139))
* revert `top` a11y visually-hidden style ([16c8a6d](https://github.com/CleverCloud/clever-components/commit/16c8a6dccd19d4b3112b8a2b49354916a40e9297))

## [17.0.0](https://github.com/CleverCloud/clever-components/compare/16.4.0...17.0.0) (2024-12-05)


### ⚠ BREAKING CHANGES

* **cc-tile-metrics:** the following attributes are impacted
    - `metricsLink` has been renamed to `metrics-link`,
    - `metricsState` has been renamed to `metrics-state`,
    - `grafanaLinkState` has been renamed to `grafana-link-state`.
* **cc-addon-option-form:** rename `title` to `heading`
* **cc-addon-option:** rename `title` to `heading`
* **cc-pricing-page:** the component no longer supports hard coded change rate Prices displayed in pricing components are no longer computed based on hard coded change rate. Prices related to the selected currency come from the API priceSytem endpoint.
* **cc-pricing-estimation:** the component no longer supports hard coded change rate Prices displayed in pricing components are no longer computed based on hard coded change rate. Prices related to the selected currency come from the API priceSytem endpoint. This means the component now has a dedicated smart component ( `cc-pricing-estimation.smart`) to fetch the `priceSystem` corresponding to the selected currency everytime it changes.
* **cc-pricing-product-consumption:** the component no longer supports hard coded change rate Prices displayed in pricing components are no longer computed based on hard coded change rate. Prices related to the selected currency come from the API priceSytem endpoint. The component also relies on the new `state` prop for data coming from the API.
* **cc-pricing-product:** the component no longer supports hard coded change rate Prices displayed in pricing components are no longer computed based on hard coded change rate. Prices related to the selected currency come from the API priceSytem endpoint. The component also relies on the new `state` prop for data coming from the API.
* **cc-pricing-header:** the component no longer supports hard coded change rate Prices displayed in pricing components are no longer computed based on hard coded change rate. Prices related to the selected currency come from the API priceSytem endpoint.

### 🚀 Features

* **cc-pricing-estimation:** init smart & adapt to support priceSystem currency ([a67c3bc](https://github.com/CleverCloud/clever-components/commit/a67c3bc8c8fca6b4a35881d6a1395416473381da)), closes [#1167](https://github.com/CleverCloud/clever-components/issues/1167)
* **cc-pricing-header:** adapt to support priceSystem currency ([dd173cb](https://github.com/CleverCloud/clever-components/commit/dd173cb4f9bbd3f2fa8966b8dac967dcdbd75d06)), closes [#1167](https://github.com/CleverCloud/clever-components/issues/1167)
* **cc-pricing-page:** adapt to support priceSystem currency ([0d24ff5](https://github.com/CleverCloud/clever-components/commit/0d24ff5c0cac5823c21eccb82dc4534c1a0acfc8)), closes [#1167](https://github.com/CleverCloud/clever-components/issues/1167)
* **cc-pricing-product-consumption:** adapt to support priceSystem currency ([181feb6](https://github.com/CleverCloud/clever-components/commit/181feb6f4b75b2adda3ccad016a8be7a6b70cedb)), closes [#1167](https://github.com/CleverCloud/clever-components/issues/1167) [#1176](https://github.com/CleverCloud/clever-components/issues/1176) [#1109](https://github.com/CleverCloud/clever-components/issues/1109)
* **cc-pricing-product:** adapt to support priceSystem currency ([3316eb8](https://github.com/CleverCloud/clever-components/commit/3316eb84093f919eb542c55de8624df78c95dd71)), closes [#1167](https://github.com/CleverCloud/clever-components/issues/1167) [#1109](https://github.com/CleverCloud/clever-components/issues/1109) [#1174](https://github.com/CleverCloud/clever-components/issues/1174) [#1176](https://github.com/CleverCloud/clever-components/issues/1176)


### 🐛 Bug Fixes

* **cc-addon-backups:** make `delete` & `restore` overlays reponsive ([a98945a](https://github.com/CleverCloud/clever-components/commit/a98945a29058d2c86385a82ef7cc04d25021fc64)), closes [#1268](https://github.com/CleverCloud/clever-components/issues/1268)
* **cc-addon-option-form:** rename `title` to `heading` ([9bbc556](https://github.com/CleverCloud/clever-components/commit/9bbc55657c3357d093a94445ae3d77ec9db369f0)), closes [#1125](https://github.com/CleverCloud/clever-components/issues/1125)
* **cc-addon-option:** rename `title` to `heading` ([f0a85d3](https://github.com/CleverCloud/clever-components/commit/f0a85d347df7f5219c7725e016a28ea99375860c)), closes [#1125](https://github.com/CleverCloud/clever-components/issues/1125)
* **cc-block:** add css rules to the `slot name="content-body"` ([c7ac3e9](https://github.com/CleverCloud/clever-components/commit/c7ac3e918aac17ee55727bb59a0b4686e432b41c)), closes [#1259](https://github.com/CleverCloud/clever-components/issues/1259)
* **cc-domain-management:** restore loader & error message in the DNS config section ([beb7f8a](https://github.com/CleverCloud/clever-components/commit/beb7f8a0b374324b0da74bc4191fc5005c7cc582)), closes [#1261](https://github.com/CleverCloud/clever-components/issues/1261)
* **cc-pricing-*:** restore currency symbol display inside dropdowns ([89dede5](https://github.com/CleverCloud/clever-components/commit/89dede506e10f8597e66e58553ee1555526b69d6)), closes [#1223](https://github.com/CleverCloud/clever-components/issues/1223)
* **cc-tile-metrics:** use kebab case for all attributes ([8bff968](https://github.com/CleverCloud/clever-components/commit/8bff968e206a35292a7dcdda845d0106b073558c))
* **smart components:** allow optional `apiConfig` context params ([23fb6fd](https://github.com/CleverCloud/clever-components/commit/23fb6fd285ffde9c989c2861e0cc9e92b3daf39a)), closes [#1222](https://github.com/CleverCloud/clever-components/issues/1222)

## [16.4.0](https://github.com/CleverCloud/clever-components/compare/16.3.1...16.4.0) (2024-11-28)


### 🚀 Features

* **cc-domain-management:** make APEX domain DNS config more explicit ([e882e57](https://github.com/CleverCloud/clever-components/commit/e882e5704ab7762e3dc053b8d1148fc2b03fd9bf)), closes [#1231](https://github.com/CleverCloud/clever-components/issues/1231)
* **cc-kv-explorer:** add `refreshing` and `filtering` states ([db01d63](https://github.com/CleverCloud/clever-components/commit/db01d632642cd3c0b3c117804da6cff1b5a29faf))


### 🐛 Bug Fixes

* **cc-kv-explorer:** fix key type label on unsupported types ([bc59008](https://github.com/CleverCloud/clever-components/commit/bc59008fb479139d7260d146b0ce9191b0180b0c))
* **cc-kv-hash-explorer:** adjust gap between elements of the add form ([55735d4](https://github.com/CleverCloud/clever-components/commit/55735d4f5cdc986c0bb75440d19e8fd848f0a6bc))
* **cc-kv-hash-input:** adjust gap between elements ([950a2cc](https://github.com/CleverCloud/clever-components/commit/950a2cc86a419fe1e9e3ef7a80136f4cf34016b9))
* **cc-kv-list-explorer:** adjust gap between elements of the add form ([e60ded5](https://github.com/CleverCloud/clever-components/commit/e60ded5eba9538ac88ac8e8e40f9e899b18bfd42))
* **cc-kv-list-explorer:** fix copy to clipboard button a11y name ([ee692a6](https://github.com/CleverCloud/clever-components/commit/ee692a667535c0c8aa3574ef555246113d1ad309))
* **cc-kv-list-input:** adjust gap between elements ([07de28e](https://github.com/CleverCloud/clever-components/commit/07de28e5aca97cc6f8c730e4ff65f080da1a4037))
* **cc-kv-set-explorer:** adjust gap between elements of the add form ([4956312](https://github.com/CleverCloud/clever-components/commit/49563124c7cf4efde3626b0744f4a42a4769f460))
* **cc-kv-string-editor:** remove padding around component ([8434e2f](https://github.com/CleverCloud/clever-components/commit/8434e2fa6b7e211314db68dcfb15486c76e4345d))

## [16.3.1](https://github.com/CleverCloud/clever-components/compare/16.3.0...16.3.1) (2024-11-15)


### 🐛 Bug Fixes

* **cc-kv-explorer:** wrong gap between buttons in hash, list and set explorers ([038a5da](https://github.com/CleverCloud/clever-components/commit/038a5dadce7d206b9875ec36714bb67724a9eff5)), closes [#1236](https://github.com/CleverCloud/clever-components/issues/1236)

## [16.3.0](https://github.com/CleverCloud/clever-components/compare/16.2.0...16.3.0) (2024-11-15)


### 🚀 Features

* **cc-kv-explorer:** init component ([d6e3ee7](https://github.com/CleverCloud/clever-components/commit/d6e3ee744f816cff9685eca91a856805ede13888)), closes [#1177](https://github.com/CleverCloud/clever-components/issues/1177)
* **LostFocusController:** add an additional waiter ([327b180](https://github.com/CleverCloud/clever-components/commit/327b180edccf7cab22a18e02a6ad1ac8fb559c03)), closes [#1155](https://github.com/CleverCloud/clever-components/issues/1155)


### 🐛 Bug Fixes

* **cc-input-text:** fix `Ctrl`+`Enter` keystroke when in `multi` mode on Chrome ([5be2bcd](https://github.com/CleverCloud/clever-components/commit/5be2bcdc4942e0d13fc66b9c4dd3f977515a12e1)), closes [#861](https://github.com/CleverCloud/clever-components/issues/861)
* **cc-toast:** replace hard coded border radius with `--cc-border-radius-default` ([c3ae6bb](https://github.com/CleverCloud/clever-components/commit/c3ae6bb5c3c8e646a6fd28ff0638e5b2c336015e)), closes [#1232](https://github.com/CleverCloud/clever-components/issues/1232)
* fix `visually-hidden` style to prevent a strange bug in Chrome ([e05e85c](https://github.com/CleverCloud/clever-components/commit/e05e85cc2c4d084d0689749c3672704caea7d59f)), closes [#1200](https://github.com/CleverCloud/clever-components/issues/1200)

## [16.2.0](https://github.com/CleverCloud/clever-components/compare/16.1.0...16.2.0) (2024-10-30)


### 🚀 Features

* **cc-zone-picker:** add disabled and readonly modes ([a17dfd1](https://github.com/CleverCloud/clever-components/commit/a17dfd15cc6c88626192466741c8fadeb424cd31))


### 🐛 Bug Fixes

* **cc-block:** improve alignment in footer ([0a7e3ae](https://github.com/CleverCloud/clever-components/commit/0a7e3aedb360f502731cd7cefb2aca80c736ab8d))
* **cc-header-addon:** improve zone alignment in footer ([d875d57](https://github.com/CleverCloud/clever-components/commit/d875d5757fba33b8e710e762eb4f925d702de3ab))
* **cc-header-app:** improve zone alignment in footer ([8c72d23](https://github.com/CleverCloud/clever-components/commit/8c72d23761d8eec410653712bd9d2a0ca83ed847))
* **cc-zone:** improve alignment ([5b42c3d](https://github.com/CleverCloud/clever-components/commit/5b42c3d88f2b9233c2cdc8cdace76c3cc79629f2)), closes [#1226](https://github.com/CleverCloud/clever-components/issues/1226)

## [16.1.0](https://github.com/CleverCloud/clever-components/compare/16.0.0...16.1.0) (2024-10-22)


### 🚀 Features

* **cc-domain-management:** remove spacing between domain and path ([b5498f3](https://github.com/CleverCloud/clever-components/commit/b5498f31f89e24ca6ba9dda9d2685de34d7a0b7e)), closes [#1204](https://github.com/CleverCloud/clever-components/issues/1204)


### 🐛 Bug Fixes

* **cc-block:** remove margin bottom ([1ca09d5](https://github.com/CleverCloud/clever-components/commit/1ca09d553d9f07b8326fc47946b6d35e118b55ae))
* **cc-domain-management:** allow newly added domain to be marked as primary ([68c3961](https://github.com/CleverCloud/clever-components/commit/68c3961645aedb7dafeff7dd0822a6fde7592dd1)), closes [#1213](https://github.com/CleverCloud/clever-components/issues/1213)
* **cc-domain-management:** revert to initial gap ([993ff9f](https://github.com/CleverCloud/clever-components/commit/993ff9f106e4e77585f2c0b9551d3f6a0b32541a))
* **cc-env-var-form:** remove unnecessary link and fix typo in description text ([4b2e3f7](https://github.com/CleverCloud/clever-components/commit/4b2e3f701a125daf189937eef18b5395ac534023))
* **cc-invoice:** remove unnecessary padding ([458a488](https://github.com/CleverCloud/clever-components/commit/458a4889ac2f06d3c76421cafe5ddd73df7aeca5))

## [16.0.0](https://github.com/CleverCloud/clever-components/compare/15.3.0...16.0.0) (2024-10-21)


### ⚠ BREAKING CHANGES

* **cc-header-orga:** the footer slot has changed
    - `slot='footer'`: has been removed
    - `slot='footer-left'`: has been created
    - `slot='footer-right`: has been created
* **cc-addon-credentials:** the properties have changed
    - `toggleState`: property has been renamed to `toggle`
* **cc-block:** the properties have changed
    - `noHead`: property has been deleted
    - `state`: property has been renamed to `toggle`
    - `overlay`: property has been deleted

### 🚀 Features

* **cc-domain-management:** move doc link into `cc-block` footer slot ([6430b67](https://github.com/CleverCloud/clever-components/commit/6430b6772b69b2eab4c60a6024d02951f9581450))
* **cc-elasticsearch-info:** move doc link into `cc-block` footer slot ([ecfa136](https://github.com/CleverCloud/clever-components/commit/ecfa136ab24bccb1c218d9bf3908fb68fc56e60c))
* **cc-env-var-form:** move doc link into `cc-block` footer slot ([2be6567](https://github.com/CleverCloud/clever-components/commit/2be656740c9d98f8d80e55189829f47db26e0154))
* **cc-grafana-info:** move doc link into `cc-block` footer slot ([1f4940e](https://github.com/CleverCloud/clever-components/commit/1f4940e84f484606c30bb131754e5239418d60b4))
* **cc-heptapod-info:** move doc link into `cc-block` footer slot ([cab5c7e](https://github.com/CleverCloud/clever-components/commit/cab5c7e0d6d3d69a29c0d65b2406a3d278c53b6d))
* **cc-invoice-list:** move doc link into `cc-block` footer slot ([ff67820](https://github.com/CleverCloud/clever-components/commit/ff67820743d34c2b72c3152de8362cad6273fe7e))
* **cc-invoice-table:** support multi-currency ([a7a9ec2](https://github.com/CleverCloud/clever-components/commit/a7a9ec2eb89c611e6282c2399364c7b8447db592)), closes [#1171](https://github.com/CleverCloud/clever-components/issues/1171)
* **cc-invoice:** add `currency` as part of the `state` ([5590257](https://github.com/CleverCloud/clever-components/commit/5590257e047741e9d91c970b46ca426d7de121a0)), closes [#1169](https://github.com/CleverCloud/clever-components/issues/1169)
* **cc-jenkins-info:** move doc link into `cc-block` footer slot ([a23e8f7](https://github.com/CleverCloud/clever-components/commit/a23e8f755308d59e58102b8744f4579ceb8aa7e3))
* **cc-matomo-info:** move doc link into `cc-block` footer slot ([20ef5fa](https://github.com/CleverCloud/clever-components/commit/20ef5fa9c866e9e975cd3abc2fb4b5678d15a361))
* **cc-orga-member-list:** move doc link into `cc-block` footer slot ([7f4e006](https://github.com/CleverCloud/clever-components/commit/7f4e006d6c2ae9daf71436c5168e8be90cc29b7b))
* **cc-ssh-key-list:** move doc link into `cc-block` footer slot ([841a584](https://github.com/CleverCloud/clever-components/commit/841a5845dc3d77bf5475d95892acd62a0251d722))
* **cc-tcp-redirection-form:** move doc link into `cc-block` footer slot ([b619304](https://github.com/CleverCloud/clever-components/commit/b619304375b52e39dd9be430b4db07cabe82da1f))


### 🛠 Code Refactoring

* **cc-addon-credentials:** adapt component with the new `cc-block` ([2e39c47](https://github.com/CleverCloud/clever-components/commit/2e39c4763f1db9e9c12bd88b7b59ee5a41f1fd99))
* **cc-block:** rework component and introduce slot stack ([7bb3425](https://github.com/CleverCloud/clever-components/commit/7bb34257a205d5d3de4cecdfb4acfda2b9f2fdf9)), closes [#225](https://github.com/CleverCloud/clever-components/issues/225)
* **cc-header-orga:** adapt component with the new `cc-block` ([9107721](https://github.com/CleverCloud/clever-components/commit/9107721be75964991fe13ede59a41175cc479f1a))

## [15.3.0](https://github.com/CleverCloud/clever-components/compare/15.2.2...15.3.0) (2024-10-09)


### 🚀 Features

* **cc-zone-card:** init component ([ca935db](https://github.com/CleverCloud/clever-components/commit/ca935db16a7b9758649268a1113d6184da171946))
* **cc-zone-picker:** init component ([07517d6](https://github.com/CleverCloud/clever-components/commit/07517d642ad8d289f4446c91c794d4ea17059f6f))

## [15.2.2](https://github.com/CleverCloud/clever-components/compare/15.2.1...15.2.2) (2024-10-07)


### 🐛 Bug Fixes

* **cc-domain-management:** update `cleverapps` docs link ([f2b44ac](https://github.com/CleverCloud/clever-components/commit/f2b44ac41d9d04f7975bbc88d84380956ddb4ad5)), closes [#1173](https://github.com/CleverCloud/clever-components/issues/1173)
* **cem-types-plugin:** ignore non relative path imports ([bbe2c02](https://github.com/CleverCloud/clever-components/commit/bbe2c029d18348e70d90bd90366ff6a9410daa2c))
* **storybook:** update storybook config ([b4eea78](https://github.com/CleverCloud/clever-components/commit/b4eea787854cf201a4d5d76783c2ffeb414b3fe6))

## [15.2.1](https://github.com/CleverCloud/clever-components/compare/15.2.0...15.2.1) (2024-08-07)


### 🐛 Bug Fixes

* **cc-domain-management:** fix typo & improve texts ([5132105](https://github.com/CleverCloud/clever-components/commit/5132105692a639dc62e76daa1eb2c18abb8b1548))

## [15.2.0](https://github.com/CleverCloud/clever-components/compare/15.1.1...15.2.0) (2024-08-05)


### 🚀 Features

* **cc-domain-management:** display all A Records within a single input ([cf58a0c](https://github.com/CleverCloud/clever-components/commit/cf58a0c48a1cd990305468dd8d7770a0079fddb8)), closes [#1134](https://github.com/CleverCloud/clever-components/issues/1134)


### 🐛 Bug Fixes

* **cc-domain-management:** improve responsive aspect ([dca9c74](https://github.com/CleverCloud/clever-components/commit/dca9c742a5f78bd6d5196ea55ee7cf8c0461f9ed)), closes [#1126](https://github.com/CleverCloud/clever-components/issues/1126)

## [15.1.1](https://github.com/CleverCloud/clever-components/compare/15.1.0...15.1.1) (2024-07-30)


### 🐛 Bug Fixes

* **cc-input-text:** match text and input ([7e156b4](https://github.com/CleverCloud/clever-components/commit/7e156b402873caa74b963e154ee6ab59f702edec)), closes [#1130](https://github.com/CleverCloud/clever-components/issues/1130)
* **cc-toast:** decrease paragraph margins ([388b7db](https://github.com/CleverCloud/clever-components/commit/388b7db11b067dcb2d88db36c7295f6089d2543e)), closes [#1127](https://github.com/CleverCloud/clever-components/issues/1127)

## [15.1.0](https://github.com/CleverCloud/clever-components/compare/15.0.1...15.1.0) (2024-07-25)


### 🚀 Features

* **cc-domain-management:** init ([f4d0146](https://github.com/CleverCloud/clever-components/commit/f4d0146cd21dbc7b332a26d8c7069f2277e22263)), closes [#1095](https://github.com/CleverCloud/clever-components/issues/1095)
* **i18n-sanitize:** authorize `&lt;span&gt;` elements ([21bfad0](https://github.com/CleverCloud/clever-components/commit/21bfad07899eb81c905c071f22be9e184ecf076c))


### 🐛 Bug Fixes

* prettier adr wasn't in the correct directory ([07e944b](https://github.com/CleverCloud/clever-components/commit/07e944b6c0eab1788afd545ab2976c802f869695))

## [15.0.1](https://github.com/CleverCloud/clever-components/compare/15.0.0...15.0.1) (2024-06-28)


### 🐛 Bug Fixes

* **cc-input-date:** fix Enter keystroke when not into a form element ([31bcb3c](https://github.com/CleverCloud/clever-components/commit/31bcb3cb22f7c0061bc5d589c1a5f7001491f1a6))
* **cc-input-number:** fix Enter keystroke when not into a form element ([aa9fa07](https://github.com/CleverCloud/clever-components/commit/aa9fa0730bb10715a505130f3739163a7d7c3240))
* **cc-input-text:** fix Enter keystroke when not into a form element ([c23f31a](https://github.com/CleverCloud/clever-components/commit/c23f31a7949563cc1b4f6554672b17cfe5d30fa7))

## [15.0.0](https://github.com/CleverCloud/clever-components/compare/14.1.1...15.0.0) (2024-06-28)


### ⚠ BREAKING CHANGES

* **cc-orga-member-list:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-ssh-key-list:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-email-list:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-button:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-select:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-input-text:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-input-number:** an `ElementInternals` polyfill is required to support Safari before version 16.4
* **cc-input-date:** an `ElementInternals` polyfill is required to support Safari before version 16.4

### 🚀 Features

* **cc-button:** implement element internals ([9040c22](https://github.com/CleverCloud/clever-components/commit/9040c22b46f03b87c1626195d6e0376ca063edba))
* **cc-input-date:** implement element internals ([3928fcc](https://github.com/CleverCloud/clever-components/commit/3928fcca34380e69990a3cf8066dca4f3bd52f06))
* **cc-input-number:** implement element internals ([695c934](https://github.com/CleverCloud/clever-components/commit/695c934963f83cdd819cb455a90292e585b39fea))
* **cc-input-text:** implement element internals ([5bbf548](https://github.com/CleverCloud/clever-components/commit/5bbf54821bccc956616810baece3f9c23cf58f5d))
* **cc-logs:** add `Home` and `End` keystrokes ([8dc21b7](https://github.com/CleverCloud/clever-components/commit/8dc21b78c938899b3f87b2e2f822e9897ee72306)), closes [#1009](https://github.com/CleverCloud/clever-components/issues/1009)
* **cc-logs:** add ctrl+A keystroke for selecting all log lines ([1610cb2](https://github.com/CleverCloud/clever-components/commit/1610cb28ba59e736d444d0f8a870f60105aba1ec)), closes [#1008](https://github.com/CleverCloud/clever-components/issues/1008)
* **cc-logs:** make copy button more visible ([08ffc0d](https://github.com/CleverCloud/clever-components/commit/08ffc0db14f1fbd8cc864155ef8f4644a2473af5)), closes [#1012](https://github.com/CleverCloud/clever-components/issues/1012)
* **cc-logs:** select whole log line with triple click ([7c46e49](https://github.com/CleverCloud/clever-components/commit/7c46e498d5f7589db9f99eb2ee0a8c4d62596fcd)), closes [#1006](https://github.com/CleverCloud/clever-components/issues/1006)
* **cc-select:** implement element internals ([4a5a13d](https://github.com/CleverCloud/clever-components/commit/4a5a13d8d651521a9cca1681df362de68b088e28))
* **forms:** add framework for element internals support ([1d52fbb](https://github.com/CleverCloud/clever-components/commit/1d52fbb66b59bca6bffd319fa5a18996240b4718))


### 🛠 Code Refactoring

* **cc-email-list:** implement the add-secondary-email form with the new form mechanism ([be5b6c2](https://github.com/CleverCloud/clever-components/commit/be5b6c257e3e131c897a19335139442fa4f4e832))
* **cc-orga-member-list:** implement the create-key form with the new form mechanism ([9929b0a](https://github.com/CleverCloud/clever-components/commit/9929b0aeaaf07c0ef01efffa5c94fec92a29b19c))
* **cc-ssh-key-list:** implement the create-key form with the new form mechanism ([c4e49f4](https://github.com/CleverCloud/clever-components/commit/c4e49f40f5e59b41103ce97cb8cae60592012375))

## [14.1.1](https://github.com/CleverCloud/clever-components/compare/14.1.0...14.1.1) (2024-06-21)


### 🐛 Bug Fixes

* **cc-tile-metrics:** use memtrics to populate `lastMemValue` ([f18cd50](https://github.com/CleverCloud/clever-components/commit/f18cd508bad67cabef864816203c9e36c75612d4)), closes [#1092](https://github.com/CleverCloud/clever-components/issues/1092)

## [14.1.0](https://github.com/CleverCloud/clever-components/compare/14.0.1...14.1.0) (2024-06-19)


### 🚀 Features

* **cc-logs-application-view:** dispatch event when date range selection changes ([04c376c](https://github.com/CleverCloud/clever-components/commit/04c376cf30b5df8f1cc2585a72b69c8bb7244110))
* **cc-logs-application-view:** enhance filtering ([eaa96cf](https://github.com/CleverCloud/clever-components/commit/eaa96cf8bb2c5e4012778f5d865a2d8c4cf0692d)), closes [#1073](https://github.com/CleverCloud/clever-components/issues/1073) [#1014](https://github.com/CleverCloud/clever-components/issues/1014)
* **cc-logs-application-view:** init from a date range selection passed into the smart context ([9cdeb1f](https://github.com/CleverCloud/clever-components/commit/9cdeb1f428e028bccf14eb35a627bacb7e47dd36)), closes [#1075](https://github.com/CleverCloud/clever-components/issues/1075)


### 🐛 Bug Fixes

* **cc-logs-instances:** make sure deploying instances grid layout is never broken ([eddeac7](https://github.com/CleverCloud/clever-components/commit/eddeac7c55ed603133ce5b6d703f4f3e382ac319)), closes [#1070](https://github.com/CleverCloud/clever-components/issues/1070)

## [14.0.1](https://github.com/CleverCloud/clever-components/compare/14.0.0...14.0.1) (2024-06-17)


### 🐛 Bug Fixes

* **cc-header-orga:** center enterprise icons vertically ([0fc4a8a](https://github.com/CleverCloud/clever-components/commit/0fc4a8a3284a19ee173f645853fa9ff727239fbb)), closes [#1084](https://github.com/CleverCloud/clever-components/issues/1084)
* **cc-tile-status-codes.smart:** pass `warpConfig` instead of `apiConfig` ([bdd02cd](https://github.com/CleverCloud/clever-components/commit/bdd02cda92e186b569955f9904f3e13f95f10fb9)), closes [#1085](https://github.com/CleverCloud/clever-components/issues/1085)

## [14.0.0](https://github.com/CleverCloud/clever-components/compare/13.3.1...14.0.0) (2024-06-12)


### ⚠ BREAKING CHANGES

* **cc-addon-credentials:** The `addonType` value for Materia KV is now `materia-kv` instead of `materiadb-kv`
* **cc-pricing-header:** the properties have changed
    - `zones`: property has been renamed to `state`
    - `zones.state`: property has been renamed to `type`
* **cc-header-addon:** the properties have changed
    - `state`: new property containing the whole state
    - `addon`: property has been deleted as it is now part of the state
    - `version`: property has been deleted as it is now part of the state
    - `zone`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-header-app:** the properties have changed
    - `state`: new property containing the whole state of the component
      - `app`: property has been deleted as it is now part of the `state` property
      - `status`: property has been deleted as it is now part of the `state` property
      - `running-commit`: property has been deleted as it is now part of the
        `state` property
      - `starting-commit`: property has been deleted as it is now part of the
        `state` property
      - `zone`: property has been deleted as it is now part of the
        `state` property
      - `error`: property has been deleted as it is now part of the `state` property
* **cc-zone-input:** the properties have changed   - `state`: new property containing the whole state   - `zones`: property has been deleted as it is now part of the state   - `error`: property has been deleted as it is now part of the state
* **cc-zone:** the properties have changed
    - `state`: new property containing the whole state
    - `zone`: property has been deleted as it is now part of the state
* **cc-invoice-table:** the properties have changed
    - `state`: new property containing the whole state
    - `invoices`: property has been deleted as it is now part of the state
* **cc-addon-admin:** the properties have changed
    - `state`: new property containing the whole state
    - `addon`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
    - `saving`: property has been deleted as it is now part of the state
* **cc-doc-list:** the properties have changed
    - `state`: new property containing the whole state
    - `docs`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-doc-card:** the properties have changed
    - `state`: new property containing the whole state
    - `description`: property has been deleted as it is now part of the state
    - `heading`: property has been deleted as it is now part of the state
    - `icons`: property has been deleted as it is now part of the state
    - `link`: property has been deleted as it is now part of the state
* **cc-tile-scalability:** the properties have changed
    - `state`: new property containing the whole state
    - `scalability`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-header-orga:** the properties have changed
    - The `orga` component property has been renamed to `state`
      - The `orga.state` state property has been renamed to `state.type`
* **cc-addon-features:** the properties have changed
    - `state`: new property containing the whole state
    - `features`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-addon-backups:** the properties have changed
    - `state`: new property containing the whole state
    - `backups`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-heptapod-info:** the properties have changed
    - `state`: new property containing the whole state
    - `statistics`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-elasticsearch-info:** the properties have changed
    - `state`: new property containing the whole state
    - `error`: property has been deleted as it is now part of the state
    - `links`: property has been deleted as it is now part of the state
* **cc-matomo-info:** the properties have changed
    - `state`: new property containing the whole state
    - `matomoLink`: property has been deleted as it is now part of the state as `matomoUrl`
    - `mysqlLink`: property has been deleted as it is now part of the state as `mysqlUrl`
    - `phpLink`: property has been deleted as it is now part of the state as `phpUrl`
    - `redisLink`: property has been deleted as it is now part of the state as `redisUrl`
    - `error`: property has been deleted as it is now part of the state
* **cc-tcp-redirection-form:** the properties have changed
    - The `redirections` component property has been renamed to `state`
      - The `redirections.state` state property has been renamed to `state.type`
      - The `redirections.value` state property has been renamed to `state.redirections`
* **cc-tcp-redirection:** the properties have changed
    - The `redirection` component property has been renamed to `state`
      - The `redirection.state` state property has been renamed to `state.type`
* **cc-article-card:** the properties have changed
    - `state`: new property containing the whole state
    - `title`: property has been deleted as it is now part of the state
    - `description`: property has been deleted as it is now part of the state
    - `banner`: property has been deleted as it is now part of the state
    - `date`: property has been deleted as it is now part of the state
    - `link`: property has been deleted as it is now part of the state
* **cc-tile-requests:** the properties have changed
    - `state`: new property containing the whole state
    - `error`: property has been deleted as it is now part of the state
    - `data`: property has been deleted as it is now part of the state
* **cc-tile-metrics:** the properties have changed
    - `metrics`: property has been renamed to `state`
    - `metrics.state`: property has been renamed to `type`
    - `grafanaLink`: property has been replaced by an object property named `grafanaLinkState`

### 🐛 Bug Fixes

* **cc-addon-credentials:** change `addonType` value for Materia KV ([3ab0d56](https://github.com/CleverCloud/clever-components/commit/3ab0d565ca4963cfd79b7cdc334507483949c22c)), closes [#1068](https://github.com/CleverCloud/clever-components/issues/1068)


### 🛠 Code Refactoring

* **cc-addon-admin:** rework properties to avoid impossible states ([954ebd2](https://github.com/CleverCloud/clever-components/commit/954ebd26fff6fe4146ce9448e36859c40f71a549))
* **cc-addon-backups:** rework properties to avoid impossible st… ([ea9c40f](https://github.com/CleverCloud/clever-components/commit/ea9c40fe5ffd4a0327d321e2e17d672dc6639e42))
* **cc-addon-features:** rework properties to avoid impossible states ([89f1a4f](https://github.com/CleverCloud/clever-components/commit/89f1a4fd4867d248434a4743282b9dd5f43ac2a1))
* **cc-article-card:** rework properties to avoid impossible states ([675d1ca](https://github.com/CleverCloud/clever-components/commit/675d1cadc0d1ae1628ae5431b77b3db4263312a3))
* **cc-doc-card:** rework properties to avoid impossible states ([b4d4f87](https://github.com/CleverCloud/clever-components/commit/b4d4f878fe841e4781f56a7108f4b47646041816))
* **cc-doc-list:** rework properties to avoid impossible states ([1ef23ee](https://github.com/CleverCloud/clever-components/commit/1ef23ee704103e72f31f782fd14fe0d518312515))
* **cc-elasticsearch-info:** rework properties to avoid impossible states ([26fde7d](https://github.com/CleverCloud/clever-components/commit/26fde7d0da8758b67fb424c6a9bd549b73333d2c))
* **cc-header-addon:** rework properties to avoid impossible states ([ceea4ab](https://github.com/CleverCloud/clever-components/commit/ceea4ab2069889db06d16dc5b4d9418b9313966f))
* **cc-header-app:** rework properties to avoid impossible states ([721bf45](https://github.com/CleverCloud/clever-components/commit/721bf4517fb10dd4c73aca3b2cb40bc586d8ba01))
* **cc-header-orga:** rework properties to avoid impossible states ([fd2b737](https://github.com/CleverCloud/clever-components/commit/fd2b737949bc66bbece8a3efc44814757a3f0016))
* **cc-heptapod-info:** rework properties to avoid impossible states ([654dbba](https://github.com/CleverCloud/clever-components/commit/654dbba667e9132b77c67adb448204037c49cd8c))
* **cc-invoice-table:** rework properties to avoid impossible states ([1f7ee73](https://github.com/CleverCloud/clever-components/commit/1f7ee73af79583166e8864b1137008242242e775))
* **cc-matomo-info:** rework properties to avoid impossible states ([cbfc1f7](https://github.com/CleverCloud/clever-components/commit/cbfc1f7da313d5079911f533c5ef17730d08ac51))
* **cc-pricing-header:** rework properties to avoid impossible states ([7a8bad2](https://github.com/CleverCloud/clever-components/commit/7a8bad20bceb4177ae4531366382b38ff1e27be0))
* **cc-tcp-redirection-form:** rework properties to avoid impossible states ([267ea82](https://github.com/CleverCloud/clever-components/commit/267ea827e1898b5c8409a72602d1aee57cad24e7))
* **cc-tcp-redirection:** rework properties to avoid impossible states ([08b2fcd](https://github.com/CleverCloud/clever-components/commit/08b2fcd8aa4cf855bf25d674e88b1f7f4fa0a7d8))
* **cc-tile-metrics:** rework properties to avoid impossible states ([26da5af](https://github.com/CleverCloud/clever-components/commit/26da5afd1eb407d913860201013bd78f1106cc47))
* **cc-tile-requests:** rework properties to avoid impossible states ([b6d3477](https://github.com/CleverCloud/clever-components/commit/b6d34778e82bf9ffcac8e0e6139214486d6bd550))
* **cc-tile-scalability:** rework properties to avoid impossible states ([aeabe7b](https://github.com/CleverCloud/clever-components/commit/aeabe7bea2c336ba8d524abf6b625b11e1ab2461))
* **cc-zone-input:** rework properties to avoid impossible states ([3475635](https://github.com/CleverCloud/clever-components/commit/3475635aeac2b75d79c60e87e44be638adeeab56))
* **cc-zone:** rework properties to avoid impossible states ([9e9dceb](https://github.com/CleverCloud/clever-components/commit/9e9dcebb9a583c886253ca25b45d5aaf59373d26))

## [13.3.1](https://github.com/CleverCloud/clever-components/compare/13.3.0...13.3.1) (2024-05-31)


### 🐛 Bug Fixes

* **cc-addon-credentials:** update Materia branding ([bf9c68f](https://github.com/CleverCloud/clever-components/commit/bf9c68ff370e62fe9d2658f36509015ed1dc475e))

## [13.3.0](https://github.com/CleverCloud/clever-components/compare/13.2.0...13.3.0) (2024-05-06)


### 🚀 Features

* **cc-addon-admin:** adapt the danger zone text to match different situations ([8dfea44](https://github.com/CleverCloud/clever-components/commit/8dfea4443705e07cea3353543ffcc9a229bfb0d6)), closes [#1018](https://github.com/CleverCloud/clever-components/issues/1018)
* **cc-logsmap:** allow the configuration of modes (availability and order) ([71cc825](https://github.com/CleverCloud/clever-components/commit/71cc825946b2f105b42714a66b53e39ed8b6aae7)), closes [#1040](https://github.com/CleverCloud/clever-components/issues/1040)


### 🐛 Bug Fixes

* **cc-addon-admin:** remove improper spacing within the danger zone ([219a612](https://github.com/CleverCloud/clever-components/commit/219a6127b73a38aa6b7dc7fd3b324f044e604352)), closes [#1042](https://github.com/CleverCloud/clever-components/issues/1042)

## [13.2.0](https://github.com/CleverCloud/clever-components/compare/13.1.0...13.2.0) (2024-04-12)


### 🚀 Features

* **cc-logs-application-view:** add a fullscreen button mode ([d6c7e36](https://github.com/CleverCloud/clever-components/commit/d6c7e3687200db12caa615baa1a0b25cb84bcaa5)), closes [#983](https://github.com/CleverCloud/clever-components/issues/983)
* **cc-logs-application-view:** init component ([732b48e](https://github.com/CleverCloud/clever-components/commit/732b48ec9ed51bd2b96f283a842a894663f0aef9)), closes [#967](https://github.com/CleverCloud/clever-components/issues/967)
* **cc-logs-control:** add header slot ([9fcbff6](https://github.com/CleverCloud/clever-components/commit/9fcbff681475fdbf576472cbd4635e6cc2e233aa)), closes [#964](https://github.com/CleverCloud/clever-components/issues/964)
* **cc-logs-instances:** add tooltips to commit label and instance index ([438751c](https://github.com/CleverCloud/clever-components/commit/438751cd3cfc671c78d361335aecfd2a759f5b65))
* **cc-logs,cc-logs-control:** add the ability to filter on logs' message ([362c9ba](https://github.com/CleverCloud/clever-components/commit/362c9ba432671a3f1193350ce96216f796571b86))
* **cc-popover:** add `--cc-popover-trigger-button-width` css property ([3e1dc1c](https://github.com/CleverCloud/clever-components/commit/3e1dc1ccaea83c4ad8f15b3b58b1ea72d79c4739))
* **cc-smart-container:** allow optional property in smart context ([c62f172](https://github.com/CleverCloud/clever-components/commit/c62f1725200b3bf8689139f797e7c34b224f3f9c))


### 🐛 Bug Fixes

* **cc-input-date:** fix date formatting at midnight ([bc67946](https://github.com/CleverCloud/clever-components/commit/bc679461abee8dbff17b6aafe6d92308aa2f8adb))
* **cc-logs-application-view:** fix loading message visibility hover black theme ([ba1e0b4](https://github.com/CleverCloud/clever-components/commit/ba1e0b44a37bfdb29b6990066e76f77a8ae45e09)), closes [#1019](https://github.com/CleverCloud/clever-components/issues/1019)
* **cc-logs-control:** fix the event detail when metadata-display option changes ([222e110](https://github.com/CleverCloud/clever-components/commit/222e1103adac02726883fd4640074c21cd5d8f9e))
* **cc-logs-instances:** fix instance selection ([3ff0206](https://github.com/CleverCloud/clever-components/commit/3ff0206e1505d72027e55a146b184bc1b8854361))
* **cc-logs-instances:** fix sort order of the instances when grouped by deployments ([0bb4d18](https://github.com/CleverCloud/clever-components/commit/0bb4d1837060f85686a8f5438306be017c663455))
* **cc-logs-instances:** fix spacing around deployment relative date ([7a95572](https://github.com/CleverCloud/clever-components/commit/7a95572f5240827fb5465903cd97c722dc4f8f39)), closes [#965](https://github.com/CleverCloud/clever-components/issues/965)
* **cc-logs:** do not collapse spaces in log messages ([90f3d9f](https://github.com/CleverCloud/clever-components/commit/90f3d9f0c0f8557308c53de313d1aa7cd91d8ec8)), closes [#965](https://github.com/CleverCloud/clever-components/issues/965)
* **cc-logs:** do not include hidden metadata into clipboard ([ca7cacb](https://github.com/CleverCloud/clever-components/commit/ca7cacb3caf9838e0cd42cffe017d7a5ab4d2a2a))
* **cc-logs:** fix spacing between metadata and message ([a7534ef](https://github.com/CleverCloud/clever-components/commit/a7534ef5b3e4673283facdd8bc71ad33b42b6ab2))

## [13.1.0](https://github.com/CleverCloud/clever-components/compare/13.0.0...13.1.0) (2024-04-03)


### 🚀 Features

* **cc-addon-credentials:** add support for materiadb-kv ([5fce8de](https://github.com/CleverCloud/clever-components/commit/5fce8def6fa136924408e145309911908ca1d978)), closes [#992](https://github.com/CleverCloud/clever-components/issues/992)
* **cc-addon-credentials:** add support for port ([d474dbc](https://github.com/CleverCloud/clever-components/commit/d474dbc115802829487f3e0b6e2229c5a88061df)), closes [#992](https://github.com/CleverCloud/clever-components/issues/992)
* **cc-addon-credentials:** adjust translations for host and token ([21f13f8](https://github.com/CleverCloud/clever-components/commit/21f13f8c616bfbe1d6407ce8d06c1691a09706c1)), closes [#992](https://github.com/CleverCloud/clever-components/issues/992)
* **cc-addon-credentials:** adjust translations for Pulsar ([53e6370](https://github.com/CleverCloud/clever-components/commit/53e6370bc01af4aa3584666262c61bb32ffd43dd))
* **cc-product-list:** init component ([a6454bf](https://github.com/CleverCloud/clever-components/commit/a6454bfa5f292fb11f290956ff77b91019cd21ed)), closes [#892](https://github.com/CleverCloud/clever-components/issues/892)


### 🐛 Bug Fixes

* **cc-button:** prevent click events in skeleton / waiting ([1239779](https://github.com/CleverCloud/clever-components/commit/123977936308c0659754cb78ef598dd2ab6f1fc8)), closes [#994](https://github.com/CleverCloud/clever-components/issues/994)
* **cc-link:** remove href in skeleton ([ae4719d](https://github.com/CleverCloud/clever-components/commit/ae4719dc769cfe07347c0e2b5e266a3eb3fb2ee8)), closes [#994](https://github.com/CleverCloud/clever-components/issues/994)

## [13.0.0](https://github.com/CleverCloud/clever-components/compare/12.0.0...13.0.0) (2024-03-07)


### ⚠ BREAKING CHANGES

* **cc-popover:** remove the `accessibleName` prop & associated attribute
* **cc-icon:** remove the `accessibleName` prop & associated attribute
* **cc-button:** remove the `accessibleName` prop & associated attribute
* **cc-badge:** remove the `iconAccessibleName` prop & associated attribute
* **cc-img:** remove the `accessibleName` prop & associated attribute
* **cc-env-var-linked-services:** the properties have changed
    - `state`: new property containing the whole state
    - `services`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-env-var-form:** the properties have changed
    - `state`: new property containing the whole state
    - `variables`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
    - `parserOptions`: property has been deleted as it is now part of the state
    - `saving`: property has been deleted as it is now part of the state
* **cc-env-var-editor-json:** the properties have changed
    - `state`: new property containing the whole state
    - `variables`: property has been deleted as it is now part of the state
    - `parserOptions`: property has been deleted as it is now part of the state
* **cc-env-var-editor-expert:** the properties have changed
    - `state`: new property containing the whole state
    - `variables`: property has been deleted as it is now part of the state
    - `parserOptions`: property has been deleted as it is now part of the state
* **cc-env-var-editor-simple:** the properties have changed
    - `state`: new property containing the whole state
    - `variables`: property has been deleted as it is now part of the state
    - `mode`: property has been deleted as it is now part of the state
* **cc-env-var-create:** change property `mode` to `validationMode`
* **cc-article-list:** the properties have changed
    - `state`: new property containing the whole state
    - `articles`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-invoice-list:** the properties have changed
    - `state`: new property containing the whole state
    - `invoices`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-tile-instances:** the properties have changed
    - `state`: new property containing the whole state
    - `instances`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-invoice:** the properties have changed
    - `state`: new property containing the whole state
    - `invoice`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
    - `number`: property has been deleted as it is now part of the state
* **cc-addon-linked-apps:** the properties have changed
    - `state`: new property containing the whole state
    - `applications`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-tile-deployments:** the properties have changed
    - `state`: new property containing the whole state
    - `deployments`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state
* **cc-grafana-info:** all properties have been merged into a new `state` property.
* **cc-jenkins-info:** all properties have been merged into a new `state` property.
* **cc-tile-status-codes:** the properties have changed
    - `state`: new property containing the whole state
    - `statusCodes`: property has been deleted as it is now part of the state
    - `error`: property has been deleted as it is now part of the state

### 🚀 Features

* add error event from `sendToApi` calls ([4ac5415](https://github.com/CleverCloud/clever-components/commit/4ac541519ff2c47fb70f1b84d8ade5832c24ccae)), closes [#956](https://github.com/CleverCloud/clever-components/issues/956)
* **cc-badge:** remove the `iconAccessibleName` prop & associated attribute ([6c322c3](https://github.com/CleverCloud/clever-components/commit/6c322c3d0b8b40655322afcaf34ffd65a31f760c))
* **cc-button:** remove the `accessibleName` prop & associated attribute ([8a7a0f0](https://github.com/CleverCloud/clever-components/commit/8a7a0f0cbe39bed7262df770eb09975556585f41))
* **cc-icon:** remove the `accessibleName` prop & associated attribute ([5e311d0](https://github.com/CleverCloud/clever-components/commit/5e311d0e76521cc4f4fe1f4ff1c922b67daf339f))
* **cc-img:** remove the `accessibleName` prop & associated attribute ([9019da7](https://github.com/CleverCloud/clever-components/commit/9019da713bcbb6bfcbdf9c8cd0dbbe05b34e5779))
* **cc-input-date:** adds label style customization ([f6433c3](https://github.com/CleverCloud/clever-components/commit/f6433c30ffbd4b7af9533c75ec0717b92afad55b)), closes [#888](https://github.com/CleverCloud/clever-components/issues/888)
* **cc-input-number:** adds label style customization ([e0702d8](https://github.com/CleverCloud/clever-components/commit/e0702d80c9828c2872879863429fbc86103f5e0d)), closes [#888](https://github.com/CleverCloud/clever-components/issues/888)
* **cc-input-text:** adds label style customization ([51fa2f4](https://github.com/CleverCloud/clever-components/commit/51fa2f411f48f56bc4b1aa21bab228b632402a20)), closes [#888](https://github.com/CleverCloud/clever-components/issues/888)
* **cc-loader:** add accessibleName property ([d69a36a](https://github.com/CleverCloud/clever-components/commit/d69a36a3e5fbe589cef9e31f871095f9ed3102ba)), closes [#870](https://github.com/CleverCloud/clever-components/issues/870)
* **cc-logs-control:** init component ([24e6768](https://github.com/CleverCloud/clever-components/commit/24e6768b4a42f66189657d56680e048155af26e9)), closes [#908](https://github.com/CleverCloud/clever-components/issues/908)
* **cc-logs-instance:** init component ([d87e87a](https://github.com/CleverCloud/clever-components/commit/d87e87a1621d2b9543943af407f2ee66e1c74cbe)), closes [#877](https://github.com/CleverCloud/clever-components/issues/877)
* **cc-popover:** remove the `accessibleName` prop & associated attribute ([4b47ebb](https://github.com/CleverCloud/clever-components/commit/4b47ebb64e37163b5b3f3487a319e8252e421ac4))
* **cc-product-card:** init component ([9b63536](https://github.com/CleverCloud/clever-components/commit/9b63536dd704ed8de5d2dc9ccf52ba9ad9205be4)), closes [#891](https://github.com/CleverCloud/clever-components/issues/891)
* **cc-select:** adds label style customization ([e0edcc0](https://github.com/CleverCloud/clever-components/commit/e0edcc0f76f5495b5c1878f2c20b90a7f629e55b)), closes [#888](https://github.com/CleverCloud/clever-components/issues/888)
* **cc-toggle:** adds label style customization ([1556ecc](https://github.com/CleverCloud/clever-components/commit/1556ecc49bb620280376767aba9b616e69b50705)), closes [#888](https://github.com/CleverCloud/clever-components/issues/888)


### 🐛 Bug Fixes

* **cc-badge:** use `iconA11yName` in `iconAccessibleName` getter/setter ([92af579](https://github.com/CleverCloud/clever-components/commit/92af579377aa7bf659ffae39412549ce6df85ecc)), closes [#934](https://github.com/CleverCloud/clever-components/issues/934)
* **smart-component:** protect from abortController nullity when smart component is disconnected ([c714dcd](https://github.com/CleverCloud/clever-components/commit/c714dcd095e3376de1b254b7338e77dbb9487cd3)), closes [#968](https://github.com/CleverCloud/clever-components/issues/968)


### 🛠 Code Refactoring

* **cc-addon-linked-apps:** migrate to the new smart component design ([69a999b](https://github.com/CleverCloud/clever-components/commit/69a999b9d38d4c43c5fed8f9984aed3dd563788c))
* **cc-article-list:** migrate to the new smart component design ([4711406](https://github.com/CleverCloud/clever-components/commit/4711406f02450cbcf629627592fd89d2a334cd02)), closes [#921](https://github.com/CleverCloud/clever-components/issues/921)
* **cc-env-var-create:** change property `mode` to `validationMode` ([264208b](https://github.com/CleverCloud/clever-components/commit/264208b8b8c8bff8f5180f7192040992f7eecda9))
* **cc-env-var-editor-expert:** rework properties to make impossible state impossible ([b3c26de](https://github.com/CleverCloud/clever-components/commit/b3c26de64be3247d47f87b32f9d1bf28936b34df)), closes [#926](https://github.com/CleverCloud/clever-components/issues/926)
* **cc-env-var-editor-json:** rework properties to make impossible state impossible ([901cfac](https://github.com/CleverCloud/clever-components/commit/901cfac772bfb58e47e1ea319fead5fdf32e7c62)), closes [#926](https://github.com/CleverCloud/clever-components/issues/926)
* **cc-env-var-editor-simple:** rework properties to make impossible state impossible ([201b8af](https://github.com/CleverCloud/clever-components/commit/201b8afafa460f493dec3ad66c04b7c5ae8118e6)), closes [#926](https://github.com/CleverCloud/clever-components/issues/926)
* **cc-env-var-form:** migrate to the new smart component design ([0425b6c](https://github.com/CleverCloud/clever-components/commit/0425b6c741e9b3bf5ae4d3c578763a9ad64e7042)), closes [#926](https://github.com/CleverCloud/clever-components/issues/926)
* **cc-env-var-linked-services:** rework properties to make impossible state impossible ([069f8cd](https://github.com/CleverCloud/clever-components/commit/069f8cda0358657c4c3399281f45c922be60670c)), closes [#926](https://github.com/CleverCloud/clever-components/issues/926)
* **cc-grafana-info:** migrate to the new smart component design ([9e404f6](https://github.com/CleverCloud/clever-components/commit/9e404f691e956a5b22328f5b4d7be29276b11462)), closes [#923](https://github.com/CleverCloud/clever-components/issues/923)
* **cc-invoice-list:** migrate to the new smart component design ([488d928](https://github.com/CleverCloud/clever-components/commit/488d928fe97be801f5eb17337339a4dd653e952d)), closes [#922](https://github.com/CleverCloud/clever-components/issues/922)
* **cc-invoice:** migrate to the new smart component design ([2e9764e](https://github.com/CleverCloud/clever-components/commit/2e9764eb43719e936382494daba573e63998e93d)), closes [#920](https://github.com/CleverCloud/clever-components/issues/920)
* **cc-jenkins-info:** migrate to the new smart component design ([6228419](https://github.com/CleverCloud/clever-components/commit/622841957e7b775c3747b7542159031fc7f05be8)), closes [#925](https://github.com/CleverCloud/clever-components/issues/925)
* **cc-tile-deployments:** rework properties to make impossible state impossible ([45e9a96](https://github.com/CleverCloud/clever-components/commit/45e9a96080cb152a356002b4abdaec6519788373)), closes [#942](https://github.com/CleverCloud/clever-components/issues/942)
* **cc-tile-instances:** rework properties to make impossible state impossible ([e469f81](https://github.com/CleverCloud/clever-components/commit/e469f811f082352995c48f51f596b00ad40aa75f))
* **cc-tile-status-codes:** migrate to the new smart component design ([fc5dc71](https://github.com/CleverCloud/clever-components/commit/fc5dc7142c119ea9abd5d6693465f9192ff81024)), closes [#924](https://github.com/CleverCloud/clever-components/issues/924)

## [12.0.0](https://github.com/CleverCloud/clever-components/compare/11.2.1...12.0.0) (2023-12-18)


### ⚠ BREAKING CHANGES

* **cc-header-orga:** check the `HeaderOrgaState` type to adapt your code to the new state API.
* **cc-img:** replace prop text by accessibleName

### 🚀 Features

* **cc-ansi-palette:** init component ([9b01309](https://github.com/CleverCloud/clever-components/commit/9b0130916883ca4d281a18fac50b7ca3bfab3e07)), closes [#883](https://github.com/CleverCloud/clever-components/issues/883)
* **cc-badge:** deprecate `icon-accessible-name` in favor of `icon-a11y-name` ([8b25182](https://github.com/CleverCloud/clever-components/commit/8b251825c27e28009068d8fcfc4f188a033473f6)), closes [#893](https://github.com/CleverCloud/clever-components/issues/893)
* **cc-button:** deprecate `accessible-name` in favor of `a11y-name` ([8ceaab5](https://github.com/CleverCloud/clever-components/commit/8ceaab5684be2eab18d0a15d48a1cf46eda9076d)), closes [#893](https://github.com/CleverCloud/clever-components/issues/893)
* **cc-button:** implement parts of ARIA API ([014c592](https://github.com/CleverCloud/clever-components/commit/014c592f879aa879520cc0ba0e6619c628fc5b82)), closes [#699](https://github.com/CleverCloud/clever-components/issues/699)
* **cc-header-orga:** add a `footer` slot  and small design tweaks ([dfb4624](https://github.com/CleverCloud/clever-components/commit/dfb462449fb61a72020e3fdd066a664ab29b4ae2)), closes [#869](https://github.com/CleverCloud/clever-components/issues/869)
* **cc-header-orga:** rework state and types ([727d2f9](https://github.com/CleverCloud/clever-components/commit/727d2f91fad64a6ea46c76e8fb869fbd8f7e52c0)), closes [#884](https://github.com/CleverCloud/clever-components/issues/884)
* **cc-icon:** deprecate `accessible-name` in favor of `a11y-name` ([12e2e73](https://github.com/CleverCloud/clever-components/commit/12e2e73bc9e4a2c0a922f5a5c8f8e13096b87eff)), closes [#893](https://github.com/CleverCloud/clever-components/issues/893)
* **cc-img:** deprecate `accessible-name` in favor of `a11y-name` ([fa2e860](https://github.com/CleverCloud/clever-components/commit/fa2e8605c82b942be48680744b6e520d2fe2d5f0)), closes [#893](https://github.com/CleverCloud/clever-components/issues/893)
* **cc-input-date:** init component ([40c978b](https://github.com/CleverCloud/clever-components/commit/40c978b89d16e275efbe9b1e000235df5c826cd3)), closes [#842](https://github.com/CleverCloud/clever-components/issues/842)
* **cc-logs:** init ([f83a784](https://github.com/CleverCloud/clever-components/commit/f83a7841e01e5359dfa0324fcb547eaf682897b1)), closes [#697](https://github.com/CleverCloud/clever-components/issues/697)
* **cc-popover:** deprecate `accessible-name` in favor of `a11y-name` ([a41f5a1](https://github.com/CleverCloud/clever-components/commit/a41f5a1242a54390015350e5e7c7ac905c3d2692)), closes [#893](https://github.com/CleverCloud/clever-components/issues/893)
* **cc-popover:** init component ([0887067](https://github.com/CleverCloud/clever-components/commit/088706780d467b87d6b4d1790c87392d0bf1b757)), closes [#829](https://github.com/CleverCloud/clever-components/issues/829)
* **i18n:** add the ability to specify minimum and maximum fraction digits when formating number ([e101776](https://github.com/CleverCloud/clever-components/commit/e101776ecabde9e498a0b2f91a1e61471880e3d6))


### 🐛 Bug Fixes

* **cc-header-orga:** hide initials from screen readers ([8196779](https://github.com/CleverCloud/clever-components/commit/8196779c0710c7bb902025325b063bb7a9de6585)), closes [#885](https://github.com/CleverCloud/clever-components/issues/885)
* **cc-header-orga:** trim orga name in case it starts with spaces ([cdd6b04](https://github.com/CleverCloud/clever-components/commit/cdd6b048391bb4a0ca0b699def73aca80cd65d09)), closes [#886](https://github.com/CleverCloud/clever-components/issues/886)
* **cc-img:** populate `alt` value ([a5d2d2b](https://github.com/CleverCloud/clever-components/commit/a5d2d2b988666ca8da92c114b1944a2e7bfc7f09)), closes [#726](https://github.com/CleverCloud/clever-components/issues/726)
* **cc-toggle:** fix extra margin on top of cc-toggle when legend is inlined and when inside a grid ([a59ba34](https://github.com/CleverCloud/clever-components/commit/a59ba346952e855556471ce92f10a8ac6160d95e)), closes [#896](https://github.com/CleverCloud/clever-components/issues/896)
* **i18n-sanitize:** handle cases where origin equals empty string ([0852482](https://github.com/CleverCloud/clever-components/commit/08524828ee7db03b36297a7713e9e25ed1da07cd)), closes [#906](https://github.com/CleverCloud/clever-components/issues/906)


### 🛠 Code Refactoring

* **cc-img:** replace prop text by accessibleName ([c8586f9](https://github.com/CleverCloud/clever-components/commit/c8586f91231758b2325bedae4513cdd25f4ec8cd))

## [11.2.1](https://github.com/CleverCloud/clever-components/compare/11.2.0...11.2.1) (2023-10-19)


### Bug Fixes

* **cc-article-list:** fix broken XML with the new website ([0319784](https://github.com/CleverCloud/clever-components/commit/03197842097c25a4226184ae99469a9ab1bd76fe)), closes [#867](https://github.com/CleverCloud/clever-components/issues/867)
* **cc-icon:** improve SVG aria attributes behavior ([e8645f7](https://github.com/CleverCloud/clever-components/commit/e8645f7734b0c34269ddb5f8f30d8f2c590d204d)), closes [#770](https://github.com/CleverCloud/clever-components/issues/770)

## [11.2.0](https://github.com/CleverCloud/clever-components/compare/11.1.0...11.2.0) (2023-10-11)


### Features

* add component dependencies/dependants CLI ([903d1b9](https://github.com/CleverCloud/clever-components/commit/903d1b940d650ff504274d2065db07a6733297f1)), closes [#806](https://github.com/CleverCloud/clever-components/issues/806)
* **cem:** add dependencies/dependants graph to the components description ([ac63307](https://github.com/CleverCloud/clever-components/commit/ac63307c1bb8a14ecf7cdc82b54f4a2ea5b0f816)), closes [#826](https://github.com/CleverCloud/clever-components/issues/826)


### Bug Fixes

* **cc-pricing-product:** filter addon plans without zones ([9247f35](https://github.com/CleverCloud/clever-components/commit/9247f35bf5e63da9c19284f4dfca979bd3d887d6)), closes [#858](https://github.com/CleverCloud/clever-components/issues/858)
* **cc-select:** reflect name attribute on the native `&lt;select&gt;` element ([f244497](https://github.com/CleverCloud/clever-components/commit/f24449704759366da62caf720049358906b2772e)), closes [#581](https://github.com/CleverCloud/clever-components/issues/581)
* **cc-toggle:** add `name` attribute ([2d971a9](https://github.com/CleverCloud/clever-components/commit/2d971a956031ed5ad7c4033213a2855ba41fb5e3)), closes [#581](https://github.com/CleverCloud/clever-components/issues/581)

## [11.1.0](https://github.com/CleverCloud/clever-components/compare/11.0.0...11.1.0) (2023-09-19)


### Features

* **cc-pricing-product:** add translations for `dedicated` and `is-migratable` features ([ae2a95d](https://github.com/CleverCloud/clever-components/commit/ae2a95d818d7a9281fa9ab23cde1ee847bd5dbd8)), closes [#804](https://github.com/CleverCloud/clever-components/issues/804)


### Bug Fixes

* **cc-pricing-header:** add error state ([ee06075](https://github.com/CleverCloud/clever-components/commit/ee06075b1ab9187fd83c2edb4bba8c934a2d32ab)), closes [#470](https://github.com/CleverCloud/clever-components/issues/470)
* **cc-tile-metrics:** add missing plugin import for chat.js ([0343b4d](https://github.com/CleverCloud/clever-components/commit/0343b4d5aa01b8ad6f3c4a57ede819b318b206d0)), closes [#822](https://github.com/CleverCloud/clever-components/issues/822)
* **tests:** add another resize loop error message to the ignore list ([b3010a4](https://github.com/CleverCloud/clever-components/commit/b3010a47623f7006603ed8445c9bccf580998e3e)), closes [#821](https://github.com/CleverCloud/clever-components/issues/821)

## [11.0.0](https://github.com/CleverCloud/clever-components/compare/10.5.0...11.0.0) (2023-07-18)


### ⚠ BREAKING CHANGES

* **cc-pricing-product:** the component now displays features that have no translations registered as long as they have a `name` property. Make sure you filter out unwanted features using the `addonFeatures` (smart component usage) or `productFeatures` prop (directly set on the `cc-pricing-product` component). See the related issue for more info.
* **cc-addon-encryption-at-rest-option:** The `price` in the `options` property is no more needed on components:
    - cc-addon-elasticsearch-options
    - cc-addon-jenkins-options
    - cc-addon-mongodb-options
    - cc-addon-mysql-options
    - cc-addon-postgresql-options
    - cc-addon-redis-options
* **cc-error:** remove component
* **cc-addon-admin:** change `error` property from an enum to a boolean.
* **cc-addon-credentials:** the `icon` property is now `image`. It still requires a URL.
* **cc-block:** the `icon` property now requires an icon object instead of a URL. If you want to pass a URL nevertheless, use the new `image` property instead.
* **cc-badge:** the `icon-alt` property is now `icon-accessible-name`.
* **cc-badge:** the `icon-src` property is now `icon` and requires an icon object instead of a URL.
* **cc-icon:** `IconModel` interface should be imported from `src/components/common.types.d.ts` file and not `src/components/cc-icon/cc-icon.types.d.ts` file anymore.
* **cc-flex-gap:** remove component
* **cc-tile-consumption:** remove component
* **cc-action-dispatcher:** remove component
* **cc-pricing-page:** We needed to be able to style and move the pricing components inside the `cc-pricing-page` component a lot more. For instance, the `cc-pricing-header` can now be positioned wherever one wants within the `cc-pricing-page` because everything is slotted within the `cc-pricing-page`. The smart `cc-pricing-page` smart component was mainly interacting with `cc-pricing-header` data (fetching `zones`). This is why we removed the `cc-pricing-page.smart` part and added a `cc-pricing-header.smart`.
* **cc-pricing-estimation:** see more details below
    - add new way of handling the component state and passing data to the component.
    - use the new smart API.
* **cc-pricing-header:** see more details below
    - add new way of handling the component state and passing data to the component.
    - use the new smart API.
    - add a temporality selector component.
* **cc-pricing-product-consumption:** see more details below
    - add new way of handling the component state and passing data to the component.
    - the smart component now uses the new smart API.
    - remove the slots for heading, description and image.
* **cc-pricing-table:** The `cc-pricing-table` component has been merged into the `cc-pricing-product` component.
* **cc-pricing-product:** see details below
    - add new way of handling the component state and passing data to the component.
    - remove the heading, desc and image/logo slots.
    - use the new smart API.
    - directly render a table within the component instead of relying on a
     `cc-pricing-table` sub-component to do so.
    - merge the `cc-pricing-table` component and stories into `cc-pricing-product`.

### Features

* add missing notice a11y translations ([9957264](https://github.com/CleverCloud/clever-components/commit/9957264ea00e16bd10103d89867300fa6c07502e))
* **cc-action-dispatcher:** remove component ([879bc30](https://github.com/CleverCloud/clever-components/commit/879bc30d2ecea40fdba67748f30a901a7dd44ff2))
* **cc-addon-admin:** make use of the cc-notice instead of cc-error ([c22a4cc](https://github.com/CleverCloud/clever-components/commit/c22a4cc7291ea857c8df6070ce9f4897aea0ee35))
* **cc-addon-backups:** implement `cc-icon` ([0097bed](https://github.com/CleverCloud/clever-components/commit/0097bedbd37fab6b9ce4d03e8c56d84752f21072))
* **cc-addon-backups:** make use of the cc-notice instead of cc-error ([422815c](https://github.com/CleverCloud/clever-components/commit/422815cbd6297a76875082ab22e967a067b96cae))
* **cc-addon-credentials:** make use of the cc-notice instead of cc-error ([7b8e4c3](https://github.com/CleverCloud/clever-components/commit/7b8e4c3a387aa15c5b44fb96dddfaddf6ddef913))
* **cc-addon-credentials:** rename `icon` property to `image` ([1d0655a](https://github.com/CleverCloud/clever-components/commit/1d0655a6a3b2bee8dce8cc431d9616bedb46f65b))
* **cc-addon-elasticsearch-options:** replace error message to get rid of cc-error ([884a7ad](https://github.com/CleverCloud/clever-components/commit/884a7ad9a0e40e5ae7f7640fb605215a23756c92))
* **cc-addon-encryption-at-rest-option:** implement `cc-icon` ([629806c](https://github.com/CleverCloud/clever-components/commit/629806cd472cdba610ee028d3280326b90b6dac5))
* **cc-addon-encryption-at-rest-option:** Remove pricing notice on addon encryption at rest option ([ff4b89b](https://github.com/CleverCloud/clever-components/commit/ff4b89b043d1f80f6a85b7cc41e8ff12d0c9c911)), closes [#809](https://github.com/CleverCloud/clever-components/issues/809)
* **cc-addon-encryption-at-rest-option:** replace error message to get rid of cc-error ([137b7e9](https://github.com/CleverCloud/clever-components/commit/137b7e92ad60b7520eef02ad1de4a878a2261876))
* **cc-addon-features:** implement `cc-icon` ([14e6c28](https://github.com/CleverCloud/clever-components/commit/14e6c28d2418d2869921f4a7f2af9d891702da65))
* **cc-addon-features:** make use of the cc-notice instead of cc-error ([14a4495](https://github.com/CleverCloud/clever-components/commit/14a4495b7026b8c1c5a76faf4bed1e63a0116cdf))
* **cc-addon-jenkins-options:** get rid of cc-error ([b0b92c0](https://github.com/CleverCloud/clever-components/commit/b0b92c0c8adf62ad7c367f3c5ba500a8f77d994b))
* **cc-addon-linked-apps:** make use of the cc-notice instead of cc-error ([34caaf9](https://github.com/CleverCloud/clever-components/commit/34caaf9cef342ec4906ee857e7696390a51d32cf))
* **cc-addon-mongodb-options:** get rid of cc-error ([e4e1c77](https://github.com/CleverCloud/clever-components/commit/e4e1c7733c385eb80734d7d3afc2f1a7a4e9a76d))
* **cc-addon-mysql-options:** get rid of cc-error ([b5db7c1](https://github.com/CleverCloud/clever-components/commit/b5db7c1ac742c910df14dcf34d976724d3dfb1cb))
* **cc-addon-option-form:** add style for the addon components error message ([e88ec63](https://github.com/CleverCloud/clever-components/commit/e88ec633a385d4970b394b2e863c60d6033a6274))
* **cc-addon-option-form:** properly pass new `cc-addon-option` icon property ([fc76583](https://github.com/CleverCloud/clever-components/commit/fc7658341b36ac38ec60888c06bf724a9fa1da0e))
* **cc-addon-option:** add `icon` property to receive an IconModel ([b72e0b5](https://github.com/CleverCloud/clever-components/commit/b72e0b572185aadd11e9fcd62f8186bf976280a6))
* **cc-addon-option:** replace error message to get rid of cc-error ([b928866](https://github.com/CleverCloud/clever-components/commit/b9288664d7aa0d1856bcda480fa71de03ea30652))
* **cc-addon-postgresql-options:** get rid of cc-error ([144db10](https://github.com/CleverCloud/clever-components/commit/144db108ebadfdaa2b6c9f114474be0aeea4dffe))
* **cc-addon-redis-options:** get rid of cc-error ([727be87](https://github.com/CleverCloud/clever-components/commit/727be87de0c8e39c30aca67a0a4e8f194921f4a6))
* **cc-article-list:** make use of the cc-notice instead of cc-error ([4e8f1cd](https://github.com/CleverCloud/clever-components/commit/4e8f1cde97dcc0bab2ef3a6aa48ee5052b0463f7))
* **cc-badge:** rename `iconAlt` property to `iconAccessibleName` ([eb4494b](https://github.com/CleverCloud/clever-components/commit/eb4494b996d846232a9b63ba0c9d2908b91c7fbf))
* **cc-badge:** use `cc-icon` instead of `cc-img` ([b48032d](https://github.com/CleverCloud/clever-components/commit/b48032d6f9c2249bd9283cf26d0202bb84bbc92f))
* **cc-block:** get rid of overlay error story ([9cf782e](https://github.com/CleverCloud/clever-components/commit/9cf782e2d555465096931c8d5affd4b1f7926241))
* **cc-block:** implement `cc-icon` ([4f06188](https://github.com/CleverCloud/clever-components/commit/4f06188467f644c36013ff2eb64819b706af4ee8))
* **cc-block:** rename `icon` property to `image` and add `icon` property to receive an IconModel ([51e9bf9](https://github.com/CleverCloud/clever-components/commit/51e9bf95bb54d023dc6c646f37be1e12f6adfff8))
* **cc-doc-list:** make use of the cc-notice instead of cc-error ([0357ca2](https://github.com/CleverCloud/clever-components/commit/0357ca2d2b8f24962a75875b23a3d6718f6659c2))
* **cc-elasticsearch-info:** implement `cc-icon` ([12828bb](https://github.com/CleverCloud/clever-components/commit/12828bbe18822ae5996e03f955458f4828a03ffa))
* **cc-elasticsearch-info:** make use of the cc-notice instead of cc-error ([5ec6767](https://github.com/CleverCloud/clever-components/commit/5ec67679ec0b31946c45c8ac37858e82f42729a2))
* **cc-email-list:** implement `cc-icon` ([8619af3](https://github.com/CleverCloud/clever-components/commit/8619af3d5d00f6937515d9daa7d4366a90a82292))
* **cc-email-list:** make use of the cc-notice instead of cc-error ([46624bb](https://github.com/CleverCloud/clever-components/commit/46624bb68d411090229ec1e21266e41c5590f57b))
* **cc-env-var-create:** make use of the cc-notice instead of cc-error ([524d523](https://github.com/CleverCloud/clever-components/commit/524d523cfb43054456b937757878a858a74ac6cb))
* **cc-env-var-editor-expert:** make use of the cc-notice instead of cc-error ([37d8721](https://github.com/CleverCloud/clever-components/commit/37d87219a525749df0ea8123a92334a57d286c87))
* **cc-env-var-editor-json:** make use of the cc-notice instead of cc-error ([3120d93](https://github.com/CleverCloud/clever-components/commit/3120d93f18e0687667af1ea5b702d4b49b99f571))
* **cc-env-var-form:** make use of the cc-notice instead of cc-error ([c5e2594](https://github.com/CleverCloud/clever-components/commit/c5e25944012311fb4d90485a3b2dc36a3fe880cd))
* **cc-env-var-linked-services:** make use of the cc-notice instead of cc-error ([3676829](https://github.com/CleverCloud/clever-components/commit/36768292de8dbf74c02d7c9b66d0d92bd1afb015))
* **cc-error:** implement `cc-icon` ([205265d](https://github.com/CleverCloud/clever-components/commit/205265d0d5fa40c4ff834e13aa7278b44141bf94))
* **cc-error:** remove component ([b642530](https://github.com/CleverCloud/clever-components/commit/b642530bf93dcb39867e7356539d83b8099fee21))
* **cc-flex-gap:** remove component ([cb9f24c](https://github.com/CleverCloud/clever-components/commit/cb9f24cae55643e340ed92e254f83f90c753ff13))
* **cc-grafana-info:** implement `cc-icon` ([285af26](https://github.com/CleverCloud/clever-components/commit/285af26e5724985d4d6948b7cb83744d24987792))
* **cc-grafana-info:** make use of the cc-notice instead of cc-error ([0f424fd](https://github.com/CleverCloud/clever-components/commit/0f424fd3e73705e7403f39e83e98475bde9e79b1))
* **cc-header-addon:** make use of the cc-notice instead of cc-error ([f8574f9](https://github.com/CleverCloud/clever-components/commit/f8574f92b28e2df3a2b989ba4a08f5ab5a909316))
* **cc-header-app:** implement `cc-icon` ([3863243](https://github.com/CleverCloud/clever-components/commit/38632432e74ef4f718e8aff178f1c326727eded6))
* **cc-header-app:** make use of the cc-notice instead of cc-error ([d6c423a](https://github.com/CleverCloud/clever-components/commit/d6c423adba9325349015e04b4ea721a280bc6079))
* **cc-header-orga:** implement `cc-icon` ([eb3980a](https://github.com/CleverCloud/clever-components/commit/eb3980a07352403c999d231f905cbd94fcb2d037))
* **cc-header-orga:** make use of the cc-notice instead of cc-error ([3cd3b72](https://github.com/CleverCloud/clever-components/commit/3cd3b7228b8a42f66337a29859e90b3d76c9bf64))
* **cc-heptapod-info:** make use of the cc-notice instead of cc-error ([e475cc6](https://github.com/CleverCloud/clever-components/commit/e475cc6291331c3b3b26d66d55fd7942384e6bb9))
* **cc-icon:** delete unused legacy icons and update documentation ([df98f26](https://github.com/CleverCloud/clever-components/commit/df98f26f30b29438d7627d262ed20aaad7f9b835))
* **cc-input-number:** implement `cc-icon` ([a26c6c2](https://github.com/CleverCloud/clever-components/commit/a26c6c22ac203312c272827211511aa5aceab807))
* **cc-input-text:** implement `cc-icon` ([158c19e](https://github.com/CleverCloud/clever-components/commit/158c19e1a3457f62e6d768fa2679d25782db2593))
* **cc-invoice-list:** make use of the cc-notice instead of cc-error ([aceb9cc](https://github.com/CleverCloud/clever-components/commit/aceb9cc84cc0d52b4cd7ff99bc721b5eab419403))
* **cc-invoice-table:** implement `cc-icon` ([2296126](https://github.com/CleverCloud/clever-components/commit/22961262b221395a33353157ae8aca951409ebd9))
* **cc-invoice:** implement `cc-icon` ([e5d4b44](https://github.com/CleverCloud/clever-components/commit/e5d4b448aef2ae0e6febe5cbe75fb666212293d7))
* **cc-invoice:** make use of the cc-notice instead of cc-error ([59534d8](https://github.com/CleverCloud/clever-components/commit/59534d805781a92055e00e80f226ce516367073c))
* **cc-jenkins-info:** implement `cc-icon` ([3cebef0](https://github.com/CleverCloud/clever-components/commit/3cebef05759d8a80278d46700f5082afbf9ff45a))
* **cc-jenkins-info:** make use of the cc-notice instead of cc-error ([88429b0](https://github.com/CleverCloud/clever-components/commit/88429b005881c971d1c91837c2b9adf9bc01694c))
* **cc-map:** make use of the cc-notice instead of cc-error ([380baf3](https://github.com/CleverCloud/clever-components/commit/380baf3f99d23ae6c48d0a529c110f7e38ba441d))
* **cc-matomo-info:** implement `cc-icon` ([489e35d](https://github.com/CleverCloud/clever-components/commit/489e35d6ce661c202122eef2fa3cc6909f0d8eb4))
* **cc-matomo-info:** make use of the cc-notice instead of cc-error ([8e4a0f0](https://github.com/CleverCloud/clever-components/commit/8e4a0f0d00bc559f5b69e0e933b46af041e76993))
* **cc-notice:** implement `cc-icon` ([fac4c73](https://github.com/CleverCloud/clever-components/commit/fac4c735672e143392c0a7cb05f39aefa8567a64))
* **cc-orga-member-card:** implement `cc-icon` ([8951bdf](https://github.com/CleverCloud/clever-components/commit/8951bdfb1858dbfb163e6dffc2d1ce952e705957))
* **cc-orga-member-card:** make use of the cc-notice instead of cc-error ([44af4b1](https://github.com/CleverCloud/clever-components/commit/44af4b153db3de83e528390073d09ef1b5ae15fe))
* **cc-orga-member-list:** make use of the cc-notice instead of cc-error ([0380c1b](https://github.com/CleverCloud/clever-components/commit/0380c1befe8c9296f28d56f8a54780829499a58d))
* **cc-overview:** add error story overview stories ([7d3b06e](https://github.com/CleverCloud/clever-components/commit/7d3b06eeb80f5ea868258af929b0b892eb64f3d0))
* **cc-pricing-estimation:** display non translated features ([b7b1093](https://github.com/CleverCloud/clever-components/commit/b7b10934d7d6549894d513bfa3147030aaa5b13a)), closes [#796](https://github.com/CleverCloud/clever-components/issues/796)
* **cc-pricing-estimation:** update component styles and behavior ([3d85f83](https://github.com/CleverCloud/clever-components/commit/3d85f8328be7b4542fcec85cdc254669e1a0f5ee))
* **cc-pricing-header:** update component styles, smart and state ([46022fa](https://github.com/CleverCloud/clever-components/commit/46022fa86c6930977a3aea0006563831e9ba8f17))
* **cc-pricing-page stories:** add fake product to the stories ([2404aff](https://github.com/CleverCloud/clever-components/commit/2404aff2c8b69494a7bd95733c6e77c919cc4896))
* **cc-pricing-page:** update styles and behavior, remove smart ([68f4d67](https://github.com/CleverCloud/clever-components/commit/68f4d671002bb0d3c947c07c4e647d939e675c4b))
* **cc-pricing-product-consumption:** make use of the new cc-notice instead of cc-error ([a474a28](https://github.com/CleverCloud/clever-components/commit/a474a2865a82646077df7e113b1eb1e08ae95d2c))
* **cc-pricing-product-consumption:** rework assets ([b55f737](https://github.com/CleverCloud/clever-components/commit/b55f73762dfffda20882de2ed35c3731af1f67e2))
* **cc-pricing-product-consumption:** update styles, smart, and state ([cce27e2](https://github.com/CleverCloud/clever-components/commit/cce27e2e28fc14864d637665a7477ebeb38c19c0))
* **cc-pricing-product:** display non translated features ([24ec318](https://github.com/CleverCloud/clever-components/commit/24ec3189873ecf4fe0fee9d0bebd5cf0592319fc)), closes [#796](https://github.com/CleverCloud/clever-components/issues/796)
* **cc-pricing-product:** make use of the cc-notice instead of cc-error ([92b6f24](https://github.com/CleverCloud/clever-components/commit/92b6f24f0166bc25de5de9ec06525146f30345a9))
* **cc-pricing-product:** update styles, smart, and state ([5b79751](https://github.com/CleverCloud/clever-components/commit/5b79751a85137067074693fbbb6eb09c33c96b9d))
* **cc-ssh-key-list:** make use of the cc-notice instead of cc-error ([496d77d](https://github.com/CleverCloud/clever-components/commit/496d77df7d7bc254aca74d02e3548476907adbbd))
* **cc-tcp-redirection-form:** make use of the cc-notice instead of cc-error ([acc2a67](https://github.com/CleverCloud/clever-components/commit/acc2a67c729c893dc0c5b098cbc873e9bf7d997f))
* **cc-tcp-redirection:** implement `cc-icon` ([ec31ed4](https://github.com/CleverCloud/clever-components/commit/ec31ed465224fe01af1cac646dfff675cd3c5579))
* **cc-tile-consumption:** remove component ([e7a859f](https://github.com/CleverCloud/clever-components/commit/e7a859fd1c94fb0114392845b7c221a466190f85))
* **cc-tile-deployments:** replace error message to get rid of cc-error ([dd10c2a](https://github.com/CleverCloud/clever-components/commit/dd10c2a7c336f68f34d692f0a9031736fdcfea5c))
* **cc-tile-instances:** implement `cc-icon` ([ec67cf3](https://github.com/CleverCloud/clever-components/commit/ec67cf355cfede1cf8a165a6cbf7bb6613a692ea))
* **cc-tile-instances:** replace error message to get rid of cc-error ([42eacab](https://github.com/CleverCloud/clever-components/commit/42eacab913f00dbe5d1397c06564f68797a76ca9))
* **cc-tile-metrics:** implement `cc-icon` ([8450410](https://github.com/CleverCloud/clever-components/commit/8450410cbfdcf6bdc2c59c6c5358592f778ae529))
* **cc-tile-metrics:** replace error message to get rid of cc-error ([4482990](https://github.com/CleverCloud/clever-components/commit/448299075107b0acf19b3a88d20ee17c7fa8de06))
* **cc-tile-requests:** implement `cc-icon` ([73e98d6](https://github.com/CleverCloud/clever-components/commit/73e98d650471fbbcf35b2b7c9a4490bb8a1f0033))
* **cc-tile-requests:** replace error message to get rid of cc-error ([c76a297](https://github.com/CleverCloud/clever-components/commit/c76a297b7e901a0168339300aa92ff3340fea3bb))
* **cc-tile-scalability:** replace error message to get rid of cc-error ([4567dcf](https://github.com/CleverCloud/clever-components/commit/4567dcfe18e86251f5909a309520e8a13b7c8a6a))
* **cc-tile-status-codes:** implement `cc-icon` ([44a26b7](https://github.com/CleverCloud/clever-components/commit/44a26b77e2b84f986d2eeda9e5489d916f625b6c))
* **cc-tile-status-codes:** replace error message to get rid of cc-error ([2318d0b](https://github.com/CleverCloud/clever-components/commit/2318d0bb84f8e64afa6f4eeb67a6d4b653c8caef))
* **cc-toaster:** implement `cc-icon` ([29c03d9](https://github.com/CleverCloud/clever-components/commit/29c03d94f49154c3fd3fa797a44bb1c775860b2a))
* **cc-toast:** implement `cc-icon` ([3386f32](https://github.com/CleverCloud/clever-components/commit/3386f32ddaae7d0b3772d63da3ad12f8374f1286))
* **cc-zone-input:** make use of the cc-notice instead of cc-error ([73e44a1](https://github.com/CleverCloud/clever-components/commit/73e44a18f12a23e23c1dc1739733c30ddfe748ad))
* **cc-zone:** add new styling options for zone tags ([1d091b0](https://github.com/CleverCloud/clever-components/commit/1d091b043a90a144716dbf3df2ac54d555f86a01))
* **cc-zone:** remove `cc-flex-gap` ([64ab365](https://github.com/CleverCloud/clever-components/commit/64ab36506111825b88561560f93dcc5d71853882))
* **tokens:** add `--cc-border-radius-default` and use it when relevant ([a9f344a](https://github.com/CleverCloud/clever-components/commit/a9f344a7c4d1872becbb4c657d184fbab5dfcdfc))
* **tokens:** add `--cc-border-radius-small` and use it when relevant ([c321b79](https://github.com/CleverCloud/clever-components/commit/c321b793df736e85ecfc40fa8f7d11c4a1132129))
* **tokens:** add `--cc-color-border-neutral-disabled` and use it when relevant ([3034296](https://github.com/CleverCloud/clever-components/commit/3034296cc3916df6602ea69f666dde1523507322))
* **tokens:** add `--cc-color-border-neutral-focused` and use it when relevant ([593fe51](https://github.com/CleverCloud/clever-components/commit/593fe512359c86fd66ed366cf7a1b67feff3e925))
* **tokens:** add `--cc-color-border-neutral-hovered` and use it when relevant ([8445e1b](https://github.com/CleverCloud/clever-components/commit/8445e1b1e1f196163ec522b5aa72f87a93e271bd))
* **tokens:** add `--cc-color-border-neutral-strong` and use it when relevant ([03aed66](https://github.com/CleverCloud/clever-components/commit/03aed66d24b7a9ffb4c9eef6e4f83521613319b3))
* **tokens:** add `--cc-color-border-neutral-weak` and use it when relevant ([07fa2a6](https://github.com/CleverCloud/clever-components/commit/07fa2a60e8a356e00dcbd17c2f881fa4a6e9a960))
* **tokens:** add `--cc-color-border-neutral` and use it when relevant ([8021678](https://github.com/CleverCloud/clever-components/commit/802167813deac3d3c9d23c85ef90b0fd77847164))


### Bug Fixes

* **cc-block:** fix close button title ([50c8b46](https://github.com/CleverCloud/clever-components/commit/50c8b46fe9983bcaf25dafb74f45ec100da9e1a5)), closes [#721](https://github.com/CleverCloud/clever-components/issues/721)
* **cc-button:** apply proper opacity value on `cc-icon` in circle mode and loading state ([95d4187](https://github.com/CleverCloud/clever-components/commit/95d418723e7e8db70e1053e9e04ecbdc860017e4))
* **cc-email-list:** fix sample domain name ([2d6f6e4](https://github.com/CleverCloud/clever-components/commit/2d6f6e432c247c06cc2ce78a92a8167669a05e50)), closes [#642](https://github.com/CleverCloud/clever-components/issues/642)
* **cc-env-var-form:** fix textarea cropped focus outline ([f405788](https://github.com/CleverCloud/clever-components/commit/f405788e0b5add5d0c4c25409fe4c940b174fe40)), closes [#739](https://github.com/CleverCloud/clever-components/issues/739)
* **cc-input-*:** use `--cc-color-bg-neutral-readonly` when relevant ([22bbc9c](https://github.com/CleverCloud/clever-components/commit/22bbc9c9dd4d9798747321456e2d5e9465c1b27f)), closes [#511](https://github.com/CleverCloud/clever-components/issues/511)
* **cc-invoice:** move `&lt;template&gt;` inside `unsafeHTML` expression ([92b20ec](https://github.com/CleverCloud/clever-components/commit/92b20ec64f5fb425f259eb04d4e812515c1dfcef)), closes [#784](https://github.com/CleverCloud/clever-components/issues/784)
* **cc-pricing-page dollar story:** fix dollar currency not being set properly ([280c410](https://github.com/CleverCloud/clever-components/commit/280c410b841895288a8ac47295a94a9523feb7be))
* **cc-pricing-product-consumption:** add visible labels and legends ([4824ffb](https://github.com/CleverCloud/clever-components/commit/4824ffb4268fd65e6ccf4b96a4465521aa82057b)), closes [#561](https://github.com/CleverCloud/clever-components/issues/561)
* **cc-pricing-product:** update boolean i18n argument to match the expected parameter ([c919e70](https://github.com/CleverCloud/clever-components/commit/c919e70fdd44bac04acdef723498ea362329bdac))
* **default-theme:** add missing line break, reorder tokens and update doc ([816d0db](https://github.com/CleverCloud/clever-components/commit/816d0db358a4dd3a465147f5777e0c279e4207c8))
* **English translations:** change temporality translation ([b08f568](https://github.com/CleverCloud/clever-components/commit/b08f56895d9f7df0ff885e3e1600dab25583739c))
* issue in Custom Element Manifest generation when detecting [@typedef](https://github.com/typedef) imports ([2d1ab38](https://github.com/CleverCloud/clever-components/commit/2d1ab38ebbe880dcb4f103151a155e41a54e7c3a)), closes [#737](https://github.com/CleverCloud/clever-components/issues/737)


### Miscellaneous Chores

* **cc-pricing-table:** remove component ([157bd7a](https://github.com/CleverCloud/clever-components/commit/157bd7a829c016d638e69dbcc3a9f40bb419fc71))


### Code Refactoring

* **cc-icon:** refactor `IconModel` interface to `common.types.d.ts` ([89a6409](https://github.com/CleverCloud/clever-components/commit/89a640982386a6aef1b80c1e2f08539f52687739))

## [10.5.0](https://github.com/CleverCloud/clever-components/compare/10.4.0...10.5.0) (2023-03-17)


### Features

* **cc-overview:** add cc-tile-metrics to the app-mode story ([e710e61](https://github.com/CleverCloud/clever-components/commit/e710e61132f145655ea22515800e682e35670c1d)), closes [#722](https://github.com/CleverCloud/clever-components/issues/722)
* **cc-zone:** add infra if any to the getText() static method ([e0cfacb](https://github.com/CleverCloud/clever-components/commit/e0cfacb6be5f59c71203b43f7b7c1fa038282744)), closes [#724](https://github.com/CleverCloud/clever-components/issues/724)


### Bug Fixes

* **eslint:** check for improper sanitize function usage ([1947db0](https://github.com/CleverCloud/clever-components/commit/1947db0720477e15ee4d4512d175d368ba8b57d9))

## [10.4.0](https://github.com/CleverCloud/clever-components/compare/10.3.0...10.4.0) (2023-03-08)


### Features

* **cc-link:** add title property ([d5c2d8c](https://github.com/CleverCloud/clever-components/commit/d5c2d8c841382e0affb32116f50c6142483f282b))
* **cc-tile-metrics:** init component ([73aeb7c](https://github.com/CleverCloud/clever-components/commit/73aeb7c43b83241b24e20ffc5cc1c43d0fc48820)), closes [#240](https://github.com/CleverCloud/clever-components/issues/240)


### Bug Fixes

* **cc-ssh-key-list:** creation form mistakenly updated ([26cba28](https://github.com/CleverCloud/clever-components/commit/26cba289d26615dfc3596e12886b75dffcf8e146))
* **cc-ssh-key-list:** proper form validation when adding a new key in some cases ([ec0c6f1](https://github.com/CleverCloud/clever-components/commit/ec0c6f121667626b20a7a2cf54fb1301c8e2913b))
* **focus outline:** use contrasted focus outline ([bfd60c1](https://github.com/CleverCloud/clever-components/commit/bfd60c125204ce5fe5448a7ed8598bbb9026de08)), closes [#281](https://github.com/CleverCloud/clever-components/issues/281)

## [10.3.0](https://github.com/CleverCloud/clever-components/compare/10.2.1...10.3.0) (2023-01-09)


### Features

* **cc-button:** add 'icon' property with 'cc-icon' ([18724b6](https://github.com/CleverCloud/clever-components/commit/18724b6cc50d237a8c9e2d2a2462fabfbef19589))
* **cc-icon:** init ([64e87e1](https://github.com/CleverCloud/clever-components/commit/64e87e175a14111cef49d40933decefa4ca5237c))
* **cc-ssh-key-list:** implement 'cc-icon' ([e12dd10](https://github.com/CleverCloud/clever-components/commit/e12dd10cce4ee926346d6e22a306d4e896b0041a))
* **notifications:** dispatch notify events from window by default ([fcda35c](https://github.com/CleverCloud/clever-components/commit/fcda35c8cf19fda425a5418e5c1fd6ce6b666d37)), closes [#663](https://github.com/CleverCloud/clever-components/issues/663)


### Bug Fixes

* **cc-icon:** force svg size to resolve safari 15 issue ([6ca44c1](https://github.com/CleverCloud/clever-components/commit/6ca44c143339ff6ea9a7b104de03a85dd0e8e99e)), closes [#681](https://github.com/CleverCloud/clever-components/issues/681)
* **cc-invoice-table:** "WONTPAY" is part of pending invoices ([af244ed](https://github.com/CleverCloud/clever-components/commit/af244eda32dc081b80b271626a5b166da16b908d))
* **cc-stretch:** rollback width max-content rule ([245ac95](https://github.com/CleverCloud/clever-components/commit/245ac9559d6f12961d5a6a322c4a3e7f30691e48)), closes [#657](https://github.com/CleverCloud/clever-components/issues/657)

## [10.2.1](https://github.com/CleverCloud/clever-components/compare/10.2.0...10.2.1) (2022-12-02)


### Bug Fixes

* **cc-badge:** override border in skeleton mode ([ab57a57](https://github.com/CleverCloud/clever-components/commit/ab57a57bc738cbaef17f719e4c8e1e8871ca9535)), closes [#654](https://github.com/CleverCloud/clever-components/issues/654)

## [10.2.0](https://github.com/CleverCloud/clever-components/compare/10.1.0...10.2.0) (2022-12-01)


### Features

* **cc-notice:** init component ([60e811c](https://github.com/CleverCloud/clever-components/commit/60e811c6feb23f85928b86cd3d5a9b8e41ebfedc)), closes [#343](https://github.com/CleverCloud/clever-components/issues/343)
* **cc-orga-member-card:** init component ([e0c1888](https://github.com/CleverCloud/clever-components/commit/e0c1888cff2b991167eceacaa960b17889a67006)), closes [#412](https://github.com/CleverCloud/clever-components/issues/412)
* **cc-orga-member-list:** init component ([3bc272d](https://github.com/CleverCloud/clever-components/commit/3bc272d10dbff2a1bd623afde58ba362528dab81))
* **stylelint:** add new tool ([76e75b3](https://github.com/CleverCloud/clever-components/commit/76e75b36a359c7e4e5873f8028c37d45b3cde53f)), closes [#122](https://github.com/CleverCloud/clever-components/issues/122)


### Bug Fixes

* **cc-badge / cc-stretch:** prevent layout shifts on Safari ([ffd55ad](https://github.com/CleverCloud/clever-components/commit/ffd55add70ded8d470abe2228539902c0625bc4d)), closes [#647](https://github.com/CleverCloud/clever-components/issues/647)
* **cc-badge:** make the badge content grow with the badge ([c313f54](https://github.com/CleverCloud/clever-components/commit/c313f54ad80ed1ad26a50189ca0ec615bb414178))
* **cc-badge:** set consistent border display with webkit ([131aff7](https://github.com/CleverCloud/clever-components/commit/131aff79fbad527eaa8eb0bb4ca5984d4ca19f3c)), closes [#630](https://github.com/CleverCloud/clever-components/issues/630)
* **cc-button:** set default background color ([ba6e9c1](https://github.com/CleverCloud/clever-components/commit/ba6e9c1c8add174ba5fbea718613cf7c75334a9b)), closes [#643](https://github.com/CleverCloud/clever-components/issues/643)
* **email:** update pattern to forbid spaces ([30cbfbd](https://github.com/CleverCloud/clever-components/commit/30cbfbd8dfe0f1b03c0455ef71674e41f8bc1d3b))
* **with-resize-observer:** prevent layout shifts ([07cc728](https://github.com/CleverCloud/clever-components/commit/07cc7283ee11dc41d9b27984d60e22af5459d816))

## [10.1.0](https://github.com/CleverCloud/clever-components/compare/10.0.1...10.1.0) (2022-11-24)


### Features

* **cc-button:** display waiting state when in link mode ([f9cbe9d](https://github.com/CleverCloud/clever-components/commit/f9cbe9d57425d23687be7670594e03fda733acd8)), closes [#628](https://github.com/CleverCloud/clever-components/issues/628)
* **cc-email:** init component ([fb118e3](https://github.com/CleverCloud/clever-components/commit/fb118e399772b5690ae387c79985d7980024315e)), closes [#435](https://github.com/CleverCloud/clever-components/issues/435)


### Bug Fixes

* match typecheck tsconfig with typescript dependency version ([1d1e306](https://github.com/CleverCloud/clever-components/commit/1d1e306f8249d28f5d30743059dfcabd19cb8ba1))

## [10.0.1](https://github.com/CleverCloud/clever-components/compare/10.0.0...10.0.1) (2022-11-08)


### Bug Fixes

* **cc-env-var-editor-expert:** set proper value for the editor hidden label ([e63c282](https://github.com/CleverCloud/clever-components/commit/e63c2820ada376501b8b9c10bec045200c15261a))
* **cc-env-var-editor-json:** set proper value for the editor hidden label ([eddad2f](https://github.com/CleverCloud/clever-components/commit/eddad2f423a59b70eed44c983da5cf567aaec2bb))
* **cc-ssh-key-list:** improve UX when adding a new key ([befe7aa](https://github.com/CleverCloud/clever-components/commit/befe7aa20f73eacf5fa6d618db6e28da8ed5c0eb))

## 10.0.0 (2022-11-07)

### ⚠️ BREAKING CHANGES

* `<cc-toggle>`: update component host default `display` CSS property (BREAKING CHANGE).
* `<cc-input-text>`: set default font back to `--cc-ff-monospace` when the input contains tags (BREAKING CHANGE).
* Introduce a new project file structure (BREAKING CHANGE).
* all components: change `rem` units to `em` (BREAKING CHANGE).
* `<cc-select>`: use the `value` property of the select element instead of the `selected` attribute. The `value` prop should always be set when using the `<cc-select>` component. It may be set to an empty string if a `placeholder` is provided (BREAKING CHANGE).
* `<cc-html-frame>`: change `title` prop to `iframeTitle` (`iframe-title` when used as an attribute) to avoid conflicts with the native `title` attribute (BREAKING CHANGE).

### Components

* `<cc-map>`: make dot markers not focusable.
* `<cc-zone-input>`: make server markers not focusable.
* `<cc-addon-admin>`:
  * fix skeleton mode
  * add visually hidden label for `addon name` and `addon tags` input fields so that these fields can be identified by assistive technologies.
* `<cc-env-var-form>`: fix toggling to JSON mode while in skeleton state.
* `<cc-button>`: display progress bar during waiting state when button is in link mode.
* `<cc-badge>`: add skeleton mode
* `<cc-input-text>`:
  * remove the unique id generation technique and rely on Shadow DOM isolation instead.
  * add `hiddenLabel` prop to allow the label to be visually hidden in some cases.
  * add red border and redish focus ring when error slot is used
* `<cc-input-number>`:
  * remove the unique id generation technique and rely on Shadow DOM isolation instead.
  * update stories to always show visible labels.
  * remove `tagsWithLabel` story since there is always a visible label now.
  * add `alt` attribute values for controls (+ / -) so that they can be identified by assistive technologies.
  * add `hiddenLabel` prop to allow the label to be visually hidden in some cases.
  * add red border and redish focus ring when error slot is used
* `<cc-select>`:
  * remove the unique id generation technique and rely on Shadow DOM isolation instead.
  * only disable the placeholder option if the component is in required mode.
  * add red border and redish focus ring when error slot is used.
* `<cc-toggle>`: remove the unique name generation technique and rely on Shadow DOM isolation instead.
* `accessibility styles`: add new `accessibilityStyles` containing a `visually-hidden` class to hide content visually but not from assistive technologies.
* `<cc-env-var-create>`: add visually hidden label for all input fields so that these fields can be identified by assistive technologies.
* `<cc-env-var-editor-expert>`: add visually hidden label for the `<textarea>` so that it can be identified by assistive technologies.
* `<cc-env-var-editor-json>`: add visually hidden label for the `<textarea>` so that it can be identified by assistive technologies.
* `<cc-env-var-editor>`: add visually hidden label for the `<textarea>` so that it can be identified by assistive technologies.
* `<cc-env-var-input>`: add visually hidden label for the input field so that it can be identified by assistive technologies.
* `<cc-header-addon>`: add visually hidden label for `addonId` and `realAddonId` input fields so that these fields can be identified by assistive technologies.
* `<cc-html-frame> loading story`: add a `title` attribute so that it can be identified by assistive technologies.
* `<cc-invoice>`: add a `title` on the `<cc-html-frame>` so that the `<iframe>` can be identified by assistive technologies.
* `<cc-pricing-estimation>`: add visually hidden label for `<cc-input-number>` showing the quantity so that they can be identified by assistive technologies.
* `<cc-pricing-product-consumption>`:
  * add text content to `<cc-button>` elements (toggle State buttons) so that they can be identified by assistive technologies.
  * add visually hidden label for `<cc-input-number>` showing the size or the quantity so that they can be identified by assistive technologies.
* `<cc-pricing-table>`: add text content to `<cc-button>` elements (toggle State and add buttons) so that they can be identified by assistive technologies.
* `resizeObserver`: add `window.requestAnimationFrame` in the resize observer callback to mitigate the `resize observer loop limit exceeded issue`.
* stories: fix several stories not being passed to `enhancedStoryNames`.
* `<cc-tile-status-codes>`: fix JavaScript errors in case initial loading fails (error state).
* `<cc-button>`:
  * add a new `accessibleName` prop to override the `aria-label` and `title` values.
  * fix layout bug that occurred on Safari with the `<cc-header-app>` component.
* New component:
  * `<cc-action-dispatcher>`
  * `<cc-ssh-key-list>`
  * `<cc-stretch>`
  * `<cc-email-list>`

### For devs

* Improve display of `components:check-i18n` task.
* Upgrade from `lit-element@2.5.1` to `lit@2.3.1`.
* Upgrade from `@web/dev-server@0.1.29` to `@web/dev-server@0.1.34`.
* Upgrade from `@open-wc/dev-server-hmr@0.1.2` to `@web/dev-server@0.1.3`.
* Upgrade from `@open-wc/dev-server-hmr@0.1.2` to `@web/dev-server@0.1.3`.
* Upgrade from `@web/dev-server-rollup@0.3.13` to `@web/dev-server@0.3.19`.
* Upgrade from `@web/dev-server-storybook@0.4.1` to `@web/dev-server@0.5.4`.
* Upgrade from `@web/rollup-plugin-import-meta-assets@0.4.1` to `@web/dev-server@0.5.4`.
* Upgrade from `@web/rollup-plugin-import-meta-assets@1.0.6` to `@web/rollup-plugin-import-meta-assets@1.0.7`.
* Upgrade from `@web/test-runner@0.13.4` to `@web/test-runner@0.14.0`.
* Upgrade from `@web/test-runner-mocha@0.7.2` to `@web/test-runner-mocha@0.7.5`.
* Upgrade from `@custom-elements-manifest/analyzer@0.4.1` to `@custom-elements-manifest/analyzer@0.6.4`.
* Fix Custom Element Manifest generation web dev server plugin: disable caching.
* Add JSDoc based typechecking with TypeScript's CLI (just utils.js for now).
* Rollback the smart-manager to the old low level API and move the observable API to a different module.
* Introduce a new defineSmartComponent function.
* Add `FocusLostController`, a Lit Reactive Controller that helps manage focus loss.
* Add new eslint plugin `eslint-plugin-lit-a11y` to prevent accessibility issues.
* Add new dependency `@open-wc/testing` to allow Web Test Runner to run tests for accessibility issues.
* Add new dependency `@web/test-runner-commands` so that Web Test Runner can test both on desktop and mobile.
* Add new helpers to extract stories and run accessibility test on them.
* Add new test files in most of the component folders. These test files only contain accessibility tests for the moment.
* Update eslint `no-new` rule from "error" to "off".
* `<cc-tcp-redirection-form>`: rework state, types and smart for TCP redirection components.
* Refactor type files from the new file structure.
* Update our CEM support-typedef-jsdoc plugin with some tests and new features.

## 9.0.1 (2022-10-28)

* `<cc-button>`: fix layout bug that occurred on Safari with the `<cc-header-app>` component.

## 9.0.0 (2022-07-19)

### ⚠️ BREAKING CHANGES

* `<cc-input-text>`:
  * change default font-family to inherit instead of monospace (BREAKING CHANGE),
  * add CSS Custom Prop to change the `<input>` font-family.
* `<cc-input-number>`:
  * change default font-family to inherit instead of monospace (BREAKING CHANGE),
  * add CSS Custom Prop to change the `<input>` font-family.
* `<cc-toggle>`:
  * rename `--cc-text-transform` to `--cc-toggle-text-transform` (BREAKING CHANGE),
  * add CSS Custom Prop to customize `border-radius`, `font-weight`.
* Introduce a public theme based on a CSS files (BREAKING CHANGE):
  * move `default-theme` (design tokens) from a JavaScript file to a CSS file (BREAKING CHANGE),
  * remove `default-theme` import from all components (BREAKING CHANGE),
  * prefix decision design tokens with `cc-` (BREAKING CHANGE),
  * define default text color using `cc-color-text-default` where necessary (BREAKING CHANGE),
  * define default background colors using `cc-color-bg-default` where necessary (BREAKING CHANGE).
* colors: change color decision names finishing with `-light` to `-weak` (for instance: `cc-color-text-weak`). (BREAKING CHANGE)

### Components

* Replace error state after user action by `cc-toast` notification (`cc-grafana-info`, `cc-tcp-redirection-form`, `cc-env-var-form`).
* New components:
  * `<cc-toaster>`
  * `<cc-toast>`
* `<cc-button>`: add CSS Custom Props to customize `border-radius`, `font-weight` and `text-transform`.

### For devs

* `rollup`:
  * add new plugin `rollup-plugin-styles-assets` to bundle the `default-theme` CSS file.
  * add new property (array) `styles` in `deps-manifest` to specify the hashed name of the `default-theme` CSS file corresponding to a specific version (to be used by the CDN).

...
## 8.0.1 (2022-07-15)

### Components

* `<cc-env-var-form>`: fix the reset button not working.

### For devs

* storybook: limit the width of the preview (and center it)
* storybook: add a `displayMode` option in `makeStory` to simplify story layout and code

## 8.0.0 (2022-07-01)

### ⚠️ BREAKING CHANGES

* `<cc-doc-card>`: rename title property to heading to fix a conflict.
* `<cc-doc-list>`: use heading when initializing the cards instead of title.

### Components

* `<cc-article-list>`: fix error mode not triggering on XML parsing failure (smart).
* `parseRssFeed()`: trim XML string before parse to avoid whitespaces error.
* `<cc-button>`: update waiting loader animation in circle state.
* Color design tokens: add darker shades for light colors.
* New component:
  * `<cc-badge>`
* `<cc-tcp-redirection-form>`: Use `<cc-badge>` to display redirection count.
* `<cc-header-app>`: Change footer background to neutral.
* `<cc-header-addon>`: Change footer background to neutral.
* `<cc-header-orga>`: Use `<cc-badge>` to display org status and hotline number.
* `<cc-input-text>`: add `inline` prop to place the label on the left of the `<input>` element. Add new `inline` story to show this behavior.
* `<cc-input-number>`: add `inline` prop to place the label on the left of the `<input>` element. Add new `inline` story to show this behavior.
* `<cc-select>`: add `inline` prop to place the label on the left of the `<select>` element. Add new `inline` story to show this behavior.
* `<cc-toggle>`: add `inline` prop to place the label on the left of the group of radio input elements. Add new `inline` story to show this behavior.
* `<cc-invoice-list>`: inline year filters (`<cc-toggle>` for desktop and `<cc-select>` for mobile).

## 7.13.1 (2023-06-23)

**⚠️ Caution:**

The goal of this release is to fix issues with the version 7.12 of the `pricing` components for our Website (see [#791](https://github.com/CleverCloud/clever-components/issues/791) [#787](https://github.com/CleverCloud/clever-components/issues/787) [#781](https://github.com/CleverCloud/clever-components/issues/781)).
Changes described below are specific to this version.
They are not part of versions between `8.0.0` and `11.0.0`.

If you need to use the `pricing` components, please update to a version >= `11.0.0` of our components that contains a rework of these components.

* `<cc-pricing-header>`: make sure the initial value of the zones dropdown is set after loading the zones.

## 7.13.0 (2023-06-23)

**⚠️ Caution:**

The goal of this release is to fix issues with the version 7.12 of the `pricing` components for our Website (see [#787](https://github.com/CleverCloud/clever-components/issues/787) [#781](https://github.com/CleverCloud/clever-components/issues/781)).
Changes described below are specific to this version.
They are not part of versions between `8.0.0` and `11.0.0`.

If you need to use the `pricing` components, please update to a version >= `11.0.0` of our components that contains a rework of these components.

* update `Shoelace` dependency from `2.0.0-beta.47` to `2.5.0` to fix an issue with Chrome > 114.
* `<cc-pricing-table>`: make it possible to add custom features. Stop filtering out features that have no registered translation.

## 7.12.0 (2022-05-20)

* `cc-link`: remove `defaultThemeStyles` insertion in CSS.
* `<cc-addon-linked-apps>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-addon-option-form>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-elasticsearch-info>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-jenkins-info>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-matomo-info>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-env-var-form>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-article-card>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-invoice>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `<cc-grafana-info>`: add `defaultThemeStyles` import so that variables can be used by `cc-link`.
* `cc-link` story: update documentation following the color update. Add `defaultThemeStyles` import inside the example.
* `cc-link`: fix `:visited` and `:active` color so that they are the same as the link with default state (primary highlight).
* `<cc-input-text>`: set line-height to 1.25em for the `<label>` element.
* `<cc-input-number>`: set line-height to 1.25em for the `<label>` element.
* `<cc-select>`: set line-height to 1.25em for the `<label>` element.
* `<cc-toggle>`: set line-height to 1.25em for the `<legend>` element.
* `defaultThemeStyles`: add variable to be used as `margin-top` value on a `<cc-button>` when one wants to align all form elements horizontally.
* `all-form-controls` story: add new story with help message and add a note about how to handle horizontal layout inside forms.
* New components:
  * `<cc-article-card>`
  * `<cc-article-list>` (with smart definition)
  * `<cc-doc-card>`
  * `<cc-doc-list>`

## 7.11.0 (2022-04-14)

* colors: use variables to specify colors and swap old colors for new contrasted ones. Add ADR about colors and Design Tokens.
* all-form-controls story: display disabled and readonly form controls next to each other to make sure they look the same.
* New component:
  * `<cc-warning-payment>`
* cc-input-text: add help text and error message support as well as their related stories. Remove label stories and add label inside all stories.
* cc-input-number: add help text and error message support as well as their related stories. Remove label stories and add label inside all stories.
* cc-select: add help text support as well as its related story.

## 7.10.1 (2022-03-23)

`<cc-matomo-info>`: fix logo URLs for PHP, MySQL and Redis

## 7.10.0 (2022-03-23)

* `<cc-input-number>`: fix controls mode not working properly from types introduction
* `<cc-pricing-header>`: fix `skeleton` animation still displaying on the select on Safari after loading of data
* New component:
  * `<cc-matomo-info>`

## 7.9.1 (2022-03-15)

* `<cc-tcp-redirection-form>`: fix smart definition (wrong operator caused race conditions)

## 7.9.0 (2022-03-14)

* `<cc-tcp-redirection-form>`: add smart definition
* New component:
  * `<cc-select>`
* `<cc-button>`, `<cc-input-number>`, `<cc-input-text>`, `<cc-select>`, `<cc-toggle>`: add new story showing all form controls together
* `<cc-invoice-list>`: implement `<cc-select>` to display the year list when component width is lower than 520px
* Remove `engines.node` from `package.json` and rely on Volta's versions fields
  * We use the `CC_PRE_BUILD_HOOK` env var to select the versions for Node.js and npm
* `<cc-header-addon>`: add missing import to cc-zone

### For devs

* Use specific Docker image for the CDN deployment job
* Fix npm task components:check-lit (was only applied on atoms)
* `<cc-env-var-editor-simple>`: remove unused mode attribute on cc-env-var-input

## 7.8.0 (2022-03-10)

* `<cc-env-var-*>`: fix links to the doc
* `<cc-pricing-product>`: add details for Heptapod runners

### For devs

* Improve the CEM analyzer generate behaviour in dev mode

## 7.7.1 (2022-02-10)

* `<cc-tile-requests>`: rollback usage of `getCssCustomProperties()` (broken on Chrome)
* `<cc-tile-status-codes>`: rollback usage of `getCssCustomProperties()` (broken on Chrome)

## 7.7.0 (2022-02-10)

* New component:
  * `<cc-env-var-editor-json>`
* `<cc-datetime-relative>`: fix first initialization of datetime attribute/property
* `<cc-img>`: fix type for `skeleton` (boolean)
* `<cc-map-marker-*>`: fix the way we document readonly properties (anchor, size, tooltip)
* `<cc-zone-input>`: fix type for `_hovered` (string|null)
* Storybook: fix logo URL
* `<cc-env-var-form>`:
  * add JSON mode
  * add context for add-on configuration provider
  * add smart definition for add-on configuration provider
* `<cc-env-var-editor-expert>`: keeping only valid values when leaving expert mode
* `<cc-env-var-editor-simple>`: add a strict mode
* `<cc-env-var-create>`: add a strict mode
* `<cc-error>`: add a notice mode
* Update all static assets URLs to Cellar v2
* `<cc-header-addon>`:
  * display realId in a readonly cc-input-text next to the ID
  * fix title on add-on icon
  * display zone in the bottom right corner
  * add `noVersion` property to hide the version

### For devs

* Improve type definitions documentation:
  * move types to a `types.d.ts` for each web components section
  * add a script to automate type definition generation
  * moved typedef imports to above class declaration to avoid events not showing up on the docs
* Storybook: update prebuilt Storybook to `0.1.32` (Storybook `6.4.9`)
  * Use new CEM format (and ditch the old/temp WCA transformer)
  * Move the language selection to a [toolbar + globals](https://storybook.js.org/docs/web-components/essentials/toolbars-and-globals)
    * Remove lots of ugly React voodoo hacks
  * Use the story "props" and the CEM for the controls (with the new CSF args system)
    * Only the first item can be updated
    * The table props displays types for events
    * The table props doesn't display the default slot anymore :-(
    * Some controls in the table props are weird (union between `string|null` or `boolean|string`) :-(
  * Display the stories in docs mode in alphabetical order
    * This is not something we decided nor can change
  * Change the display of events name in the actions panel
    * `cc-foobar:the-event` => `onCcFoobarTheEvent`
    * This is not something we decided nor can change
  * Add an env var config system to use credentials in smart components stories
  * Improve HMR for i18n
* Introduce a new `getCssCustomProperties()` helper to define variables in CSS and use them in JavaScript
* Move color definitions to default them and use `getCssCustomProperties()` to inject them in Chart.js
  * `<cc-tile-requests>`
  * `<cc-tile-status-codes>`

## 7.6.0 (2021-10-28)

* `<cc-grafana-info>`:
  * fix API path in smart definition
  * remove warning (not needed anymore)
  * move disable section at the bottom
  * fix wording and descriptions

## 7.5.0 (2021-10-18)

* New components:
  * `<cc-grafana-info>` (with smart definition)

## 7.4.0 (2021-10-14)

* `<cc-pricing-table>`: add new `temporality` type `1000-minutes`

## 7.3.0 (2021-10-07)

* `<cc-pricing-table>`: add `temporality` feature
* `<cc-pricing-product>`:
  * add `temporality` feature
  * add plans and features for Jenkins runner (hard coded in the smart definition)
* `<cc-pricing-product-consumption>`: fix plan name for non bytes with cc-pricing-product:add-plan event
* `<cc-input-text>`: fix tags underline

### For devs

* Add an env param to disable generating docs on each change

## 7.2.1 (2021-09-30)

* `<cc-jenkins-info>`: Update documentation URL

## 7.2.0 (2021-09-27)

* `<cc-addon-backups>`: Add support for PostgreSQL, MySQL, MongoDB, Redis and Jenkins add-ons.

## 7.1.0 (2021-09-15)

* `<cc-env-var-form>`: fix small issues in exposed-config smart definition
* `<cc-pricing-product-consumption>`:
  * consider empty number values as `0`
  * add `progressive` support
  * add support for users (non byte type) and `secability`
  * add support for Heptapod in smart definition

### For devs

* with-resize-observer: remove "resize-observer-polyfill" dependency
* `<cc-input-text>`: remove "clipboard-copy" dependency
* refactor: use `??` instead of `||` when it makes more sense
* refactor: try to use `?.` when it's a bit simpler
* i18n: use Intl.PluralRules instead of custom code
* refactor: move sub render methods `_renderFoo()` below the main `render()` method
* refactor: use code folding regions in CSS (especially for responsive with COMMON/BIG/SMALL modes)
* pricing:
  * fix tests for PricingConsumptionSimulator
  * rename and update documentation for PricingConsumptionSimulator
  * add `progressive` to PricingConsumptionSimulator
  * add `secability` to PricingConsumptionSimulator
* product: refactor data API extraction for consumption based products

## 7.0.0 (2021-09-03)

### ⚠️ BREAKING CHANGES

* Browser support updated (Safari >=14), see [browser support reference](https://github.com/CleverCloud/clever-components/blob/7.0.0/docs/references/browser-support.reference.md) for details (BREAKING CHANGE).
* `<cc-pricing-product-cellar>`: delete component and replace it with a more generic component (BREAKING CHANGE)
* `<cc-pricing-table>`:
  * rename `items` to `plans` (BREAKING CHANGE)
  * replace `currencyCode` with `currency` in smart definition (BREAKING CHANGE)
* `<cc-pricing-product>`:
  * rename `items` to `plans` (BREAKING CHANGE)
  * replace `currencyCode` with `currency` in smart definition (BREAKING CHANGE)

### Components

* `<cc-beta>`: replace rem with em
* `<cc-button>`: replace rem with em
* `<cc-img>`: replace rem with em
* `<cc-input-number>`: replace rem with em
* `<cc-input-text>`: replace rem with em
* `<cc-loader>`: replace rem with em
* `<cc-toggle>`: replace rem with em
* `<cc-block>`: introduce a ribbon and a noHead property
* `<cc-zone>`:
  * add CSS custom properties to customize colors
  * replace rem with em
* `<cc-zone-input>`:
  * fix zone list sort
  * move `sortZones` out in a lib
* New components:
  * `<cc-pricing-product-consumption>` (with smart definition)
    * this is the replacement for `<cc-pricing-product-cellar>`, it works for Cellar, FS Bucket, Pulsar
  * `<cc-pricing-header>`
  * `<cc-pricing-estimation>`
  * `<cc-pricing-page>` (with smart definition)
  * `<cc-jenkins-info>` (with smart definition)

### For devs

* Replace `aws-sdk` with `@aws-sdk/s3-client` so we can stop relying on `s3cmd` for previews
  * You no longer need the `.clever-components-previews.s3cfg` but you will need env vars (see docs)

## 6.10.0 (2021-07-08)

* `<cc-toggle>`: add `--cc-text-transform` CSS custom property
* New component:
  * `<cc-pricing-product-cellar>` (with smart definition)

## 6.9.1 (2021-06-30)

* Release a `custom-elements.json` following the new CEM format on npm

## 6.9.0 (2021-06-30)

### For devs

* Replace WCA with OpenWC's CEM analyzer
  * This includes a few simplifications on how we write JSDoc

## 6.8.1 (2021-06-25)

* Improve display of `preview:list` task
* `events.js`:
  * removed the `options` parameter as it was not used anymore
  * add the possibility to provide a suffix instead of just being able to provide an event name => It gives the possibility to create a suffix with a `tagName:suffix` directly if needed
* Remove exports from package.json

## 6.8.0 (2021-06-01)

* Introduce new custom esbuild WDS plugin (experimental)
* `<cc-tile-status-codes>`: add smart definition
* `<cc-tile-requests>`: fix label position

## 6.7.2 (2021-05-22)

* Fix Leaflet ESM treeshaking (handle side effects)

## 6.7.1 (2021-05-21)

* Internalize leaflet.heat (and simpleheat) and transform them into ESM

## 6.7.0 (2021-05-20)

* `<cc-map>`: use leaflet from ESM source to improve treeshaking
* Update chart.js v2 => v3 (with ESM and treeshaking)

## 6.6.0 (2021-05-19)

* Add new custom ESLint rules to enforce conventions over translation files
* cc-toggle: remove padding when legend is empty
* Introduce new docs template/system for smart components
* `<cc-pricing-table>`:
  * replace `rem` with `em` units (it's a fix)
  * add action property (add/none)
* `<cc-pricing-product>`:
  * replace `rem` with `em` units (it's a fix)
  * add action property (add/none)
  * add head slot to override the whole head section

## 6.5.1 (2021-05-07)

* Fix: the new pricing components where not correctly packaged

## 6.5.0 (2021-05-07)

* `<cc-button>`: Add a circle form when in hide-text with an image
* New component:
  * `<cc-pricing-table>`
  * `<cc-pricing-product>` (with smart definition for add-ons and runtimes)

### For devs

* i18n: simplify formatter system and add JSDoc
* i18n: remove country flags (it makes no sense for a language)
* Update deps

## 6.4.0 (2021-04-21)

* Introduce a preview system
* `<cc-html-frame>`:
  * call `revokeObjectURL` when the component is disconnected
  * add `loading` feature
* `<cc-invoice>`: use `loading` feature from `<cc-html-frame>`

## 6.3.0 (2021-04-13)

* Introduce `defaultThemeStyles` with monospace font-family
* `<cc-invoice>`: adjust spacing around "Download PDF" for narrow mode
* `<cc-invoice-table>`: introduce a responsive system (big/small render modes)
* Update `@clevercloud/client` (new billing/payment API endpoints)

## 6.2.4 (2021-04-09)

* `<cc-input-number>`
  * When in controls mode and in a disabled state the buttons also appear in a disabled state
    with a slight opacity change
  * Fixed a bug that allowed to change the value of the input in controls mode
    when the component was in a readonly state
  * The buttons in controls mode now get the state of disabled when min or max value is reached
    (e.g: If we have a value of `0` and the min is `0` the `decrement` button will change to `disabled`. The same would
    happen  for the `increment` button if we had a value of `10` and a max of `10`)


## 6.2.3 (2021-04-01)

* `<cc-invoice-table>`: fix pending statuses

## 6.2.2 (2021-04-01)

* `<cc-invoice-table>`: change sort order to desc

## 6.2.1 (2021-04-01)

* `<cc-invoice-table>`: fix i18n for emission date

## 6.2.0 (2021-03-31)

* New components:
  * `<cc-html-frame>`
  * `<cc-invoice>` (with smart definition)
  * `<cc-invoice-list>` (with smart definition)
  * `<cc-invoice-table>`

## 6.1.0 (2021-03-25)

* New component:
  * `<cc-input-number>`

## 6.0.1 (2021-03-15)

* `<cc-addon-linked-apps>`: fix CSS alignment

## 6.0.0 (2021-03-15)

### ⚠️ BREAKING CHANGES

* `<cc-addon-linked-apps>`: use `<cc-zone>` instead of just zone name (BREAKING CHANGE)

### Components

* Add check on `apiConfig` in cc-env-var-form.smart-exposed-config
* `<cc-addon-linked-apps>`: add smart definition
* `<cc-env-var-form>`:
  * add env-var-addon context
  * add smart definition (env-var-addon)

## 5.6.0 (2021-03-09)

* Introduce smart components system
* Update @clevercloud/client
* Pin Node.js and npm versions with volta and update lock to v2
* Add smart definition for `<cc-env-var-form>` (exposed config)

## 5.5.0 (2021-01-27)

* New components:
  * `<cc-addon-redis-options>`
  * `<cc-addon-jenkins-options>`

* `<cc-addon-elasticsearch-options>`
  * Add encryption at rest option

* `cc-addon-encryption-at-rest-option` template
  * Drop documentation URL parameter

...

## 5.4.0 (2020-12-08)

* `<cc-addon-credentials>`
  * Add `"pulsar"` type
  * Add `"url"` credential type

### For devs

* Use `@web/rollup-plugin-import-meta-assets` for assets instead of `rollup-plugin-copy`
* Replace `assetUrl()` helper with raw `new URL('../asset.svg', import.meta.url).href`
* Move rollup configs to specific dir and rework plugin usage
* Introduce rollup-plugin-deps-manifest to list dependencies for CDN
* Add new npm script `components:build-cdn` to prepare files for CDN
* Add new npm script `components:publish-cdn` to published files to Cellar
* Add manual CSS to style not yet defined components (will be reworked and automated later)
* Add new npm script `components:build-cdn:versions-list` to update the list of available versions (published on CDN)
* Add Jenkinsfile to automate CDN publication on new tag

## 5.3.1 (2020-11-16)

* `<cc-tile-requests>`: fix broken display when value is 0

## 5.3.0 (2020-11-10)

* `<cc-zone-input>`: fix scrolling behaviour (again)

## 5.2.0 (2020-11-09)

* `<cc-zone-input>`: fix scrollIntoView behaviour
* `<cc-zone-input>`: center the map
* `<cc-map>`: fix race conditions on view-zoom update (and other attrs)

## 5.1.0 (2020-11-03)

* `<cc-zone-input>`: change default internal `view-zoom` to `1`

## 5.0.0 (2020-11-03)

### ⚠️ BREAKING CHANGES

* `<cc-map>`: rework the API to place markers with something more generic
* `<cc-heptapod-info>`:
  * rename `statistics` properties
  * set default display to `block`
  * remove max-width
  * rework `loading`/`skeleton` logic
* Remove `<cc-elasticsearch-options>`, replaced by `<cc-addon-elasticsearch-options>`
  * Merge many attrs/props into `options`

### Components

* New components:
  * `<cc-addon-option>`
  * `<cc-addon-option-form>`
  * `<cc-addon-elasticsearch-options>`
  * `<cc-addon-postgresql-options>`
  * `<cc-addon-mysql-options>`
  * `<cc-addon-mongodb-options>`
  * `<cc-map-marker-dot>`
  * `<cc-map-marker-server>`
  * `<cc-zone>`
  * `<cc-zone-input>`
* `<cc-header-app>`: add `zone` details
* `<cc-img>`: add CSS custom prop `--cc-img-fit` to customize object-fit (default is cover)
* `<cc-env-var-form>`: fix restart button margin
* `<cc-flex-gap>`: add `--cc-align-items` CSS property
* Rework the way we format bytes and use it in `<cc-heptapod-info>`, `<cc-tile-scalability>` and `<cc-addon-elasticsearch-options>`

### For devs

* Update @clevercloud/client to 7.0.0
* docs: add some details about properties/attributes in cc-example-component.js
* Replace cypress by web-test-runner (and fix a test)
* Add tests for `prepareNumberUnitFormatter()`, refine implementation and adapt tests
* Refactor:
  * `<cc-logsmap>`: absorb logic that was in `<cc-map>` and use `<cc-map-marker-dot>`
  * `<cc-map>`: simplify setters and remove useless country property in point object
  * `<cc-heptapod-info>`: fix small issues (lint, CSS, story, API...)

## 4.1.2 (2020-08-14)

### Components

* `<cc-heptapod-info>`: Fix heptapod about link href

## 4.1.1 (2020-08-13)

### Components

* `<cc-heptapod-info>`:
  * Fix price translations
  * Change default width from 500px to 600px

## 4.1.0 (2020-08-13)

### Components

* New component: `<cc-heptapod-info>`

## 4.0.0 (2020-07-16)

### ⚠️ BREAKING CHANGES

* We moved our internal build to rollup and changed the way we link to images from non-standard syntax to `import.meta.url`.
  * Depending on the way you bundle our components, you may need some config to support this.
* We removed the outter margin on `:host` of several components:
  * `<cc-toggle>`
  * `<cc-input-text>`
  * `<cc-button>`
* We renamed all `<env-var-*>` components to `<cc-env-var-*>`
* `<cc-button>`: always display text when `image` is used
* We removed `index.js`, if you were using it, you now need to import the components one by one with their direct paths

### Components

* You can now set objects and arrays via attributes (as JSON)
* New components:
  * `<cc-flex-gap>`
  * `<cc-tcp-redirection-form>`
  * `<cc-tcp-redirection>`
* `<cc-addon-admin>`: simplify i18n (fix #103)
* `<cc-block>`: align icon on top (flex-start)
* `<cc-button>`:
  * Add `waiting` state
  * Handle `delay=0`
  * Fix image height with new inner grid system
  * Fix JSDoc
  * Fix story doc
* `<cc-env-form>`: fix overflow pb with inner button focus rings
* `<cc-env-var-form>`: fix overflow behaviour with inner input focus rings
* `<cc-env-var-input>`: fix story data (was broken for ages...)
* `<cc-expand>`: fix spring effect
* `<cc-header-orga>`: fix vertical alignment
* `<cc-input-text>`:
  * Adjust tag border-radius
  * Display placeholders in italics
  * Fix undefined behaviour
  * Force white background
* `<cc-link>`: fix lint issue
* `<cc-toggle>`:
  * Add multiple mode (with checkboxes)
  * Add color story and rework examples
  * Add subtle display mode
  * Add image feature (and image only feature)
  * Add `--cc-toggle-img-filter*` custom props and a toolbar story
  * Add a legend to describe the whole group
  * Add active state with small change on background size
  * Enhance backgroud display (hover & selected)
  * Fix component's and stories' docs
  * Fix CSS order
  * Fix JSDoc for event `cc-toggle:input-multiple`
  * Fix vertical text alignement
  * Only show focus ring when not hovered
  * Refactor CSS and move borders on labels
  * Refactor CSS to group and comment sections
  * Remove box-shadow when hovered (we already have a cursor:pointer)
  * Revert to button like border-radius
  * Show boolean example with "activated" choice on the right in the story
  * Switch layout strategy (txt+padding => height+line-height)

### Docs

* Update CONTRIBUTING.md
* Storybook
  * Show list of images used by a component in docs page
  * Add link to source for each component in docs page
  * Add details about component default CSS `display` in docs page
  * Force white background in preview (iPad gets dark auto mode)
  * Improve show code display (and remove hack)
* Startup examples/docs:
  * Rename `ExampleComponent.js` to `cc-example-component.js` and improve examples and docs
  * Introduce `cc-example-component.stories.js` with examples and docs

### For devs

* Update deps
* Update gitlab-ci scaling config
* build: use rollup to build the components
* Storybook
  * Remove useless hacks
  * Simplify i18n-knob hack
  * Use proper story root separator "/" ("|" is deprecated)
  * Load event names from custom-elements.json (addon action)
  * Simplify markdown docs loading
* Refactor:
  * Rename "skeleton" to "skeletonStyles" (fix #92)
  * Rename "instanceDetails" to "instanceDetailsStyles" (fix #92)
  * Change the way we declare skeleton constant data
  * Move all assets (svg icons and geojson) into "assets" dir
  * Big bang rename from `components` to `src`
  * Remove dead code in `<cc-button>` method `_cancelClick()`
  * Add `.cc-waiting` for subtle blinking animations
* ESLint:
  * add custom rule "sort-lit-element-css-declarations"
  * add lit-html specific rules
  * add ES import rules (sort, extensions, dev deps...)
* Add `component:check-lit` task using lit-analyzer to lint/check our components

## 3.0.2 (2020-03-27)

* Update @clevercloud/client to 5.0.1

## 3.0.1 (2020-03-26)

* Change `<cc-beta>` default to `display:grid` so it fixes `<cc-overview>` in Safari with `<cc-logsmap>`

## 3.0.0 (2020-03-14)

### Components

* New component: `<env-var-linked-services>`
* `<env-var-form>`:
  * center overlay blocks in env editor
  * introduce `context` (and `appName`) to provide several translated heading & descriptions
  * pause skeleton on loading errors
  * remove `@env-var-form:dismissed-error` for loading errors
  * just mention "variables" without environment in i18n
  * add docs for default slot
  * remove promise based API

### For devs

* Add Apache 2 license
* Update dev deps (build, tasks...)
* Update to Storybook 5.3.17

### ⚠️ BREAKING CHANGES

* `<env-var-full>`: remove component

NOTE: This component was a bit too high level and the composition was hard to struggle with

## 2.0.2 (2020-03-06)

* `<env-var-form>`: fix parsing/serialization pb with simple/export mode

NOTE: This is a bug fix but if you copy/paste stuffs in the expert mode that was serialized in the old version you could have some problems.

## 2.0.1 (2020-03-05)

* `<cc-elasticsearch-options>`: fix translations/wording
* `<cc-elasticsearch-info>`: fix translations/wording

## 2.0.0 (2020-03-04)

* Update `@clevercloud/client` to `2.3.1`
* New component: `<cc-elasticsearch-options>`
* `<cc-toggle>`:
  * reflect attribute `value`
  * allow `choices` as JSON attribute
  * expose and document cc-toggle-color

### ⚠️ BREAKING CHANGES

* `<cc-elasticsearch-info>`: make all links optional

## 1.4.0 (2020-02-11)

### Components

#### New components for add-ons:

* New component: `<cc-header-addon>`
* New component: `<cc-elasticsearch-info>`
* New component: `<cc-addon-credentials>`
* New component: `<cc-addon-features>`
* New component: `<cc-addon-admin>`
* New component: `<cc-addon-backups>`
* New component: `<cc-addon-linked-apps>`

#### New molecules for all our components:

* New component: `<cc-block>` and `<cc-block-section>`
* New component: `<cc-error>` (and remove `iconStyles`)
* New template: `ccLink()` (with `linkStyles`)

#### Existing components

* `<cc-button>`:
  * add `.focus()` method
  * add `link` feature
  * fix image alignement
  * prevent native click events from propagating/bubbling
  * unset `font-size`
* `<cc-input-text>`:
  * add `tags` feature
  * add `label` feature
  * add `requestimplicitsubmit` event
  * fix hover behaviour on clipboard/secret buttons
* `<cc-logsmap>`: add `<strong>` tags in i18n strings to highlight orga/app name in legend
* `<cc-map>`: don't display no heatmap points when there is an error
* `<cc-overview>`: allow multiple heads with `--cc-overview-head-count`
* `<cc-tile-requests>`: add `<strong>` tags in i18n strings to highlight time window in help
* `<env-var-create>`: add `<code>` tags in i18n strings to highlight error messages
* `<env-var-create>`: use `cc-input-text:requestimplicitsubmit`
* `<env-var-editor-expert>`: add `<code>` tags in i18n strings to highlight error messages
* `<env-var-form>`: use `cc-input-text:requestimplicitsubmit`
* `<env-var-input>`: fix alignment between name and value

### For devs

* Skeleton: add paused state
* Add `sanitize` tag template function to be used in i18n strings containing HTML
  * With cypress test runner
* i18n: Add "Missing lang" to help identify hard coded strings
* Add ADR describing our Storybook migration
* Storybook: update to Storybook 5.3.x ;-)
* Storybook: reload stories when translations are updated
* Tasks: add total count to tasks size
* Removed twemoji depencendy
* Update deps

## 1.3.0 (2019-12-21)

### Components

- New component: `<cc-beta>`
- New component: `<cc-datetime-relative>`
- New component: `<cc-img>`
- New component: `<cc-logsmap>`
- New component: `<cc-map>`
- New component: `<cc-header-app>`
- New component: `<cc-header-orga>`
- New component: `<cc-overview>`
- New component: `<cc-tile-consumption>`
- New component: `<cc-tile-deployments>`
- New component: `<cc-tile-instances>`
- New component: `<cc-tile-requests>`
- New component: `<cc-tile-scalability>`
- New component: `<cc-tile-status-codes>`
- New mixin: `withResizeObserver()`
- `<cc-button>`
  * move away from native click event to custom event `cc-button:click`
  * add warning mode
  * add delay mechanism
- `<cc-input-text>`
  * add copy-to-clipboard feature with `clipboard`
  * add show/hide secret feature with `secret`

### For devs

- New task: `size`
- New i18n system
- New dependencies:
  * [chart.js](https://www.npmjs.com/package/chart.js)
  * [chartjs-plugin-datalabels](https://www.npmjs.com/package/chartjs-plugin-datalabels)
  * [clipboard-copy](https://www.npmjs.com/package/clipboard-copy)
  * [leaflet](https://www.npmjs.com/package/leaflet)
  * [leaflet.heat](https://www.npmjs.com/package/leaflet.heat)
  * [resize-observer-polyfill](https://www.npmjs.com/package/resize-observer-polyfill)
  * [statuses](https://www.npmjs.com/package/statuses)
  * [twemoji](https://www.npmjs.com/package/twemoji)

### Storybook

- Update storybook to 5.3.0-rc
- Update stories to CSF (with a `makeStory` helper) and some MDX documents
- Move from `@storybook/html` to `@storybook/web-components`
- Add a11y addon
- Add viewport addon

## 1.2.0 (2019-07-25)

- Use @clevercloud/client utils to handle env vars

## 1.1.0 (2019-07-15)

- env-var-create: rename button "create" => "add"

## 1.0.7 (2019-07-10)

- cc-toggle: fix isolation of name in shadow DOM for Safari
- cc-input-text: remove Safari box-shadow

## 1.0.6 (2019-07-10)

- cc-input-text: update monospace font

## 1.0.5 (2019-07-10)

- env-var-input: fix button alignment
- env-var-create: fix button alignment
- env-var-input: switch outline for delete/keep button

## 1.0.4 (2019-07-10)

- env-var-input: switch colors for delete/keep button

## 1.0.3 (2019-07-09)

- env-var-input: fix keep/delete
- env-var-form: fix reset form
- env-var-create: fix focus after click on create

## 1.0.2 (2019-07-09)

- cc-input-text: stop propagation on keypress as well

## 1.0.1 (2019-07-09)

- Update npm scripts (move stuffs from `install` to `prestart`)

## 1.0.0 (2019-07-09)

First public stable release

- Expose env-var utils
- Expose i18n helper (with fr and en translations)
- New component: `cc-button`
- New component: `cc-expand`
- New component: `cc-input-text`
- New component: `cc-loader`
- New component: `cc-toggle`
- New component: `env-var-create`
- New component: `env-var-editor-expert`
- New component: `env-var-editor-simple`
- New component: `env-var-form`
- New component: `env-var-full`
- New component: `env-var-input`
