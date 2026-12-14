import { ManagementFault, type ManagementScope } from '@alneas/sitekit/management';
import type { SiteTransferItem } from './transfer-peer.js';

/** One result row from the transaction-bound SQLite executor. */
export type MarketingTransferRow = Record<string, unknown>;
/**
 * Executes a statement inside the host's existing SQLite transaction.
 * @param sql - A statement with positional placeholders.
 * @param values - Values to bind to those placeholders.
 * @returns Rows for reads and an empty array for writes. Reject on failure so the host rolls back.
 * @example
 * import type { MarketingTransferExecutor } from '@alneas/sitekit-cloudflare/management';
 * export const bind = (executor: MarketingTransferExecutor): MarketingTransferExecutor =>
 *   (sql, values) => executor(sql, values);
 */
export type MarketingTransferExecutor = (sql: string, values: unknown[]) => Promise<readonly MarketingTransferRow[]>;
const records = 'sitekit_marketing_records';
const revocations = 'sitekit_marketing_revocations';
const recordColumns = ['tenant_id', 'site_id', 'kind', 'record_id', 'fingerprint', 'write_id', 'occurred_at', 'attribution_id', 'event_name', 'outcome_kind', 'source', 'medium', 'campaign', 'amount_minor', 'currency'];
const revocationColumns = ['tenant_id', 'site_id', 'reference_hash', 'forgotten_at'];

// Standalone D1 queues the same statements in its larger activation batch.
export function marketingReplacements(scope: ManagementScope, items: readonly SiteTransferItem[]) {
  const commands = [records, revocations].map(table => ({
    sql: `DELETE FROM ${table} WHERE tenant_id=? AND site_id=?`,
    values: [scope.tenantId, scope.siteId] as unknown[],
  }));
  for (const item of items) {
    if (item.kind !== 'measurement' && item.kind !== 'revocation') continue;
    const row = item.value as MarketingTransferRow;
    if (!row || row.tenant_id !== scope.tenantId || row.site_id !== scope.siteId) throw new ManagementFault('conflict');
    const measurement = item.kind === 'measurement';
    const columns = measurement ? recordColumns : revocationColumns;
    commands.push({
      sql: `INSERT INTO ${measurement ? records : revocations}(${columns.join(',')}) VALUES(${columns.map(() => '?').join(',')})`,
      values: columns.map(column => row[column] ?? null),
    });
  }
  return commands;
}

/**
 * Transfers marketing records and privacy revocations inside a host transaction.
 * @param scope - Site and tenant verified by the host.
 * @param execute - SQLite executor bound to the caller's transaction. Return rows for reads
 * and an empty array for writes. Propagate failures so the host rolls back the entire transfer.
 * @returns Scoped export and replacement operations. An empty marketing set clears this site.
 * @example
 * import { createMarketingTransfer } from '@alneas/sitekit-cloudflare/management';
 * export const bind = (...args: Parameters<typeof createMarketingTransfer>) => createMarketingTransfer(...args);
 */
export function createMarketingTransfer(scope: ManagementScope, execute: MarketingTransferExecutor) {
  const site = Object.freeze({ tenantId: scope.tenantId, siteId: scope.siteId });
  const read = (table: string) => execute(`SELECT * FROM ${table} WHERE tenant_id=? AND site_id=?`, [site.tenantId, site.siteId]);
  return {
    /**
     * Read measurement and revocation records for the verified site in the active transaction.
     * @returns Scoped transfer items suitable for the site transfer protocol.
     * @example
     * import { createMarketingTransfer } from '@alneas/sitekit-cloudflare/management';
     * export const read = (port: ReturnType<typeof createMarketingTransfer>) => port.exportTransfer();
     */
    async exportTransfer(): Promise<SiteTransferItem[]> {
      const items: SiteTransferItem[] = [];
      for (const row of await read(records)) items.push({ kind: 'measurement', key: JSON.stringify([row.kind, row.record_id]), value: row });
      for (const row of await read(revocations)) items.push({ kind: 'revocation', key: String(row.reference_hash), value: row });
      return items;
    },
    /**
     * Replace the site's measurements and revocations inside the active transaction.
     * @param items - Transfer items from the verified site. An empty set clears its marketing data.
     * @returns Completion after the replacement statements have run. The host commits the transaction.
     * @example
     * import { createMarketingTransfer, type SiteTransferItem } from '@alneas/sitekit-cloudflare/management';
     * export const adopt = (port: ReturnType<typeof createMarketingTransfer>, items: readonly SiteTransferItem[]) =>
     *   port.adoptTransfer(items);
     */
    async adoptTransfer(items: readonly SiteTransferItem[]) {
      for (const command of marketingReplacements(site, items)) await execute(command.sql, command.values);
    },
  };
}
