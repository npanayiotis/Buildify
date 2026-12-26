import type { Config, Data } from "@puckeditor/core";
import { Hero, type HeroProps } from "@/blocks/hero";
import {
  Cards, type CardsProps, Features, type FeaturesProps, Spacer, type SpacerProps, Stats, type StatsProps,
  TextBlock, type TextBlockProps, TextImage, type TextImageProps, Video, type VideoProps,
} from "@/blocks/content";
import {
  CTA, type CTAProps, FAQ, type FAQProps, Gallery, type GalleryProps, Hours, type HoursProps, Menu,
  type MenuProps, Pricing, type PricingProps, Schedule, type ScheduleProps, Team, type TeamProps,
  Testimonials, type TestimonialsProps,
} from "@/blocks/business";
import { Contact, type ContactProps } from "@/blocks/contact";
import {
  BlogList, type BlogListProps, BookingWidget, type BookingWidgetProps, Products, type ProductsProps,
} from "@/blocks/apps";
import {
  BeforeAfter, type BeforeAfterProps, ImageBlock, type ImageBlockProps, Logos, type LogosProps, RichText, type RichTextProps, Steps, type StepsProps,
} from "@/blocks/extra";
import { colorField, customBgField, customTextField, imageField, linkField, textColorField } from "@/blocks/fields";
import { SectionStyle, type SectionStyleProps } from "@/blocks/section-style";
import { meta } from "@/blocks/ui";
import { FONT_OPTIONS, normalizeTheme } from "@/lib/theme";
import type { SiteTheme } from "@/lib/types";
import { SiteLayout } from "@/site/layout";

export type BlockProps = {
  Hero: HeroProps;
  TextImage: TextImageProps;
  Features: FeaturesProps;
  Cards: CardsProps;
  Stats: StatsProps;
  TextBlock: TextBlockProps;
  Spacer: SpacerProps;
  Video: VideoProps;
  Menu: MenuProps;
  Gallery: GalleryProps;
  Testimonials: TestimonialsProps;
  Team: TeamProps;
  Pricing: PricingProps;
  CTA: CTAProps;
  FAQ: FAQProps;
  Hours: HoursProps;
  Schedule: ScheduleProps;
  Contact: ContactProps;
  RichText: RichTextProps;
  ImageBlock: ImageBlockProps;
  Logos: LogosProps;
  Steps: StepsProps;
  BeforeAfter: BeforeAfterProps;
  BlogList: BlogListProps;
  Products: ProductsProps;
  BookingWidget: BookingWidgetProps;
};

/** Page settings + the site-wide theme, edited together in the right panel. */
export type RootProps = SiteTheme & { title: string; description: string };

export type SiteData = Data<BlockProps, RootProps>;


export const puckConfig: Config<BlockProps, RootProps> = {
  categories: {
    basic: { title: "Βασικά", components: ["Hero", "TextImage", "TextBlock", "RichText", "ImageBlock", "CTA", "Spacer"] },
    showcase: {
      title: "Παρουσίαση",
      components: ["Features", "Cards", "Stats", "Steps", "Gallery", "BeforeAfter", "Logos", "Video", "Team", "Testimonials"],
    },
    business: { title: "Επιχείρηση", components: ["Menu", "Pricing", "Hours", "Schedule", "FAQ"] },
    contact: { title: "Επικοινωνία", components: ["Contact"] },
    apps: { title: "Blog, κρατήσεις, e-shop", components: ["BlogList", "BookingWidget", "Products"] },
  },
  components: {
    Hero, TextImage, Features, Cards, Stats, TextBlock, Spacer, Video, Menu, Gallery, Testimonials,
    Team, Pricing, CTA, FAQ, Hours, Schedule, Contact, RichText, ImageBlock, Logos, Steps, BeforeAfter, BlogList, Products, BookingWidget,
  },
  root: {
    fields: {
      title: { type: "text", label: "Τίτλος σελίδας (Google)" },
      description: { type: "textarea", label: "Περιγραφή σελίδας (Google)" },
      siteName: { type: "text", label: "Όνομα επιχείρησης" },
      language: {
        type: "radio",
        label: "Γλώσσα σελίδας",
        options: [
          { label: "Ελληνικά", value: "el" },
          { label: "English", value: "en" },
        ],
      },
      logoUrl: imageField("Λογότυπο"),
      brand: colorField("Κύριο χρώμα"),
      accent: colorField("Δευτερεύον χρώμα"),
      mode: {
        type: "select",
        label: "Φόντο σελίδας",
        options: [
          { label: "Λευκό", value: "light" },
          { label: "Ζεστό (κρεμ)", value: "warm" },
          { label: "Σκούρο", value: "dark" },
        ],
      },
      headingFont: { type: "select", label: "Γραμματοσειρά τίτλων", options: FONT_OPTIONS },
      bodyFont: { type: "select", label: "Γραμματοσειρά κειμένου", options: FONT_OPTIONS },
      radius: {
        type: "select",
        label: "Γωνίες",
        options: [
          { label: "Τετράγωνες", value: "none" },
          { label: "Λίγο στρογγυλές", value: "small" },
          { label: "Στρογγυλές", value: "medium" },
          { label: "Πολύ στρογγυλές", value: "large" },
        ],
      },
      header: {
        type: "object",
        label: "Μενού πλοήγησης (όλες οι σελίδες)",
        collapsible: true,
        objectFields: {
          style: {
            type: "radio",
            label: "Στυλ",
            options: [
              { label: "Συμπαγές", value: "solid" },
              { label: "Διάφανο πάνω από εικόνα", value: "transparent" },
            ],
          },
          ctaLabel: { type: "text", label: "Κουμπί - κείμενο" },
          ctaLink: linkField("Κουμπί - σύνδεσμος"),
          links: {
            type: "array",
            label: "Επιπλέον σύνδεσμοι στο μενού",
            getItemSummary: (item: { label?: string }) => item.label || "Σύνδεσμος",
            defaultItemProps: { label: "Νέος σύνδεσμος", href: "https://" },
            arrayFields: {
              label: { type: "text", label: "Κείμενο" },
              href: linkField("Σύνδεσμος (https://..., /σελίδα ή #ενότητα)"),
            },
          },
        },
      },
      secondLanguage: {
        type: "select",
        label: "Δεύτερη γλώσσα (πακέτο Επιχείρηση και πάνω)",
        options: [
          { label: "Καμία", value: "" },
          { label: "English", value: "en" },
          { label: "Ελληνικά", value: "el" },
        ],
      },
      announcement: {
        type: "object",
        label: "Μπάρα ανακοίνωσης (κενό = κρυφή)",
        collapsible: true,
        objectFields: {
          text: { type: "text", label: "Κείμενο" },
          link: linkField("Σύνδεσμος (προαιρετικά)"),
        },
      },
      whatsapp: { type: "text", label: "WhatsApp (αριθμός με κωδικό χώρας, πακέτο Επιχείρηση και πάνω)", placeholder: "35799123456" },
      footer: {
        type: "object",
        label: "Υποσέλιδο (όλες οι σελίδες)",
        collapsible: true,
        objectFields: {
          tagline: { type: "textarea", label: "Σύντομη περιγραφή" },
          address: { type: "textarea", label: "Διεύθυνση" },
          phone: { type: "text", label: "Τηλέφωνο" },
          email: { type: "text", label: "Email" },
          social: {
            type: "object",
            label: "Social media",
            objectFields: {
              instagram: { type: "text", label: "Instagram URL" },
              facebook: { type: "text", label: "Facebook URL" },
              tiktok: { type: "text", label: "TikTok URL" },
              linkedin: { type: "text", label: "LinkedIn URL" },
              youtube: { type: "text", label: "YouTube URL" },
            },
          },
        },
      },
    },
    render: ({ children, puck, title, description, ...theme }) => {
      void title;
      void description;
      return (
        <SiteLayout theme={normalizeTheme(theme as Partial<SiteTheme>)} meta={meta(puck)}>
          {children}
        </SiteLayout>
      );
    },
  },
};

