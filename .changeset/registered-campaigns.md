---
"@alneas/sitekit": minor
"@alneas/sitekit-cloudflare": minor
---

Use a site-scoped loadCampaigns callback to enable approved UTM identifiers after consent. Revalidate sessions and incoming events against active campaigns. Standalone analytics handlers drop campaign dimensions unless a trusted catalog is configured.

In the Standalone example, populate campaigns in sitekit.config.json with source, medium, campaign (UUID v4) and optional content (UUID v4), or set SITEKIT_CAMPAIGNS_ENDPOINT to the HTTPS catalog base ending in /public/sites/api/campaigns. The Worker appends the site ID and checks the returned site ID and origin. A failed lookup disables attribution. Replaying an event after catalog changes preserves its original attribution. The browser isolates identity conflicts during batch retries.
