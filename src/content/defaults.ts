/**
 * Default site content. It seeds the database on first run and is also the
 * fallback if the database is unreachable, so the public site never breaks.
 * Nothing here claims clients, partners, awards, funding, revenue or statistics.
 */

export const BRAND_LINE = "Ideas are only the beginning. We build what comes next.";

export type PageDefaults = {
  slug: string;
  title: string;
  heading: string;
  intro: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
};

export const PAGE_SLUGS = [
  "home",
  "about",
  "what-we-do",
  "ventures",
  "innovation",
  "leadership",
  "careers",
  "insights",
  "contact",
  "privacy-policy",
  "terms-and-conditions",
] as const;

export const DEFAULT_PAGES: PageDefaults[] = [
  {
    slug: "home",
    title: "Home",
    heading: "Ideas are only the beginning.",
    intro:
      "KAINOVATE is a technology-focused venture-building organisation that transforms ideas into thoughtfully designed and developed digital products.",
    body: "",
    seoTitle: "KAINOVATE — Venture building & digital product development",
    seoDescription:
      "KAINOVATE transforms ideas into thoughtfully designed and developed digital products — from ideation and design to development, deployment and venture building.",
  },
  {
    slug: "about",
    title: "About",
    heading: "A venture builder, organised around the product.",
    intro:
      "KAINOVATE is a technology-focused venture-building organisation. We take an idea from its first question to a working, deployed digital product — and keep refining it afterwards.",
    body: `## Who we are

KAINOVATE is a sole proprietorship. That is a deliberate shape: decisions about product, design and engineering are made close to the work, and the person accountable for a product is the person building it.

## What we do

We work across the whole life of a digital product — ideation and planning, UI/UX and product design, web and application development, backend architecture and integrations, testing and refinement, deployment and continuous improvement. We also build and develop our own digital ventures.

## How we think

- **Start with a problem worth solving.** A product without a clear problem is only an interface.
- **Plan before building.** A clear direction turns possibilities into a plan, and a plan makes every later decision cheaper.
- **Design is behaviour, not decoration.** We design how people experience technology.
- **Refine relentlessly.** Good products are built. Great products are refined.

## Our structure

KAINOVATE operates as a sole proprietorship. We do not publish client lists, partnerships or performance figures here, because we only state what we can stand behind.`,
    seoTitle: "About KAINOVATE — A technology-focused venture builder",
    seoDescription:
      "Learn how KAINOVATE, a sole proprietorship, approaches venture building and digital product development — from first idea to deployed product.",
  },
  {
    slug: "what-we-do",
    title: "What We Do",
    heading: "From first question to finished product.",
    intro:
      "Seven connected disciplines, practised as one continuous process — so nothing is lost between the idea and the product.",
    body: `## One process, not seven hand-offs

Every capability below feeds the next. Research informs the plan, the plan shapes the design, the design becomes software, the software is connected, tested and refined, and only then is it launched.

## Working with KAINOVATE

If you have an idea, a prototype that needs to become a product, or a system that needs to be connected and refined, start with a conversation on the contact page.`,
    seoTitle: "What We Do — Product design, development & ventures | KAINOVATE",
    seoDescription:
      "Product ideation, UI/UX design, web and application development, backend architecture, integrations, testing, deployment and venture building at KAINOVATE.",
  },
  {
    slug: "ventures",
    title: "Our Ventures",
    heading: "We don't stop at building products. We build what comes next.",
    intro:
      "Alongside product work, KAINOVATE builds and develops its own digital ventures. Each venture is shown with its honest current status.",
    body: "",
    seoTitle: "Our Ventures — KAINOVATE",
    seoDescription:
      "Digital ventures built and developed by KAINOVATE, including ANBIZO — a unified platform connecting service providers with customers, currently under development.",
  },
  {
    slug: "innovation",
    title: "Innovation",
    heading: "Innovation, practised quietly.",
    intro:
      "For us innovation is not a feature list. It is a habit: look closely, simplify, build carefully, and refine what is built.",
    body: `## Observation before invention

Meaningful products begin with something observed — a repeated frustration, a workaround, a gap between what people need and what exists. We spend time there first.

## Systems thinking

Individual systems work better when everything connects. We design the data, interfaces and integrations of a product as one architecture rather than a collection of features.

## Craft in the details

Typography, spacing, motion and performance are part of how a product works. We treat them as engineering concerns, not finishing touches.

## Refinement as a discipline

Testing, device checks, interface refinements and usability validation are planned into every build — not left to the end.

## Responsible technology

We favour restrained, accessible, performance-aware interfaces, privacy-aware analytics and clear data handling.`,
    seoTitle: "Innovation — How KAINOVATE approaches product building",
    seoDescription:
      "Observation, systems thinking, craft and refinement — the principles behind how KAINOVATE designs and builds digital products.",
  },
  {
    slug: "leadership",
    title: "Leadership",
    heading: "Led directly. Accountable personally.",
    intro:
      "KAINOVATE is a sole proprietorship. Direction, design and engineering decisions are made by its proprietor.",
    body: `## Proprietor-led

Because KAINOVATE is a sole proprietorship, there is no layer between a decision and the person responsible for it. Product direction, design standards and technical architecture are set and reviewed by the same hands.

## What that means for the work

- Clear accountability on every product and venture
- Short decision paths and honest scoping
- Craft maintained from first sketch to deployment

Profile details for the proprietor can be published here through the content management system.`,
    seoTitle: "Leadership — KAINOVATE",
    seoDescription: "KAINOVATE is a sole proprietorship led directly by its proprietor, keeping accountability clear on every product and venture.",
  },
  {
    slug: "careers",
    title: "Careers",
    heading: "Work on what comes next.",
    intro:
      "KAINOVATE is small by design. When we grow the team we look for people who care about craft, clarity and finishing things properly.",
    body: `## How we hire

Open positions are listed below when they exist. If nothing matches today, you are welcome to send a general application with your CV — it is read by a person and kept only for as long as needed.`,
    seoTitle: "Careers — Join KAINOVATE",
    seoDescription: "Open roles and general applications at KAINOVATE. Upload your CV securely and tell us how you would like to build what comes next.",
  },
  {
    slug: "insights",
    title: "Insights",
    heading: "Notes on building products well.",
    intro: "Short essays on product thinking, design, engineering and refinement.",
    body: "",
    seoTitle: "Insights — Product thinking, design & engineering | KAINOVATE",
    seoDescription: "Articles from KAINOVATE on product ideation, design, development, integration, testing and venture building.",
  },
  {
    slug: "contact",
    title: "Contact",
    heading: "Start with a conversation.",
    intro:
      "Tell us what you are thinking about — a product idea, a venture, a system that needs to connect. Every enquiry is read personally.",
    body: "",
    seoTitle: "Contact KAINOVATE",
    seoDescription: "Get in touch with KAINOVATE about a product idea, a venture or a development project.",
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    heading: "Privacy Policy",
    intro: "How KAINOVATE collects, uses and protects personal information.",
    body: `## 1. Who we are

KAINOVATE ("we", "us") is a sole proprietorship operating this website. This policy explains what personal information we collect through the website and how we handle it.

## 2. Information we collect

- **Contact enquiries:** your name, email address, optional company name, enquiry topic and message.
- **Job applications:** your name, email address, optional phone number, optional message and the CV file you upload.
- **Security data:** a one-way hashed form of your IP address, used only for rate limiting and spam prevention. We do not store your raw IP address with form submissions.
- **Administrator accounts:** staff members who manage the website have accounts with a hashed password and a session cookie.

## 3. Cookies and analytics

The public website does not set advertising or tracking cookies. A strictly necessary session cookie is used only for signed-in administrators. If privacy-friendly, cookieless analytics are enabled, they do not use cookies or collect personal data.

## 4. How we use information

We use the information you send to respond to your enquiry, assess your application, keep the website secure and prevent abuse. We do not sell personal information.

## 5. Retention

Enquiries and applications are kept only as long as needed to respond or to complete a hiring process, and are then deleted or archived. You can ask us to delete your information at any time.

## 6. Sharing

We do not share your information with third parties except service providers that host or operate the website on our behalf, or where the law requires it.

## 7. Security

Files are validated on upload and stored privately; CVs are only accessible to authorised staff. Passwords are hashed, access is role-based and traffic is encrypted in transit.

## 8. Your rights

Depending on where you live, you may have the right to access, correct, delete or restrict the use of your personal information. Contact us through the contact page to make a request.

## 9. Changes

We may update this policy. The current version is always published on this page.`,
    seoTitle: "Privacy Policy — KAINOVATE",
    seoDescription: "How KAINOVATE collects, uses and protects personal information submitted through this website.",
  },
  {
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    heading: "Terms and Conditions",
    intro: "The terms that apply when you use the KAINOVATE website.",
    body: `## 1. About these terms

By using this website you agree to these terms. The website is operated by KAINOVATE, a sole proprietorship.

## 2. Use of the website

You agree to use the website lawfully and not to attempt to disrupt it, gain unauthorised access, submit malicious files or send automated or abusive requests.

## 3. Information on this website

The content is provided for general information about KAINOVATE and its work. Ventures are described with their current status; a venture shown as "under development" has not been launched and its features may change.

## 4. Intellectual property

Unless stated otherwise, the content, design, code and 3D artwork of this website belong to KAINOVATE and may not be copied or reused without permission.

## 5. Enquiries and applications

Submitting an enquiry or application does not create a contract, an offer of work or an offer of employment. Any engagement will be agreed separately in writing.

## 6. Third-party links

The website may link to third-party sites. We are not responsible for their content or practices.

## 7. Limitation of liability

To the fullest extent permitted by law, KAINOVATE is not liable for indirect or consequential loss arising from the use of this website. Nothing in these terms limits liability that cannot be limited by law.

## 8. Changes

We may update these terms from time to time. Continued use of the website means you accept the updated terms.

## 9. Governing law

These terms are governed by the laws of the jurisdiction in which KAINOVATE is registered.`,
    seoTitle: "Terms and Conditions — KAINOVATE",
    seoDescription: "The terms and conditions that apply to your use of the KAINOVATE website.",
  },
];

