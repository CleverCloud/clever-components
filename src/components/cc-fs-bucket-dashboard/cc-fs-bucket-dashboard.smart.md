---
kind: '🛠 Addon/<cc-fs-bucket-dashboard>'
title: '💡 Smart'
---
# 💡 Smart `<cc-fs-bucket-dashboard>`

## ℹ️ Details

<table>
  <tr><td><strong>Component    </strong> <td><a href="🛠-addon-cc-fs-bucket-dashboard--default-story"><code>&lt;cc-fs-bucket-dashboard&gt;</code></a>
  <tr><td><strong>Selector     </strong> <td><code>cc-fs-bucket-dashboard</code>
  <tr><td><strong>Requires auth</strong> <td>Yes
</table>

This smart component handles the header, information, and administration blocks. Place add-on notices in the `notices` slot.

## 👋️ Events fired

| Name | Payload | Details |
| --- | --- | --- |
| `cc-addon-was-deleted` | `{ id: string, name: string }` | The add-on was deleted. Use this event to redirect to another page. |
| `cc-addon-name-was-changed` | `{ id: string, name: string }` | The add-on name changed. |
| `cc-addon-tags-was-changed` | `{ id: string, tags: string[] }` | The add-on tags changed. |

## ⚙️ Params

| Name | Type | Details | Default |
| --- | --- | --- | --- |
| `apiConfig` | `ApiConfig` | API host and credentials. | |
| `ownerId` | `string` | Owner ID prefixed with `user_` or `orga_`. | |
| `addonId` | `string` | Add-on ID. Prefixed with `app_` when the FS Bucket belongs to a PHP FTP application: the add-on cannot be deleted in this case. | |
| `appInformationUrlPattern` | `string` | URL pattern of the application information page, with `:id` as the application ID placeholder. Used when the FS Bucket belongs to a PHP FTP application. | |

## 🌐 API endpoints

| Method | URL | Cache? |
| --- | --- | --- |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}` | Default |
| `GET` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | Default |
| `GET` | `/v4/products/zones/${zoneName}` | Default |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |
| `PUT` | `/v2/organisations/${ownerId}/addons/${addonId}/tags` | N/A |
| `DELETE` | `/v2/organisations/${ownerId}/addons/${addonId}` | N/A |

## ⬇️️ Examples

```html
<cc-smart-container context='{
    "apiConfig": {
      "API_HOST": "",
      "API_OAUTH_TOKEN": "",
      "API_OAUTH_TOKEN_SECRET": "",
      "OAUTH_CONSUMER_KEY": "",
      "OAUTH_CONSUMER_SECRET": ""
    },
    "ownerId": "orga_XXX",
    "addonId": "addon_XXX",
    "appInformationUrlPattern": "/organisations/orga_XXX/applications/:id/information"
}'>
  <cc-fs-bucket-dashboard></cc-fs-bucket-dashboard>
</cc-smart-container>
```
