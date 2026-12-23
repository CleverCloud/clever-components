---
kind: '🛠 Addon/<cc-kubernetes-dashboard>'
title: '💡 Smart'
---

# 💡 Smart `<cc-kubernetes-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-kubernetes-dashboard--default-story"><code>&lt;cc-kubernetes-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-kubernetes-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

The dashboard shows the cluster status, a kubeconfig download, the Kubernetes version, the creation date and a danger zone. The user must enter the cluster name to confirm deletion.

## 👋️ Events fired

| Name | Payload | Details |
| --- | --- | --- |
| `cc-kubernetes-cluster-was-deleted` | `string` | The cluster ID. The API has accepted the deletion request. Refresh the cluster list and navigate away from the dashboard. |

## ⚙️ Params

| Name | Type | Details | Default |
| --- | --- | --- | --- |
| `apiConfig` | `ApiConfig` | API host and OAuth credentials | |
| `ownerId` | `string` | ID of the user or organisation that owns the cluster | |
| `kubernetesId` | `string` | Cluster ID prefixed with `kubernetes_` | |
| `productStatus` | `string` | Optional product maturity badge, for example `Beta` | No badge |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v4/kubernetes/organisations/{ownerId}/clusters/{kubernetesId}` | Default |
| `GET` | `/v4/kubernetes/organisations/{ownerId}/clusters/{kubernetesId}/kubeconfig/presigned-url` | Default, refreshed every 50 minutes |
| `DELETE` | `/v4/kubernetes/organisations/{ownerId}/clusters/{kubernetesId}` | N/A |

## ⬇️️ Examples

```js
import '@clevercloud/components/dist/cc-kubernetes-dashboard.smart.js';
```

```html
<cc-smart-container context='{
  "apiConfig": {
    "API_HOST": "https://api.clever-cloud.com",
    "API_OAUTH_TOKEN": "",
    "API_OAUTH_TOKEN_SECRET": "",
    "OAUTH_CONSUMER_KEY": "",
    "OAUTH_CONSUMER_SECRET": ""
  },
  "ownerId": "orga_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX",
  "kubernetesId": "kubernetes_XXXXXXXXXXXXXXXXXXXXXXXXXX",
  "productStatus": "Beta"
}'>
  <cc-kubernetes-dashboard></cc-kubernetes-dashboard>
</cc-smart-container>
```
