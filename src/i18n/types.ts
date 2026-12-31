export type ToolKey =
  | 'home'
  | 'gif'
  | 'image'
  | 'bookmark'
  | 'mp3'
  | 'extension'
  | 'iphone'
  | 'android'
  | 'pc';

export interface ToolCopy {
  slug: string;
  tabLabel: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  subtitle: string;
  defaultFormat: 'auto' | 'mp4' | 'gif' | 'image' | 'mp3';
  howToTitle: string;
  steps: { title: string; description: string }[];
  faqs: { q: string; a: string }[];
  editorialTitle: string;
  editorialParagraphs: string[];
}

export interface SiteTranslations {
  brandName: string;
  tagline: string;
  nav: {
    tools: string;
    guides: string;
    extension: string;
    about: string;
    contact: string;
  };
  toolUi: {
    placeholder: string;
    pasteBtn: string;
    clearBtn: string;
    downloadBtn: string;
    processing: string;
    formatLabel: string;
    formats: {
      auto: string;
      mp4: string;
      gif: string;
      image: string;
      mp3: string;
    };
    invalidUrl: string;
    errorGeneric: string;
    nsfwBlocked: string;
    resultTitle: string;
    saveOption: string;
    copyrightNote: string;
    sampleHint: string;
  };
  featuresTitle: string;
  featuresSubtitle: string;
  features: { title: string; description: string; badge: string }[];
  faqTitle: string;
  guidesSectionTitle: string;
  guidesSectionSubtitle: string;
  readMore: string;
  footer: {
    description: string;
    toolsHeading: string;
    guidesHeading: string;
    legalHeading: string;
    languagesHeading: string;
    about: string;
    contact: string;
    privacy: string;
    terms: string;
    dmca: string;
    disclaimer: string;
    copyright: string;
  };
  tools: Record<ToolKey, ToolCopy>;
}
