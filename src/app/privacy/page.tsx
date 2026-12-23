import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { PageHero } from "@/components/ui";
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How The Hytale Server List collects, uses and protects your personal data.",
};

const CONTENT = `
_Last updated: December 22, 2026_

The Hytale Server List ("we", "us", "our") is an independent, community-run directory for Hytale multiplayer servers. This Privacy Policy explains what information we collect when you use this website, why we collect it and the choices you have. We aim to collect as little personal data as possible.

## 1. Who is responsible for your data?

The site is operated by the volunteer admin team of The Hytale Server List. For privacy questions or requests, contact [${SITE_EMAIL}](mailto:${SITE_EMAIL}).

## 2. Information we collect

### Account information
If you create an account, authentication is handled by **Supabase Auth**. We store your email address in Supabase Auth and create a public profile containing your username, optional display name, optional avatar URL and optional short bio. Your password is managed by Supabase Auth and is never visible to us. Authentication cookies are set by Supabase to keep you signed in.

### Content you create
When you write a review, we store the review text, rating, your profile reference and timestamps. When you save a favourite server, we store the link between your account and that server. Reviews are public; favourites are visible only to you and administrators.

### Votes
Voting does not require an account. When you vote, we store the Hytale username you enter, the server you voted for, the time of the vote and a one-way HMAC fingerprint derived from your network address (IP address) using a server-side secret pepper. We use this fingerprint solely to enforce the once-per-24-hours per-server voting limit and to detect abuse. We do not store your raw IP address in the application database. If native Votifier vote rewards are enabled for the server, the username you entered, a network address (your IP address, or the placeholder 127.0.0.1 when no trusted proxy address is available) and the vote timestamp are sent to that server's Votifier listener as part of the Votifier protocol; delivery attempts are logged in an admin-only audit table.

### Server listings
If you add or manage a server listing, we store the details you submit (server name, address, description, country/region, tags, links, a reference to your account and any FAQ entries you add) to publish and maintain the listing. If you upload a banner or icon image, the file is validated and re-encoded to WebP by the site and stored in Supabase Storage, and the public URL is saved on the listing. Listings, uploaded images and FAQ entries are public and can be edited or removed by the account that added them, or edited, unpublished or removed by site administrators. When an uploaded banner or icon is replaced or removed, or the listing is deleted, the old image file is deleted from Storage unless another listing still uses it. If you configure vote rewards, we also store your Votifier settings (listener host, port, protocol and V2 token or V1 RSA public key) and a per-server API key privately; these are used to deliver votes or authenticate API requests and are not shown publicly.

### Technical data
Our hosting and database providers may process standard server log data (such as IP address, browser type, requested pages and timestamps) for security and reliability. This site does not run third-party advertising trackers or analytics scripts.

### Local storage
Your chosen colour theme is stored in your browser's localStorage under the key \`hytale-theme\`. Server pages use sessionStorage to avoid counting the same page view repeatedly in one tab. These values stay on your device.

## 3. How we use information

We use your information to operate the directory; authenticate accounts; publish reviews and profiles; enforce voting limits; prevent abuse; respond to enquiries; and maintain server listings. We do not sell personal data, and we do not use your email address for marketing without your consent.

## 4. Legal bases

Where applicable law (such as the GDPR) requires a legal basis, we rely on: performance of a contract (providing your account and features you request); legitimate interests (operating a safe, abuse-resistant directory); consent (where you choose to publish a review or contact us); and legal obligations where they apply.

## 5. Sharing and processors

We use **Supabase** to provide database, authentication and file storage services. Supabase processes data on our behalf and may store it in the region chosen for our project. If you self-host this project, your data is stored in the Supabase instance you configure. Public reviews, usernames and server listings are visible to everyone. Votes may be pushed to a server owner's Votifier listener when Votifier vote rewards are enabled for that server, or exposed to server owners through the optional vote-rewards API, as described in the Votes section above.

We may disclose information if required by law or to protect the rights, safety and security of our users and the site.

## 6. Retention

Account data is kept while your account exists. Reviews are kept until you or an administrator delete them. Vote records (including the hashed network-address fingerprint) are retained for ranking, reporting and abuse-prevention purposes. Listing details and FAQ entries are kept for as long as the listing exists, or until removed by an administrator. Uploaded banner/icon images are kept while the listing uses them; replaced or removed image files are deleted from Storage once no listing references them. You may ask us to delete your account and associated personal data by emailing [${SITE_EMAIL}](mailto:${SITE_EMAIL}).

## 7. Your rights

Depending on your location, you may have the right to access, correct, delete, restrict or object to processing of your personal data, and to data portability. You can update your profile information at any time from your account page. To exercise other rights, contact us. You may also have the right to complain to your local data protection authority.

## 8. Security

We use Supabase row-level security policies, HTTPS transport and least-privilege access to protect data. No system is completely secure; please use a unique password and keep your account credentials private.

## 9. Children

The site is not directed at children under 13 (or the minimum digital age in your country). If you believe a child has provided personal data, contact us and we will take appropriate steps to remove it.

## 10. Changes to this policy

We may update this policy as the site evolves. Material changes will be reflected by the "Last updated" date above. Continued use of the site after changes take effect constitutes acceptance of the revised policy.

## 11. Contact

Questions or privacy requests: [${SITE_EMAIL}](mailto:${SITE_EMAIL}).
`;

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Legal"
        title="Privacy Policy"
        description="What we collect, why we collect it and the control you have over your data."
        crumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />
      <section className="section-pad !pt-8">
        <div className="section-shell max-w-4xl">
          <div className="surface rounded-[2rem] p-6 sm:p-10">
            <Markdown content={CONTENT} />
          </div>
        </div>
      </section>
    </>
  );
}
