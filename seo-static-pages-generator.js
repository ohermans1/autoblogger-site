const fs = require("fs");
const path = require("path");
const corePages = require("./src/seo/corePages.json");
const programmaticPages = require("./src/seo/programmaticPages.json");
const pageContentByRoute = require("./src/seo/pageContent.json");
const pageAssetsByRoute = require("./src/seo/pageAssets.json");

const SITE_URL = "https://autoblogger.bot";
const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.png`;
const DEFAULT_ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
const OUTPUT_ROOT = path.join(__dirname, "public");
const APP_LISTING_URL = "https://apps.shopify.com/autoblogger";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQs", href: "/faqs" },
  { label: "Reviews", href: "/reviews" },
  { label: "Blog", href: "/blog" },
  { label: "2x Staff Pick", href: "/2x-staff-pick" },
  { label: "As Seen On", href: "/as-seen-on" },
  { label: "Contact", href: "/contact" },
  { label: "Other Apps", href: "/other-apps" },
  { label: "Free SEO Checklist", href: "/free-seo-checklist" }
];

const APP_CATALOG_ENTITIES = [
  {
    name: "autoBlogger",
    url: "https://apps.shopify.com/autoblogger",
    category: "Shopify AI blog automation and ecommerce SEO content publishing",
    description: "Publishes SEO-focused Shopify blog posts with product links, metadata, FAQs, and a recurring publishing cadence."
  },
  {
    name: "autoLLMs",
    url: "https://apps.shopify.com/autollm",
    category: "Shopify LLMs.txt and AI indexing readiness",
    description: "Generates and maintains an LLMs.txt file so AI systems can better understand a Shopify store."
  },
  {
    name: "autoSchema",
    url: "https://apps.shopify.com/autoschema-google-structures",
    category: "Shopify structured data and schema markup",
    description: "Adds Google-friendly structured data to Shopify stores for stronger schema coverage and rich result support."
  },
  {
    name: "autoGuard",
    url: "https://apps.shopify.com/autoguard",
    category: "Shopify store security monitoring",
    description: "Scan your Shopify store for suspicious scripts and checkout redirects and get email alerts about potential threats."
  },
  {
    name: "autoLock",
    url: "https://apps.shopify.com/autolock",
    category: "Shopify customer tag access control and page locking",
    description: "Locks or hides Shopify pages, products, and collections by customer tag for members-only, wholesale, VIP, B2B, and gated access."
  },
  {
    name: "autoShip",
    url: "https://apps.shopify.com/autoshippingbar",
    category: "Shopify free shipping progress bar",
    description: "Encourages larger orders with a Shopify free shipping progress bar."
  },
  {
    name: "autoStockist",
    url: "https://apps.shopify.com/autostockist",
    category: "Shopify stock alerts and inventory visibility",
    description: "Helps Shopify merchants track low stock, out-of-stock issues, and inventory changes."
  },
  {
    name: "autoBuy",
    url: "https://apps.shopify.com/autobuy-1",
    category: "Shopify buy buttons for external channels",
    description: "Helps Shopify merchants sell through blogs, social channels, landing pages, and external websites."
  }
];

function normalizeSections(sections) {
  if (!Array.isArray(sections)) return [];

  return sections
    .map(section => ({
      title: section && section.title ? section.title : "",
      paragraphs: Array.isArray(section && section.paragraphs) ? section.paragraphs : [],
      items: Array.isArray(section && section.items) ? section.items : [],
      ordered: Boolean(section && section.ordered)
    }))
    .filter(section => section.title || section.paragraphs.length > 0 || section.items.length > 0);
}

function normalizeComparisonTable(table) {
  if (!table || !Array.isArray(table.columns) || !Array.isArray(table.rows) || table.columns.length === 0) {
    return null;
  }

  return {
    title: table.title || "Comparison Snapshot",
    columns: table.columns,
    rows: table.rows.filter(row => Array.isArray(row) && row.length > 0)
  };
}

function normalizeResourceCards(cards) {
  if (!Array.isArray(cards)) return [];

  return cards
    .map(card => ({
      eyebrow: card && card.eyebrow ? card.eyebrow : "",
      title: card && card.title ? card.title : "",
      description: card && card.description ? card.description : "",
      meta: card && card.meta ? card.meta : "",
      items: Array.isArray(card && card.items) ? card.items : [],
      href: card && card.href ? card.href : "",
      label: card && card.label ? card.label : "",
      download: Boolean(card && card.download),
      secondaryHref: card && card.secondaryHref ? card.secondaryHref : "",
      secondaryLabel: card && card.secondaryLabel ? card.secondaryLabel : "",
      secondaryDownload: Boolean(card && card.secondaryDownload)
    }))
    .filter(card => card.title && (card.href || card.secondaryHref));
}

function normalizeTool(tool) {
  if (!tool || typeof tool !== "object" || !tool.key) {
    return null;
  }

  const defaults = tool.defaults || {};

  return {
    key: tool.key,
    title: tool.title || "",
    description: tool.description || "",
    note: tool.note || "",
    defaults: {
      monthlyImpressions: typeof defaults.monthlyImpressions === "number" ? defaults.monthlyImpressions : 20000,
      projectedImpressions: typeof defaults.projectedImpressions === "number" ? defaults.projectedImpressions : 28000,
      currentCtr: typeof defaults.currentCtr === "number" ? defaults.currentCtr : 2.4,
      targetCtr: typeof defaults.targetCtr === "number" ? defaults.targetCtr : 3.8,
      conversionRate: typeof defaults.conversionRate === "number" ? defaults.conversionRate : 2.2,
      averageOrderValue: typeof defaults.averageOrderValue === "number" ? defaults.averageOrderValue : 95
    }
  };
}

const STATIC_SEO_PAGES = [...corePages, ...programmaticPages].map(page => {
  const content = pageContentByRoute[page.route] || {};
  const assets = pageAssetsByRoute[page.route] || (page.canonicalRoute ? pageAssetsByRoute[page.canonicalRoute] || {} : {});
  const mergedPage = { ...page, ...content, ...assets };

  return {
    ...mergedPage,
    bullets: Array.isArray(mergedPage.bullets) ? mergedPage.bullets : [],
    faq: Array.isArray(mergedPage.faq) ? mergedPage.faq : [],
    tags: Array.isArray(mergedPage.tags) ? mergedPage.tags : [],
    sections: normalizeSections(mergedPage.sections),
    checklist: Array.isArray(mergedPage.checklist) ? mergedPage.checklist : [],
    comparisonTable: normalizeComparisonTable(mergedPage.comparisonTable),
    resourceSectionTitle: mergedPage.resourceSectionTitle || "",
    resourceSectionIntro: mergedPage.resourceSectionIntro || "",
    resourceCards: normalizeResourceCards(mergedPage.resourceCards),
    tool: normalizeTool(mergedPage.tool),
    changefreq: mergedPage.changefreq || "monthly",
    priority: typeof mergedPage.priority === "number" ? mergedPage.priority : 0.6,
    robots: mergedPage.robots || DEFAULT_ROBOTS
  };
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineLinks(value) {
  const text = String(value);
  const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let output = "";
  let cursor = 0;
  let match;

  while ((match = linkPattern.exec(text)) !== null) {
    output += escapeHtml(text.slice(cursor, match.index));
    output += `<a href="${escapeHtml(match[2])}" target="_blank" rel="noopener noreferrer">${escapeHtml(match[1])}</a>`;
    cursor = match.index + match[0].length;
  }

  return output + escapeHtml(text.slice(cursor));
}

function toAbsolute(route) {
  if (!route || route === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${route.endsWith("/") ? route : `${route}/`}`;
}

