#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/49a7828219690efe4a57eddc8effcc2989f46cdb1b7dba5e3834629f3ecd3378/contract';
import startContract from '../../snapshots/49a7828219690efe4a57eddc8effcc2989f46cdb1b7dba5e3834629f3ecd3378/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c9b4c8050205222dade4a9d3bf92ce147dad52ec016ee2e4526680419b46ebee/contract';
import endContract from '../../snapshots/c9b4c8050205222dade4a9d3bf92ce147dad52ec016ee2e4526680419b46ebee/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Pitch',
        column: col('season', 'text', {
          notNull: true,
          default: lit('all year'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