export const DEFAULT_SERVICES = [
  {
    title: "Product ideation & planning",
    description:
      "Turning a raw idea into a defined product: problem framing, research, scope, feature prioritisation, user journeys and a development roadmap.",
  },
  {
    title: "UI/UX & product design",
    description:
      "Wireframes, design systems, typography, interface components and interactive prototypes, shaped around how people actually use technology.",
  },
  {
    title: "Web & application development",
    description:
      "Responsive websites and applications built with maintainable front-end code and a clear component architecture.",
  },
  {
    title: "Backend architecture & integrations",
    description:
      "Databases, APIs, authentication and third-party integrations designed so that individual systems work better together.",
  },
  {
    title: "Testing & refinement",
    description:
      "Structured testing across devices, bug identification, interface refinements, and performance and usability validation.",
  },
  {
    title: "Deployment & continuous improvement",
    description: "Production deployment, secure configuration and an ongoing cycle of measured improvement after launch.",
  },
  {
    title: "Venture building",
    description: "Building and developing digital ventures from first concept to a product ready for the world.",
  },
];

export const DEFAULT_VENTURES = [
  {
    slug: "anbizo",
    name: "ANBIZO",
    tagline: "A unified platform for services, hiring and work.",
    description:
      "ANBIZO is a unified digital platform connecting service providers with customers, simplifying service discovery, hiring, and work opportunities.",
    status: "in_development",
  },
];