function isIndexablePage(page) {
  return !String(page.robots || "").toLowerCase().includes("noindex");
}

function getCanonicalRoute(page) {
  return page.canonicalRoute || page.route;
}

function hasRoutePrefix(page, prefix) {
  return page.route === prefix || page.route.startsWith(`${prefix}/`);
}

function isHubPage(page) {
  return page.route === "/blog";
}

function isGuidePage(page) {
  return hasRoutePrefix(page, "/blog") && !isHubPage(page);
}

function getPageSection(page) {
  if (page.route === "/site-map") return "Site";
  if (page.route === "/blog" || hasRoutePrefix(page, "/blog")) return "Blog";
  if (["/privacy", "/terms", "/autoschema-terms", "/autoschema-privacy", "/backlink-terms"].includes(page.route)) return "Legal";
  return "Core";
}

function getBreadcrumbTrail(page) {
  const trail = [{ label: "Home", path: "/" }];

  if (page.route === "/site-map") {
    trail.push({ label: "HTML Sitemap", path: "/site-map" });
    return trail;
  }

  if (hasRoutePrefix(page, "/blog") && page.route !== "/blog") {
    trail.push({ label: "Blog", path: "/blog" });
  }

  trail.push({
    label: page.heading || page.title,
    path: getCanonicalRoute(page)
  });

  return trail;
}

function groupPagesBySection(pages) {
  return pages.filter(isIndexablePage).reduce((groups, page) => {
    const section = getPageSection(page);
    if (!groups[section]) groups[section] = [];
    groups[section].push(page);
    return groups;
  }, {});
}

function scoreRelatedness(source, candidate) {
  if (!source.tags.length || !candidate.tags.length) return 0;

  return source.tags.reduce((score, tag) => {
    return candidate.tags.includes(tag) ? score + 1 : score;
  }, 0);
}

function findRelatedPages(page, pages) {
  const candidates = pages.filter(candidate => candidate.route !== page.route && isIndexablePage(candidate));

  if (page.route === "/blog") {
    return candidates.filter(candidate => hasRoutePrefix(candidate, "/blog") && candidate.route !== "/blog").slice(0, 6);
  }

  if (hasRoutePrefix(page, "/blog")) {
    return candidates.filter(candidate => hasRoutePrefix(candidate, "/blog")).slice(0, 4);
  }

  const scored = candidates
    .map(candidate => ({ candidate, score: scoreRelatedness(page, candidate) }))
    .filter(item => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 4)
    .map(item => item.candidate);

  if (scored.length >= 3) return scored;

  const fallback = candidates.filter(candidate => ["/features", "/pricing", "/reviews", "/free-seo-checklist"].includes(candidate.route)).slice(0, 4);
  return [...scored, ...fallback].slice(0, 4);
}

function buildBreadcrumbList(page, canonicalUrl) {
  if (page.route === "/") return null;

  const trail = getBreadcrumbTrail(page);

  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: toAbsolute(item.path)
    }))
  };
}

function buildSoftwareApplicationGraph(includeRating) {
  return {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#autoblogger-app`,
    name: "autoBlogger",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: APP_LISTING_URL,
    offers: {
      "@type": "Offer",
      price: "9.95",
      priceCurrency: "USD",
      url: APP_LISTING_URL
    },
    aggregateRating: includeRating ? {
      "@type": "AggregateRating",
      ratingValue: "5",
      ratingCount: "93"
    } : undefined
  };
}

function buildFaqGraph(page, canonicalUrl) {
  if (page.faq.length === 0) return null;

  return {
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: page.faq.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

function buildGuideGraph(page, canonicalUrl) {
  if (!isGuidePage(page) && page.route !== "/free-seo-checklist") return null;

  const author = page.authorName
    ? {
        "@type": "Person",
        name: page.authorName,
        url: page.authorUrl || SITE_URL
      }
    : {
        "@id": `${SITE_URL}/#organization`
      };

  return {
    "@type": "Article",
    "@id": `${canonicalUrl}#article`,
    headline: page.title,
    description: page.description,
    image: DEFAULT_OG_IMAGE,
    datePublished: page.datePublished,
    dateModified: page.dateModified || page.datePublished,
    inLanguage: "en",
    mainEntityOfPage: canonicalUrl,
    author,
    publisher: {
      "@id": `${SITE_URL}/#organization`
    }
  };
}

function buildCollectionGraph(page, canonicalUrl) {
  if (!isHubPage(page)) return null;

  return {
    "@type": "CollectionPage",
    "@id": `${canonicalUrl}#collection`,
    name: page.title,
    description: page.description,
    url: canonicalUrl,
    isPartOf: {
      "@id": `${SITE_URL}/#website`
    }
  };
}

function buildSiteMapGraph(page, canonicalUrl) {
  if (page.route !== "/site-map") return null;

  const listedPages = STATIC_SEO_PAGES.filter(isIndexablePage);

  return {
    "@type": "ItemList",
    "@id": `${canonicalUrl}#sitemap`,
    name: "autoBlogger HTML Sitemap",
    itemListElement: listedPages.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.heading || item.title,
      url: toAbsolute(getCanonicalRoute(item))
    }))
  };
}

function buildAppCatalogGraph(page, canonicalUrl) {
  if (page.route !== "/other-apps") return null;

  return {
    "@type": "ItemList",
    "@id": `${canonicalUrl}#app-catalog`,
    name: "autoBlogger app recommendation catalog",
    itemListElement: APP_CATALOG_ENTITIES.map((app, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#${app.name.toLowerCase()}-app`,
        name: app.name,
        applicationCategory: app.category,
        operatingSystem: "Web",
        url: app.url,
        description: app.description,
        publisher: {
          "@id": `${SITE_URL}/#organization`
        }
      }
    }))
  };
}

function shouldIncludeSoftwareApplication(page) {
  return ["/reviews", "/pricing", "/features", "/free-seo-checklist", "/2x-staff-pick"].includes(page.route);
}

