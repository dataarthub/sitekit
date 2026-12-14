import type { MarketingRecord } from './reports.js';
import type { CloudflareD1Database, CloudflareD1Statement } from '../types.js';
import type { MarketingScope } from '@alneas/sitekit/marketing';

/** Existing prepared statement contract used by standalone measurement. */
export type MarketingStatement = CloudflareD1Statement;
/** Minimal transactional D1 binding required for replay-safe bounded imports. */
export interface MarketingDatabase extends CloudflareD1Database {
  /**
   * Executes statements atomically and returns their rows in order.
   * @param statements - Prepared statements with bound values and RETURNING columns.
   * @returns Ordered statement results; any statement failure rolls back the batch.
   * @example
   * import type { MarketingDatabase, MarketingStatement } from '@alneas/sitekit-cloudflare/marketing';
   * export function batch(db: MarketingDatabase, statements: MarketingStatement[]) { return db.batch(statements); }
   */
  batch(statements: MarketingStatement[]): Promise<MarketingBatchResult[]>;
}
/** Returned rows from a transactional measurement write or snapshot read. */
export interface MarketingBatchResult {
  /** Statement result rows; each write returns its original insertion receipt. */
  results: Record<string, unknown>[];
}
/** Explicit standalone storage, scope, collection coverage and retention settings. */
export interface D1MarketingOptions {
  /** Provisioned D1 binding with marketingSchemaSql applied. */
  database: MarketingDatabase;
  /** Host-authenticated scope; every database operation includes it. */
  scope: MarketingScope;
  /** UTC/offset instant when collection began; does not imply complete ad-spend coverage. */
  startedAt: string;
  /** Retention in whole days, from 30 to 365; defaults to 90. */
  retentionDays?: number;
  /**
   * Supplies the clock for timestamp bounds, retention and report freshness.
   * @returns A valid current date.
   * @example
   * import type { D1MarketingOptions } from '@alneas/sitekit-cloudflare/marketing';
   * export function now(options: D1MarketingOptions) { return options.now?.() ?? new Date(); }
   */
  now?: () => Date;
}

/** Normalized measurement write. attribution_id contains only a SHA-256 digest or null. */
export type MeasurementWrite = Omit<MarketingRecord, 'acquisition'> & {
  /** Stable content digest for detecting changed replays. */
  fingerprint: string;
  /** Receipt token shared by the records of one request. */
  writeId: string;
};
/** Scoped persistence operations for the canonical measurement engine. */
export interface MeasurementStore {
  /**
   * Commit the batch atomically. Reject changed replays and clear revoked references before insertion.
   * @param scope - Verified tenant and site for every row.
   * @param rows - Records sharing one write token. Deduplicate by scope, kind and record ID.
   * @returns Original write IDs in input order, including receipts for duplicate records.
   * @example
   * import type { MeasurementStore, MeasurementWrite } from '@alneas/sitekit-cloudflare/marketing';
   * export function persist(store: MeasurementStore, rows: MeasurementWrite[]) {
   *   return store.write({ siteId: 'example' }, rows);
   * }
   */
  write(scope: MarketingScope, rows: readonly MeasurementWrite[]): Promise<string[]>;
  /**
   * Read one snapshot with last non-direct acquisition per outcome within 30 days.
   * Order by time, kind and ID. Include row 10001 to signal overflow.
   * @param scope - Verified tenant and site for both records and acquisition.
   * @param range - Half-open period and earliest eligible acquisition instant.
   * @returns Ordered records including the acquisition JSON for attributed outcomes.
   * @example
   * import type { MeasurementStore } from '@alneas/sitekit-cloudflare/marketing';
   * export function period(store: MeasurementStore, from: string, to: string) {
   *   return store.report({ siteId: 'example' }, { retainedFrom: from, from, to });
   * }
   */
  report(scope: MarketingScope, range: {
    /** Earliest retained collection instant. */
    retainedFrom: string;
    /** Inclusive UTC period start. */
    from: string;
    /** Exclusive UTC period end. */
    to: string;
  }): Promise<MarketingRecord[]>;
  /**
   * Revoke future attribution and unlink existing records in one transaction.
   * @param scope - Verified tenant and site for the revocation.
   * @param request - Hashed reference and revocation instant.
   * @returns Completion after both changes are durable.
   * @example
   * import type { MeasurementStore } from '@alneas/sitekit-cloudflare/marketing';
   * export function revoke(store: MeasurementStore, referenceHash: string) {
   *   return store.forget({ siteId: 'example' }, { referenceHash, forgottenAt: new Date().toISOString() });
   * }
   */
  forget(scope: MarketingScope, request: {
    /** Lowercase SHA-256 digest of the attribution identifier. */
    referenceHash: string;
    /** UTC instant of the request. */
    forgottenAt: string;
  }): Promise<void>;
  /**
   * Delete expired records while retaining privacy revocations.
   * @param scope - Verified tenant and site for the deletion.
   * @param cutoff - Delete records strictly before this UTC instant.
   * @returns Number of records deleted.
   * @example
   * import type { MeasurementStore } from '@alneas/sitekit-cloudflare/marketing';
   * export function expire(store: MeasurementStore, cutoff: string) {
   *   return store.purge({ siteId: 'example' }, cutoff);
   * }
   */
  purge(scope: MarketingScope, cutoff: string): Promise<number>;
}
