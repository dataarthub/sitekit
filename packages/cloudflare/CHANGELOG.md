# Changelog

## 0.3.0

### Minor Changes

- 43d906b: Expose createMarketingTransfer from the management entry for hosts that transfer measurements and revocations within an existing SQLite transaction. Standalone D1 uses the same row mapping.
- 43d906b: Expose createStoredMarketingServices for host-owned transactional measurement storage. Existing D1 integrations retain the same service entry point.
- 43d906b: Use a site-scoped loadCampaigns callback to enable approved UTM identifiers after consent. Revalidate sessions and incoming events against active campaigns. Standalone analytics handlers drop campaign dimensions unless a trusted catalog is configured.

  In the Standalone example, populate campaigns in sitekit.config.json with source, medium, campaign (UUID v4) and optional content (UUID v4), or set SITEKIT_CAMPAIGNS_ENDPOINT to the HTTPS catalog base ending in /public/sites/api/campaigns. The Worker appends the site ID and checks the returned site ID and origin. A failed lookup disables attribution. Replaying an event after catalog changes preserves its original attribution. The browser isolates identity conflicts during batch retries.

### Patch Changes

- Updated dependencies [43d906b]
  - @alneas/sitekit@0.3.0

## 0.2.1

### Patch Changes

- f17a994: Adopt public Appkit Core ^0.2.2 and React ^0.3.1, delivering corrected declaration documentation and drag accessibility while keeping exact reviewed lockfile resolutions. Update the public consumer fixtures and notices.
- Verify against SiteKit Core 0.2.1 while retaining the compatible runtime peer `^0.2.0`. The published 0.2.0 predecessor remains supported.

## 0.2.0

### Minor Changes

- bd6af06: Add the managed server composition for the existing common management provider,
  with fixed EAOS authority/epoch, fresh native admission, confirmed target application,
  canonical measurement and encrypted Meta execution ports. Document the managed host
  boundary and preserve the existing shared client/screens.

  Add shared connection controls, durable authority permits, resumable encrypted
  standalone/managed snapshot staging and standalone execution/delegation bindings.
  Preserve saved/effective settings, social delivery identities, measurement coverage
  and privacy revocations while changing the exclusive execution owner.
- bd6af06: Add shared public settings and marketing screen bodies, an optional SiteKit shell,
  same-origin browser/server ports and authoritative D1 settings persistence. Preserve
  saved/effective revisions, read-only grants, explicit conflict review and guarded
  workspace transitions. Publication rules use the shared saved/apply contract.
- bd6af06: Add a public-only Workers/D1 reference host and scaffold with verified Access login,
  explicit human/service grants, actual settings activation receipts, scoped measurement,
  encrypted Meta connections, immutable publication proposals and scheduled delivery.
- 6ee9523: Add shared marketing contracts and standalone D1 measurement with consent-aware acquisition references, immutable event/outcome/spending identities, trusted signed integration routes, bounded campaign reporting, CSV spending imports and retention/privacy operations. The new marketing subpaths require no managed CMS SDK; existing exports remain compatible. Social delivery and advanced management screens remain separate extensions.

### Patch Changes

- Raise the optional public Appkit Core integration floor to `^0.2.1` and verify that exact version. Add bilingual GitHub READMEs, support links and technology badges.

- 4ce9425: Verify stored content and media bytes against the selected snapshot manifest before returning any projection adapter. Missing or modified R2 objects now fail closed instead of silently delivering empty or unchecked content. Hosts must retain both payload objects for every readable revision; no API migration is required.

  Update the packaged Core verification guide to describe the executed content/authority contracts and the host-owned lifecycle boundaries.
- Updated dependencies [bd6af06]
- Updated dependencies [21d1c9b]
- Updated dependencies [6ee9523]
- Updated dependencies [bd6af06]
- Updated dependencies [bd6af06]
- Updated dependencies [bd6af06]
- Updated dependencies [6ee9523]
- Updated dependencies [4ce9425]
  - @alneas/sitekit@0.2.0

## 0.1.0 — npm publication pending

### Added

- Project immutable site snapshots into D1/R2 with staging, promotion and rollback through injected Cloudflare bindings.
- Connect host-owned content editing and media libraries through explicit server authorization and storage boundaries.
- Forward analytics through Queue or Analytics Engine and use optional commerce, experiment and social outbox adapters.

### Compatibility

Use the declared `@alneas/sitekit` peer range. Optional editing integrations require the declared Appkit peer; bindings and credentials remain server-owned. This adapter does not bundle private templates, customer settings or infrastructure credentials. Publication is a separate verified operation.

### Changed

- Use the SiteKit documentation routes under `https://tech-docs.alneas.com/sitekit/` in package metadata and consumer guidance.

- Align npm author, descriptive summary and discovery keywords with the ALNEAS package metadata standard.

- Use public Appkit 0.2.0 for the optional UI/editing integrations. Node.js 24 or later is required; React peers remain compatible with the declared React 19 range.

- Package history is linked from npm/GitHub READMEs and retained per package during builds; reviewed release notes are bound to the exact archive bundle.
- Fix adapter tests to resolve the built core package through its workspace export instead of a stale root output alias.
