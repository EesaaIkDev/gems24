import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { ArrowLeft, Briefcase, Clock, Gem, Globe, Lock, Mail, MapPin, User } from "@/components/icons/IconMap";
import BusinessTag from "@/components/common/BusinessTag";
import { openExternal } from "@/lib/openExternal";
import { isNative } from "@/lib/despia";
import Spinner from "@/components/common/Spinner";
import LoadError from "@/components/common/LoadError";
import useLoader from "@/hooks/useLoader";
import TierBadge from "@/components/common/TierBadge";
import VerifiedBadge from "@/components/common/VerifiedBadge";
import ListingCard from "@/components/listings/ListingCard";
import NetworkButton from "@/components/chat/NetworkButton";
import useCurrentTrader from "@/hooks/useCurrentTrader";
import { useAuth } from "@/lib/AuthContext";
import { businessTypeLabel, cap, isBusiness } from "@/lib/gems";
import { isVerified } from "@/lib/verification";
import {
  findConnection,
  getConnectedProfile,
  isAwaitingMyApproval,
  isAwaitingTheirApproval,
  listMyConnections,
} from "@/lib/network";
import Seo from "@/components/seo/Seo";
import ProfileActionsMenu from "@/components/moderation/ProfileActionsMenu";
import { useBlockedIds } from "@/lib/blocks";
import { isListingHidden } from "@/lib/hiddenListings";
import { SITE, absolute } from "@/lib/seo";

