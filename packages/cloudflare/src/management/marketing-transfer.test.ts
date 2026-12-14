import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { expect, it } from 'vitest';
import { marketingSchemaSql } from '../marketing/index.js';
import { createMarketingTransfer } from './marketing-transfer.js';

it('checks every row before replacement and limits empty replacements to the verified site', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(marketingSchemaSql);
    const scope = { tenantId: 'a', siteId: 'one' };
    const transfer = createMarketingTransfer(scope, async (sql, values) => {
      const statement = db.prepare(sql);
      if (sql.startsWith('SELECT')) return statement.all(...values as SQLInputValue[]);
      statement.run(...values as SQLInputValue[]);
      return [];
    });
    const insert = db.prepare('INSERT INTO sitekit_marketing_revocations VALUES(?,?,?,?)');
    for (const [tenant, site] of [['a', 'one'], ['a', 'two'], ['b', 'one']] as const) {
      insert.run(tenant, site, 'hash', '2026-10-01T00:00:00Z');
    }
    const items = await transfer.exportTransfer();
    expect(items).toHaveLength(1);
    for (const [tenant_id, site_id] of [['a', 'two'], ['b', 'one']]) {
      await expect(transfer.adoptTransfer([...items, { kind: 'measurement', key: 'foreign', value: { tenant_id, site_id } }])).rejects.toMatchObject({code:'conflict'});
      expect(await transfer.exportTransfer()).toEqual(items);
    }
    await transfer.adoptTransfer([]);
    expect(await transfer.exportTransfer()).toEqual([]);
    expect(db.prepare('SELECT COUNT(*) AS n FROM sitekit_marketing_revocations').get()).toEqual({ n: 2 });
  } finally {
    db.close();
  }
});