/**
 * Every block with a section background also gets simple colour choices: background swatches (incl. your own
 * colour) and text colour. The custom colour pickers only show when "your own colour" is picked.
 */
for (const component of Object.values(puckConfig.components) as Array<Record<string, any>>) {
  const fields = component.fields as Record<string, unknown> | undefined;
  if (!fields || !("background" in fields)) continue;
  // Colours first in the panel, so they are easy to find without scrolling past the content fields.
  const ordered: Record<string, unknown> = {
    background: fields.background,
    customBg: customBgField,
    textColor: textColorField,
    customText: customTextField,
  };
  for (const [key, field] of Object.entries(fields)) if (key !== "background") ordered[key] = field;
  component.fields = ordered;
  component.defaultProps = { textColor: "auto", ...component.defaultProps };
  const render = component.render;
  component.render = (props: SectionStyleProps & Record<string, unknown>) => (
    <SectionStyle background={props.background} textColor={props.textColor} customBg={props.customBg} customText={props.customText}>
      {render(props)}
    </SectionStyle>
  );
  // Start from the fields Puck passes in: in the English or Russian editor they carry the translated labels.
  component.resolveFields = (data: { props: SectionStyleProps }, params?: { fields?: Record<string, unknown> }) => {
    const out: Record<string, unknown> = { ...(params?.fields ?? ordered) };
    if (data.props.background !== "custom") delete out.customBg;
    if (data.props.textColor !== "custom") delete out.customText;
    return out;
  };
}

const THEME_KEYS: (keyof SiteTheme)[] = [
  "siteName", "language", "secondLanguage", "announcement", "whatsapp", "logoUrl", "brand", "accent", "mode", "headingFont", "bodyFont", "radius", "header", "footer",
];

/** Puts the site theme into a page's root props so the editor can show and edit it. */
export function withTheme(data: Data, theme: SiteTheme, title: string): SiteData {
  const rootProps = (data.root?.props ?? {}) as Partial<RootProps>;
  return {
    ...(data as SiteData),
    content: (data.content ?? []) as SiteData["content"],
    root: {
      ...data.root,
      props: {
        ...rootProps,
        title: rootProps.title || title,
        description: rootProps.description ?? "",
        ...theme,
      } as RootProps,
    },
  };
}

/** Splits editor data back into page data (without theme) and the site theme. */
export function splitTheme(data: Data): { page: Data; theme: SiteTheme } {
  const props = { ...(data.root?.props ?? {}) } as Record<string, unknown>;
  const theme: Record<string, unknown> = {};
  for (const key of THEME_KEYS) {
    theme[key] = props[key];
    delete props[key];
  }
  return {
    page: { ...data, root: { ...data.root, props } },
    theme: normalizeTheme(theme as Partial<SiteTheme>),
  };
}

/** Whether the page opens with an image hero (lets a transparent header overlay it). */
export function startsWithImageHero(data: Data) {
  const first = data.content?.[0];
  return first?.type === "Hero" && (first.props?.variant ?? "image") === "image";
}
