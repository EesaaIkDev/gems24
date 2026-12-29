import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { ArrowLeft, ChevronRight, FileText, Flag, Gem, MapPin, User, X } from "@/components/icons/IconMap";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/common/Spinner";
import LoadError from "@/components/common/LoadError";
import useLoader from "@/hooks/useLoader";
import SellerVerification from "@/components/common/SellerVerification";
import VerifiedBadge from "@/components/common/VerifiedBadge";
import NetworkButton from "@/components/chat/NetworkButton";
import BookmarkButton from "@/components/listings/BookmarkButton";
import ListingMenu from "@/components/listings/ListingMenu";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import { useAuth } from "@/lib/AuthContext";
import { cap } from "@/lib/gems";
import CertificateViewer from "@/components/listings/CertificateViewer";
import { heldLevel, isVerified } from "@/lib/verification";
import { isListingHidden } from "@/lib/hiddenListings";
import Seo from "@/components/seo/Seo";
import { SITE, absolute, listingAlt, listingPath, listingTitle } from "@/lib/seo";

function Spec({ label, value }) {
  if (!value) return null;
  return (
    <div className="rounded-xl bg-secondary/70 p-3">
      <p className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold">{value}</p>
    </div>
  );
}

export default function ListingDetail() {
  const { id } = useParams();
  const { trader: viewer } = useCurrentTrader();
  const { isAuthenticated } = useAuth();
  const [active, setActive] = useState(0);
  const [certIndex, setCertIndex] = useState(null);
  const [barHidden, setBarHidden] = useState(false);

  const { data, loading, error, reload } = useLoader(async () => {
    const l = await base44.entities.Listing.get(id);
    const o = l?.trader_id ? await base44.entities.Trader.get(l.trader_id).catch(() => null) : null;
    return { listing: l, owner: o };
  }, [id]);

  if (loading) return <Spinner />;
  if (error && !(error.status >= 400 && error.status < 429))
    return <LoadError title="Couldn't load this listing" onRetry={reload} />;
  if (error || !data?.listing)
    return (
      <LoadError
        title="This listing is no longer available"
        description="The trader may have sold or removed this stone."
        to="/gemstones"
        cta="Browse gemstones"
      />
    );

  const { listing, owner } = data;

  if (isListingHidden(listing.id))
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
        <Flag className="h-10 w-10 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-xl font-semibold">Listing hidden</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You've reported this listing, so it won't appear for you while the Gems24 team reviews it.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/gemstones">Back to the marketplace</Link>
        </Button>
      </div>
    );

  const photos = listing.photos?.length ? listing.photos : [];
  const certs = (listing.certificates || []).filter((c) => c?.file_uri);
  const heading = listingTitle(listing);
  const canonical = absolute(listingPath(listing));
  // Only publicly stated stone attributes go into structured data — never the
  // seller's private contact information.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: heading,
      description:
        listing.description ||
        `Natural ${listing.gemstone_type} of ${listing.weight_carats} ct, ${listing.treatment}${
          listing.origin ? `, from ${listing.origin}` : ""
        }, listed on Gems24.`,
      image: photos,
      category: `Gemstones > ${cap(listing.gemstone_type)}`,
      url: canonical,
      brand: { "@type": "Organization", name: SITE.name },
      additionalProperty: [
        { "@type": "PropertyValue", name: "Carat weight", value: `${listing.weight_carats} ct` },
        listing.color ? { "@type": "PropertyValue", name: "Colour", value: listing.color } : null,
        { "@type": "PropertyValue", name: "Treatment", value: cap(listing.treatment) },
        listing.origin ? { "@type": "PropertyValue", name: "Origin", value: listing.origin } : null,
      ].filter(Boolean),
      offers: {
        "@type": "Offer",
        url: canonical,
        availability:
          listing.status === "sold"
            ? "https://schema.org/SoldOut"
            : listing.status === "reserved"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/InStock",
        seller: owner ? { "@type": "Organization", name: owner.business_name || owner.full_name } : undefined,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Gems24", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Gemstone marketplace", item: absolute("/gemstones") },
        {
          "@type": "ListItem",
          position: 3,
          name: cap(listing.gemstone_type),
          item: absolute(`/gemstones/${listing.gemstone_type}`),
        },
        { "@type": "ListItem", position: 4, name: heading, item: canonical },
      ],
    },
  ];

  return (
    <div className="pb-24">
      <Seo
        title={`${heading} | Gems24`}
        description={`${heading}. ${cap(listing.treatment)}, listed by a verified gemstone trader on the Gems24 marketplace.`}
        canonical={canonical}
        image={photos[0]}
        type="product"
        jsonLd={jsonLd}
      />
      <div className="px-4 pt-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:px-4">
      <div className="mt-3 px-4 lg:px-0">
        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-secondary flex items-center justify-center">
          <BookmarkButton listing={listing} className="absolute right-3 top-3 z-10 h-10 w-10" />
          {photos.length ? (
            <Image src={photos[active]} alt={listingAlt(listing)} className="w-full h-full mix-blend-multiply dark:mix-blend-normal" />
          ) : (
            <Gem className="w-10 h-10 text-muted-foreground/40" />
          )}
        </div>
        {photos.length > 1 && (
          <div className="mt-2.5 flex gap-2 overflow-x-auto scrollbar-none fade-x -mx-4 px-4">
            {photos.map((p, i) => (
              <button
                key={p}
                onClick={() => setActive(i)}
                className={`w-16 h-16 shrink-0 rounded-lg overflow-hidden border-2 bg-secondary ${
                  i === active ? "border-primary" : "border-transparent"
                }`}
              >
                <Image src={p} alt={`${listingAlt(listing)} — photo ${i + 1}`} className="w-full h-full rounded-[calc(var(--radius)-2px)] mix-blend-multiply dark:mix-blend-normal" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 mt-5 space-y-5 lg:mt-3 lg:px-0">
        <div>
          <div className="flex items-start gap-2">
            <h1 className="flex-1 text-2xl font-bold">{heading}</h1>
            <ListingMenu listing={listing} isOwner={!!viewer && viewer.id === listing.trader_id} />
          </div>
          <SellerVerification
            verified={owner ? isVerified(owner) : listing.trader_verified}
            level={owner ? heldLevel(owner) : listing.trader_verified_level}
            className="mt-1.5"
          />
          <p className="text-sm text-muted-foreground mt-1">
            {cap(listing.status)} • {cap(listing.treatment)}
            {listing.origin ? ` • ${listing.origin}` : ""}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Spec label="Weight" value={`${listing.weight_carats} ct`} />
          <Spec label="Colour" value={listing.color} />
          <Spec label="Treatment" value={cap(listing.treatment)} />
          <Spec label="Origin" value={listing.origin} />
          <Spec label="Status" value={cap(listing.status)} />
        </div>


        {listing.description && (
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Description</h2>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-foreground/85 whitespace-pre-line selectable">
              {listing.description}
            </p>
          </div>
        )}

        {certs.length > 0 && (
          <div>
            <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              <FileText className="h-4 w-4" /> Certification
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Seller-provided reports — not independently verified by Gems24.
            </p>
            <ul className="mt-2.5 space-y-2">
              {certs.map((c, i) => (
                <li key={c.file_uri || i}>
                  <button
                    type="button"
                    onClick={() => setCertIndex(i)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/40"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">
                        {c.file_name || "Certificate"}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {[c.lab, c.report_number && `#${c.report_number}`, c.report_date]
                          .filter(Boolean)
                          .join(" · ") || "Certificate attached"}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary">
                      View <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {owner && (
          <Link
            to={`/trader/${owner.id}`}
            className="flex items-center gap-3 rounded-xl bg-card border border-border p-3.5 hover:border-primary/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-secondary flex items-center justify-center shrink-0">
              {owner.profile_photo ? (
                <Image src={owner.profile_photo} alt={owner.full_name} className="w-full h-full" />
              ) : (
                <User className="w-5 h-5 text-muted-foreground/50" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-semibold truncate">{owner.full_name}</p>
                <VerifiedBadge verified={isVerified(owner)} />
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {owner.business_name}
                {owner.country ? ` • ${owner.country}` : ""}
              </p>
            </div>
            <SellerVerification verified={isVerified(owner)} level={heldLevel(owner)} className="ml-auto shrink-0" />
          </Link>
        )}

        {(owner?.country || owner?.city) && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" /> {[owner.city, owner.country].filter(Boolean).join(", ")}
          </p>
        )}
      </div>
      </div>

      {owner && !barHidden && (viewer ? viewer.id !== owner.id : !isAuthenticated) && (
        <div
          className="fixed inset-x-0 z-30 px-3"
          style={{ bottom: "calc(var(--safe-bottom) + var(--tabbar-h) + 0.75rem)" }}
        >
          <div className="glass-frost relative mx-auto max-w-md rounded-full p-1.5">
            <button
              type="button"
              onClick={() => setBarHidden(true)}
              aria-label="Hide"
              className="absolute -right-1 -top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-popover text-foreground/80 shadow-float"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <NetworkButton
              viewerId={viewer?.id}
              other={owner}
              context={{
                label: `${listing.weight_carats} ct ${cap(listing.gemstone_type)}`,
                path: listingPath(listing),
              }}
              className="w-full rounded-full"
              size="lg"
            />
          </div>
        </div>
      )}

      <CertificateViewer certs={certs} index={certIndex} listingId={id} onClose={() => setCertIndex(null)} onNavigate={setCertIndex} />
    </div>
  );
}