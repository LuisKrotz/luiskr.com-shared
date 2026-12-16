[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/tokens/strings/net](../README.md) / NET\_STRINGS

```ts
const NET_STRINGS: Readonly<{
  SITE_URL: 'https://luiskr.com'
  GRAVATAR_BASE: 'https://www.gravatar.com/avatar/'
  GRAVATAR_HOSTNAME: 'gravatar.com'
  GRAVATAR_HOSTNAME_SUFFIX: '.gravatar.com'
  HTTP_LOCALHOST: 'http://localhost'
  BLOB_COLON: 'blob:'
  DATA_COLON: 'data:'
  SCHEME_MAILTO: 'mailto:'
  SCHEME_TEL: 'tel:'
  IMAGE_PNG: 'image/png'
  METHOD_HEAD: 'HEAD'
  METHOD_POST: 'POST'
  METHOD_PUT: 'PUT'
  METHOD_DELETE: 'DELETE'
  HEADER_FILE_PATH: 'x-file-path'
  HEADER_CONTENT_TYPE: 'content-type'
  MIME_OCTET_STREAM: 'application/octet-stream'
  MIME_JSON: 'application/json'
  MIME_RSS: 'application/rss+xml'
  JOB_RUNNING: 'running'
  JOB_UPLOADING: 'uploading'
  EFFECTIVE_SLOW_2G: 'slow-2g'
  EFFECTIVE_2G: '2g'
  EFFECTIVE_3G: '3g'
  EFFECTIVE_4G: '4g'
}>
```

Defined in: core/tokens/strings/net.ts:13

Frozen net string map — sole declaration site for these tokens; consumers read members and
never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the token
contract immutable at runtime.
