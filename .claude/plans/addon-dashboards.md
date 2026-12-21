# Plan : un dashboard par produit add-on

> Pour l'utiliser avec Claude :
> « Lis `.claude/plans/addon-dashboards.md` et applique-le pour le produit **X**. »
>
> Les listes ci-dessous ont été relevées dans le code le 2026-12-21. Le code fait foi : relire les smarts du produit avant de coder.

## 1. Objectif

Aujourd'hui, la Console assemble elle-même `cc-addon-header`, `cc-addon-info`, `cc-addon-credentials` et `cc-addon-admin`, avec un smart par bloc.
À la fin, elle n'utilise plus qu'**un composant UI et un smart par produit** : `<cc-<produit>-dashboard>`.

**Modèle à copier : `src/components/cc-keycloak-dashboard/`** (déjà fait).

Ne pas modifier la Console : ce sera fait dans un second temps.

## 2. Décisions déjà prises (ne pas les rediscuter)

| Sujet | Décision |
|---|---|
| Composants | Un composant UI **par produit**, pas de composant générique avec `smart-mode` |
| Nom | `cc-<produit>-dashboard` |
| Types | **Explicites pour le produit** : champs métier obligatoires. Pas d'`Exclude`, pas de dérivation des types génériques des blocs |
| Petits types partagés | Réutilisables : `Zone`, `AddonVersionState`, `AddonCredentialNg…`, `FormattedFeature` |
| Admin | Réutilise `AddonAdminState` tel quel |
| Erreurs | Un état par bloc : un appel en échec ne touche que les blocs qui en dépendent |
| `loading` | Toujours `{ type: 'loading' }`, **sans aucune donnée**. Le squelette est dans l'UI |
| Valeurs fixes | Dans l'UI : libellés de boutons, actions, liens de doc, noms et logos des ressources, facturation |
| Notices | Slot `notices`, entre le header et le bloc info |
| Anciens smarts | On les **garde** ; suppression groupée plus tard, dans une version majeure |
| Code commun | À extraire en faisant le **deuxième** produit (voir § 6) |
| ADR | Aucun |

## 3. Répartition des rôles

**Smart (`cc-<produit>-dashboard.smart.js`)** : appelle l'API, envoie des données métier (`accessUrl`, `initialUser`…), gère les actions. Il ne connaît ni `openLinks`, ni `tabs`, ni `linkedServices`.

**UI (`cc-<produit>-dashboard.js`)** : une propriété par bloc (`headerState`, `infoState`, `credentialsState`, `adminState`) et une méthode `_get…State()` qui convertit les données du produit vers l'état attendu par chaque bloc (`error`, squelette ou données).

Pourquoi un seul smart : `cc-smart-container` cherche les composants avec `querySelectorAll`, qui ne voit pas l'intérieur d'un shadow DOM. Les smarts des blocs ne fonctionneraient donc pas dans le wrapper. En revanche, les événements des blocs remontent seuls (`bubbles` + `composed`) : `onEvent()` les reçoit sur le wrapper, sans réémission.

## 4. Avant de commencer

1. Lire `AGENTS.md`, `docs/contributing/wc-guidelines.md`, `wc-accessibility.md`, `stories.md` et `smart-component.md`.
2. Vérifier que `src/components/cc-keycloak-dashboard/` existe sur la branche de départ. S'il manque, s'arrêter et demander.
3. Faire `git status` : ne jamais écraser une modification existante, relire un fichier juste avant de l'éditer.
4. Créer une branche `cc-<produit>-dashboard/init`, après accord. **Ne rien commiter ni pousser** sans demande explicite.

## 5. Étapes pour un produit

