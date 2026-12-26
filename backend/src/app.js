
'use strict';

const express = require('express');
const cors = require('cors');
const path = require('node:path');

const { createInternshipRouter } = require('../routes/internships');
const { securityHeaders } = require('./security');
const { applicationsRouter } = require('./applications');

const { requestId } = require('./request-id');
const { createLogger, requestLogger } = require('./logger');
const { healthRouter } = require('./health');

function createApp(db, options = {}) {
    const logger = options.logger || createLogger({
        level: process.env.LOG_LEVEL || 'info'
    });

    const app = express();

    app.disable('x-powered-by');

    // Request ID: first middleware
    app.use(requestId());

    // Security middleware
    app.use(securityHeaders());

    // Health and readiness endpoints
    app.use('/api', healthRouter(db));

    // Request logging
    app.use(requestLogger(logger));

    // Other middleware
    app.use(cors());
    app.use(express.json({ limit: '20kb' }));

    // Serve frontend files
    app.use(express.static(path.join(__dirname, '..', 'public')));

    // Task 2: Internship routes
    app.use(
        '/api/internships',
        createInternshipRouter(db, { logger })
    );

    // Task 3: Application route
    app.use(
        applicationsRouter(db, {
            limit: options.applyLimit,
            logger
        })
    );

    return app;
}

module.exports = { createApp };
