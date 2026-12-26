
'use strict';

const express = require('express');
const { randomUUID } = require('node:crypto');

const { validateApplication } = require('../shared/validate-application');
const { fail, ok } = require('./app-helpers');
const { rateLimit } = require('./security');
const { createLogger } = require('./logger');

function applicationsRouter(
  db,
  {
    limit = { windowMs: 10 * 60 * 1000, max: 5 },
    logger = createLogger()
  } = {}
) {
  const router = express.Router();

  router.post(
    '/api/internships/:id/applications',
    rateLimit(limit),
    (req, res) => {
      try {
        // 1. Find internship
        const internship = db.prepare(
          'SELECT id, applications_open FROM internships WHERE id = ?'
        ).get(req.params.id);

        if (!internship) {
          return fail(res, 404, 'NOT_FOUND', 'Internship not found.');
        }

        // 2. Check whether applications are open
        if (internship.applications_open === 0) {
          return fail(
            res,
            409,
            'APPLICATIONS_CLOSED',
            'Applications for this internship are closed.'
          );
        }

        // 3. Validate application data
        const result = validateApplication(req.body || {});

        if (!result.ok) {
          const details = Object.entries(result.errors).map(
            ([field, message]) => ({ field, message })
          );

          return fail(
            res,
            400,
            'VALIDATION_ERROR',
            'Please check your application details.',
            details
          );
        }

        const clean = result.clean;

        // 4. Insert application using SQL placeholders
        const insert = db.prepare(`
          INSERT INTO applications
          (id, internship_id, name, email, portfolio_url, message)
          VALUES (?, ?, ?, ?, ?, ?)
        `);

        const id = randomUUID();

        insert.run(
          id,
          internship.id,
          clean.name,
          clean.email,
          clean.portfolio_url || null,
          clean.message || null
        );

        // 5. Log without personal information
        logger.info('application.saved', {
          internship_id: internship.id,
          application_id: id,
          request_id: req.id
        });

        return ok(
          res,
          {
            id,
            internship_id: internship.id,
            created_at: db.prepare(
              'SELECT created_at FROM applications WHERE id = ?'
            ).get(id).created_at
          },
          {},
          201
        );

      } catch (error) {
        if (error.message && error.message.includes('UNIQUE')) {
          return fail(
            res,
            409,
            'DUPLICATE_APPLICATION',
            'You have already applied for this internship.'
          );
        }

        logger.error('application.submission_failed', {
          error_name: error.name,
          request_id: req.id
        });

        return fail(
          res,
          500,
          'INTERNAL_ERROR',
          'Something went wrong. Please try again later.'
        );
      }
    }
  );

  return router;
}

module.exports = { applicationsRouter };