1. **Relever l'existant.** Lire les smarts `cc-addon-{header,info,credentials}.smart-<produit>.js` et la page Console du produit, si on y a accès. Lister les appels API, paramètres, actions, champs affichés, attributs de `cc-addon-admin` et textes ajoutés par la Console.
2. **Faire valider les champs** de chaque bloc avant de coder, avec les questions ouvertes du § 7.
3. **Types** (`.types.d.ts`) : pour chaque bloc, `<Produit>Dashboard<Bloc>State` = `…StateLoading | …StateError | …StateLoaded | …`, plus une interface de données (`KeycloakHeader`, `KeycloakInfo`, `KeycloakCredentials`). N'ajouter `Restarting` / `Rebuilding` que si le produit a ces actions. Un champ n'est optionnel ou `null` que si le produit peut vraiment ne pas l'avoir.
4. **UI** (`.js`) :
   - états initiaux à `{ type: 'loading' }`, annotés avec le type **complet** du bloc (le type loading seul casse le typage du smart) ;
   - constantes `SKELETON_…` avec les mêmes sections que l'état chargé ;
   - `i18n()` appelé dans les méthodes, pas dans des constantes au niveau du module ;
   - slot `notices`, `@cssdisplay grid`, tokens CSS avec valeur de repli ;
   - bloc absent pour ce produit : ni propriété, ni type, ni rendu.
5. **Smart** (`.smart.js`) :
   - `params` = union des paramètres des anciens smarts ;
   - une promesse par ressource, partagée entre les blocs ; un `Promise.all` par bloc avec `onLoadingError('<bloc>State')` ;
   - actions reprises des anciens smarts ;
   - nom et tags mis à jour dans l'état **après** réussite seulement ; après un renommage, mettre aussi à jour le header ;
   - émettre `cc-addon-was-deleted`, `cc-addon-name-was-changed` et `cc-addon-tags-was-changed` (classes de `cc-addon-admin.events.js`) ;
   - `signal` sur les chargements et sur nom / tags / suppression ; pas sur redémarrage, rebuild, version et network group.
6. **Traductions** : réutiliser les clés existantes des blocs. N'ajouter que ce qui manque (souvent `cc-<produit>-dashboard.billing`), en français **et** en anglais, dans l'ordre alphabétique, dans un bloc `//#region`. Reprendre les textes affichés par la Console.
7. **Stories** : données propres au produit, typées avec ses interfaces. Couvrir défaut, notice, squelette, chaque action en cours, erreur de chaque bloc, erreur globale et variantes du produit.
8. **Documentation** : `.smart.md` (paramètres, événements, endpoints relevés dans `@clevercloud/client`) et un lien dans `demo-smart/index.html`.
9. **Vérifier** (§ 8), puis résumer les différences avec le comportement actuel.

## 6. Extraire le code commun (avec Otoroshi, le deuxième produit)

Une fois Otoroshi écrit, comparer avec Keycloak et n'extraire que ce qui est **réellement identique**. Candidats :

- nom, tags et suppression (identiques pour tous) ;
- redémarrage et rebuild ;
- mise à jour de version, avec le repli si la vérification échoue ;
- network group (attention : `multi-instances` pour Keycloak, `standard` pour Otoroshi) ;
- `onLoadingError`.

Les **types et composants UI restent propres à chaque produit** : on partage des fonctions, pas un dashboard générique. Faire valider le découpage avant de toucher à Keycloak.

## 7. Composants à gérer

`base` = `apiConfig`, `ownerId`, `addonId`. Tous les headers appellent aussi `GetAddon` et `GetZone`, sauf Kubernetes. Admin ajoute toujours `ListTag`, `UpdateAddon`, `UpdateTag` et `DeleteAddon`.
« Sans textes VM / sauvegardes » = `no-danger-zone-vm-text` et `no-danger-zone-backup-text` sur `cc-addon-admin`.

### ✅ Fait
- [x] `cc-keycloak-dashboard` (reste à tester avec la vraie API)

### Lot 1 : proches de Keycloak
Tous ont : redémarrage, rebuild, mise à jour de version, Grafana, lien scalabilité, ressources liées et facturation.
Paramètres : `base`, `logsUrlPattern`, `appOverviewUrlPattern`, `addonDashboardUrlPattern`, `scalabilityUrlPattern`, `grafanaLink?`, `productStatus?`.

