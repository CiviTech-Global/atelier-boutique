# Before selling

The site was built without a real product range, so the pieces, prices and terms are drafts. The site prints them word for word. The business needs to confirm or change each one.

## The pieces, in `packages/shared/src/catalog.ts`

- **Photographs stand in for your own.** The clothes, shoes and most accessories are shown with licensed stock photographs. They show garments that Maison Rouge does not make. Replace them with pictures of the real pieces before taking an order.
- **Names, prices, sizes, materials and care are drafts** written to suit the pictures. Fibre content is regulated in the EU, UK and US, so it has to come from the real garment.
- **The bag, the jewellery and the perfumes are designs, not products.** They exist as 3D models. "Gold vermeil" and "silver" have legal minimum standards in many countries. Perfume needs a safety assessment and an ingredients list.
- **"Exclusive edition" is a claim.** The site says these pieces are made in small numbers and not repeated.

## Terms, in `packages/shared/src/policy.ts`

| Term | Draft |
| --- | --- |
| Currency | Euros |
| VAT | Not calculated separately (rate 0) |
| Delivers to | France, Belgium, Germany, Spain, Italy, Netherlands, UK, Switzerland, US, UAE |
| Standard delivery | €15, free from €300, 3 to 5 working days |
| Express delivery | €30, next working day if ordered before 2 pm |
| Returns | 30 days from delivery. Fragrance only if sealed |
| Offer | 10% off two or more pieces of Fil jewellery |
| Limit | 5 of each size per order |

Customs duties for the UK, Switzerland, the US and the UAE are not mentioned anywhere yet.

## Legal

- Have the help page (returns, privacy) reviewed for the countries you sell to. It is plain-language copy, not legal advice. EU shops also need the company's name, address and registration on the site.
- Check that the name "Maison Rouge" is free to use for clothing, perfume and jewellery where you sell. No search was done.
- The photographs' sources are in `studio/photos.json` and credited at `/credits/`. The licences cover the pictures, not the people or designs in them.

## Size guide

The size tables on the help page are common French conversions, not measurements of real garments.
