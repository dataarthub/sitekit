# Changelog

## 0.3.0

### Minor Changes

- 43d906b: Use a site-scoped loadCampaigns callback to enable approved UTM identifiers after consent. Revalidate sessions and incoming events against active campaigns. Standalone analytics handlers drop campaign dimensions unless a trusted catalog is configured.

  In the Standalone example, populate campaigns in sitekit.config.json with source, medium, campaign (UUID v4) and optional content (UUID v4), or set SITEKIT_CAMPAIGNS_ENDPOINT to the HTTPS catalog base ending in /public/sites/api/campaigns. The Worker appends the site ID and checks the returned site ID and origin. A failed lookup disables attribution. Replaying an event after catalog changes preserves its original attribution. The browser isolates identity conflicts during batch retries.

### Patch Changes

- 43d906b: Skip collection on private booking pages and omit page titles, referrers and link text from automatic analytics. Restrict campaign parameters to supported identifiers.

  Project custom events onto approved fields. Keep unregistered URL campaign labels out of the browser collector, revalidate saved campaign identifiers and isolate vendor callbacks from queued events.
- Verify with AppKit React 0.3.2 while retaining the compatible peer range.

## 0.2.1

### Patch Changes

- f17a994: Adopt public Appkit Core ^0.2.2 and React ^0.3.1, delivering corrected declaration documentation and drag accessibility while keeping exact reviewed lockfile resolutions. Update the public consumer fixtures and notices.

## 0.2.0

### Minor Changes

- Use public Appkit React 0.3.0 for optional collection screens; its peer is now `^0.3.0`. Update optional UI consumers together with SiteKit. Add bilingual GitHub READMEs, verified support links and technology badges.

- bd6af06: Add the managed server composition for the existing common management provider,
  with fixed EAOS authority/epoch, fresh native admission, confirmed target application,
  canonical measurement and encrypted Meta execution ports. Document the managed host
  boundary and preserve the existing shared client/screens.

  Add shared connection controls, durable authority permits, resumable encrypted
  standalone/managed snapshot staging and standalone execution/delegation bindings.
  Preserve saved/effective settings, social delivery identities, measurement coverage
  and privacy revocations while changing the exclusive execution owner.
- 6ee9523: Add public data-only connection and portable template contracts with bounded runtime validation and unchanged publication snapshot semantics.
- bd6af06: Add shared public settings and marketing screen bodies, an optional SiteKit shell,
  same-origin browser/server ports and authoritative D1 settings persistence. Preserve
  saved/effective revisions, read-only grants, explicit conflict review and guarded
  workspace transitions. Publication rules use the shared saved/apply contract.
- bd6af06: Add a public-only Workers/D1 reference host and scaffold with verified Access login,
  explicit human/service grants, actual settings activation receipts, scoped measurement,
  encrypted Meta connections, immutable publication proposals and scheduled delivery.
- bd6af06: Add a public management settings contract and shared host policy for saved versus effective settings, verified application receipts, live permission checks, durable idempotency and optimistic version/authority conflicts. The entry has no private SDK or React dependency; actual host persistence, application effects and management screen migration remain explicit integrations.
- 6ee9523: Add shared marketing contracts and standalone D1 measurement with consent-aware acquisition references, immutable event/outcome/spending identities, trusted signed integration routes, bounded campaign reporting, CSV spending imports and retention/privacy operations. The new marketing subpaths require no managed CMS SDK; existing exports remain compatible. Social delivery and advanced management screens remain separate extensions.

### Patch Changes

- Refresh the external-dependency notice inventory against the current lock-selected installation and verify required integration versions.

- 21d1c9b: Update the shipped public documentation compilation with development-policy inventory and bounded GitHub conformance diagnostic instructions. Runtime APIs and dependency requirements are unchanged.

  Root verification commands are development tooling only; the Cloudflare runtime and distribution are unchanged.
- 4ce9425: Verify stored content and media bytes against the selected snapshot manifest before returning any projection adapter. Missing or modified R2 objects now fail closed instead of silently delivering empty or unchecked content. Hosts must retain both payload objects for every readable revision; no API migration is required.

  Update the packaged Core verification guide to describe the executed content/authority contracts and the host-owned lifecycle boundaries.

## 0.1.0 — npm publication pending

### Added

- Build static Astro sites from one inline, file or HTTP publication, with revision and SHA-256 image checks before rendering.
- Use provider-independent content, media, section, access, search and analytics contracts in independent sites or managed publishing flows.
- Add optional basic Markdown management, typed errors, configuration JSON Schema and package-owned consumer guidance.

### Compatibility

This initial candidate requires Node.js 24+ and Astro 7.3.3 through the supported 7.x range. React-based editing additionally requires the declared optional React/Appkit peers and documented styles. Publication is a separate verified operation.

### Changed

- Use the SiteKit documentation routes under `https://tech-docs.alneas.com/sitekit/` in package metadata and consumer guidance.

- Align npm author, descriptive summary and discovery keywords with the ALNEAS package metadata standard.

- Use public Appkit 0.2.0 for the optional UI/editing integrations. Node.js 24 or later is required; React peers remain compatible with the declared React 19 range.

- Package history is linked from npm/GitHub READMEs and retained per package during builds; reviewed release notes are bound to the exact archive bundle.

- Clarify the unpublished candidate status in packaged README/AI guidance and require per-target delivered-version confirmation before portal ingestion.
