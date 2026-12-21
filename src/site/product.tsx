import { ArrowRight } from "@/blocks/icons";
import type { ProductSummary, PublicShop } from "@/lib/types";
import { formatMoney } from "@/lib/shop";
import { siteText } from "./strings";

/**
 * A product's own page: photos, description, options and "add to cart".
 * Choosing options is handled by the cart script (data-bf-product), so the page stays plain HTML.
 */
export function ProductDetail({ product: p, shop, lang, backHref }: { product: ProductSummary; shop: PublicShop; lang: "el" | "en"; backHref: string }) {
  const images = p.images?.length ? p.images : p.image ? [p.image] : [];
  const variants = p.variants ?? [];
  const options = p.options ?? [];
  const money = (c: number) => formatMoney(c, shop.currency, lang);
  const first = variants.find((v) => !v.soldOut) ?? variants[0];
  const startPrice = first ? first.price : p.price;
  const startSoldOut = first ? first.soldOut : p.soldOut;
  const config = JSON.stringify({ id: p.id, name: p.name, image: p.image, currency: shop.currency, variants }).replace(/</g, "\\u003c");

  return (
    <article className="bg-bg py-12 text-ink md:py-16">
      <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
        <a href={backHref} className="bf-link inline-flex items-center gap-1.5 text-sm font-semibold">
          <span className="inline-block rotate-180">
            <ArrowRight className="h-4 w-4" />
          </span>
          {siteText(lang, "backToShop")}
        </a>

        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
          <div>
            {images.length ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img data-bf-main src={images[0]} alt={p.name} className="bf-img aspect-square w-full rounded-site object-cover" />
            ) : (
              <div className="bf-img-placeholder aspect-square w-full rounded-site" />
            )}
            {images.length > 1 ? (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {images.map((src, i) => (
                  <button key={src + i} type="button" data-bf-thumb={src} aria-label={`${siteText(lang, "photo")} ${i + 1}`} className="overflow-hidden rounded-site ring-1 ring-line focus-visible:ring-2 focus-visible:ring-brand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div data-bf-product={config}>
            {p.category ? <div className="bf-eyebrow text-xs font-semibold uppercase tracking-wider">{p.category}</div> : null}
            <h1 className="mt-2 font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl">{p.name}</h1>
            <p className="mt-4 flex items-baseline gap-3">
              <span data-bf-price className="text-2xl font-bold">
                {money(startPrice)}
              </span>
              {p.comparePrice && p.comparePrice > startPrice ? <span className="bf-muted text-lg line-through">{money(p.comparePrice)}</span> : null}
            </p>
            {shop.vatRate ? <p className="bf-muted mt-1 text-sm">{lang === "en" ? `VAT ${shop.vatRate}% included` : `Περιλαμβάνεται ΦΠΑ ${shop.vatRate}%`}</p> : null}

            {options.length ? (
              <div className="mt-6 space-y-4">
                {options.map((o) => (
                  <label key={o.name} className="block">
                    <span className="mb-1.5 block text-sm font-semibold">{o.name}</span>
                    <select
                      data-bf-option={o.name}
                      defaultValue={first?.values[o.name]}
                      className="w-full rounded-site border border-line bg-bg px-4 py-3 text-[15px] text-ink outline-none focus:border-brand"
                    >
                      {o.values.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            ) : null}

            <p data-bf-variant-msg role="status" aria-live="polite" className="bf-muted mt-3 min-h-5 text-sm">
              {startSoldOut ? siteText(lang, "soldOut") : ""}
            </p>

            <button
              type="button"
              disabled={startSoldOut}
              data-bf-add={JSON.stringify(
                first
                  ? { id: p.id, variant: first.id, name: `${p.name} (${first.label})`, price: first.price, image: p.image }
                  : { id: p.id, name: p.name, price: p.price, image: p.image },
              )}
              className="bf-btn-primary mt-2 w-full rounded-site px-6 py-3.5 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              {siteText(lang, "addToCart")}
            </button>

            {p.description ? <div className="bf-muted mt-8 whitespace-pre-line text-[16px] leading-relaxed">{p.description}</div> : null}
          </div>
        </div>
      </div>
    </article>
  );
}
