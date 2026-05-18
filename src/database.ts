// import knex, Knex from 'knex';

import knex from 'knex';
import type { Knex } from 'knex';
import { env } from './env/index.js';

const setupKnex = knex;

export const config: Knex.Config = {
    client: env.DATABASE_CLIENT,
    connection: env.DATABASE_CLIENT === 'sqlite' ? {
        filename: env.DATABASE_URL,
    } : env.DATABASE_URL,
    useNullAsDefault: true,
    migrations: {
        extension: 'ts',
        directory: './db/migrations',
    }
} 

export const knex2 = setupKnex(config)