export default function TraderProfile() {
  const { id } = useParams();
  const { trader: viewer, loading: viewerLoading } = useCurrentTrader();
  const { isAuthenticated } = useAuth();
  const [connection, setConnection] = useState(undefined);
  const [privateDetails, setPrivateDetails] = useState(null);

  const isSelf = viewer?.id === id;
  const blocked = useBlockedIds().has(id);

  const loadConnection = async (viewerId) => {
    const rows = await listMyConnections(viewerId);
    const c = findConnection(rows, viewerId, id);
    setConnection(c);
    // Contact details are private on the profile row; the server shares them
    // with accepted connections only.
    setPrivateDetails(c?.status === "accepted" ? await getConnectedProfile(id) : null);
  };

  const { data, loading, error, reload } = useLoader(async () => {
    const [t, rows] = await Promise.all([
      base44.entities.Trader.get(id),
      base44.entities.Listing.filter({ trader_id: id }, "-created_date", 100).then((rows) =>
        rows.filter((l) => !isListingHidden(l.id))
      ),
    ]);
    return { trader: t, listings: rows };
  }, [id]);

  useEffect(() => {
    if (viewer?.id && !isSelf) loadConnection(viewer.id).catch(() => {});
  }, [viewer?.id, id]);

  if (loading) return <Spinner />;
  if (error && !(error.status >= 400 && error.status < 429))
    return <LoadError title="Couldn't load this profile" onRetry={reload} />;
  if (error || !data?.trader)
    return (
      <LoadError
        title="This profile is no longer available"
        description="The trader may have closed their account."
        to="/gemstones"
        cta="Browse gemstones"
      />
    );

  const { trader, listings } = data;
  const connected = connection?.status === "accepted";
  const showContact = isSelf || connected;
  const contactEmail = isSelf ? viewer?.contact_email : privateDetails?.contact_email;
  const requestSent = isAwaitingTheirApproval(connection, viewer?.id);
  const needsMyReply = isAwaitingMyApproval(connection, viewer?.id);
  const active = listings.filter((l) => l.status !== "sold");
  const isBuyer = trader.account_type === "buyer";
  const business = isBusiness(trader);

  const traderName = trader.business_name || trader.legal_business_name || trader.full_name;
  const place = [trader.city, trader.country].filter(Boolean).join(", ");

  return (
    <div className="pb-6">
      {/* Public profile: only the trade-facing details, never contact data. */}
      <Seo
        title={`${traderName} — Gemstone ${isBuyer ? "Buyer" : business ? "Business" : "Trader"}${place ? ` in ${place}` : ""} | Gems24`}
        description={`${traderName} on Gems24${place ? `, based in ${place}` : ""}${
          trader.specialties?.length ? `, specialising in ${trader.specialties.slice(0, 3).join(", ")}` : ""
        }. View ${active.length} active gemstone listing${active.length === 1 ? "" : "s"} and connect on Gems24.`}
        canonical={absolute(`/trader/${trader.id}`)}
        image={trader.profile_photo}
        type="profile"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absolute(`/trader/${trader.id}`),
          mainEntity: {
            "@type": "Organization",
            name: traderName,
            description: trader.bio || undefined,
            image: trader.profile_photo || undefined,
            address: place ? { "@type": "PostalAddress", addressLocality: trader.city, addressCountry: trader.country } : undefined,
            knowsAbout: trader.specialties?.length ? trader.specialties : undefined,
            legalName: business && trader.legal_business_name ? trader.legal_business_name : undefined,
            foundingDate: business && trader.year_founded ? String(trader.year_founded) : undefined,
            url: business && trader.website ? trader.website : undefined,
          },
          isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
        }}
      />
      <div className="flex items-center justify-between px-4 pt-4">
        <Link to="/gemstones" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="w-4 h-4" /> Gemstones
        </Link>
        {!isSelf && (
          <ProfileActionsMenu
            trader={trader}
            signedIn={isAuthenticated}
            canBlock={!!viewer}
            onBlockChange={() => viewer?.id && loadConnection(viewer.id)}
          />
        )}
      </div>
      {blocked && (
        <p className="mx-4 mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-[13px] text-destructive">
          You've blocked this user. Unblock them from the menu to message or connect again.
        </p>
      )}

      <div className="px-4 mt-4">
        <div className="rounded-xl bg-card border border-border p-5">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-secondary flex items-center justify-center shrink-0">
              {trader.profile_photo ? (
                <Image src={trader.profile_photo} alt={`${traderName}, gemstone trader on Gems24`} className="w-full h-full" />
              ) : (
                <User className="w-8 h-8 text-muted-foreground/50" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold truncate">{business ? traderName : trader.full_name}</h1>
                <VerifiedBadge verified={isVerified(trader)} />
              </div>
              {business ? (
                <p className="text-sm text-muted-foreground">
                  {trader.full_name}
                  {trader.contact_role ? `, ${trader.contact_role}` : ""}
                </p>
              ) : (
                trader.business_name && <p className="text-sm text-muted-foreground">{trader.business_name}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {business ? (
                  <BusinessTag />
                ) : (
                  <span className="rounded-lg bg-primary/10 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-primary">
                    {isBuyer ? "Buyer" : "Trader"}
                  </span>
                )}
                <TierBadge tier={trader.subscription_tier} />
                {(trader.city || trader.country) && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" /> {[trader.city, trader.country].filter(Boolean).join(", ")}
                  </span>
                )}
                {trader.years_experience ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Briefcase className="w-3 h-3" /> {trader.years_experience} yrs experience
                  </span>
                ) : null}
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Gem className="w-3 h-3" /> {active.length} active listing{active.length === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </div>

          {business && (
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-secondary/70 p-4 text-sm">
              <BusinessFact label="Registered name" value={trader.legal_business_name} wide />
              <BusinessFact label="Business type" value={businessTypeLabel(trader.business_type)} />
              <BusinessFact label="Established" value={trader.year_founded} />
              <BusinessFact label="Team size" value={trader.team_size && (trader.team_size === "1" ? "1 person" : `${trader.team_size} people`)} />
              {trader.website && (
                <div className="col-span-2">
                  <dt className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground font-semibold">Website</dt>
                  <dd>
                    <button
                      type="button"
                      onClick={() => openExternal(trader.website, { native: isNative })}
                      className="mt-0.5 inline-flex items-center gap-1 text-primary hover:underline break-all text-left"
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0" /> {trader.website.replace(/^https?:\/\//, "")}
                    </button>
                  </dd>
                </div>
              )}
            </dl>
          )}

          {trader.specialties?.length > 0 && (
            <div className="mt-5">
              <p className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground font-semibold">
                {isBuyer ? "Looking for" : "Specialises in"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {trader.specialties.map((s) => (
                  <span key={s} className="rounded-lg bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                    {cap(s)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {trader.bio && (
            <div className="mt-5">
              <p className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground font-semibold">About</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-foreground/85 selectable">{trader.bio}</p>
            </div>
          )}

          <div className="mt-5 rounded-xl bg-secondary/70 p-4">
            <p className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground font-semibold">Contact details</p>
            {showContact ? (
              <div className="mt-2 space-y-1.5">
                {contactEmail && (
                  <a href={`mailto:${contactEmail}`} className="flex items-center gap-2 text-sm hover:text-primary">
                    <Mail className="w-4 h-4 text-primary" /> {contactEmail}
                  </a>
                )}
                {!contactEmail && (
                  <p className="text-sm text-muted-foreground">No contact details added yet.</p>
                )}
              </div>
            ) : requestSent ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" /> Request sent — visible once {trader.full_name} accepts.
              </p>
            ) : needsMyReply ? (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="w-4 h-4" /> Accept their request in Chats to share contact details.
              </p>
            ) : (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="w-4 h-4" /> Send a network request — contact details are shared once accepted.
              </p>
            )}
          </div>

          {!isSelf && !blocked && !viewerLoading && (viewer ? connection !== undefined : !isAuthenticated) && (
            <div className="mt-4">
              <NetworkButton
                viewerId={viewer?.id}
                other={trader}
                connection={connection}
                context={{ label: `${trader.full_name}'s profile`, path: `/trader/${trader.id}` }}
                className="w-full"
              />
            </div>
          )}
        </div>
      </div>

      <div className="px-4 mt-6 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Active listings ({active.length})
        </h2>
        {active.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active listings yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {active.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function BusinessFact({ label, value, wide }) {
  if (!value) return null;
  return (
    <div className={wide ? "col-span-2" : ""}>
      <dt className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground font-semibold">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}