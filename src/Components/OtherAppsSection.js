import React from "react";

const OtherAppsSection = props => {
  const apps = [
    {
      key: "autollms",
      name: "autoLLMs",
      logo: "/autollms-logo.png",
      description: "Create and maintain an LLMs.txt file so AI tools can understand the important pages on your store.",
      cta: {
        href: "https://apps.shopify.com/autollm",
        label: "View on Shopify App Store"
      }
    },
    {
      key: "autoschema",
      name: "autoSchema",
      logo: "/autoschema-logo.png",
      description: "Add Google-friendly structured data to your store so search engines can better understand products, pages, and content.",
      cta: {
        href: "https://apps.shopify.com/autoschema-google-structures",
        label: "View on Shopify App Store"
      }
    },
    {
      key: "autoship",
      name: "autoShip | Free Shipping Bar",
      logo: "https://cdn.shopify.com/app-store/listing_images/5b39da04a16faa71e05dd785528d696e/icon/CO_Rmqzsq5IDEAE=.png",
      description: "Show shoppers how close they are to a free shipping threshold.",
      cta: {
        href: "https://apps.shopify.com/autoshippingbar",
        label: "View on Shopify App Store"
      }
    },
    {
      key: "autostockist",
      name: "autoStockist | Stock Alerts",
      logo: "https://cdn.shopify.com/app-store/listing_images/833ea1c9a3d52e5b7f6a9de05a187a88/icon/CMCWirLsq5IDEAE=.png",
      description: "Monitor low-stock and out-of-stock issues so inventory problems are easier to catch.",
      cta: {
        href: "https://apps.shopify.com/autostockist",
        label: "View on Shopify App Store"
      }
    },
    {
      key: "autobuy",
      name: "autoBuy | Buy Button Anywhere",
      logo: "https://cdn.shopify.com/app-store/listing_images/d6b0d14db59c4b0805d9b9e0a14b8c8d/icon/CMvYl5Gn6JIDEAE=.png",
      description: "Add Shopify buy buttons to blogs, landing pages, social posts, and external websites.",
      cta: {
        href: "https://apps.shopify.com/autobuy-1",
        label: "View on Shopify App Store"
      }
    },
    {
      key: "autoguard",
      name: "autoGuard | Security Scanner",
      logo: "https://cdn.shopify.com/app-store/listing_images/588d47683fa6f9fe66fbabf2098fbce3/icon/CNbQ99fyw5gDEAE=.png",
      description: "Scan your Shopify store for suspicious scripts and checkout redirects and get email alerts about potential threats.",
      cta: {
        href: "https://apps.shopify.com/autoguard",
        label: "View on Shopify App Store"
      }
    },
    {
      key: "autolock",
      name: "autoLock | Tag Page Lock",
      logo: "https://cdn.shopify.com/app-store/listing_images/b5de31ee0c8bd157e5c11238fd7bcfd3/icon/CI_Kvrz21pQDEAE=.png",
      description: "Lock or hide Shopify pages, products, and collections by customer tag for members-only, wholesale, VIP, and B2B access.",
      cta: {
        href: "https://apps.shopify.com/autolock",
        label: "View on Shopify App Store"
      }
    }
  ];

  return (
    <section id="other-apps" className="content-section content-section--tint other-apps-section">
      {props.home ? <h3 className="section-title">More tools for Shopify growth</h3> : <h1 className="section-title">Our Other Apps</h1>}
      <p className="section-lead">A focused collection of practical apps built to make running your store easier.</p>

      <div className="max-w-6xl mx-auto grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map(app => (
          <article key={app.key} className="app-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="app-card__logo">
                  {app.logo ? (
                    <img src={app.logo} alt={`${app.name} logo`} className="h-10 w-10 object-contain" loading="lazy" decoding="async" width="40" height="40" />
                  ) : (
                    <span className="text-sm">{app.name.replace(/^auto/i, "A").slice(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{app.name}</h2>
              </div>
            </div>

            {app.pricingText && <div className="mb-4 space-y-1 text-sm text-gray-600">{app.pricingText && <p className="font-medium text-gray-700">{app.pricingText}</p>}</div>}

            <p className="text-gray-700 mb-6">{app.description}</p>

            <div className="mt-auto">
              {app.cta && (
                <a
                  href={app.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-card__link"
                  aria-label={`${app.name} - ${app.cta.label}`}
                >
                  {app.cta.label}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default OtherAppsSection;
