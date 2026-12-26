#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/20d49d0b04c6f3411c2cc82501dd7bacc214150786a965629bff526d719b1682/contract';
import startContract from '../../snapshots/20d49d0b04c6f3411c2cc82501dd7bacc214150786a965629bff526d719b1682/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e7afe192af73f70373ace1f9aedb4504b1a9f52a04a8b18ba4b2b643deac9482/contract';
import endContract from '../../snapshots/e7afe192af73f70373ace1f9aedb4504b1a9f52a04a8b18ba4b2b643deac9482/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Stay',
        columns: [
          col('arrives', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guestId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nights', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('pitchId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Stay',
        index: 'Stay_guestId_idx_39c95865',
        columns: ['guestId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Stay',
        index: 'Stay_pitchId_idx_41c75646',
        columns: ['pitchId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Stay',
        foreignKey: {
          name: 'Stay_guestId_fkey',
          columns: ['guestId'],
          references: { schema: 'public', table: 'Guest', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Stay',
        foreignKey: {
          name: 'Stay_pitchId_fkey',
          columns: ['pitchId'],
          references: { schema: 'public', table: 'Pitch', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
