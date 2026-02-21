/**
 * Database connection singleton.
 * Initializes Knex with the appropriate environment config.
 */

import knex from 'knex';
import knexConfig from '../knexfile.js';
import config from './config.js';

const env = config.nodeEnv === 'production' ? 'production' : 'development';
const db = knex(knexConfig[env]);

export default db;
