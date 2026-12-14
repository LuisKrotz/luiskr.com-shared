[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [website/views/home/types](../README.md) / HomeTranslations

Defined in: website/views/home/types.ts:24

The pages/home Firebase node — `portfoliolist` is the project list
(Firebase returns keyed objects or arrays depending on insertion order); other
nodes flow through the index signature.

## Indexable

```ts
[key: string]: unknown
```

## Properties

### portfoliolist?

```ts
optional portfoliolist?:
  | PortfolioItem[]
| Record<string, PortfolioItem>;
```

Defined in: website/views/home/types.ts:25