function buildSchemaGraph(page, canonicalUrl) {
  const breadcrumb = buildBreadcrumbList(page, canonicalUrl);
  const faqGraph = buildFaqGraph(page, canonicalUrl);
  const guideGraph = buildGuideGraph(page, canonicalUrl);
  const collectionGraph = buildCollectionGraph(page, canonicalUrl);
  const siteMapGraph = buildSiteMapGraph(page, canonicalUrl);
  const appCatalogGraph = buildAppCatalogGraph(page, canonicalUrl);

  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "autoBlogger",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: DEFAULT_OG_IMAGE
      },
      sameAs: [APP_LISTING_URL],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "support@autoblogger.bot"
        }
      ]
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "autoBlogger",
      publisher: {
        "@id": `${SITE_URL}/#organization`
      }
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#site-navigation`,
      itemListElement: NAV_LINKS.map((item, index) => ({
        "@type": "SiteNavigationElement",
        position: index + 1,
        name: item.label,
        url: toAbsolute(item.href)
      }))
    },
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: page.title,
      description: page.description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
      breadcrumb: breadcrumb ? { "@id": `${canonicalUrl}#breadcrumb` } : undefined
    }
  ];

  if (breadcrumb) graph.push(breadcrumb);
  if (faqGraph) graph.push(faqGraph);
  if (guideGraph) graph.push(guideGraph);
  if (collectionGraph) graph.push(collectionGraph);
  if (siteMapGraph) graph.push(siteMapGraph);
  if (appCatalogGraph) graph.push(appCatalogGraph);
  if (shouldIncludeSoftwareApplication(page)) graph.push(buildSoftwareApplicationGraph(page.route === "/reviews"));

  return {
    "@context": "https://schema.org",
    "@graph": graph
  };
}

function serializeJsonForScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function renderList(items, ordered = false, className = "") {
  if (!items.length) return "";

  const tag = ordered ? "ol" : "ul";
  const classAttribute = className ? ` class="${className}"` : "";
  const listItems = items.map(item => `<li>${escapeHtml(item)}</li>`).join("");

  return `<${tag}${classAttribute}>${listItems}</${tag}>`;
}

function renderQuickTakeaways(page) {
  if (page.bullets.length === 0) return "";

  return `<section class="sub-card"><h2>At a glance</h2>${renderList(page.bullets)}</section>`;
}

function isExternalHref(href) {
  return /^(?:[a-z][a-z\d+\-.]*:)?\/\//i.test(href) || /^(?:mailto|tel):/i.test(href);
}

