
'use strict';

const express = require('express');

/**
 * Health and readiness endpoints.
 */
function healthRouter(
  db,
  { version = process.env.APP_VERSION || 'dev' } = {}
) {
  const router = express.Router();

  // Check whether the application process is alive.
  router.get('/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      data: {
        uptime_s: Math.floor(process.uptime()),
        version
      }
    });
  });

  // Check whether the database is ready.
  router.get('/ready', (req, res) => {
    try {
      db.prepare('SELECT 1').get();

      res.status(200).json({
        status: 'ok',
        data: {
          db: 'ok'
        }
      });
    } catch (error) {
      res.status(503).json({
        status: 'error',
        error: {
          code: 'NOT_READY',
          message: 'Database is not ready'
        }
      });
    }
  });

  return router;
}

module.exports = { healthRouter };
