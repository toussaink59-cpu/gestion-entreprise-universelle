import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { localePath, type Locale } from "@/i18n/locale";

type IconName = "customers" | "finance" | "operations" | "company" | "overview";

type Feature = {
  icon: IconName;
  title: string;
  description: string;
  items: string[];
};

type Step = {
  title: string;
  description: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

type LandingCopy = {
  header: {
    features: string;
    multiCompany: string;
    faq: string;
    language: string;
    login: string;
    signup: string;
    signupShort: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primary: string;
    secondary: string;
    note: string;
  };
  preview: {
    label: string;
    title: string;
    overview: string;
    modules: string[];
    groups: Array<{
      title: string;
      items: string;
      icon: IconName;
    }>;
    caption: string;
  };
  features: {
    eyebrow: string;
    title: string;
    description: string;
    groups: Feature[];
    note: string;
  };
  multi: {
    eyebrow: string;
    title: string;
    description: string;
    points: string[];
  };
  steps: {
    eyebrow: string;
    title: string;
    items: Step[];
  };
  faq: {
    eyebrow: string;
    title: string;
    items: FaqItem[];
  };
  closing: {
    title: string;
    description: string;
    primary: string;
    secondary: string;
  };
  footer: {
    tagline: string;
    login: string;
    signup: string;
  };
};

const translations: Record<Locale, LandingCopy> = {
  fr: {
    header: {
      features: "Fonctionnalités",
      multiCompany: "Multi-entreprises",
      faq: "Questions fréquentes",
      language: "Choisir la langue",
      login: "Connexion",
      signup: "Créer un compte",
      signupShort: "S'inscrire",
    },
    hero: {
      eyebrow: "Un espace de gestion pour votre entreprise",
      title: "Votre entreprise avance. Votre gestion aussi.",
      description:
        "Retrouvez vos clients, vos fournisseurs, vos devis, vos factures, vos dépenses et vos projets dans un même espace. Vous gardez vos informations à portée de main.",
      primary: "Créer mon compte",
      secondary: "Découvrir les fonctionnalités",
      note: "L’essai gratuit et les abonnements en ligne ne sont pas encore disponibles.",
    },
    preview: {
      label: "VOTRE ESPACE DE TRAVAIL",
      title: "Votre activité, en un seul endroit",
      overview: "Vue d'ensemble",
      modules: [
        "Clients",
        "Fournisseurs",
        "Devis",
        "Factures",
        "Dépenses",
        "Projets",
        "Équipe",
      ],
      groups: [
        {
          title: "Gestion commerciale",
          items: "Clients · Fournisseurs · Devis",
          icon: "customers",
        },
        {
          title: "Finances",
          items: "Factures · Dépenses",
          icon: "finance",
        },
        {
          title: "Organisation",
          items: "Projets · Équipe",
          icon: "operations",
        },
      ],
      caption: "Découvrez les outils disponibles dans PolyGest",
    },
    features: {
      eyebrow: "Ce que vous pouvez faire avec PolyGest",
      title: "Les bons outils pour suivre votre activité au quotidien.",
      description:
        "Retrouvez les informations de vos clients, préparez vos devis, suivez vos factures et vos dépenses. Tout est organisé dans votre espace PolyGest.",
      groups: [
        {
          title: "Gestion commerciale",
          description:
            "Retrouvez les informations de vos clients et fournisseurs et gardez vos devis à portée de main.",
          icon: "customers",
          items: ["Clients", "Fournisseurs", "Devis"],
        },
        {
          title: "Suivi financier",
          description:
            "Lorsque ces modules sont activés, préparez des brouillons de factures et consignez des dépenses. Les factures ne sont ni émises ni numérotées; enregistrer une dépense ne déclenche ni paiement, ni calcul fiscal, ni écriture comptable.",
          icon: "finance",
          items: ["Factures", "Dépenses"],
        },
        {
          title: "Organisation",
          description:
            "Retrouvez vos projets et les membres de votre équipe dans le même espace.",
          icon: "operations",
          items: ["Projets", "Membres de l'équipe"],
        },
      ],
      note:
        "L'accès à certains modules peut dépendre de la configuration de votre espace et de l'activité de votre entreprise.",
    },
    multi: {
      eyebrow: "Gestion multi-entreprises",
      title: "Vous gérez plusieurs entreprises ? Retrouvez-les au même endroit.",
      description:
        "Retrouvez les entreprises associées à votre compte et passez de l'une à l'autre selon vos droits d'accès.",
      points: [
        "Retrouvez les entreprises associées à votre compte.",
        "Changez de contexte depuis le sélecteur d'entreprise.",
        "Travaillez dans le contexte de l'entreprise sélectionnée.",
      ],
    },
    steps: {
      eyebrow: "Premiers pas avec PolyGest",
      title: "Votre espace se prépare simplement.",
      items: [
        {
          title: "Créez votre compte",
          description:
            "Créez votre compte pour commencer à utiliser PolyGest.",
        },
        {
          title: "Renseignez votre entreprise",
          description:
            "Indiquez le nom de votre entreprise et son domaine d'activité pour préparer votre espace.",
        },
        {
          title: "Retrouvez vos outils",
          description:
            "Retrouvez les outils disponibles et organisez votre activité à votre rythme.",
        },
      ],
    },
    faq: {
      eyebrow: "Questions fréquentes",
      title: "Ce qu'il faut savoir sur PolyGest.",
      items: [
        {
          question: "À qui s'adresse PolyGest ?",
          answer:
            "PolyGest s'adresse aux entrepreneurs et aux petites et moyennes entreprises qui souhaitent organiser plusieurs aspects de leur gestion dans un même outil.",
        },
        {
          question: "Quels modules sont disponibles ?",
          answer:
            "L'application comprend notamment la gestion des clients, des fournisseurs, des devis, des factures, des dépenses, des projets et des membres. L'accès à certains modules dépend de la configuration de votre espace.",
        },
        {
          question: "Puis-je gérer plusieurs entreprises ?",
          answer:
            "Oui. Un compte peut être associé à plusieurs entreprises. Le sélecteur d'entreprise permet de passer de l'une à l'autre selon vos droits d'accès.",
        },
        {
          question: "PolyGest est-il disponible en anglais ?",
          answer:
            "Oui. Une interface en français et en anglais est disponible. Vous pouvez changer la langue depuis le sélecteur prévu à cet effet.",
        },
        {
          question: "PolyGest permet-il de créer des factures légalement certifiées ?",
          answer:
            "Pas actuellement. Le module de facturation permet de préparer des brouillons, mais ils ne sont ni numérotés ni transmis et ne constituent pas des factures légalement utilisables. La facturation certifiée et la conformité fiscale ne sont pas encore disponibles.",
        },
        {
          question: "Puis-je utiliser un essai gratuit ou souscrire en ligne ?",
          answer:
            "Pas encore. L’essai gratuit et les abonnements en ligne ne sont pas disponibles. Les tarifs et les modalités ne sont pas publiés et aucune date de lancement n’est annoncée.",
        },
      ],
    },
    closing: {
      title: "Envie de découvrir PolyGest ?",
      description:
        "Créez votre compte et préparez votre espace de travail.",
      primary: "Créer mon compte",
      secondary: "J'ai déjà un compte",
    },
    footer: {
      tagline: "Les outils du quotidien pour suivre votre entreprise.",
      login: "Connexion",
      signup: "Créer un compte",
    },
  },

  en: {
    header: {
      features: "Features",
      multiCompany: "Multiple companies",
      faq: "Frequently asked questions",
      language: "Choose language",
      login: "Sign in",
      signup: "Create an account",
      signupShort: "Sign up",
    },
    hero: {
      eyebrow: "A workspace for your business",
      title: "A clearer way to manage your business.",
      description:
        "Keep customer and supplier details, quotes, invoices, expenses and projects together in one workspace.",
      primary: "Create my account",
      secondary: "Explore the features",
      note: "Free trials and online subscriptions are not available yet.",
    },
    preview: {
      label: "YOUR WORKSPACE",
      title: "A clearer view of your business",
      overview: "Overview",
      modules: [
        "Customers",
        "Suppliers",
        "Quotes",
        "Invoices",
        "Expenses",
        "Projects",
        "Team",
      ],
      groups: [
        {
          title: "Sales management",
          items: "Customers · Suppliers · Quotes",
          icon: "customers",
        },
        {
          title: "Finance",
          items: "Invoices · Expenses",
          icon: "finance",
        },
        {
          title: "Organization",
          items: "Projects · Team",
          icon: "operations",
        },
      ],
      caption: "Explore the tools available in PolyGest",
    },
    features: {
      eyebrow: "Features",
      title: "The tools you need to keep your business moving.",
      description:
        "Keep customer details, prepare quotes, follow your invoices and track expenses from one organized workspace.",
      groups: [
        {
          title: "Sales management",
          description:
            "Find customer and supplier details easily and keep your quotes close at hand.",
          icon: "customers",
          items: ["Customers", "Suppliers", "Quotes"],
        },
        {
          title: "Financial tracking",
          description:
            "When enabled, prepare invoice drafts and record expenses. Invoices are not issued or numbered; saving an expense does not make a payment, calculate tax, or create an accounting entry.",
          icon: "finance",
          items: ["Invoices", "Expenses"],
        },
        {
          title: "Organization",
          description:
            "Find your projects and team information in one place.",
          icon: "operations",
          items: ["Projects", "Team members"],
        },
      ],
      note:
        "Access to some modules may depend on your workspace configuration and your company's business activity.",
    },
    multi: {
      eyebrow: "Multi-company management",
      title: "Working with several companies? Keep them all in one place.",
      description:
        "Find the companies linked to your account and switch between them according to your access permissions.",
      points: [
        "Find the companies associated with your account.",
        "Switch context using the company selector.",
        "Work in the context of the selected company.",
      ],
    },
    steps: {
      eyebrow: "Getting started with PolyGest",
      title: "Setting up your workspace is straightforward.",
      items: [
        {
          title: "Create your account",
          description:
            "Create your account to get started with PolyGest.",
        },
        {
          title: "Add your company details",
          description:
            "Enter your company name and business activity to prepare your workspace.",
        },
        {
          title: "Find your tools",
          description:
            "Explore the tools available to you and organize your work at your own pace.",
        },
      ],
    },
    faq: {
      eyebrow: "Frequently asked questions",
      title: "What you should know about PolyGest.",
      items: [
        {
          question: "Who is PolyGest for?",
          answer:
            "PolyGest is designed for entrepreneurs and small and medium-sized businesses that want to organize several aspects of business management in one tool.",
        },
        {
          question: "Which modules are available?",
          answer:
            "The application includes customer, supplier, quote, invoice, expense, project and team management. Access to some modules depends on your workspace configuration.",
        },
        {
          question: "Can I manage multiple companies?",
          answer:
            "Yes. One account can be associated with multiple companies. The company selector lets you switch between them according to your access permissions.",
        },
        {
          question: "Is PolyGest available in French?",
          answer:
            "Yes. The interface is available in French and English. You can change the language using the language selector.",
        },
        {
          question: "Can PolyGest issue legally certified invoices?",
          answer:
            "Not currently. The invoicing module allows you to prepare drafts, but they are not numbered or transmitted and are not legally usable invoices. Certified invoicing and tax compliance are not yet available.",
        },
        {
          question: "Can I start a free trial or subscribe online?",
          answer:
            "Not yet. Free trials and online subscriptions are not available. Pricing and terms have not been published, and no launch date has been announced.",
        },
      ],
    },
    closing: {
      title: "Ready to discover PolyGest?",
      description:
        "Create your account and get your workspace ready.",
      primary: "Create my account",
      secondary: "I already have an account",
    },
    footer: {
      tagline: "Everyday tools to help you keep track of your business.",
      login: "Sign in",
      signup: "Create an account",
    },
  },
};

function FeatureIcon({
  name,
  className = "size-6",
}: {
  name: IconName;
  className?: string;
}) {
  let artwork: ReactNode;

  switch (name) {
    case "customers":
      artwork = (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      );
      break;

    case "finance":
      artwork = (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="M2.5 10h19M16 15h2M6 5V3.5h12V5" />
        </>
      );
      break;

    case "operations":
      artwork = (
        <>
          <rect x="3" y="7" width="18" height="14" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
        </>
      );
      break;

    case "company":
      artwork = (
        <>
          <rect x="4" y="3" width="16" height="18" rx="1.5" />
          <path d="M9 7h2M14 7h1M9 11h2M14 11h1M10 21v-5h4v5" />
        </>
      );
      break;

    case "overview":
      artwork = (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="10" width="8" height="11" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </>
      );
      break;
  }

  return (
    <svg aria-hidden="true" className={className} width={24} height={24} viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {artwork}
    </svg>
  );
}

export function PublicHomePage({ locale }: { locale: Locale }) {
  const copy = translations[locale];
  const loginHref = localePath(locale, "/login");
  const signupHref = localePath(locale, "/register");
  const homeHref = locale === "en" ? "/en" : "/";

  return (
    <main className="min-h-screen bg-white text-[var(--pg-text)]">
      <header className="sticky top-0 z-30 border-b border-[var(--pg-border)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3">
          <Link href={homeHref} aria-label="PolyGest" className="shrink-0">
            <BrandLogo
              size={32}
              className="text-xl font-extrabold tracking-tight text-[var(--pg-accent)]"
            />
          </Link>

          <nav
            aria-label={locale === "fr" ? "Navigation principale" : "Main navigation"}
            className="order-3 flex w-full items-center gap-x-6 overflow-x-auto border-t border-[var(--pg-border)] pt-2 text-sm font-medium text-[var(--pg-text-muted)] sm:order-none sm:w-auto sm:border-0 sm:pt-0"
          >
            <a href="#fonctionnalites" className="whitespace-nowrap hover:text-[var(--pg-accent)]">
              {copy.header.features}
            </a>
            <a href="#multi-entreprises" className="whitespace-nowrap hover:text-[var(--pg-accent)]">
              {copy.header.multiCompany}
            </a>
            <a href="#faq" className="whitespace-nowrap hover:text-[var(--pg-accent)]">
              FAQ
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <LocaleSwitcher
              locale={locale}
              href="/"
              label={copy.header.language}
            />

            <Link
              href={loginHref}
              className="hidden min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-[var(--pg-accent)] transition hover:bg-[var(--pg-surface-subtle)] md:inline-flex"
            >
              {copy.header.login}
            </Link>

            <Link
              href={signupHref}
              className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--pg-accent)] px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--pg-accent-hover)] sm:min-h-11 sm:px-4"
            >
              <span className="sm:hidden">{copy.header.signupShort}</span>
              <span className="hidden sm:inline">{copy.header.signup}</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[var(--pg-canvas)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-[26rem] rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(255, 114, 0, 0.10)" }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--pg-border)] bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--pg-accent)]">
              <span className="size-2 rounded-full bg-[var(--pg-accent)]" />
              {copy.hero.eyebrow}
            </p>

            <h1 className="max-w-2xl text-4xl font-bold leading-[1.12] tracking-tight text-[var(--pg-accent)] sm:text-5xl lg:text-[3.5rem]">
              {copy.hero.title}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[var(--pg-text-muted)] sm:text-lg">
              {copy.hero.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={signupHref}
                className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--pg-accent)] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[var(--pg-accent-hover)]"
              >
                {copy.hero.primary}
                <span aria-hidden="true" className="ml-3 text-lg">→</span>
              </Link>

              <a
                href="#fonctionnalites"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--pg-border)] bg-white px-6 py-3 text-sm font-semibold text-[var(--pg-accent)] transition hover:border-[var(--pg-accent)]"
              >
                {copy.hero.secondary}
              </a>
            </div>

            <p className="mt-5 text-sm text-[var(--pg-text-muted)]">
              {copy.hero.note}
            </p>
          </div>

          <div
            role="img"
            aria-label={copy.preview.title}
            className="relative mx-auto w-full max-w-xl lg:ml-auto"
          >
            <div className="absolute -inset-3 -rotate-2 rounded-[2rem] bg-[#e8edf7]" />

            <div className="relative overflow-hidden rounded-2xl border border-[var(--pg-border)] bg-white shadow-2xl shadow-[#0f2a6b]/10">
              <div className="flex items-center gap-3 border-b border-[var(--pg-border)] px-4 py-4 sm:px-5">
                <div className="flex shrink-0 gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-[#f3a18c]" />
                  <span className="size-2.5 rounded-full bg-[#f2d078]" />
                  <span className="size-2.5 rounded-full bg-[#8ac6a1]" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[10px] font-bold tracking-[0.14em] text-[var(--pg-text-muted)]">
                    {copy.preview.label}
                  </p>
                  <p className="truncate text-sm font-semibold text-[var(--pg-accent)]">
                    {copy.preview.title}
                  </p>
                </div>

                <span className="ml-auto hidden rounded-full bg-[#fff2e8] px-3 py-1 text-[10px] font-semibold text-[#a64a00] sm:inline-flex">
                  PolyGest
                </span>
              </div>

              <div className="grid grid-cols-[104px_minmax(0,1fr)] sm:grid-cols-[155px_minmax(0,1fr)]">
                <aside className="border-r border-[var(--pg-border)] bg-[#f8f9fc] p-2.5 sm:p-4">
                  <div className="mb-4 flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-lg bg-[var(--pg-accent)] text-white">
                      <FeatureIcon name="overview" className="size-4" />
                    </span>
                    <span className="hidden text-xs font-bold text-[var(--pg-accent)] sm:inline">
                      PolyGest
                    </span>
                  </div>

                  <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-[var(--pg-text-muted)] sm:text-[10px]">
                    {copy.preview.overview}
                  </p>

                  <ul className="space-y-1.5">
                    {copy.preview.modules.map((module, index) => (
                      <li
                        key={module}
                        className={`truncate rounded-md px-2 py-2 text-[10px] sm:text-xs ${
                          index === 0
                            ? "bg-[#e9eef9] font-semibold text-[var(--pg-accent)]"
                            : "text-[var(--pg-text-muted)]"
                        }`}
                      >
                        {module}
                      </li>
                    ))}
                  </ul>
                </aside>

                <div className="min-w-0 p-3 sm:p-5">
                  <p className="text-xs font-semibold text-[var(--pg-text-muted)]">
                    {copy.preview.title}
                  </p>

                  <div className="mt-3 grid gap-2 sm:mt-5 sm:gap-3">
                    {copy.preview.groups.map((group) => (
                      <div
                        key={group.title}
                        className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--pg-border)] bg-white p-2.5 sm:gap-4 sm:p-4"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#eef2fa] text-[var(--pg-accent)] sm:size-11">
                          <FeatureIcon name={group.icon} className="size-5 sm:size-6" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[var(--pg-text)] sm:text-sm">
                            {group.title}
                          </p>
                          <p className="mt-1 text-[10px] leading-4 text-[var(--pg-text-muted)] sm:text-xs">
                            {group.items}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 rounded-xl bg-[#fff5ed] p-3 sm:mt-4 sm:p-4">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-[var(--pg-accent)]" />
                      <p className="text-[10px] font-semibold text-[#81400d] sm:text-xs">
                        {locale === "fr"
                          ? "Un espace adapté à votre entreprise"
                          : "A workspace suited to your company"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-3 text-center text-xs text-[var(--pg-text-muted)]">
              {copy.preview.caption}
            </p>
          </div>
        </div>
      </section>

      <section id="fonctionnalites" className="scroll-mt-24 px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--pg-accent)]">
              {copy.features.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--pg-accent)] sm:text-4xl">
              {copy.features.title}
            </h2>

            <p className="mt-5 text-base leading-7 text-[var(--pg-text-muted)]">
              {copy.features.description}
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {copy.features.groups.map((group) => (
              <article
                key={group.title}
                className="rounded-2xl border border-[var(--pg-border)] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="grid size-12 place-items-center rounded-xl bg-[#eef2fa] text-[var(--pg-accent)]">
                  <FeatureIcon name={group.icon} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[var(--pg-accent)]">
                  {group.title}
                </h3>

                <p className="mt-3 min-h-[4.5rem] text-sm leading-7 text-[var(--pg-text-muted)]">
                  {group.description}
                </p>

                <ul className="mt-5 space-y-3 border-t border-[var(--pg-border)] pt-5">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm font-semibold text-[var(--pg-text)]"
                    >
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#fff1e6] text-xs font-bold text-[#b45309]">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className="mx-auto mt-7 max-w-3xl text-center text-xs leading-6 text-[var(--pg-text-muted)]">
            {copy.features.note}
          </p>
        </div>
      </section>

      <section
        id="multi-entreprises"
        className="scroll-mt-24 bg-[var(--pg-accent)] px-5 py-20 text-white sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_0.85fr]">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ffb47c]">
              {copy.multi.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {copy.multi.title}
            </h2>

            <p className="mt-5 text-base leading-8 text-white/80">
              {copy.multi.description}
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-[#ffb47c]">
                <FeatureIcon name="company" />
              </span>
              <p className="font-semibold">
                {locale === "fr" ? "Votre contexte de travail" : "Your workspace context"}
              </p>
            </div>

            <ul className="space-y-5">
              {copy.multi.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-white/90">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#ff7200] text-xs font-bold text-white">
                    ✓
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[var(--pg-canvas)] px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--pg-accent)]">
              {copy.steps.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--pg-accent)] sm:text-4xl">
              {copy.steps.title}
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {copy.steps.items.map((step) => (
              <article key={step.title} className="border-t-2 border-[var(--pg-border)] pt-6">
<h3 className="mt-4 text-xl font-bold text-[var(--pg-accent)]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[var(--pg-text-muted)]">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--pg-accent)]">
              {copy.faq.eyebrow}
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--pg-accent)] sm:text-4xl">
              {copy.faq.title}
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[var(--pg-border)] border-y border-[var(--pg-border)]">
            {copy.faq.items.map((item) => (
              <details key={item.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-semibold text-[var(--pg-accent)]">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-2xl font-normal text-[var(--pg-accent)] transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>

                <p className="max-w-2xl pr-8 pt-4 text-sm leading-7 text-[var(--pg-text-muted)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:pb-24">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#f1f4fa] px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight text-[var(--pg-accent)] sm:text-4xl">
            {copy.closing.title}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[var(--pg-text-muted)]">
            {copy.closing.description}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={signupHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--pg-accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--pg-accent-hover)]"
            >
              {copy.closing.primary}
              <span aria-hidden="true" className="ml-3 text-lg">→</span>
            </Link>

            <Link
              href={loginHref}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--pg-border)] bg-white px-6 py-3 text-sm font-semibold text-[var(--pg-accent)] transition hover:border-[var(--pg-accent)]"
            >
              {copy.closing.secondary}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--pg-border)] bg-white px-5 py-9">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href={homeHref} aria-label="PolyGest">
              <BrandLogo
                size={28}
                className="text-lg font-extrabold tracking-tight text-[var(--pg-accent)]"
              />
            </Link>

            <p className="mt-2 max-w-md text-xs leading-6 text-[var(--pg-text-muted)]">
              {copy.footer.tagline}
            </p>
          </div>

          <nav
            aria-label={locale === "fr" ? "Liens de pied de page" : "Footer links"}
            className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[var(--pg-text-muted)]"
          >
            <Link href={loginHref} className="hover:text-[var(--pg-accent)]">
              {copy.footer.login}
            </Link>

            <Link href={signupHref} className="hover:text-[var(--pg-accent)]">
              {copy.footer.signup}
            </Link>

            <a href="#fonctionnalites" className="hover:text-[var(--pg-accent)]">
              {copy.header.features}
            </a>

            <a href="#faq" className="hover:text-[var(--pg-accent)]">
              FAQ
            </a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
