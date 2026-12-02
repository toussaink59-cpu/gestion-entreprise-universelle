import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { absoluteSiteUrl, SITE_NAME } from "@/lib/seo/site";

type Locale = "fr" | "en";

type HomeCopy = {
  metadataDescription: string;
  navFeatures: string;
  navAudience: string;
  navSecurity: string;
  navFaq: string;
  login: string;
  register: string;
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  heroNote: string;
  summaryTitle: string;
  summaryItems: string[];
  featureTitle: string;
  featureIntro: string;
  features: { title: string; description: string }[];
  audienceTitle: string;
  audienceIntro: string;
  audiences: string[];
  securityTitle: string;
  securityIntro: string;
  securityDetails: string;
  faqTitle: string;
  faqs: { question: string; answer: string }[];
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
  footer: string;
};

const content: Record<Locale, HomeCopy> = {
  fr: {
    metadataDescription:
      "PolyGest aide les entrepreneurs et PME à organiser plusieurs entreprises, leurs clients, fournisseurs, devis commerciaux et accès d’équipe.",
    navFeatures: "Fonctionnalités",
    navAudience: "Pour qui",
    navSecurity: "Sécurité",
    navFaq: "Questions",
    login: "Se connecter",
    register: "Créer un compte",
    heroEyebrow: "Plateforme de gestion d’entreprise",
    heroTitle:
      "Le logiciel de gestion d’entreprise pour avancer avec clarté.",
    heroLead:
      "PolyGest réunit dans un espace de travail unique les informations de vos entreprises, vos clients et fournisseurs, vos devis commerciaux et les accès de votre équipe.",
    heroNote:
      "Une plateforme web disponible en français et en anglais, conçue pour les entrepreneurs et les PME.",
    summaryTitle: "L’essentiel pour structurer votre gestion",
    summaryItems: [
      "Plusieurs entreprises dans un même espace",
      "Répertoires de clients et fournisseurs",
      "Préparation et suivi des devis commerciaux",
      "Invitations et rôles pour les collaborateurs",
    ],
    featureTitle: "Une gestion organisée autour de votre activité",
    featureIntro:
      "Commencez par structurer les informations et les relations professionnelles essentielles à votre entreprise.",
    features: [
      {
        title: "Gestion multi-entreprises",
        description:
          "Retrouvez plusieurs entreprises dans un même compte et gérez leurs espaces de travail sans mélanger leurs informations.",
      },
      {
        title: "Clients et fournisseurs",
        description:
          "Conservez vos répertoires de contacts, mettez à jour les fiches et archivez les contacts qui ne sont plus actifs.",
      },
      {
        title: "Devis commerciaux",
        description:
          "Préparez vos devis, suivez leur état et gérez les échanges commerciaux avec vos clients.",
      },
      {
        title: "Travail en équipe",
        description:
          "Invitez vos collaborateurs et attribuez des rôles afin d’encadrer les accès aux informations de chaque entreprise.",
      },
      {
        title: "Français et anglais",
        description:
          "Utilisez une interface disponible dans les deux langues, avec une architecture pensée pour évoluer sur plusieurs marchés.",
      },
    ],
    audienceTitle: "Pensé pour les entrepreneurs et les PME",
    audienceIntro:
      "PolyGest s’adresse aux organisations qui souhaitent mieux structurer leur gestion quotidienne :",
    audiences: [
      "Entrepreneurs et dirigeants",
      "Indépendants et petites entreprises",
      "Très petites entreprises et PME",
      "Responsables administratifs et équipes de gestion",
    ],
    securityTitle: "Les accès et les données de chaque entreprise sont encadrés",
    securityIntro:
      "La gestion multi-entreprises exige une séparation rigoureuse des informations.",
    securityDetails:
      "PolyGest s’appuie sur les appartenances aux entreprises, les rôles attribués, les contrôles côté serveur et les règles de sécurité de la base de données. L’accès aux informations ne dépend pas simplement de ce qui est affiché dans l’interface.",
    faqTitle: "Questions fréquentes",
    faqs: [
      {
        question: "Peut-on gérer plusieurs entreprises avec un seul compte ?",
        answer:
          "Oui. PolyGest permet de retrouver plusieurs entreprises dans un même compte, tout en conservant des espaces de données et des accès distincts.",
      },
      {
        question: "Peut-on travailler avec des collaborateurs ?",
        answer:
          "Oui. Les membres peuvent être invités dans une entreprise et recevoir des rôles adaptés à leurs autorisations.",
      },
      {
        question: "PolyGest est-il un logiciel de facturation certifiée ?",
        answer:
          "Non. Les devis sont des documents commerciaux. La facturation légale certifiée et la conformité fiscale ne sont pas annoncées comme disponibles actuellement. Les fonctionnalités sont publiées au fur et à mesure de leur validation.",
      },
      {
        question: "Faut-il installer un logiciel sur son ordinateur ?",
        answer:
          "Non. PolyGest est une plateforme web accessible depuis un navigateur compatible sur ordinateur, tablette ou smartphone.",
      },
      {
        question: "PolyGest est-il disponible en anglais ?",
        answer:
          "Oui. L’interface est disponible en français et en anglais.",
      },
    ],
    ctaTitle: "Organisez votre gestion avec PolyGest",
    ctaBody:
      "Découvrez la plateforme et commencez à structurer les informations de vos entreprises.",
    ctaButton: "Créer mon compte",
    footer:
      "Plateforme web de gestion d’entreprise pour entrepreneurs et PME.",
  },
  en: {
    metadataDescription:
      "PolyGest helps entrepreneurs and SMEs organize multiple businesses, customers, suppliers, commercial quotations and team access.",
    navFeatures: "Features",
    navAudience: "Who it is for",
    navSecurity: "Security",
    navFaq: "Questions",
    login: "Sign in",
    register: "Create an account",
    heroEyebrow: "Business management platform",
    heroTitle:
      "Business management software to help you work with clarity.",
    heroLead:
      "PolyGest brings your business information, customers and suppliers, commercial quotations and team access together in one workspace.",
    heroNote:
      "A web platform available in French and English, designed for entrepreneurs and SMEs.",
    summaryTitle: "The essentials for a more organized business",
    summaryItems: [
      "Multiple businesses in one account",
      "Customer and supplier directories",
      "Commercial quotation preparation and tracking",
      "Team invitations and role-based access",
    ],
    featureTitle: "Organized around the way your business works",
    featureIntro:
      "Start by structuring the business information and professional relationships that matter every day.",
    features: [
      {
        title: "Multi-business management",
        description:
          "Access several businesses from one account while keeping their workspaces and information separate.",
      },
      {
        title: "Customers and suppliers",
        description:
          "Maintain your contact directories, update records and archive contacts that are no longer active.",
      },
      {
        title: "Commercial quotations",
        description:
          "Prepare quotations, track their status and manage commercial exchanges with your customers.",
      },
      {
        title: "Team collaboration",
        description:
          "Invite colleagues and assign roles to manage access to each business's information.",
      },
      {
        title: "French and English",
        description:
          "Use an interface available in both languages, with an architecture designed to support multiple markets.",
      },
    ],
    audienceTitle: "Designed for entrepreneurs and SMEs",
    audienceIntro:
      "PolyGest is intended for organizations looking to structure their everyday management:",
    audiences: [
      "Entrepreneurs and business owners",
      "Self-employed professionals and small businesses",
      "Small and medium-sized enterprises",
      "Administrative managers and business teams",
    ],
    securityTitle: "Business data and access are carefully controlled",
    securityIntro:
      "Multi-business management requires clear separation of information.",
    securityDetails:
      "PolyGest relies on business membership, assigned roles, server-side checks and database security policies. Access to information does not depend only on what is displayed in the interface.",
    faqTitle: "Frequently asked questions",
    faqs: [
      {
        question: "Can I manage several businesses with one account?",
        answer:
          "Yes. PolyGest lets you access several businesses from one account while maintaining separate data spaces and access rights.",
      },
      {
        question: "Can I work with colleagues?",
        answer:
          "Yes. Members can be invited to a business and assigned roles that match their permissions.",
      },
      {
        question: "Is PolyGest certified invoicing software?",
        answer:
          "No. Quotations are commercial documents. Certified legal invoicing and tax compliance are not currently advertised as available. Features are released as they are validated.",
      },
      {
        question: "Do I need to install software on my computer?",
        answer:
          "No. PolyGest is a web platform accessible through a compatible browser on a computer, tablet or smartphone.",
      },
      {
        question: "Is PolyGest available in French?",
        answer:
          "Yes. The interface is available in both French and English.",
      },
    ],
    ctaTitle: "Bring structure to your business with PolyGest",
    ctaBody:
      "Explore the platform and start organizing your business information.",
    ctaButton: "Create my account",
    footer:
      "Business management web platform for entrepreneurs and SMEs.",
  },
};

