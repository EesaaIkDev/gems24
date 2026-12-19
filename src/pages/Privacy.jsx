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

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="19 December 2026">
      <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
        Gems24 ("we," "us," or "our"), operated by Mohamed Riyas Ikram, operates the Gems24 mobile
        application and website (gems24.lk). This Privacy Policy explains how we collect, use,
        store, share, and protect your personal data when you use our platform.
      </p>
      <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
        We design Gems24 with Privacy by Design: we only collect the data necessary to verify
        traders, run a secure marketplace, deliver notifications, and manage subscriptions. We do
        not sell your personal data, display third-party ads, or track you across other companies'
        apps or websites.
      </p>

      <Section title="1. Personal Data We Collect">
        <p>Depending on how you use Gems24, we may collect the following categories of data:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Account &amp; Contact Information:</span> Your name, email address, username, account role (buyer/trader), and login credentials. (We do not collect phone numbers.)</li>
          <li><span className="font-medium text-foreground">Identity Verification &amp; Biometric Data (KYC/KYB):</span> To maintain a verified marketplace and prevent fraud, we use Shufti for identity and business verification. Verification is optional and is only completed by users who choose to obtain a verified status. When you begin verification, you submit government-issued ID documents, business registration documents, and a selfie/liveness video directly to Shufti. Gems24 receives the verification status (approved, declined, or pending) and basic verification metadata—we do not directly store raw biometric templates on our servers.</li>
          <li><span className="font-medium text-foreground">User Content &amp; Listings:</span> Gemstone listings, descriptions, photos, pricing, any gemstone certificates you choose to upload, in-app chat messages, and support or report tickets.</li>
          <li><span className="font-medium text-foreground">Image Metadata:</span> When you upload a listing photo, our app may inspect its file metadata (C2PA, EXIF, XMP, and IPTC tags) strictly to detect indicators of AI-generated or heavily edited images for marketplace integrity. Location/GPS tags are not displayed to other users and are stripped or ignored during image processing/compression where supported.</li>
          <li><span className="font-medium text-foreground">Subscription &amp; Payment Data:</span> When you subscribe to a quarterly Gems24 plan (Bronze, Silver, Gold, or Platinum), payments are processed directly by Apple through the App Store. We use RevenueCat to validate receipts and manage subscription entitlements. We do not receive or store your credit card or bank account details.</li>
          <li><span className="font-medium text-foreground">Device &amp; Technical Data:</span> Device identifiers (push notification tokens via OneSignal and anonymous subscription app user IDs via RevenueCat), operating system version, app version, approximate/coarse location derived from IP address or profile settings, and diagnostic/crash logs.</li>
        </ul>
      </Section>

      <Section title="2. How We Use Your Data &amp; Legal Bases">
        <p>We process your personal data only when we have a valid legal basis under applicable laws (including Sri Lanka's PDPA, the UAE PDPL, and GDPR principles):</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Performance of a Contract:</span> Creating and authenticating your account, displaying listings, enabling in-app messaging between traders and buyers, and managing your quarterly subscriptions.</li>
          <li><span className="font-medium text-foreground">Explicit Consent (Biometric Verification):</span> Identity/business verification through Shufti is optional. Your biometric liveness check and ID documents processed by Shufti are collected and processed based on your explicit consent, which you provide before starting the KYC/KYB verification flow.</li>
          <li><span className="font-medium text-foreground">Legitimate Interests (Trust, Safety &amp; Fraud Prevention):</span> Reviewing reported accounts or listings, inspecting uploaded listing image metadata for integrity, preventing spam/scams, and enforcing our Terms of Use.</li>
          <li><span className="font-medium text-foreground">Legal Obligations:</span> Meeting applicable regulatory, anti-fraud, tax, and law enforcement obligations.</li>
          <li><span className="font-medium text-foreground">Notifications &amp; Support:</span> Sending essential push notifications (e.g., new chat messages, listing inquiries, verification updates) via OneSignal and responding to support or report tickets.</li>
          <li><span className="font-medium text-foreground">No Cross-App Tracking:</span> We do not use your Device ID or personal data for third-party advertising, targeted marketing across other apps, or data brokering.</li>
        </ul>
      </Section>

      <Section title="3. Who Can See Your Data &amp; Third-Party Sharing">
        <p><span className="font-medium text-foreground">Within the Gems24 Marketplace:</span></p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Public Listings &amp; Profiles:</span> Guests (users without an account) and signed-in users can view published gemstone listings, listing photos, descriptions, prices, seller usernames/display names, and any certificates you choose to attach to a listing.</li>
          <li><span className="font-medium text-foreground">In-App Messages:</span> Direct chat messages are visible only to you and the recipient. Gems24 staff do not routinely read private chats; however, authorized personnel may access relevant chat threads if a user submits a Report or Support Ticket involving fraud, harassment, or a policy violation.</li>
        </ul>
        <p><span className="font-medium text-foreground">Third-Party Service Providers (Processors):</span></p>
        <p>We share personal data only with trusted service providers strictly necessary to operate Gems24, subject to confidentiality and data protection obligations:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Shufti:</span> Receives identity documents, business registration documents, and biometric liveness data directly to perform KYC/KYB verification.</li>
          <li><span className="font-medium text-foreground">RevenueCat:</span> In-app subscription management and receipt validation with Apple.</li>
          <li><span className="font-medium text-foreground">OneSignal:</span> Delivery of push notifications to your device.</li>
          <li><span className="font-medium text-foreground">Apple Inc.:</span> App Store distribution, in-app purchase billing, and push notification transport (APNs).</li>
          <li><span className="font-medium text-foreground">Hosting &amp; Backend Infrastructure (Base44):</span> Secure storage of account data, listings, messages, and support/report tickets.</li>
        </ul>
        <p>We may also disclose information if required by law, court order, or governmental authority.</p>
      </Section>

      <Section title="4. International (Cross-Border) Data Transfers">
        <p>
          Because Gems24 connects gemstone traders globally and uses international cloud providers,
          your data may be transferred to and processed in countries outside your country of residence
          (including outside Sri Lanka and the UAE). Whenever we transfer personal data internationally,
          we apply appropriate safeguards (such as encrypted transit, contractual protections, and
          working with compliant processors) in accordance with Sri Lanka's PDPA, the UAE PDPL, and
          applicable international standards.
        </p>
      </Section>

      <Section title="5. Data Retention, Account Deletion &amp; Security">
        <p><span className="font-medium text-foreground">Retention:</span></p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><span className="font-medium text-foreground">Account &amp; Listings:</span> Retained while your account is active.</li>
          <li><span className="font-medium text-foreground">Verification Data:</span> Shufti retains verification records in accordance with its own privacy policy and applicable KYC/AML compliance timeframes. Gems24 retains verification status logs only as long as necessary to maintain account trust and resolve disputes.</li>
        </ul>
        <p><span className="font-medium text-foreground">Deleting Your Account:</span></p>
        <p>
          You can initiate account deletion directly inside the app via Settings → Delete Account, or
          by emailing <a className="text-primary underline" href="mailto:eesaa@gems24.lk">eesaa@gems24.lk</a>.
        </p>
        <p>
          Once confirmed, we permanently delete your profile, active listings, and personal account
          data within 30 days (except limited records required for fraud prevention, legal
          compliance, or tax/accounting obligations).
        </p>
        <p>
          <span className="font-medium text-foreground">Important:</span> Deleting your Gems24 account
          does not automatically cancel an active Apple App Store subscription. Please cancel your
          subscription separately in your iPhone Settings → [Your Name] → Subscriptions.
        </p>
        <p>
          <span className="font-medium text-foreground">Security:</span> We use industry-standard
          technical and organizational measures—including HTTPS/TLS encryption in transit, access
          controls, and secure third-party infrastructure—to protect your data against unauthorized
          access, loss, or misuse.
        </p>
      </Section>

      <Section title="6. Your Privacy Rights">
        <p>
          Depending on where you reside—including under Sri Lanka's Personal Data Protection Act
          (No. 9 of 2022, as amended by Act No. 22 of 2025), the UAE Federal Decree-Law No. 45 of
          2021 (PDPL), and GDPR / UK GDPR—you have the right to:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Access the personal data we hold about you and receive a copy.</li>
          <li>Rectify / Correct inaccurate or incomplete personal data.</li>
          <li>Erase / Delete your personal data ("right to be forgotten"), subject to legal retention obligations.</li>
          <li>Restrict or Object to certain types of processing (including automated decision-making or profiling that significantly affects you).</li>
          <li>Data Portability (where technically feasible, to receive your data in a structured, commonly used format).</li>
          <li>Withdraw Consent at any time where processing is based on consent (note that withdrawing consent for optional KYC verification will remove your verified status and may limit features that require it).</li>
        </ul>
        <p>
          To exercise any of these rights, email us at{" "}
          <a className="text-primary underline" href="mailto:eesaa@gems24.lk">eesaa@gems24.lk</a>.
          We will respond within the timeframes required by applicable law.
        </p>
        <p>
          If you remain dissatisfied with our response, you may also lodge a complaint with your local
          data protection authority (such as the Data Protection Authority of Sri Lanka at{" "}
          <a className="text-primary underline" href="https://www.dpa.gov.lk/" target="_blank" rel="noreferrer">dpa.gov.lk</a>{" "}
          or the UAE Data Office).
        </p>
      </Section>

      <Section title="7. Children's Privacy">
        <p>
          Gems24 is strictly intended for adults (18 years of age or older). We do not knowingly
          collect personal data from children or anyone under the age of 18 (including under the age
          thresholds set by Sri Lanka's PDPA [under 16] and GDPR). If we discover that an account
          belongs to someone under 18, we will immediately suspend the account and delete their
          personal data.
        </p>
      </Section>

      <Section title="8. Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time to reflect changes in our app, service
          providers, or applicable laws. Any updates will be posted at{" "}
          <a className="text-primary underline" href="https://gems24.lk/privacy" target="_blank" rel="noreferrer">gems24.lk/privacy</a>{" "}
          with an updated Last Updated date.
        </p>
      </Section>

      <Section title="9. Contact Us">
        <p>For any privacy questions, data subject requests, or complaints, contact:</p>
        <p>
          Gems24 (Mohamed Riyas Ikram)<br />
          Email: <a className="text-primary underline" href="mailto:eesaa@gems24.lk">eesaa@gems24.lk</a><br />
          Website: <a className="text-primary underline" href="https://gems24.lk" target="_blank" rel="noreferrer">gems24.lk</a>
        </p>
      </Section>
    </LegalPage>
  );
}
