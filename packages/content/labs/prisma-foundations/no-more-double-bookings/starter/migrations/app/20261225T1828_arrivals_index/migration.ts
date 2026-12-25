#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/e7afe192af73f70373ace1f9aedb4504b1a9f52a04a8b18ba4b2b643deac9482/contract';
import startContract from '../../snapshots/e7afe192af73f70373ace1f9aedb4504b1a9f52a04a8b18ba4b2b643deac9482/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f211ded1d5b316d99538edc90b83ff14fb4137610160c94cea40d68476c765a3/contract';
import endContract from '../../snapshots/f211ded1d5b316d99538edc90b83ff14fb4137610160c94cea40d68476c765a3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createIndex({
        schema: 'public',
        table: 'Stay',
        index: 'Stay_arrives_idx_e9b58bd2',
        columns: ['arrives'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
