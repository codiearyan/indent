#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5156b5337149254ca0e535422b431c766bf7911c1e01e1d3b460bb64fab7bd20/contract';
import endContract from '../../snapshots/5156b5337149254ca0e535422b431c766bf7911c1e01e1d3b460bb64fab7bd20/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f211ded1d5b316d99538edc90b83ff14fb4137610160c94cea40d68476c765a3/contract';
import startContract from '../../snapshots/f211ded1d5b316d99538edc90b83ff14fb4137610160c94cea40d68476c765a3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'StayNight',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('night', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('pitchId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stayId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'StayNight',
        constraint: 'StayNight_pitchId_night_key',
        columns: ['pitchId', 'night'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'StayNight',
        index: 'StayNight_pitchId_idx_41c75646',
        columns: ['pitchId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'StayNight',
        index: 'StayNight_stayId_idx_54c90e03',
        columns: ['stayId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StayNight',
        foreignKey: {
          name: 'StayNight_pitchId_fkey',
          columns: ['pitchId'],
          references: { schema: 'public', table: 'Pitch', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StayNight',
        foreignKey: {
          name: 'StayNight_stayId_fkey',
          columns: ['stayId'],
          references: { schema: 'public', table: 'Stay', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
