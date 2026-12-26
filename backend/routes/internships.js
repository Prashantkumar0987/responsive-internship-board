
'use strict';

const express = require('express');
const { randomUUID } = require('node:crypto');
const { createLogger } = require('../src/logger');

function createInternshipRouter(db, { logger = createLogger() } = {}) {
    const router = express.Router();

    function validateInternship(data) {
        const requiredFields = [
            'title',
            'company',
            'domain',
            'location',
            'work_mode',
            'description'
        ];

        for (const field of requiredFields) {
            if (
                typeof data[field] !== 'string' ||
                data[field].trim() === ''
            ) {
                return `${field} is required`;
            }
        }

        return null;
    }

    // GET: List internships with pagination and search
    router.get('/', (req, res) => {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;

            const q = typeof req.query.q === 'string'
                ? req.query.q.trim()
                : '';

            if (
                !Number.isInteger(page) ||
                !Number.isInteger(limit) ||
                page < 1 ||
                limit < 1 ||
                limit > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid page or limit'
                });
            }

            const offset = (page - 1) * limit;
            const search = `%${q}%`;

            const where = q
                ? `WHERE title LIKE ?
                   OR company LIKE ?
                   OR domain LIKE ?`
                : '';

            const params = q
                ? [search, search, search]
                : [];

            const total = db.prepare(`
                SELECT COUNT(*) AS count
                FROM internships
                ${where}
            `).get(...params).count;

            const internships = db.prepare(`
                SELECT *
                FROM internships
                ${where}
                ORDER BY created_at DESC
                LIMIT ? OFFSET ?
            `).all(...params, limit, offset);

            return res.status(200).json({
                success: true,
                data: internships,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            logger.error('internships.fetch_failed', {
                error_name: error.name,
                error_message: error.message,
                request_id: req.id
            });

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch internships'
            });
        }
    });

    // GET: Get internship by ID
    router.get('/:id', (req, res) => {
        try {
            const internship = db.prepare(`
                SELECT *
                FROM internships
                WHERE id = ?
            `).get(req.params.id);

            if (!internship) {
                return res.status(404).json({
                    success: false,
                    message: 'Internship not found'
                });
            }

            return res.status(200).json({
                success: true,
                data: internship
            });

        } catch (error) {
            logger.error('internship.fetch_by_id_failed', {
                error_name: error.name,
                error_message: error.message,
                request_id: req.id
            });

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch internship'
            });
        }
    });

    // POST: Create internship
    router.post('/', (req, res) => {
        try {
            const error = validateInternship(req.body);

            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error
                });
            }

            const {
                title,
                company,
                domain,
                location,
                work_mode,
                description,
                stipend = '',
                duration = '',
                skills = ''
            } = req.body;

            const id = randomUUID();

            db.prepare(`
                INSERT INTO internships (
                    id, title, company, domain, location,
                    work_mode, description, stipend, duration, skills
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                id,
                title.trim(),
                company.trim(),
                domain.trim(),
                location.trim(),
                work_mode.trim(),
                description.trim(),
                stipend,
                duration,
                skills
            );

            return res.status(201).json({
                success: true,
                message: 'Internship created successfully',
                data: { id }
            });

        } catch (error) {
            logger.error('internship.create_failed', {
                error_name: error.name,
                error_message: error.message,
                request_id: req.id
            });

            return res.status(500).json({
                success: false,
                message: 'Failed to create internship'
            });
        }
    });

    // PUT: Update internship
    router.put('/:id', (req, res) => {
        try {
            const error = validateInternship(req.body);

            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error
                });
            }

            const {
                title,
                company,
                domain,
                location,
                work_mode,
                description,
                stipend = '',
                duration = '',
                skills = ''
            } = req.body;

            const result = db.prepare(`
                UPDATE internships
                SET
                    title = ?,
                    company = ?,
                    domain = ?,
                    location = ?,
                    work_mode = ?,
                    description = ?,
                    stipend = ?,
                    duration = ?,
                    skills = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `).run(
                title.trim(),
                company.trim(),
                domain.trim(),
                location.trim(),
                work_mode.trim(),
                description.trim(),
                stipend,
                duration,
                skills,
                req.params.id
            );

            if (result.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Internship not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Internship updated successfully'
            });

        } catch (error) {
            logger.error('internship.update_failed', {
                error_name: error.name,
                error_message: error.message,
                request_id: req.id
            });

            return res.status(500).json({
                success: false,
                message: 'Failed to update internship'
            });
        }
    });

    // DELETE: Delete internship
    router.delete('/:id', (req, res) => {
        try {
            const result = db.prepare(`
                DELETE FROM internships
                WHERE id = ?
            `).run(req.params.id);

            if (result.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Internship not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Internship deleted successfully'
            });

        } catch (error) {
            logger.error('internship.delete_failed', {
                error_name: error.name,
                error_message: error.message,
                request_id: req.id
            });

            return res.status(500).json({
                success: false,
                message: 'Failed to delete internship'
            });
        }
    });

    return router;
}

module.exports = { createInternshipRouter };