- [ ] **`cc-otoroshi-dashboard`** (à faire en premier, voir § 6)
  - Blocs : header, info, credentials, admin.
  - API : `GetOtoroshiInfo`, `CheckOtoroshiVersion`, `Update…Version`, `Reboot…`, `Rebuild…`, `Create/Delete…NetworkGroup`.
  - Credentials : onglets `admin` (user, password, network group `standard`) et `api` (user, secret, url, swagger).
  - Ressources : Java, Redis, et des add-ons **optionnels** (`getOptionalLinkedServices`).
- [ ] **`cc-metabase-dashboard`**
  - Blocs : header, info, admin (pas de credentials).
  - API : `GetMetabaseInfo`, `CheckMetabaseVersion`, `Update…Version`, `Reboot…`, `Rebuild…`.
  - Ressources : Java, PostgreSQL.
- [ ] **`cc-matomo-dashboard`**
  - Blocs : header, info, admin (pas de credentials).
  - API : `GetMatomoInfo`, `CheckMatomoVersion`, `Update…Version`, `Reboot…`, `Rebuild…`.
  - Ressources : PHP, MySQL, Redis.

### Lot 2 : simples (header, info, admin)
- [ ] **`cc-kms-dashboard`** : `base`. Info : date, plan. Admin sans textes VM / sauvegardes.
- [ ] **`cc-jenkins-dashboard`** : `base`, `logsUrlPattern`. API : `GetJenkinsInfo`. Bouton « JENKINS ». Info : version, date, caractéristiques, chiffrement.
- [ ] **`cc-mysql-dashboard`** : `base`. API : `GetMysqlInfo`. Info : version, date, caractéristiques, chiffrement.
- [ ] **`cc-mongodb-dashboard`** : `base`. API : `GetEnvironment`. Info : version (**peut manquer**), date, caractéristiques.
- [ ] **`cc-redis-dashboard`** : `base`, `explorerUrlPattern?`. API : `GetRedisInfo`. Bouton « KV EXPLORER » seulement si `explorerUrlPattern` est fourni. Info : version, date, caractéristiques, chiffrement.

### Lot 3 : avec credentials
- [ ] **`cc-pulsar-dashboard`** : `base`, `productStatus?`. API : `GetPulsarInfo`. Info : version, date. Credentials : onglets `api` et `cli` (url, tenant-namespace, token). Admin sans textes VM / sauvegardes.
- [ ] **`cc-materia-kv-dashboard`** : `base`, `explorerUrlPattern`, `productStatus?`. API : `GetMateriaInfo`. Bouton « KV EXPLORER ». Info : date, facturation. Credentials : host, port, token. Admin sans textes VM / sauvegardes.
- [ ] **`cc-cellar-dashboard`** : `base`, `explorerUrlPattern?`.
  - API : `GetCellarInfo`, `GetCellarCredentials`, `GetCellarCredentialsPresignedUrl`, `RenewCellarCredentials`.
  - Bouton « CELLAR EXPLORER » seulement si `explorerUrlPattern` est fourni. Info : date, contenu, trafic, espace utilisé.
  - Credentials : host, key-id, key-secret, fichier à télécharger. Action `cc-addon-credentials-renew-secret`, donc un état d'attente en plus.
  - Admin sans textes VM / sauvegardes.
- [ ] **`cc-elasticsearch-dashboard`** (`smart-mode` actuel : `elastic`) : `base`, `logsUrlPattern`, `appOverviewUrlPattern`, `grafanaLink?`.
  - API : `GetElasticsearchInfo`.
  - Boutons « APM » et « KIBANA », onglets `apm` / `kibana` et ressources : seulement si le service est activé.
  - Info : version, date, caractéristiques, chiffrement, Grafana, ressources.
  - ❓ Nom à confirmer : `cc-elasticsearch-dashboard` ou `cc-elastic-dashboard`.

