import type { Metadata } from "next";
import { parseEventDateTime } from "@/lib/invites/countdown";
import type { InviteData } from "@/lib/invites/schema";
import { INVITE_THEME_LABELS } from "@/lib/invites/schema";
import { inviteAssets } from "@/lib/invites/theme-assets";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const WEDDING_INVITE_MAKER_PATH = "/tools/wedding-invite";
export const WEDDING_INVITE_MAKER_URL = `${SITE_URL}${WEDDING_INVITE_MAKER_PATH}`;

export const WEDDING_INVITE_MAKER_TITLE = "Wedding Invitation Maker";
export const WEDDING_INVITE_MAKER_DESCRIPTION =
  "Create a wedding invitation with Midnight navy, Ivory gold, or Lantern court themes, then share personal guest links with names, events, and reserved seats.";

export const WEDDING_INVITE_FAQS = [
  {
    question: "What does the wedding invitation maker do?",
    answer:
      "It builds a wedding invitation, lets you preview a personal guest letter, and publishes a shareable link for your guests.",
  },
  {
    question: "Can each guest receive a personal invitation link?",
    answer:
      "Yes. A guest link can include the guest name, reserved seats, selected events, and extra guests.",
  },
  {
    question: "Which invitation themes are available?",
    answer: "Midnight navy, Ivory gold, and Lantern court.",
  },
  {
    question: "Does the invitation include RSVP?",
    answer: "No. Guests open a personal letter with the events and seats kept in their honour.",
  },
  {
    question: "Will published invitation pages appear in Google?",
    answer:
      "No. Guest invitation pages stay unlisted. Only the invitation maker is meant to be found in search.",
  },
] as const;

const PRIVATE_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

function coupleNames(invite: InviteData) {
  return `${invite.groomName.trim()} & ${invite.brideName.trim()}`;
}

function hostLine(invite: InviteData) {
  return (
    invite.sections.find((section) => section.kind === "host")?.body.trim() ||
    "Together with our families, we request the honour of your presence."
  );
}

function toIsoLocal(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function invitePublicPath(slug: string) {
  return `/invite/${slug}`;
}

export function invitePublicUrl(slug: string) {
  return `${SITE_URL}${invitePublicPath(slug)}`;
}

export function inviteShareDescription(invite: InviteData) {
  const couple = coupleNames(invite);
  const firstEvent = invite.events[0];
  const eventBits = firstEvent
    ? [firstEvent.title.trim(), firstEvent.date.trim(), firstEvent.venue.trim()].filter(Boolean).join(" · ")
    : "";
  return eventBits
    ? `You're invited to the wedding of ${couple}. ${eventBits}.`
    : `You're invited to the wedding of ${couple}.`;
}

export function inviteMakerMetadata(): Metadata {
  return {
    title: { absolute: `${WEDDING_INVITE_MAKER_TITLE} | Faizan Shaikh` },
    description: WEDDING_INVITE_MAKER_DESCRIPTION,
    alternates: { canonical: WEDDING_INVITE_MAKER_URL },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      url: WEDDING_INVITE_MAKER_URL,
      siteName: SITE_NAME,
      title: `${WEDDING_INVITE_MAKER_TITLE} | Faizan Shaikh`,
      description: WEDDING_INVITE_MAKER_DESCRIPTION,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "Wedding invitation maker",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${WEDDING_INVITE_MAKER_TITLE} | Faizan Shaikh`,
      description: WEDDING_INVITE_MAKER_DESCRIPTION,
      images: ["/og-image.png"],
    },
  };
}

export function inviteShareMetadata(invite: InviteData, slug: string): Metadata {
  const title = `${coupleNames(invite)} | Wedding Invitation`;
  const description = inviteShareDescription(invite);
  const url = invitePublicUrl(slug);
  const image = inviteAssets(invite.theme).cover;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: PRIVATE_ROBOTS,
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: image,
          alt: `${coupleNames(invite)} wedding invitation`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function inviteMissingMetadata(): Metadata {
  return {
    title: { absolute: "Invitation not found" },
    description: "This wedding invitation link is unavailable.",
    robots: PRIVATE_ROBOTS,
  };
}

export function inviteManageMetadata(): Metadata {
  return {
    title: { absolute: "Manage invitation" },
    description: "Private page for managing a wedding invitation.",
    robots: PRIVATE_ROBOTS,
  };
}

export function inviteMakerJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: WEDDING_INVITE_MAKER_TITLE,
        url: WEDDING_INVITE_MAKER_URL,
        description: WEDDING_INVITE_MAKER_DESCRIPTION,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        creator: {
          "@type": "Person",
          name: "Mohammad Faizan Shaikh",
          url: SITE_URL,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: WEDDING_INVITE_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/en` },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
          {
            "@type": "ListItem",
            position: 3,
            name: WEDDING_INVITE_MAKER_TITLE,
            item: WEDDING_INVITE_MAKER_URL,
          },
        ],
      },
    ],
  };
}

export function inviteShareJsonLd(invite: InviteData, slug: string) {
  const url = invitePublicUrl(slug);
  const events = invite.events.map((event) => {
    const start = parseEventDateTime(event.date, event.time);
    return {
      "@type": "Event",
      name: `${event.title.trim()} · ${coupleNames(invite)}`,
      description: [event.date.trim(), event.time.trim(), event.venue.trim()].filter(Boolean).join(" · "),
      ...(start ? { startDate: toIsoLocal(start) } : {}),
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: {
        "@type": "Place",
        name: event.venue.trim(),
        ...(event.mapsUrl.trim().startsWith("https://") ? { url: event.mapsUrl.trim() } : {}),
      },
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${coupleNames(invite)} Wedding Invitation`,
    url,
    description: inviteShareDescription(invite),
    isAccessibleForFree: true,
    about: {
      "@type": "Event",
      name: `${coupleNames(invite)} Wedding`,
      description: hostLine(invite),
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      ...(events[0]?.startDate ? { startDate: events[0].startDate } : {}),
      ...(invite.events[0]
        ? {
            location: {
              "@type": "Place",
              name: invite.events[0].venue.trim(),
            },
          }
        : {}),
      subEvent: events,
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "theme",
        value: INVITE_THEME_LABELS[invite.theme],
      },
    ],
  };
}