export function PublicHome({ locale }: { locale: Locale }) {
  const t = content[locale];
  const registerUrl = locale === "en" ? "/en/register" : "/register";
  const loginUrl = locale === "en" ? "/en/login" : "/login";
  const homeUrl = absoluteSiteUrl(locale === "en" ? "/en" : "/");

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: t.metadataDescription,
    url: homeUrl,
  };

  const structuredDataJson = JSON.stringify(structuredData).replace(
    /</g,
    "\\u003c",
  );

  const navItems = [
    { href: "#features", label: t.navFeatures },
    { href: "#audience", label: t.navAudience },
    { href: "#security", label: t.navSecurity },
    { href: "#faq", label: t.navFaq },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredDataJson }}
      />

      <header className="border-b border-[var(--pg-border)] bg-[var(--pg-surface)]">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            href={locale === "en" ? "/en" : "/"}
            aria-label="PolyGest"
            className="rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)]"
          >
            <BrandLogo size={32} />
          </Link>

          <nav
            aria-label={locale === "en" ? "Main navigation" : "Navigation principale"}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hidden rounded-sm text-[var(--pg-text-muted)] underline-offset-4 hover:text-[var(--pg-text)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)] sm:inline"
              >
                {item.label}
              </a>
            ))}

            <Link
              href={locale === "en" ? "/" : "/en"}
              hrefLang={locale === "en" ? "fr" : "en"}
              aria-label={locale === "en" ? "Voir le site en français" : "View the website in English"}
              className="min-h-11 rounded-sm px-1 py-3 font-medium text-[var(--pg-text-muted)] underline-offset-4 hover:text-[var(--pg-text)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
            >
              {locale === "en" ? "FR" : "EN"}
            </Link>

            <Link
              href={loginUrl}
              className="min-h-11 rounded-md px-2 py-3 font-medium text-[var(--pg-accent)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
            >
              {t.login}
            </Link>

            <Link
              href={registerUrl}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--pg-accent)] px-4 py-2 font-medium text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
            >
              {t.register}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-[1.35fr_0.65fr] md:items-center md:py-28">
          <div>
            <p className="text-sm font-semibold text-[var(--pg-accent)]">
              {t.heroEyebrow}
            </p>

            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-[var(--pg-text)] sm:text-5xl">
              {t.heroTitle}
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--pg-text-muted)]">
              {t.heroLead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={registerUrl}
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-[var(--pg-accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
              >
                {t.register}
              </Link>

              <Link
                href="#features"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-[var(--pg-control-border)] bg-[var(--pg-surface)] px-5 py-3 text-sm font-semibold text-[var(--pg-text)] hover:bg-[var(--pg-surface-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
              >
                {t.navFeatures}
              </Link>
            </div>

            <p className="mt-6 max-w-xl text-sm leading-6 text-[var(--pg-text-muted)]">
              {t.heroNote}
            </p>
          </div>

          <aside className="border-l-2 border-[var(--pg-brand)] pl-6 md:ml-4">
            <h2 className="text-lg font-semibold text-[var(--pg-text)]">
              {t.summaryTitle}
            </h2>

            <ul className="mt-5 space-y-4">
              {t.summaryItems.map((item) => (
                <li
                  key={item}
                  className="border-b border-[var(--pg-border)] pb-4 text-sm leading-6 text-[var(--pg-text-muted)] last:border-b-0"
                >
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section
          id="features"
          className="border-y border-[var(--pg-border)] bg-[var(--pg-surface)]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-[var(--pg-text)]">
              {t.featureTitle}
            </h2>

            <p className="mt-4 max-w-2xl leading-7 text-[var(--pg-text-muted)]">
              {t.featureIntro}
            </p>

            <div className="mt-10 divide-y divide-[var(--pg-border)]">
              {t.features.map((feature, index) => (
                <article
                  key={feature.title}
                  className="grid gap-2 py-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12"
                >
                  <h3 className="text-lg font-semibold text-[var(--pg-text)]">
                    <span className="mr-3 font-mono text-sm font-normal text-[var(--pg-text-muted)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {feature.title}
                  </h3>

                  <p className="max-w-2xl leading-7 text-[var(--pg-text-muted)]">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="audience"
          className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-2"
        >
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--pg-text)]">
              {t.audienceTitle}
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-[var(--pg-text-muted)]">
              {t.audienceIntro}
            </p>
          </div>

          <ul className="divide-y divide-[var(--pg-border)]">
            {t.audiences.map((audience) => (
              <li key={audience} className="py-4 text-base text-[var(--pg-text)]">
                {audience}
              </li>
            ))}
          </ul>
        </section>

        <section
          id="security"
          className="border-y border-[var(--pg-border)] bg-[var(--pg-surface)]"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-[var(--pg-text)]">
              {t.securityTitle}
            </h2>

            <p className="mt-5 max-w-3xl text-lg leading-8 text-[var(--pg-text-muted)]">
              {t.securityIntro}
            </p>

            <p className="mt-4 max-w-3xl leading-7 text-[var(--pg-text-muted)]">
              {t.securityDetails}
            </p>
          </div>
        </section>

        <section
          id="faq"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20"
        >
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--pg-text)]">
            {t.faqTitle}
          </h2>

          <div className="mt-8 divide-y divide-[var(--pg-border)] border-y border-[var(--pg-border)]">
            {t.faqs.map((faq) => (
              <details key={faq.question} className="py-5">
                <summary className="cursor-pointer py-1 font-semibold text-[var(--pg-text)] marker:text-[var(--pg-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pg-focus)]">
                  {faq.question}
                </summary>

                <p className="max-w-3xl pb-2 pt-4 leading-7 text-[var(--pg-text-muted)]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--pg-border)] bg-[var(--pg-surface)]">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-16 sm:px-8 sm:py-20 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--pg-text)]">
                {t.ctaTitle}
              </h2>

              <p className="mt-3 max-w-2xl leading-7 text-[var(--pg-text-muted)]">
                {t.ctaBody}
              </p>
            </div>

            <Link
              href={registerUrl}
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-md bg-[var(--pg-accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--pg-accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-focus)]"
            >
              {t.ctaButton}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--pg-border)] bg-[var(--pg-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-[var(--pg-text-muted)] sm:px-8 md:flex-row md:items-center md:justify-between">
          <BrandLogo size={26} />
          <p>{t.footer}</p>
        </div>
      </footer>
    </>
  );
}