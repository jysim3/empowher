// @ts-expect-error -- node:fs is supplied by the Node build runtime (no @types/node here)
import { existsSync } from "node:fs";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { eventTimeZone, localTimeToDate } from "./lib/event-time";

const isoDateTime = z.coerce.date();
const localDateTime = z.iso
  .datetime({ local: true, precision: -1 })
  .refine((value) => !value.endsWith("Z"), "Use local time without Z");
const webUrl = z.url();
/** Both editors can save a cleared field as an empty string, including inside a list. */
function withoutBlanks(value: unknown): unknown {
  if (Array.isArray(value)) return value.filter(item => item !== "").map(withoutBlanks);
  if (!value || typeof value !== "object" || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([, item]) => item !== "")
    .map(([key, item]) => [key, withoutBlanks(item)]));
}
/** An item hidden in the editor may be unfinished; a visible one needs all of these. */
const finishedUnlessHidden = (...fields: string[]) =>
  (entry: Record<string, unknown>, context: z.RefinementCtx) => {
    for (const field of entry.hidden ? [] : fields) {
      if (!entry[field]) context.addIssue({ code: "custom", path: [field], message: "Required unless hidden" });
    }
  };
/**
 * Something hidden in the editor is a draft, so only visible entries are checked.
 * Pages must leave hidden ones out with `visible`: a draft may lack fields its type promises.
 */
const draftable = <T extends z.ZodType>(finished: T) =>
  z.record(z.string(), z.unknown()).transform((saved, context): z.output<T> & { hidden?: boolean } => {
    const { hidden, ...entry } = withoutBlanks(saved) as Record<string, unknown>;
    if (hidden) return { ...entry, hidden: true } as z.output<T> & { hidden?: boolean };
    const result = finished.safeParse(entry);
    if (result.success) return result.data as z.output<T> & { hidden?: boolean };
    for (const { path, message } of result.error.issues) context.addIssue({ code: "custom", path, message });
    return z.NEVER;
  });
const issueMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const resourceDate = z.preprocess(
  (value) => value instanceof Date ? value.toISOString().slice(0, 10) : value,
  z.string().regex(/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/),
);

const events = defineCollection({
  // SITE_FIXTURES=1 swaps in fixed test events (open, sold out, happening now, past) for scripts/check-layout.mjs.
  // @ts-expect-error -- process is supplied by the Node build runtime
  loader: glob({ pattern: "**/*.md", base: process.env.SITE_FIXTURES ? "./scripts/fixtures/events" : "./src/content/events" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z
      .object({
        title: z.string().min(1),
        start: localDateTime.optional(),
        end: localDateTime.optional(),
        venue: z.string().min(1).optional(),
        locality: z.string().min(1).optional(),
        address: z.string().min(1).optional(),
        summary: z.string().min(1).optional(),
        hidden: z.boolean().optional(),
        registrationUrl: webUrl.optional(),
        gallery: z.string().min(1).optional(),
        image: image().optional(),
        sourceImage: webUrl.optional(),
        imageAlt: z.string().min(1).optional(),
        status: z
          .enum(["scheduled", "cancelled", "sold-out", "closed"])
          .optional(),
      })
      .strict()
      .superRefine(finishedUnlessHidden("venue", "locality", "address", "summary", "registrationUrl"))
      .transform((event) => {
        const { venue = "", locality = "", address = "", summary = "", registrationUrl = "" } = event;
        const timeZone = eventTimeZone(locality);
        return {
          ...event, venue, locality, address, summary, registrationUrl,
          start: event.start ? localTimeToDate(event.start, timeZone) : undefined,
          end: event.end ? localTimeToDate(event.end, timeZone) : undefined,
        };
      })),
});

const text = z.string().min(1);
const home = defineCollection({
  loader: glob({ pattern: "home.json", base: "./src/content/home" }),
  schema: ({ image }) => z.preprocess(withoutBlanks, z.strictObject({
    hero: z.strictObject({ headline: text, headlineEmphasis: text, lede: text }),
    cover: z.strictObject({ photo: image(), alt: text }),
    events: z.strictObject({ photo: image(), alt: text }),
    magazineText: text,
    membershipHeading: text,
    quote: z.strictObject({ text, attribution: text }),
  })),
});

const members = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/members" }),
  schema: ({ image }) =>
    draftable(z
      .object({
        name: z.string().min(1),
        role: z.string().min(1),
        profileTitle: z.string().min(1).optional(),
        businessName: z.string().min(1).optional(),
        email: z.email().optional(),
        phone: z.string().min(1).optional(),
        address: z.string().min(1).optional(),
        languages: z.string().min(1).optional(),
        portrait: image().optional(),
        banner: image().optional(),
        sourceUrl: webUrl.optional(),
        sourcePortrait: webUrl.optional(),
        portraitAlt: z.string().min(1),
        sourceBanner: webUrl.optional(),
        bannerAlt: z.string().min(1).optional(),
        links: z
          .array(z.object({ label: z.string().min(1), url: webUrl }).strict())
          .optional(),
        featuredOnHome: z.boolean(),
        order: z.number().int().positive(),
      })
      .strict()),
});