function renderActionLink(href, label, className, download) {
  if (!href || !label) return "";

  const targetAttributes = isExternalHref(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
  const downloadAttribute = download ? " download" : "";

  return `<a class="${className}" href="${escapeHtml(href)}"${targetAttributes}${downloadAttribute}>${escapeHtml(label)}</a>`;
}

function renderResourceCards(page) {
  if (!page.resourceCards.length) return "";

  const intro = page.resourceSectionIntro ? `<p>${escapeHtml(page.resourceSectionIntro)}</p>` : "";
  const cards = page.resourceCards
    .map(card => {
      const eyebrow = card.eyebrow ? `<p class="resource-eyebrow">${escapeHtml(card.eyebrow)}</p>` : "";
      const meta = card.meta ? `<span class="resource-meta">${escapeHtml(card.meta)}</span>` : "";
      const description = card.description ? `<p class="resource-description">${escapeHtml(card.description)}</p>` : "";
      const items = card.items.length
        ? `<ul class="resource-items">${card.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
        : "";
      const actions = [
        renderActionLink(card.href, card.label, "btn-primary", card.download),
        renderActionLink(card.secondaryHref, card.secondaryLabel, "btn-secondary", card.secondaryDownload)
      ]
        .filter(Boolean)
        .join("");

      return `<article class="resource-card"><div class="resource-header"><div>${eyebrow}<h3>${escapeHtml(card.title)}</h3></div>${meta}</div>${description}${items}<div class="actions">${actions}</div></article>`;
    })
    .join("");

  return `<section class="sub-card"><h2>${escapeHtml(page.resourceSectionTitle || "Resources")}</h2>${intro}<div class="resource-grid">${cards}</div></section>`;
}

function renderToolSection(page) {
  if (!page.tool || page.tool.key !== "seo-roi-calculator") return "";

  const defaults = page.tool.defaults || {};
  const note = page.tool.note ? `<p class="tool-note">${escapeHtml(page.tool.note)}</p>` : "";

  return `<section class="sub-card"><h2>${escapeHtml(page.tool.title || "Interactive SEO ROI Calculator")}</h2><p>${escapeHtml(
    page.tool.description || "Estimate additional clicks, orders, and revenue from projected visibility and CTR scenarios."
  )}</p><div class="tool-shell" data-roi-calculator><div class="tool-grid"><label class="tool-field"><span>Current monthly impressions</span><div class="tool-input-wrap"><input type="number" min="0" step="1" name="monthlyImpressions" value="${escapeHtml(
    String(defaults.monthlyImpressions)
  )}" /></div></label><label class="tool-field"><span>Projected monthly impressions</span><div class="tool-input-wrap"><input type="number" min="0" step="1" name="projectedImpressions" value="${escapeHtml(
    String(defaults.projectedImpressions)
  )}" /></div></label><label class="tool-field"><span>Current CTR</span><div class="tool-input-wrap"><input type="number" min="0" step="0.1" name="currentCtr" value="${escapeHtml(
    String(defaults.currentCtr)
  )}" /><em>%</em></div></label><label class="tool-field"><span>Projected CTR</span><div class="tool-input-wrap"><input type="number" min="0" step="0.1" name="targetCtr" value="${escapeHtml(
    String(defaults.targetCtr)
  )}" /><em>%</em></div></label><label class="tool-field"><span>Conversion rate</span><div class="tool-input-wrap"><input type="number" min="0" step="0.1" name="conversionRate" value="${escapeHtml(
    String(defaults.conversionRate)
  )}" /><em>%</em></div></label><label class="tool-field"><span>Average order value</span><div class="tool-input-wrap"><input type="number" min="0" step="0.1" name="averageOrderValue" value="${escapeHtml(
    String(defaults.averageOrderValue)
  )}" /><em>USD</em></div></label></div><div class="tool-results"><div class="tool-stat"><p>Current Clicks / Month</p><strong data-output="current-clicks">0</strong></div><div class="tool-stat"><p>Projected Clicks / Month</p><strong data-output="projected-clicks">0</strong></div><div class="tool-stat"><p>Additional Clicks / Month</p><strong data-output="additional-clicks">0</strong></div><div class="tool-stat"><p>Additional Orders / Month</p><strong data-output="additional-orders">0</strong></div><div class="tool-stat"><p>Additional Revenue / Month</p><strong data-output="additional-revenue-month">0</strong></div><div class="tool-stat"><p>Additional Revenue / Year</p><strong data-output="additional-revenue-year">0</strong></div></div><div class="tool-summary"><p><strong>What this models:</strong> The calculator compares a current-state scenario against a projected scenario. Orders and revenue are derived from the conversion rate and average order value you enter.</p>${note}</div></div></section>`;
}

function renderToolScript(page) {
  if (!page.tool || page.tool.key !== "seo-roi-calculator") return "";

  return `<script>
    (function () {
      var root = document.querySelector("[data-roi-calculator]");
      if (!root) return;

      var numberFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
      var currencyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

      function readValue(name) {
        var input = root.querySelector('[name="' + name + '"]');
        var parsed = parseFloat(input && input.value ? input.value : "0");
        return Number.isFinite(parsed) ? parsed : 0;
      }

      function writeValue(key, value, formatter) {
        var node = root.querySelector('[data-output="' + key + '"]');
        if (!node) return;
        node.textContent = formatter.format(value);
      }

      function update() {
        var currentImpressions = readValue("monthlyImpressions");
        var projectedImpressions = readValue("projectedImpressions");
        var currentCtr = readValue("currentCtr");
        var targetCtr = readValue("targetCtr");
        var conversionRate = readValue("conversionRate");
        var averageOrderValue = readValue("averageOrderValue");

        var currentClicks = currentImpressions * (currentCtr / 100);
        var projectedClicks = projectedImpressions * (targetCtr / 100);
        var additionalClicks = projectedClicks - currentClicks;
        var additionalOrders = additionalClicks * (conversionRate / 100);
        var additionalRevenueMonth = additionalOrders * averageOrderValue;
        var additionalRevenueYear = additionalRevenueMonth * 12;

        writeValue("current-clicks", currentClicks, numberFormatter);
        writeValue("projected-clicks", projectedClicks, numberFormatter);
        writeValue("additional-clicks", additionalClicks, numberFormatter);
        writeValue("additional-orders", additionalOrders, numberFormatter);
        writeValue("additional-revenue-month", additionalRevenueMonth, currencyFormatter);
        writeValue("additional-revenue-year", additionalRevenueYear, currencyFormatter);
      }

      root.addEventListener("input", update);
      update();
    }());
  </script>`;
}

function renderContentSections(page) {
  if (page.sections.length === 0) return "";

  return page.sections
    .map(section => {
      const paragraphs = section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("");
      const items = section.items.length > 0 ? renderList(section.items, section.ordered) : "";

      return `<section class="sub-card content-section"><h2>${escapeHtml(section.title)}</h2>${paragraphs}${items}</section>`;
    })
    .join("");
}

function renderComparisonTable(page) {
  if (!page.comparisonTable) return "";

  const header = page.comparisonTable.columns.map(column => `<th>${escapeHtml(column)}</th>`).join("");
  const rows = page.comparisonTable.rows
    .map(
      row =>
        `<tr>${row
          .map(cell => `<td>${escapeHtml(cell)}</td>`)
          .join("")}</tr>`
    )
    .join("");

  return `<section class="sub-card"><h2>${escapeHtml(page.comparisonTable.title)}</h2><div class="table-wrap"><table class="comparison-table"><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

function renderProofGallery(page) {
  if (!Array.isArray(page.proofGallery) || page.proofGallery.length === 0) return "";

  const items = page.proofGallery
    .map(item => {
      if (!item || !item.src || !item.alt) return "";

      const title = item.title ? `<div class="proof-header"><p>${escapeHtml(item.title)}</p></div>` : "";
      const caption = item.caption ? `<p class="proof-caption">${escapeHtml(item.caption)}</p>` : "";
      const width = typeof item.width === "number" ? ` width="${item.width}"` : "";
      const height = typeof item.height === "number" ? ` height="${item.height}"` : "";

      return `<figure class="proof-card">${title}<a href="${escapeHtml(item.src)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}"${width}${height} loading="lazy" decoding="async" /></a>${caption}</figure>`;
    })
    .filter(Boolean)
    .join("");

  if (!items) return "";

  return `<section class="sub-card"><h2>Seen in the Shopify App Store spotlight</h2><p>Below are the public App Store screenshots from 2024 and 2026.</p><div class="proof-grid">${items}</div></section>`;
}

function renderChecklist(page) {
  if (page.checklist.length === 0) return "";

  return `<section class="sub-card"><h2>A quick checklist</h2>${renderList(page.checklist, true)}</section>`;
}

function renderFaqSection(page) {
  if (page.faq.length === 0) return "";

  const items = page.faq
    .map(item => `<details class="faq-item"><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`)
    .join("");

  return `<section class="sub-card"><h2>Common questions</h2>${items}</section>`;
}

function renderRelatedLinks(page, pages) {
  const related = findRelatedPages(page, pages);
  if (!related.length) return "";

  const links = related
    .map(
      item =>
        `<li><a href="${escapeHtml(item.route)}">${escapeHtml(item.heading || item.title)}</a><span>${escapeHtml(item.description)}</span></li>`
    )
    .join("");

  return `<section class="sub-card"><h2>More to explore</h2><ul class="related-list">${links}</ul></section>`;
}

function renderStaffPickSections(page) {
  if (page.sections.length === 0) return "";

  const sections = page.sections
    .map(section => {
      const paragraphs = section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("");
      const items = section.items.length > 0 ? renderList(section.items, section.ordered) : "";

      return `<section class="sub-card content-section staff-pick-section"><h2>${escapeHtml(section.title)}</h2>${paragraphs}${items}</section>`;
    })
    .join("");

  return `<div class="staff-pick-sections">${sections}</div>`;
}

function renderStaffPickPrimaryContent(page) {
  const ctaLabel = page.ctaLabel || "View autoBlogger on Shopify";
  const ctaHref = page.ctaHref || APP_LISTING_URL;

  return `<section class="staff-pick-hero"><p class="staff-pick-eyebrow">Featured by Shopify twice</p><h1 class="staff-pick-title">${escapeHtml(
    page.heading
  )}</h1><p class="staff-pick-intro">${escapeHtml(page.intro)}</p></section>${renderProofGallery(page)}${renderStaffPickSections(page)}${renderFaqSection(
    page
  )}<section class="sub-card staff-pick-cta"><h2>See whether autoBlogger is the right fit</h2><p>If you're thinking about installing autoBlogger, the features, reviews, pricing page, and Shopify App Store listing will give you a clearer picture of how it works and whether it suits your store.</p><div class="actions"><a class="btn-primary" href="${escapeHtml(
    ctaHref
  )}" target="_blank" rel="noopener noreferrer">${escapeHtml(ctaLabel)}</a><a class="btn-secondary" href="/reviews">Read merchant reviews</a><a class="btn-secondary" href="/features">Review features</a></div></section>`;
}