export const DEFAULT_ARTICLES = [
  {
    slug: "a-problem-worth-solving",
    title: "A problem worth solving",
    excerpt: "Why every meaningful product begins with an observation rather than a feature list.",
    body: `Most products that struggle did not fail in development. They failed earlier — at the moment someone decided what to build.

## Start with what you can observe

A useful starting point is a repeated frustration: a workaround people have invented, a spreadsheet that has quietly become a system, a task that takes ten steps because no one has designed the eleventh.

## Write the problem down

If the problem cannot be described in two plain sentences, it is probably not understood yet. Notes, sketches and conversations are cheap; software is not.

## Let ideas converge

Early on there are many ideas. The work is to let them converge into one clear concept: who it is for, what it changes, and what it deliberately leaves out.`,
  },
  {
    slug: "from-wireframe-to-working-software",
    title: "From wireframe to working software",
    excerpt: "How a design becomes functionality without losing the intent behind it.",
    body: `A wireframe describes structure. A design system describes behaviour. Software has to honour both.

## Keep the system, not just the screens

When typography, spacing and components are defined once, they can be reused everywhere. The interface stays consistent and the code stays small.

## Build the interface and the logic together

A prototype shows how a product feels. The backend decides whether it works. Treating them as one piece of work avoids the gap where good designs go to die.

## Connect early

APIs, data models and authentication shape what the interface can do. Making those connections visible early removes surprises later.`,
  },
  {
    slug: "great-products-are-refined",
    title: "Great products are refined",
    excerpt: "Testing is not a phase at the end — it is how a product becomes good.",
    body: `Building a product gets you to version one. Refining it is what makes it worth using.

## Test on real devices

Layouts that look right on a large screen reveal their flaws on small ones. Device testing is the cheapest way to find them.

## Look for friction, not only bugs

A bug is something that is broken. Friction is something that is merely annoying — and it is usually the more important finding.

## Validate performance and usability

Speed, accessibility and clarity are product features. We plan time to measure and improve them before launch and after it.`,
  },
];