const plans = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/plans" }),
  schema: draftable(z
    .object({
      name: z.string().min(1),
      yearlyPrice: z.number().nonnegative(),
      summary: z.string().min(1),
      description: z.string().min(1),
      summaryBenefits: z.array(z.string().min(1)).min(1),
      benefits: z.array(z.string().min(1)).min(1),
      checkoutUrl: webUrl,
      order: z.number().int().positive(),
    })
    .strict()),
});

const issues = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/issues" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z
      .object({
        title: z.string().min(1),
        issueNumber: z.number().int().positive(),
        date: issueMonth.optional(),
        cover: image().optional(),
        hidden: z.boolean().optional(),
        issuuUrl: webUrl.optional(),
      })
      .strict()
      .superRefine(finishedUnlessHidden("cover", "issuuUrl"))),
});

const resources = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/resources" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z
      .object({
        title: z.string().min(1),
        type: z.enum(["Newsletter", "Magazine", "Guide", "Checklist", "Form", "Report"]),
        topics: z.array(z.enum(["Health and wellbeing", "Membership", "Events", "Business", "Community", "Volunteering"])).min(1),
        date: resourceDate.optional(),
        summary: z.string().min(1),
        // The editing screen saves uploads as /downloads/<name>.
        file: z.string().regex(/^\/?downloads\/[A-Za-z0-9_-][A-Za-z0-9._/-]*$/).optional(),
        externalUrl: webUrl.optional(),
        externalLabel: z.enum(["Read online", "Visit"]).optional(),
        publisher: z.string().min(1).optional(),
        cover: image().optional(),
        coverAlt: z.string().min(1).optional(),
        fileType: z.string().min(1).optional(),
        fileSize: z.string().min(1).optional(),
        pages: z.number().int().positive().optional(),
        order: z.number().int().optional(),
      })
      .strict()
      // A save from the editing screen must never stop the site publishing: an uploaded file wins
      // over a link, a file moved or deleted there falls back to the link, and an item with
      // neither is left off the page until it has one.
      .transform((resource) => {
        const file = resource.file && existsSync(`public/${resource.file.replace(/^\//, "")}`) ? resource.file : undefined;
        return { ...resource, file, unfinished: !file && !resource.externalUrl };
      })),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/pages" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z
      .object({
        title: z.string().min(1),
        label: text,
        lede: text.optional(),
        paragraphs: z.array(text).optional(),
        boldLine: text.optional(),
        emergencyHeading: text.optional(),
        emergencyText: text.optional(),
        emergencyLink: text.optional(),
        serviceNote: text.optional(),
        cards: z.array(z.strictObject({ title: text, text, linkLabel: text, href: text })).optional(),
        sourceUrl: webUrl.optional(),
        sourceImage: webUrl.optional(),
        image: image().optional(),
      })
      .strict()),
});

