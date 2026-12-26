#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/20d49d0b04c6f3411c2cc82501dd7bacc214150786a965629bff526d719b1682/contract';
import endContract from '../../snapshots/20d49d0b04c6f3411c2cc82501dd7bacc214150786a965629bff526d719b1682/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c9b4c8050205222dade4a9d3bf92ce147dad52ec016ee2e4526680419b46ebee/contract';
import startContract from '../../snapshots/c9b4c8050205222dade4a9d3bf92ce147dad52ec016ee2e4526680419b46ebee/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

const { sql: db } = postgres({ contract: contractFromJson<End>(endContract) });

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Pitch',
        column: col('ground', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dataTransform(this.endContract, 'backfill-Pitch-ground', {
        backfillsColumn: { schema: 'public', table: 'Pitch', column: 'ground' },
        check: () => db.public.Pitch.select('id').where((f, fns) => fns.eq(f.ground, null)).limit(1),
        run: [
          () => db.public.Pitch.update({ ground: 'grass' }).where((f, fns) => fns.eq(f.kind, 'tent')),
          () => db.public.Pitch.update({ ground: 'gravel' }).where((f, fns) => fns.eq(f.kind, 'van')),
          () => db.public.Pitch.update({ ground: 'wood' }).where((f, fns) => fns.eq(f.kind, 'cabin')),
        ],
      }),
      this.setNotNull({ schema: 'public', table: 'Pitch', column: 'ground' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Pitch',
        constraint: 'Pitch_ground_check_fe09f732',
        expression: sql`"ground" IN ('grass', 'gravel', 'wood')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
