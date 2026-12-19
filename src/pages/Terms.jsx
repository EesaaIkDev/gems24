import React from "react";
import LegalPage from "@/components/legal/LegalPage";

function Section({ title, children }) {
  return (
    <section className="space-y-1.5">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="space-y-2 text-[0.8125rem] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function Terms() {
  return (
    <LegalPage title="Terms of Use" updated="19 December 2026">
      <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
        Welcome to Gems24 (<a className="text-primary underline" href="https://gems24.lk" target="_blank" rel="noreferrer">gems24.lk</a>),
        operated by Mohamed Riyas Ikram ("Gems24," "we," "us," or "our"). By downloading, accessing,
        browsing, or using the Gems24 mobile application or website (the "Platform"), you agree to be
        bound by these Terms of Use ("Terms"). If you do not agree, do not use the Platform.
      </p>

      <Section title="1. Nature of the Platform (We Are Only a Marketplace)">
        <p>Gems24 is a listing and networking platform that connects gemstone buyers, sellers, and traders.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Not a Party to Transactions:</span> Gems24 does not own, inspect, grade, certify, insure, store, ship, or sell any gemstones listed on the Platform. We do not process payments for gemstone trades, offer escrow services, or act as a broker, agent, or auctioneer.</li>
          <li><span className="font-medium text-foreground">No Guarantees on Users or Stones:</span> While we use third-party identity verification (Shufti KYC/KYB) to help reduce fraud, verification only confirms that a user submitted documents matching an identity—it does not guarantee their honesty, solvency, reputation, legal compliance, or the authenticity, quality, origin, treatment, or value of any gemstone.</li>
        </ul>
      </Section>

      <Section title="2. In-Person Meetups, Off-Platform Trades &amp; Scams">
        <p>You trade and meet other users strictly at your own risk.</p>
        <p>
          Any decision to contact another user, negotiate a deal, transfer money, ship a gemstone, or meet
          someone in person (IRL) to inspect or trade stones is made solely at your own discretion and
          risk.
        </p>
        <p>
          To the extent permitted by applicable law, Gems24 is not responsible or liable for any loss,
          theft, fraud, scam, misrepresentation, counterfeit stone, damaged shipment, physical injury,
          property damage, or dispute arising from interactions, agreements, payments, or in-person
          meetups between users—whether initiated on or off the Platform.
        </p>
        <p>
          <span className="font-medium text-foreground">Your Responsibility:</span> You are solely
          responsible for conducting your own due diligence, independently verifying gemstones (for
          example, through a qualified, independent gemological laboratory), meeting in safe public or
          secure commercial locations, and verifying payment before handing over any goods.
        </p>
      </Section>

      <Section title="3. Eligibility &amp; Accounts">
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">18+ Only:</span> You must be at least 18 years old to create an account, list gemstones, message users, or conduct any trading activity on Gems24.</li>
          <li><span className="font-medium text-foreground">Guests:</span> Guests may browse public listings without an account.</li>
          <li><span className="font-medium text-foreground">Verified Trading:</span> To publish listings, message other users, or conduct trading activity, you must register an account. Identity/business verification (KYC/KYB) via Shufti is optional for users who wish to obtain a verified status. (Identity verification is not required simply to report a suspicious listing or account.)</li>
          <li><span className="font-medium text-foreground">Account Security:</span> You are responsible for keeping your login credentials secure and for all activity that occurs under your account.</li>
        </ul>
      </Section>

      <Section title="4. Listings, Content &amp; AI/Metadata Integrity">
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Accurate Listings Only:</span> When posting a listing, you agree to provide truthful, accurate information and real, unedited photos of the actual gemstone you are offering for sale.</li>
          <li><span className="font-medium text-foreground">Metadata Checks:</span> Gems24 may automatically inspect image metadata (such as C2PA, EXIF, XMP, and IPTC tags) to flag indicators of AI-generated or heavily manipulated media for internal moderation review.</li>
          <li><span className="font-medium text-foreground">Strictly Prohibited:</span> Counterfeit gemstones, stolen goods, fraudulent listings, spam, harassment, and unlawful content are strictly prohibited under all circumstances.</li>
          <li><span className="font-medium text-foreground">Synthetic &amp; Treated Stones:</span> Lab-grown/synthetic stones and treated stones are permitted only if their synthetic origin or treatment is clearly, prominently, and accurately disclosed in the listing.</li>
          <li><span className="font-medium text-foreground">Enforcement:</span> Gems24 reserves the right to filter, remove, or restrict any listing and suspend or permanently terminate any account that violates these Terms, without prior notice.</li>
        </ul>
      </Section>

      <Section title="5. Reporting &amp; Blocking Users">
        <p>We are committed to keeping Gems24 safe and free from abusive or fraudulent content.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Reporting:</span> Signed-in users can report a profile, listing, or message directly inside the app using the Report button (identity verification is not required to submit a report). Guests who wish to flag a public listing may email us directly at <a className="text-primary underline" href="mailto:eesaa@gems24.lk">eesaa@gems24.lk</a> with the listing details or link.</li>
          <li><span className="font-medium text-foreground">Blocking:</span> Users can block abusive or unwanted accounts inside the app to stop receiving messages from them.</li>
          <li><span className="font-medium text-foreground">Moderation Review:</span> When a report is submitted, our moderation team reviews the details and any relevant listing or chat context. We follow up with signed-in reporters via the email address associated with their account.</li>
          <li><span className="font-medium text-foreground">Consequences of Violations:</span> If an investigation confirms that a user posted false or misleading information, attempted a scam, or violated these Terms, Gems24 may permanently ban their account.</li>
          <li>Submitting a report is for platform moderation only and does not obligate Gems24 to resolve private financial disputes or recover lost money or stones.</li>
        </ul>
      </Section>

      <Section title="6. Subscriptions &amp; Billing">
        <p>
          Gems24 offers paid quarterly auto-renewing subscriptions (Bronze, Silver, Gold, and Platinum)
          processed exclusively through the Apple App Store.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Auto-Renewal:</span> Payment is charged to your Apple Account at confirmation of purchase. Subscriptions automatically renew at the end of each quarterly billing period unless canceled at least 24 hours before the end of the current period.</li>
          <li><span className="font-medium text-foreground">Managing or Canceling:</span> You can manage or cancel your subscription anytime in your iPhone Settings → [Your Name] → Subscriptions.</li>
          <li><span className="font-medium text-foreground">Refunds &amp; Account Suspension/Deletion:</span> All subscription billing and refund requests are handled directly by Apple (<a className="text-primary underline" href="https://reportaproblem.apple.com" target="_blank" rel="noreferrer">reportaproblem.apple.com</a>) under the App Store's policies and applicable consumer laws. Deleting your Gems24 account—or having your account suspended or banned—does not automatically cancel an active Apple subscription; please cancel renewal directly in your iPhone Settings to avoid future charges.</li>
        </ul>
      </Section>

      <Section title="7. Intellectual Property">
        <p>
          All app design, branding, logos, software, and content created by Gems24 are owned by Mohamed
          Riyas Ikram and protected by applicable copyright and intellectual property laws. You retain
          ownership of the photos and descriptions you upload, but you grant Gems24 a non-exclusive,
          worldwide, royalty-free license to display and host them on the Platform.
        </p>
      </Section>

      <Section title="8. Disclaimer of Warranties &amp; Limitation of Liability">
        <p>The Platform is provided "as is" and "as available" without warranties of any kind, express or implied.</p>
        <p>
          <span className="font-medium text-foreground">Mandatory Rights Preserved:</span> Nothing in these
          Terms excludes, restricts, or modifies any consumer or statutory rights that cannot be legally
          excluded or limited under applicable law (including mandatory consumer protections in your
          country of residence).
        </p>
        <p>
          Subject to the above and to the maximum extent permitted by applicable law, Gems24 and
          Mohamed Riyas Ikram shall not be liable for any indirect, incidental, special, consequential,
          or punitive damages, or for any financial losses, scams, lost profits, lost gemstones, or
          personal harm arising out of your use of the Platform or your dealings with other users.
        </p>
        <p>
          Where liability may be limited by law, our total cumulative liability to you for any claim
          arising out of or relating to these Terms or the Platform shall not exceed the greater of the
          amount you paid to Gems24 in the three (3) months immediately preceding the event giving rise
          to the claim, or USD $50 (or equivalent).
        </p>
      </Section>

      <Section title="9. Indemnification">
        <p>
          To the extent permitted by applicable law, you agree to defend, indemnify, and hold harmless
          Gems24 and Mohamed Riyas Ikram from any claims, disputes, damages, losses, liabilities, and
          legal fees arising from your listings, your breach of these Terms, your violation of any law,
          or any dispute, transaction, or in-person meetup between you and another user.
        </p>
      </Section>

      <Section title="10. Governing Law &amp; Disputes">
        <p>
          These Terms are governed by and construed in accordance with the laws of Sri Lanka, without
          regard to conflict-of-law principles, except where mandatory consumer or data protection
          laws in your country of residence (such as the UAE) apply.
        </p>
      </Section>

      <Section title="11. Changes to These Terms">
        <p>
          We may update these Terms from time to time. Changes will be posted at{" "}
          <a className="text-primary underline" href="https://gems24.lk/terms" target="_blank" rel="noreferrer">gems24.lk/terms</a>{" "}
          with an updated Last Updated date. Continuing to use Gems24 after changes are posted means you
          accept the updated Terms.
        </p>
      </Section>

      <Section title="12. Contact Us">
        <p>If you have questions about these Terms or need to reach our team:</p>
        <p>
          Gems24 (Mohamed Riyas Ikram)<br />
          Email: <a className="text-primary underline" href="mailto:eesaa@gems24.lk">eesaa@gems24.lk</a><br />
          Website: <a className="text-primary underline" href="https://gems24.lk" target="_blank" rel="noreferrer">gems24.lk</a>
        </p>
      </Section>
    </LegalPage>
  );
}