### Lot 4 : à cadrer avant de coder
- [ ] **`cc-fs-bucket-dashboard`** : header, info (date, caractéristiques), admin sans textes VM / sauvegardes.
  - Si `addonId` commence par `app_`, la suppression est interdite (`no-delete`) et un message renvoie vers l'application. Sinon, un avertissement sur Git s'affiche.
  - ❓ Comment fournir le lien vers l'application : nouveau paramètre du smart ou slot ?
- [ ] **`cc-postgresql-dashboard`** : header, info (`GetPostgresqlInfo` : version, date, caractéristiques, chiffrement), admin.
  - La Console ajoute une notice « réplication » avec un lien support **entre info et admin**, donc pas à l'endroit du slot `notices`.
  - ❓ Notice dans l'UI avec un lien en paramètre, ou second slot ?
  - ❓ La branche `origin/feat/postgresql-dashboard` contient un travail proche (`cc-postgresql-admin`, credentials PostgreSQL) : se coordonner avant.
- [ ] **`cc-config-provider-dashboard`** : header, `cc-env-var-form` (smart `config-provider`), admin sans textes VM / sauvegardes. Pas de bloc info.
  - La Console lit `hasUnsavedModifications` sur le formulaire pour bloquer la navigation : il ne sera plus accessible dans le shadow DOM.
  - ❓ Exposer cette information sur le dashboard ? Et comment reprendre la logique du smart du formulaire ?
- [ ] **`cc-kubernetes-dashboard`** : header, info. Utilise `kubernetesId`, pas `addonId`.
  - API : `GetKubernetesCluster`, `GetKubernetesKubeconfigPresignedUrl`.
  - La Console a déjà sa propre vue pour ce produit.
  - ❓ Faut-il vraiment ce dashboard ici ?

**Hors périmètre** : `cc-network-group-dashboard` existe déjà avec un seul smart.

## 8. Vérifications

Lancer en parallèle, depuis la racine du repo :

- `pnpm format:check`, `pnpm lint`, `pnpm stylelint`, `pnpm typecheck` ;
- `pnpm components:check-i18n`, `pnpm components:events-map-check` ;
- `pnpm exec lit-analyzer src/components/cc-<produit>-dashboard/cc-<produit>-dashboard.js` ;
- `pnpm test:group a11y:cc-<produit>-dashboard`.

**Smart** : le repo n'a pas de tests de smarts. Écrire un test **temporaire** `src/components/cc-<produit>-dashboard/tmp-smart.test.js`, le lancer avec `pnpm test:group test:tmp-smart`, puis le supprimer avant le lint final.
- Fausse API : `getCcApiClientWithOAuth(apiConfig)` renvoie un client mis en cache selon la config ; remplacer sa méthode `send` et répondre selon `command.constructor.name`. Utiliser un `API_HOST` différent par test.
- Attendre un état précis plutôt qu'un délai fixe.
- Vérifier : `{ type: 'loading' }` au départ, chaque ressource demandée une seule fois, données reçues par chaque bloc, erreur de chaque appel, chaque action en réussite et en échec.

**Rendu** : comparer la story par défaut, le squelette et un petit écran avec la page actuelle. Arrêter Storybook ensuite.

**À signaler à la fin** : ce qui n'a pas été testé, en particulier la vraie API (dans `demo-smart`, les boutons agissent sur de vrais add-ons).

## 9. Limites connues

- `updateComponent()` ne refuse pas des données en trop sur un état `loading` (limite de typage commune à tous les smarts). L'UI les ignore pour header, info et credentials.
- Si Grafana est désactivé, sa ligne apparaît dans le squelette puis disparaît : l'UI n'a pas l'information pendant le chargement.
- Côté Console, plus tard : mettre `slot="notices"` sur chaque notice, pas sur une `<div>` autour, qui laisserait un espace vide.

## 10. Livraison

Une PR par produit : `feat(cc-<produit>-dashboard): init`. Mettre l'extraction du code commun dans un commit à part.
À la fin de chaque produit, cocher la liste du § 7 et noter ici toute nouvelle décision.