const committee = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/committee" }),
  schema: ({ image }) =>
    draftable(z
      .object({
        name: z.string().min(1),
        role: z.string().min(1),
        order: z.number().int().positive(),
        photo: image().optional(),
        sourceImage: webUrl.optional(),
        photoAlt: z.string().min(1).optional(),
      })
      .strict()),
});

const speakers = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/speakers" }),
  schema: ({ image }) =>
    draftable(z
      .object({
        name: z.string().min(1),
        title: z.string().min(1),
        location: z.string().min(1).optional(),
        order: z.number().int().positive(),
        photo: image().optional(),
        sourceImage: webUrl.optional(),
        photoAlt: z.string().min(1).optional(),
      })
      .strict()),
});

const sponsors = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/sponsors" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z
      .object({
        name: z.string().min(1),
        tier: z.string().min(1).optional(),
        hidden: z.boolean().optional(),
        order: z.number().int().positive(),
        logo: image().optional(),
        sourceImage: webUrl.optional(),
        link: webUrl.optional(),
      })
      .strict()),
});

const partners = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/partners" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z
      .object({
        name: z.string().trim().min(1),
        deal: z.string().trim().min(1),
        details: z.string().optional(),
        locality: z.string().optional(),
        logo: image().optional(),
        link: z.url({ protocol: /^https$/ }).regex(/^https:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z][A-Za-z0-9-]*([\/?#]\S*)?$/).optional(),
        order: z.number().int().positive().optional(),
      })
      .strict()),
});

const faq = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/faq" }),
  schema: draftable(z
    .object({
      question: z.string().min(1),
      category: z.string().min(1),
      order: z.number().int().positive(),
    })
    .strict()),
});

const hotlines = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/hotlines" }),
  schema: draftable(z
    .object({
      name: z.string().min(1),
      description: z.string().min(1).optional(),
      phoneNumbers: z.array(z.string().min(1)).min(1),
      hours: z.string().min(1).optional(),
      link: webUrl.optional(),
      order: z.number().int().positive(),
    })
    .strict()),
});

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: ({ image }) =>
    draftable(z.object({
      title: z.string().min(1),
      published: isoDateTime,
      updated: isoDateTime.optional(),
      excerpt: z.string().min(1),
      categories: z.array(z.string().min(1)).default([]),
      tags: z.array(z.string().min(1)).default([]),
      author: z.string().min(1).optional(),
      coverImage: image().optional(),
      sourceImage: webUrl.optional(),
      imageAlt: z.string().min(1).optional(),
      sourceUrl: webUrl.optional(),
    }).strict()),
});

const programs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/programs" }),
  schema: ({ image }) =>
    z.preprocess(withoutBlanks, z.object({
      title: z.string().min(1),
      label: z.string().min(1),
      lede: z.string().min(1),
      order: z.number().int().positive(),
      sourceUrls: z.array(webUrl).min(1),
      hero: image().optional(),
      relatedEvents: z.array(z.string().min(1)).max(6).optional(),
      gallery: z.string().min(1).optional(),
      details: z.array(z.object({ label: z.string().min(1), value: z.string().min(1), url: z.string().min(1).optional() }).strict()).optional(),
      structuredSections: z.array(z.object({
        title: z.string().min(1),
        items: z.array(z.object({ name: z.string().min(1), description: z.string().min(1), url: z.string().min(1).optional() }).strict()).min(1),
      }).strict()).optional(),
      schedule: z.array(z.object({ time: z.string().min(1), description: z.string().min(1) }).strict()).optional(),
    }).strict()),
});

const galleries = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/galleries" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      date: z.string().regex(/^\d{4}(?:-(?:0[1-9]|1[0-2]))?$/).optional(),
      order: z.number().int().positive(),
      sourceUrls: z.array(webUrl).min(1),
      photos: z.array(z.object({
        sourceImage: webUrl,
        image: image().optional(),
        alt: z.string().min(1),
      }).strict()),
    }).strict(),
});

export const collections = {
  home,
  events,
  members,
  plans,
  issues,
  resources,
  pages,
  committee,
  speakers,
  sponsors,
  partners,
  faq,
  hotlines,
  posts,
  programs,
  galleries,
};
