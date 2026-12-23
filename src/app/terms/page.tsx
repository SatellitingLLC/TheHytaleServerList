import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { PageHero } from "@/components/ui";
import { SITE_EMAIL, SUBMISSIONS_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using The Hytale Server List, including accounts, voting, reviews and listings.",
};

const CONTENT = `
_Last updated: December 22, 2026_

Welcome to The Hytale Server List. By accessing or using this website (the "Service"), you agree to these Terms of Service ("Terms"). If you do not agree, please do not use the Service.

## 1. About the Service

The Service is an independent, community-run directory that helps players discover Hytale multiplayer servers. We are not affiliated with, endorsed by or associated with Hypixel Studios. Hytale and associated Hytale images are copyright of Hypixel Studios. Server names, banners, icons and descriptions belong to their respective communities.

## 2. Accounts

You may browse and vote without an account. Some features — saving favourites, writing reviews, adding and managing your own server listings, and managing your profile — require a free account created through Supabase Auth. You must provide a valid email address, keep your password secure and accept responsibility for activity under your account. You must be at least 13 years old (or the minimum digital age in your jurisdiction) to create an account. We may suspend accounts that violate these Terms.

## 3. Roles and permissions

Most accounts are **members**. Members can vote, save favourites, write one review per server, add and manage their own server listings, edit their own profile and delete or rewrite their own reviews (reviews cannot be edited in place). **Administrators** are appointed by the site team and can manage all server listings, author and publish blog posts, manage the media library and promote or demote other users. You must not attempt to access administrator features without authorisation or to bypass database security policies.

## 4. Voting rules

Votes are intended to reflect genuine player support. You agree not to use bots, scripts, multiple network identities, automated voting, incentive manipulation or any other method to inflate votes. Votes are limited to one per server per network address per 24 hours. Monthly vote totals reset at 00:00 UTC on the first of each calendar month; all-time totals are retained. We may adjust, reset or remove votes and withhold voting access where we detect abuse.

## 5. Reviews and user content

You retain ownership of the reviews and profile content you submit. By posting content, you grant us a non-exclusive, worldwide, royalty-free licence to host, display and distribute that content as part of the Service. You agree that your content is accurate, lawful, respectful and free of spam, harassment, hate speech, sexual content, malware, personal data of others or commercial solicitation. We may remove content that violates these Terms. You can delete your own reviews from your account or the server page. Reviews cannot be edited in place; delete your review if you would like to submit a new one.

## 6. Server listings

Server listings are self-service: signed-in members can add, edit and remove their own listings, and published listings go live immediately. Each listing stays linked to the account that added it. Owners manage listing content — including descriptions, tags, uploaded banner and icon images, links and FAQ entries — while version, status, player counts, maximum players and uptime are maintained by the site and are not editable by owners. By adding or editing a listing you confirm you are authorised to represent that server, that the details you provide are accurate, that you own or have the rights to use any uploaded images and FAQ content you submit, and you grant us a non-exclusive, worldwide, royalty-free licence to host, display and distribute that content as part of the Service. Uploaded images are validated and re-encoded before storage, but validation does not guarantee that a file is safe or lawful, and you remain responsible for the content you upload. We may edit, unpublish or remove listings at any time — for example if a server is offline for an extended period, misrepresents its features, infringes rights or breaks these Terms. Featured and sponsored badges are editorial or clearly labelled commercial placements and do not change the organic monthly vote ranking.

## 7. Acceptable use

You agree not to:

- break any applicable law or these Terms;
- interfere with the operation, security or availability of the Service;
- scrape, frame or resell the Service or its data in a way that burdens our infrastructure or misrepresents its source (reasonable use of the public API with your own server key is permitted);
- upload viruses or attempt unauthorised access to accounts, systems or data;
- impersonate any person or community or misrepresent an affiliation with us or Hypixel Studios.

## 8. Third-party links and services

The Service links to third-party websites, Discord servers, stores and community resources. We do not control those services and are not responsible for their content, terms or privacy practices. Joining a third-party server is at your own risk.

## 9. Disclaimers

The Service is provided "as is" and "as available" without warranties of any kind, express or implied, including accuracy, availability, fitness for a particular purpose or non-infringement. Player counts, statuses, uptime, rankings, reviews and articles are provided for general information and may be outdated or inaccurate. Always verify server details before connecting.

## 10. Limitation of liability

To the maximum extent permitted by law, The Hytale Server List and its admin team will not be liable for any indirect, incidental, special, consequential or punitive damages, or any loss of data, profits or goodwill arising from your use of the Service. Nothing in these Terms limits liability that cannot be limited under applicable law.

## 11. Copyright and takedowns

If you believe content on the Service infringes your intellectual property, contact [${SITE_EMAIL}](mailto:${SITE_EMAIL}) with the URL, a description of the work and your contact details. We will review and remove infringing material where appropriate.

## 12. Changes and termination

We may modify, suspend or discontinue the Service or these Terms at any time. Material changes will be reflected by the "Last updated" date. Continued use after changes take effect means you accept the updated Terms. We may suspend or terminate access for violations.

## 13. Contact

Questions about these Terms or server listings: [${SITE_EMAIL}](mailto:${SITE_EMAIL}) or [${SUBMISSIONS_EMAIL}](mailto:${SUBMISSIONS_EMAIL}).
`;

export default function TermsPage() {
  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Legal"
        title="Terms of Service"
        description="The agreement between you and The Hytale Server List."
        crumbs={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]}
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
