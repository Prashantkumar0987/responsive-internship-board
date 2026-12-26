
'use strict';

require('dotenv').config();

const db = require('./database/db');
const { createApp } = require('./src/app');
const { createLogger } = require('./src/logger');

const logger = createLogger({
    level: process.env.LOG_LEVEL || 'info'
});

const app = createApp(db, { logger });

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, '0.0.0.0', () => {
        logger.info('server.started', {
            port: PORT
        });
    });
}

module.exports = app;
