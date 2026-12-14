import type { AnalyticsEvent, CampaignContext } from './events.js';

const id = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const keys = ['source', 'medium', 'campaign', 'content'] as const;
const verified = new WeakMap<AnalyticsEvent, CampaignContext>();

export function campaignCandidate(url: URL, saved: unknown): unknown {
  const query = url.searchParams;
  if (![...query.keys()].some(key => /^utm_/i.test(key))) return saved;
  if ([...query.keys()].some(key => /^utm_/i.test(key) && key !== key.toLowerCase())) return;
  const candidate: CampaignContext = {};
  for (const key of keys) {
    const values = query.getAll('utm_' + key);
    if (values.length > 1) return;
    if (values.length) candidate[key] = values[0]!;
  }
  return candidate;
}

export function approvedCampaign(candidate: unknown, catalog: unknown): CampaignContext | undefined {
  if (!candidate || typeof candidate !== 'object' || !Array.isArray(catalog) || catalog.length > 5000) return;
  const {source, medium, campaign, content} = candidate as CampaignContext;
  if (!source || !medium || !campaign || !/^[a-z][a-z_]{0,31}$/.test(source) ||
      !/^[a-z][a-z_]{0,31}$/.test(medium) || !id.test(campaign) || (content !== undefined && !id.test(content))) return;
  if (!catalog.some(row => row && row.source === source && row.medium === medium && row.campaign === campaign && row.content === content)) return;
  return {source, medium, campaign, ...(content ? {content} : {})};
}

export function callbackEvent(event: AnalyticsEvent): AnalyticsEvent {
  const copy = structuredClone(event);
  if (event.campaign?.campaign) verified.set(copy, structuredClone(event.campaign));
  return copy;
}

export function campaignFields(event: AnalyticsEvent) {
  const value = verified.get(event);
  return value ? {campaign_id:value.campaign, campaign_name:value.campaign, campaign_source:value.source,
    campaign_medium:value.medium, ...(value.content ? {campaign_content:value.content} : {})} : {};
}
