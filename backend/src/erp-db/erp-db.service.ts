import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, QueryResultRow } from 'pg';

/**
 * Read-only access to the ERP database.
 * The connection is opened read-only at session level on top of the DB role's own restrictions.
 */
@Injectable()
export class ErpDbService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor(config: ConfigService) {
    this.pool = new Pool({
      connectionString: config.getOrThrow<string>('ERP_DATABASE_URL'),
      max: 3,
      statement_timeout: 5000,
      options: '-c default_transaction_read_only=on',
    });
  }

  async query<T extends QueryResultRow>(sql: string): Promise<T[]> {
    const result = await this.pool.query<T>(sql);
    return result.rows;
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