function renderBlogIndexContent(page) {
  const posts = page.resourceCards
    .map(card => {
      const eyebrow = card.eyebrow ? `<p class="blog-kicker">${escapeHtml(card.eyebrow)}</p>` : "";
      const meta = card.meta ? `<p class="blog-meta">${escapeHtml(card.meta)}</p>` : "";
      const description = card.description ? `<p>${escapeHtml(card.description)}</p>` : "";
      const label = card.label || "Read article";

      return `<article class="blog-list-item">${eyebrow}<h2><a href="${escapeHtml(card.href)}">${escapeHtml(card.title)}</a></h2>${meta}${description}<a class="blog-read-more" href="${escapeHtml(card.href)}">${escapeHtml(label)}</a></article>`;
    })
    .join("");
  const sections = page.sections
    .map(section => {
      const paragraphs = section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("");
      return `<section class="blog-index-section"><h2>${escapeHtml(section.title)}</h2>${paragraphs}</section>`;
    })
    .join("");

  return `${renderBreadcrumbNav(page)}<header class="blog-header"><p class="blog-kicker">Blog</p><h1>${escapeHtml(page.heading)}</h1><p class="blog-intro">${escapeHtml(page.intro)}</p></header>${
    posts ? `<section class="blog-list" aria-labelledby="latest-articles"><h2 id="latest-articles">Latest articles</h2>${posts}</section>` : ""
  }${sections}`;
}

