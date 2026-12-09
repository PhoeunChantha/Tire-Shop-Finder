One file per area (admin-shops.ts, auth.ts, …), each:

```ts
const dict = { en: { key: 'English' }, km: { key: 'ខ្មែរ' } };
export default dict;
```

Merged into the `common` namespace by `lib/i18n.ts`. Prefix keys with the area to keep them unique.
