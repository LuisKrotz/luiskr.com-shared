[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/tokens/media/urls](../README.md) / SOCIAL\_URLS

```ts
const SOCIAL_URLS: Readonly<{
  SITE: 'https://luiskr.com'
  GITHUB: 'https://github.com/LuisKrotz'
  GITHUB_REPO: 'https://github.com/LuisKrotz/luiskr.com'
  LINKEDIN: 'https://www.linkedin.com/in/luis-kr%C3%B6tz/?locale=en_US'
  WHATSAPP: 'https://api.whatsapp.com/send?phone=+5551982274782'
  INSTAGRAM: 'https://www.instagram.com/j_luiskrotz'
}>
```

Defined in: core/tokens/media/urls.ts:29

Frozen social URL map — sole declaration site for these tokens; consumers read members and
never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the token
contract immutable at runtime.
