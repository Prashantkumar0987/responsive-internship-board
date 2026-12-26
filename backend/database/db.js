
'use strict';

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { createLogger } = require('../src/logger');

const logger = createLogger({
    level: process.env.LOG_LEVEL || 'info'
});

const databasePath = path.resolve(
    __dirname,
    process.env.DATABASE_PATH || './internships.db'
);

fs.mkdirSync(path.dirname(databasePath), {
    recursive: true
});

const db = new Database(databasePath);

db.pragma('foreign_keys = ON');

const schemaPath = path.join(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.exec(schema);

// Migration: add applications_open to existing databases
const columns = db.prepare(
    'PRAGMA table_info(internships)'
).all();

const hasApplicationsOpen = columns.some(
    column => column.name === 'applications_open'
);

if (!hasApplicationsOpen) {
    db.exec(`
        ALTER TABLE internships
        ADD COLUMN applications_open INTEGER NOT NULL DEFAULT 1
    `);
}

logger.info('database.connected', {
    database: path.basename(databasePath)
});

module.exports = db;