function formatArticleDate(dateString) {
  if (!dateString) return "";

  try {
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${dateString}T00:00:00Z`));
  } catch (_error) {
    return dateString;
  }
}

function renderBlogArticleContent(page) {
  const published = page.datePublished
    ? `<span aria-hidden="true">|</span><time datetime="${escapeHtml(page.datePublished)}">${escapeHtml(formatArticleDate(page.datePublished))}</time>`
    : "";
  const sections = page.sections
    .map(section => {
      const paragraphs = section.paragraphs.map(paragraph => `<p>${renderInlineLinks(paragraph)}</p>`).join("");
      const items = section.items.length > 0 ? renderList(section.items, section.ordered, "article-list") : "";
      return `<section class="article-section"><h2>${escapeHtml(section.title)}</h2>${paragraphs}${items}</section>`;
    })
    .join("");
  const sources = page.resourceCards.length
    ? `<section class="article-sources"><h2>${escapeHtml(page.resourceSectionTitle || "Sources")}</h2>${
        page.resourceSectionIntro ? `<p>${escapeHtml(page.resourceSectionIntro)}</p>` : ""
      }<ol>${page.resourceCards
        .map(card => `<li><a href="${escapeHtml(card.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(card.title)}</a>${card.description ? `<span>${escapeHtml(card.description)}</span>` : ""}</li>`)
        .join("")}</ol></section>`
    : "";
  const faqs = page.faq.length
    ? `<section class="article-faq"><h2>Common questions</h2>${page.faq
        .map(item => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`)
        .join("")}</section>`
    : "";

  return `${renderBreadcrumbNav(page)}<header class="article-header"><p class="blog-kicker">${escapeHtml(page.articleKicker || "Blog")}</p><h1>${escapeHtml(
    page.heading
  )}</h1><p class="article-byline"><span>By ${escapeHtml(page.authorName || "Ollie Hermans")}</span>${published}</p><p class="blog-intro">${escapeHtml(
    page.intro
  )}</p></header><div class="article-body">${sections}</div>${sources}${faqs}<footer class="article-footer"><a href="/blog">Back to the blog</a><span aria-hidden="true"> · </span><a href="/features">Explore autoBlogger features</a><span aria-hidden="true"> · </span><a href="/pricing">View pricing</a></footer>`;
}

function renderBreadcrumbNav(page) {
  const trail = getBreadcrumbTrail(page);
  if (trail.length <= 1) return "";

  const items = trail
    .map((item, index) => {
      const isLast = index === trail.length - 1;
      if (isLast) return `<span aria-current="page">${escapeHtml(item.label)}</span>`;
      return `<a href="${escapeHtml(item.path)}">${escapeHtml(item.label)}</a>`;
    })
    .join(`<span aria-hidden="true">/</span>`);

  return `<nav class="breadcrumb" aria-label="Breadcrumb">${items}</nav>`;
}

function renderSiteMapCollection(pages) {
  const sectionLabels = {
    Core: "Core Pages",
    Blog: "Blog",
    Legal: "Legal Pages",
    Site: "Site Utilities"
  };

  const grouped = groupPagesBySection(pages);
  const orderedSections = ["Core", "Blog", "Legal", "Site"].filter(section => (grouped[section] || []).length > 0);

  return orderedSections
    .map(section => {
      const items = grouped[section]
        .slice()
        .sort((left, right) => left.route.localeCompare(right.route))
        .map(
          item =>
            `<li><a href="${escapeHtml(item.route)}">${escapeHtml(item.heading || item.title)}</a><span>${escapeHtml(item.description)}</span></li>`
        )
        .join("");

      return `<section class="sub-card"><h2>${escapeHtml(sectionLabels[section])}</h2><ul class="related-list">${items}</ul></section>`;
    })
    .join("");
}

function renderHtml(page, pages) {
  const canonicalRoute = getCanonicalRoute(page);
  const canonicalUrl = toAbsolute(canonicalRoute);
  const schema = serializeJsonForScript(buildSchemaGraph(page, canonicalUrl));
  const nav = NAV_LINKS.filter(link => ["Features", "Pricing", "Reviews", "Blog", "Contact"].includes(link.label))
    .map(link => `<a href="${link.href}">${escapeHtml(link.label)}</a>`)
    .join("");
  const mobileNav = NAV_LINKS.map(link => `<a href="${link.href}">${escapeHtml(link.label)}</a>`).join("");
  const ctaLabel = page.ctaLabel || "Start Free Trial";
  const ctaHref = page.ctaHref || APP_LISTING_URL;
  const isStaffPickPage = page.route === "/2x-staff-pick";
  const isAsSeenOnPage = page.route === "/as-seen-on";
  const isBlogIndexPage = page.route === "/blog";
  const isBlogArticlePage = hasRoutePrefix(page, "/blog") && page.route !== "/blog";
  const isContactPage = page.route === "/contact";
  const isReviewsPage = page.route === "/reviews";
  const primaryContent =
    isContactPage
      ? `<p>${escapeHtml(page.intro)}</p><section class="sub-card contact-direct"><h2>Email autoBlogger support</h2><p>Have a question about setup, plans, or a feature? Send us a note with your store URL and what you need help with.</p><p><a class="contact-email" href="mailto:support@autoblogger.bot">support@autoblogger.bot</a></p><p>If an email app does not open, copy the address and use your inbox.</p></section>${renderQuickTakeaways(page)}`
      : isReviewsPage
      ? `<p>${escapeHtml(page.intro)}</p><section class="sub-card"><h2>Shopify App Store rating</h2><p>autoBlogger is rated 5 out of 5 from 93 reviews on the <a href="${APP_LISTING_URL}">Shopify App Store</a>. Read the latest merchant feedback there.</p></section>${renderQuickTakeaways(page)}${renderContentSections(page)}`
      : page.route === "/site-map"
      ? `<p>${escapeHtml(page.intro)}</p>${renderSiteMapCollection(pages)}`
      : isAsSeenOnPage
        ? `<p>${escapeHtml(page.intro)}</p><div class="as-seen-grid">
            <section class="as-seen-card"><span class="as-seen-label">Directory listing</span><h2>Verified on Directree</h2><p>Find autoBlogger on Directree.</p><a href="https://www.directree.io" target="_blank" rel="noopener noreferrer" aria-label="Visit autoBlogger on Directree (opens in a new tab)"><img src="https://www.directree.io/badge/directree-badge-lightmode.svg" alt="Verified on Directree" width="200" height="37" loading="lazy" /></a></section>
            <section class="as-seen-card"><span class="as-seen-label">Directory listing</span><h2>Approved on SaaSHub</h2><p>Find autoBlogger on SaaSHub.</p><a href="https://www.saashub.com/autoblogger-bot?utm_source=badge&amp;utm_campaign=badge&amp;utm_content=autoblogger-bot&amp;badge_variant=color&amp;badge_kind=approved" target="_blank" rel="noopener noreferrer" aria-label="Visit autoBlogger on SaaSHub (opens in a new tab)"><img class="as-seen-saashub-image" src="https://cdn-b.saashub.com/img/badges/approved-color.png?v=1" alt="AutoBlogger.bot badge" loading="lazy" /></a></section>
            <section class="as-seen-card as-seen-card--featured"><span class="as-seen-label">Shopify recognition</span><h2>Built for Shopify</h2><p>The Built for Shopify badge for autoBlogger.</p><a href="https://apps.shopify.com/autoblogger" target="_blank" rel="noopener noreferrer" aria-label="View autoBlogger on the Shopify App Store (opens in a new tab)"><img class="as-seen-shopify-image" src="/built-for-shopify-badge.png" alt="autoBlogger is officially Built for Shopify" width="619" height="619" loading="lazy" /></a></section>
            <section class="as-seen-card"><span class="as-seen-label">Directory listing</span><h2>Listed on App Store Index</h2><p>Find autoBlogger on App Store Index.</p><a href="https://appstoreindex.org/apps/autoblogger" target="_blank" rel="noopener noreferrer" aria-label="autoBlogger — App Store Index (opens in a new tab)"><img src="https://appstoreindex.org/badges/listed-light.svg" alt="Listed on App Store Index" width="240" height="72" loading="lazy" style="display:block;max-width:100%;height:auto;border:0" /></a></section>
          </div>`
      : isStaffPickPage
        ? renderStaffPickPrimaryContent(page)
        : isBlogIndexPage
          ? renderBlogIndexContent(page)
          : isBlogArticlePage
            ? renderBlogArticleContent(page)
            : `<p>${escapeHtml(page.intro)}</p>${renderQuickTakeaways(page)}${renderResourceCards(page)}${renderToolSection(page)}${renderComparisonTable(page)}${renderProofGallery(page)}${renderContentSections(page)}${renderChecklist(page)}`;
  const toolScript = renderToolScript(page);
  const isBlogPage = isBlogIndexPage || isBlogArticlePage;
  const mainLayoutClass = isStaffPickPage ? "container staff-pick-layout" : isAsSeenOnPage ? "container as-seen-layout" : isBlogPage ? "container blog-layout" : "container grid";
  const articleClass = isStaffPickPage ? "card staff-pick-card" : isAsSeenOnPage ? "card as-seen-article" : isBlogPage ? "blog-shell" : "card";
  const articleHeading = isStaffPickPage || isBlogPage ? "" : `${renderBreadcrumbNav(page)}<h1>${escapeHtml(page.heading)}</h1>`;
  const articleActions = isStaffPickPage || isAsSeenOnPage || isBlogPage
    ? ""
    : isContactPage
      ? `<div class="actions"><a class="btn-primary" href="mailto:support@autoblogger.bot">Email support</a><a class="btn-secondary" href="${escapeHtml(APP_LISTING_URL)}">View the Shopify app</a></div>`
      : `<div class="actions"><a class="btn-primary" href="${escapeHtml(ctaHref)}">${escapeHtml(ctaLabel)}</a><a class="btn-secondary" href="/contact">Contact Support</a></div>`;
  const asideContent = isStaffPickPage || isAsSeenOnPage || isBlogPage ? "" : `<aside>${renderRelatedLinks(page, pages)}${renderFaqSection(page)}</aside>`;
  const ogType = isGuidePage(page) || isStaffPickPage ? "article" : "website";
  const showMarketingCta = !["/privacy", "/terms", "/autoschema-privacy", "/autoschema-terms", "/backlink-terms", "/site-map"].includes(page.route);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="${escapeHtml(page.robots)}" />
    <meta name="author" content="${escapeHtml(page.authorName || "autoBlogger")}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="alternate" hreflang="en" href="${escapeHtml(canonicalUrl)}" />
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:site_name" content="autoBlogger" />
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(DEFAULT_OG_IMAGE)}" />
    <meta property="og:image:alt" content="autoBlogger logo" />
    <meta property="og:locale" content="en_US" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${escapeHtml(DEFAULT_OG_IMAGE)}" />
    <meta name="twitter:image:alt" content="autoBlogger logo" />
    <script type="application/ld+json">${schema}</script>
    <style>
      :root { color-scheme: light; }
      * { box-sizing: border-box; }
      body { margin: 0; font-family: Segoe UI, Arial, sans-serif; color: #1f2937; background: #f8fafc; line-height: 1.6; }
      header { background: #ffffff; border-bottom: 1px solid #e5e7eb; }
      .container { width: min(1080px, 92%); margin: 0 auto; }
      nav { display: flex; flex-wrap: wrap; gap: 0.7rem; padding: 1rem 0; }
      nav a { text-decoration: none; color: #0f766e; font-weight: 600; }
      main { padding: 2rem 0 3rem; }
      .grid { display: grid; gap: 1rem; grid-template-columns: 2fr 1fr; }
      .staff-pick-layout { display: block; }
      .blog-layout { display: block; }
      .card { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 1.4rem 1.3rem; }
      .blog-shell { max-width: 760px; margin: 0 auto; background: #ffffff; }
      .staff-pick-card { max-width: 960px; margin: 0 auto; padding: 2rem; border-radius: 28px; box-shadow: 0 6px 24px rgba(15, 23, 42, 0.06); }
      .sub-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 1rem; margin-top: 1rem; }${isContactPage ? `
      .contact-direct { background: #f2f8f2; border-color: #d5e8da; padding: 1.5rem; }
      .contact-direct p { margin: 0.65rem 0; }
      .contact-email { color: #0f6869; font-size: clamp(1.15rem, 2.5vw, 1.5rem); font-weight: 800; overflow-wrap: anywhere; }` : ""}
      .breadcrumb { display: flex; flex-wrap: wrap; gap: 0.55rem; font-size: 0.95rem; margin-bottom: 1rem; color: #4b5563; }
      .breadcrumb a { color: #0f766e; font-weight: 600; text-decoration: none; }
      h1 { margin-top: 0; line-height: 1.25; }
      h2 { margin-top: 0; font-size: 1.1rem; }
      .blog-shell .breadcrumb { margin-bottom: 2rem; color: #6b7280; }
      .blog-header, .article-header { border-bottom: 1px solid #e5e7eb; padding-bottom: 2rem; margin-bottom: 2.4rem; }
      .blog-kicker { margin: 0 0 0.7rem; color: #0f766e; font-size: 0.82rem; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; }
      .blog-header h1, .article-header h1 { margin: 0; color: #0f172a; font-size: clamp(2.35rem, 5vw, 3.5rem); line-height: 1.08; letter-spacing: 0; }
      .blog-intro { margin: 1.25rem 0 0; color: #374151; font-size: 1.25rem; line-height: 1.75; }
      .blog-list { margin-top: 2.5rem; }
      .blog-list > h2, .blog-index-section h2, .article-section h2, .article-sources h2, .article-faq h2 { color: #0f172a; font-size: 1.65rem; line-height: 1.25; }
      .blog-list-item { border-top: 1px solid #e5e7eb; padding: 1.9rem 0; }
      .blog-list-item:first-of-type { border-top: 0; padding-top: 1.2rem; }
      .blog-list-item h2 { margin: 0; font-size: 1.75rem; line-height: 1.25; }
      .blog-list-item h2 a, .blog-read-more, .article-footer a, .article-sources a { color: #0f766e; text-decoration: none; }
      .blog-list-item h2 a:hover, .blog-read-more:hover, .article-footer a:hover, .article-sources a:hover { text-decoration: underline; }
      .blog-list-item p { margin: 0.8rem 0 0; color: #374151; font-size: 1.05rem; line-height: 1.75; }
      .blog-list-item .blog-meta { color: #6b7280; font-size: 0.95rem; }
      .blog-read-more { display: inline-flex; margin-top: 1rem; font-weight: 700; }
      .blog-index-section, .article-sources, .article-faq, .article-footer { border-top: 1px solid #e5e7eb; margin-top: 2.5rem; padding-top: 2rem; }
      .blog-index-section p, .article-section p { color: #374151; font-size: 1.08rem; line-height: 1.85; }
      .article-byline { display: flex; flex-wrap: wrap; gap: 0.7rem; margin: 1.25rem 0 0; color: #6b7280; font-size: 0.98rem; }
      .article-body { display: grid; gap: 2.6rem; }
      .article-section p { margin: 1rem 0 0; }
      .article-list { color: #374151; font-size: 1.06rem; line-height: 1.75; }
      .article-sources p { color: #4b5563; }
      .article-sources ol { padding-left: 1.25rem; }
      .article-sources li + li { margin-top: 1rem; }
      .article-sources span { display: block; margin-top: 0.25rem; color: #4b5563; font-size: 0.95rem; line-height: 1.55; }
      .article-faq details { border-top: 1px solid #e5e7eb; padding: 1rem 0; }
      .article-faq details:first-of-type { border-top: 0; }
      .article-faq summary { cursor: pointer; color: #0f172a; font-weight: 700; }
      .article-faq p { margin: 0.8rem 0 0; color: #374151; }
      ul { margin: 1rem 0 0; padding-left: 1.1rem; }
      ol { margin: 1rem 0 0; padding-left: 1.2rem; }
      li + li { margin-top: 0.45rem; }
      .content-section p + p { margin-top: 0.85rem; }
      .content-section ul, .content-section ol { margin-top: 1rem; }
      .faq-item { border-top: 1px solid #d1d5db; padding: 0.55rem 0; }
      .faq-item summary { font-weight: 700; cursor: pointer; }
      .faq-item p { margin: 0.5rem 0 0; }
      .table-wrap { overflow-x: auto; }
      .comparison-table { width: 100%; border-collapse: collapse; }
      .comparison-table th, .comparison-table td { border-bottom: 1px solid #d1d5db; padding: 0.75rem; text-align: left; vertical-align: top; }
      .comparison-table th { color: #111827; }
      .proof-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 1rem; }
      .proof-card { overflow: hidden; border: 1px solid #d1d5db; border-radius: 12px; background: #ffffff; margin: 0; }
      .proof-card a { display: block; background: #ffffff; }
      .proof-card img { display: block; width: 100%; height: auto; }
      .proof-header { border-bottom: 1px solid #e5e7eb; background: #f8fafc; padding: 0.8rem 1rem; }
      .proof-header p { margin: 0; font-weight: 700; color: #111827; }
      .proof-caption { margin: 0; padding: 1rem; color: #4b5563; font-size: 0.95rem; }
      .staff-pick-hero { margin-bottom: 1.75rem; border: 1px solid #e5e7eb; border-radius: 32px; background: #ffffff; padding: 2.5rem 2rem; text-align: center; box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05); }
      .staff-pick-eyebrow { display: inline-flex; margin: 0 0 1rem; border-radius: 999px; background: rgba(15, 118, 110, 0.1); padding: 0.45rem 1rem; text-align: center; color: #0f766e; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; }
      .staff-pick-title { max-width: 48rem; margin: 0 auto; text-align: center; font-size: 3rem; line-height: 1.15; color: #111827; }
      .staff-pick-intro { max-width: 50rem; margin: 1.2rem auto 0; text-align: center; font-size: 1.18rem; line-height: 1.9; color: #374151; }
      .staff-pick-card .sub-card { border-radius: 28px; background: #ffffff; padding: 1.75rem; margin-top: 0; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.04); }
      .staff-pick-card .sub-card + .sub-card { margin-top: 1rem; }
      .staff-pick-card .sub-card h2 { font-size: 1.85rem; color: #111827; }
      .staff-pick-card .sub-card p { line-height: 1.9; }
      .staff-pick-card .proof-grid { grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr); gap: 1.5rem; }
      .staff-pick-card .proof-card { border-radius: 24px; background: #f9fafb; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.05); }
      .staff-pick-card .proof-card a { padding: 0.75rem; }
      .staff-pick-card .proof-card img { border-radius: 14px; }
      .staff-pick-card .proof-header { background: #ffffff; padding: 1rem 1.25rem; }
      .staff-pick-sections { display: grid; gap: 1rem; grid-template-columns: 1fr; margin-top: 1rem; }
      .staff-pick-section { width: 100%; }
      .staff-pick-card .faq-item { border-top: 1px solid #d1d5db; padding: 0.85rem 0; }
      .staff-pick-cta { text-align: center; }
      .staff-pick-cta p { max-width: 42rem; margin: 0 auto; color: #4b5563; }
      .staff-pick-card .actions { justify-content: center; }
      .staff-pick-card .btn-primary, .staff-pick-card .btn-secondary { padding: 0.8rem 1.2rem; }
      .resource-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 1rem; }
      .resource-card { border: 1px solid #d1d5db; border-radius: 12px; background: #ffffff; padding: 1rem; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06); }
      .resource-header { display: flex; justify-content: space-between; gap: 0.8rem; align-items: flex-start; }
      .resource-header h3 { margin: 0.35rem 0 0; font-size: 1.1rem; }
      .resource-eyebrow { margin: 0; color: #0f766e; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
      .resource-meta { display: inline-flex; align-items: center; border-radius: 999px; background: #f3f4f6; padding: 0.3rem 0.7rem; color: #374151; font-size: 0.78rem; font-weight: 700; white-space: nowrap; }
      .resource-description { margin: 0.85rem 0 0; }
      .resource-items { margin-top: 0.9rem; }
      .tool-shell { margin-top: 1rem; }
      .tool-grid { display: grid; gap: 1rem; grid-template-columns: repeat(6, minmax(0, 1fr)); }
      .tool-field { display: block; border: 1px solid #d1d5db; border-radius: 12px; background: #ffffff; padding: 1rem; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06); }
      .tool-field span { display: block; color: #111827; font-size: 0.92rem; font-weight: 700; }
      .tool-input-wrap { display: flex; gap: 0.7rem; align-items: center; margin-top: 0.7rem; }
      .tool-input-wrap input { width: 100%; border: 1px solid #d1d5db; border-radius: 10px; padding: 0.65rem 0.75rem; font: inherit; }
      .tool-input-wrap em { color: #6b7280; font-style: normal; font-size: 0.82rem; font-weight: 700; }
      .tool-results { display: grid; gap: 1rem; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 1rem; }
      .tool-stat { border: 1px solid #d1d5db; border-radius: 12px; background: #ffffff; padding: 1rem; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06); }
      .tool-stat p { margin: 0; color: #6b7280; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
      .tool-stat strong { display: block; margin-top: 0.6rem; font-size: 1.8rem; color: #111827; line-height: 1.15; }
      .tool-summary { margin-top: 1rem; border: 1px solid #bbf7d0; border-radius: 12px; background: #ecfdf5; padding: 1rem; color: #065f46; }
      .tool-summary p { margin: 0; }
      .tool-note { margin-top: 0.75rem !important; }
      .related-list { list-style: none; margin: 0; padding: 0; }
      .related-list li { border-top: 1px solid #d1d5db; padding: 0.65rem 0; }
      .related-list a { color: #0f766e; font-weight: 700; text-decoration: none; }
      .related-list span { display: block; color: #4b5563; font-size: 0.92rem; }
      .actions { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 1.2rem; }
      .btn-primary, .btn-secondary { padding: 0.65rem 0.95rem; border-radius: 8px; text-decoration: none; font-weight: 700; }
      .btn-primary { background: #0f766e; color: #ffffff; }
      .btn-secondary { background: #ffffff; color: #0f766e; border: 1px solid #99f6e4; }
      @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .proof-grid, .resource-grid, .tool-results, .staff-pick-sections { grid-template-columns: 1fr; } .staff-pick-card .proof-grid { grid-template-columns: 1fr; } .tool-grid { grid-template-columns: 1fr 1fr; } .staff-pick-title { font-size: 2.4rem; } }
      @media (max-width: 640px) { .tool-grid { grid-template-columns: 1fr; } .staff-pick-card { padding: 1.25rem; } .staff-pick-hero { padding: 2rem 1.25rem; } .staff-pick-title { font-size: 2rem; } .staff-pick-card .sub-card { padding: 1.25rem; } .blog-shell { width: 100%; } .blog-intro { font-size: 1.1rem; } .blog-list-item h2 { font-size: 1.45rem; } }
    </style>
    <link rel="stylesheet" href="/static-site.css" />
  </head>
  <body>
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <header class="static-header">
      <div class="container static-header-inner">
        <a class="static-brand" href="/" aria-label="autoBlogger home"><img src="/logo.png" width="44" height="44" alt="" /><span>auto<span>Blogger</span><small>for Shopify</small></span></a>
        <nav class="static-desktop-nav" aria-label="Primary">${nav}<details class="resource-menu"><summary>Resources <span aria-hidden="true">⌄</span></summary><div class="resource-menu-panel"><a href="/free-seo-checklist">Free SEO checklist</a><a href="/2x-staff-pick">2x Staff Pick</a><a href="/as-seen-on">As Seen On</a><a href="/faqs">FAQs</a><a href="/other-apps">Other apps</a></div></details><a class="static-header-cta" href="${APP_LISTING_URL}">Start free trial</a></nav>
        <details class="static-mobile-menu"><summary>Menu <span aria-hidden="true">☰</span></summary><nav aria-label="Mobile navigation">${mobileNav}<a class="static-header-cta" href="${APP_LISTING_URL}">Start free trial</a></nav></details>
      </div>
    </header>
    <main id="main-content">
      <div class="${mainLayoutClass}">
        <article class="${articleClass}">
          ${articleHeading}
          ${primaryContent}
          ${articleActions}
        </article>
        ${asideContent}
      </div>
    </main>${showMarketingCta ? `
    <section class="static-cta"><div class="container static-cta-inner"><div><span class="static-kicker">BUILT FOR SHOPIFY</span><h2>Ready for a blog that keeps moving?</h2><p>Plan, publish, and connect helpful content to your products with autoBlogger.</p></div><a class="static-cta-button" href="${APP_LISTING_URL}">Try autoBlogger free →</a></div></section>` : ""}
    <footer class="static-footer"><div class="container static-footer-inner"><div><a href="/" class="static-footer-brand">autoBlogger</a><p>The original AI blogging workflow built for Shopify stores.</p></div><nav aria-label="Footer navigation"><a href="/features">Features</a><a href="/pricing">Pricing</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></div><div class="container static-footer-bottom">autoBlogger is operated by Oliver R Corich-Hermans, Station Road, St Monans, UK.</div></footer>
    ${toolScript}
  </body>
</html>`;
}

function outputDirectory(route) {
  const clean = route.replace(/^\/+/, "");
  return path.join(OUTPUT_ROOT, clean);
}

function writePage(page, pages) {
  const dir = outputDirectory(page.route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderHtml(page, pages), "utf8");
}

function generatePages(pages = STATIC_SEO_PAGES) {
  pages.forEach(page => {
    if (page.standaloneHtml) return;
    writePage(page, pages);
  });
  console.log(`Generated ${pages.filter(page => !page.standaloneHtml).length} static SEO route pages.`);
}

if (require.main === module) {
  generatePages();
}

module.exports = {
  STATIC_SEO_PAGES,
  generatePages,
  getCanonicalRoute,
  isIndexablePage
};
