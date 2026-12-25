#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/49a7828219690efe4a57eddc8effcc2989f46cdb1b7dba5e3834629f3ecd3378/contract';
import endContract from '../../snapshots/49a7828219690efe4a57eddc8effcc2989f46cdb1b7dba5e3834629f3ecd3378/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Guest',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Pitch',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('nightPence', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('power', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Pitch_kind_check_c98e520f', sql`"kind" IN ('tent', 'van', 'cabin')`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Guest',
        constraint: 'Guest_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Pitch',
        constraint: 'Pitch_name_key',
        columns: ['name'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
