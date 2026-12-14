const express = require('express');
const { requireAuth } = require('../middleware');
const db = require('../database');

const router = express.Router();

// Helper to convert SQLite integer (1/0) back to boolean (true/false)
const formatBook = (row) => ({
    ...row,
    available: Boolean(row.available)
});

// GET all books & POST a new book
router.route('/')
    // DML: SELECT all books
    .get((req, res, next) => {
        db.all('SELECT * FROM books', [], (err, rows) => {
            if (err) return next(err);
            res.status(200).json(rows.map(formatBook));
        });
    })

    // DML: INSERT a new book
    .post((req, res, next) => {
        const { title, author, year, category, available } = req.body;

        if (
            !title ||
            !author ||
            !year ||
            !category ||
            typeof available !== 'boolean' ||
            !Number.isFinite(Number(year))
        ) {
            const error = new Error(
                'Please provide valid title, author, year, category and available.'
            );
            error.status = 400;
            return next(error);
        }

        const sql = `
            INSERT INTO books (title, author, year, category, available)
            VALUES (?, ?, ?, ?, ?)
        `;
        const params = [title, author, Number(year), category, available ? 1 : 0];

        db.run(sql, params, function (err) {
            if (err) return next(err);

            res.status(201).json({
                message: 'Book added successfully',
                book: {
                    id: this.lastID,
                    title,
                    author,
                    year: Number(year),
                    category,
                    available
                }
            });
        });
    });

// DML: SELECT books by category
router.get('/category{/:name}', (req, res, next) => {
    const { name } = req.params;

    if (!name) {
        return db.all('SELECT * FROM books', [], (err, rows) => {
            if (err) return next(err);
            res.status(200).json(rows.map(formatBook));
        });
    }

    const sql = 'SELECT * FROM books WHERE LOWER(category) = LOWER(?)';
    db.all(sql, [name], (err, rows) => {
        if (err) return next(err);
        res.status(200).json(rows.map(formatBook));
    });
});

// BONUS DML: SELECT books by title search
router.get('/search', (req, res, next) => {
    const { title } = req.query;

    if (!title) {
        const error = new Error('Please provide a title to search.');
        error.status = 400;
        return next(error);
    }

    const sql = 'SELECT * FROM books WHERE LOWER(title) LIKE LOWER(?)';
    db.all(sql, [`%${title}%`], (err, rows) => {
        if (err) return next(err);
        res.status(200).json(rows.map(formatBook));
    });
});

// GET, PUT and DELETE one book by ID
router.route('/:id')
    // DML: SELECT one book
    .get((req, res, next) => {
        const id = Number(req.params.id);

        db.get('SELECT * FROM books WHERE id = ?', [id], (err, row) => {
            if (err) return next(err);

            if (!row) {
                const error = new Error('Book not found');
                error.status = 404;
                return next(error);
            }

            res.status(200).json(formatBook(row));
        });
    })

    // DML: UPDATE a book
    .put((req, res, next) => {
        const id = Number(req.params.id);
        const { title, author, year, category, available } = req.body;

        if (
            !title ||
            !author ||
            !year ||
            !category ||
            typeof available !== 'boolean' ||
            !Number.isFinite(Number(year))
        ) {
            const error = new Error('Please provide all valid book fields.');
            error.status = 400;
            return next(error);
        }

        const sql = `
            UPDATE books
            SET title = ?, author = ?, year = ?, category = ?, available = ?
            WHERE id = ?
        `;
        const params = [title, author, Number(year), category, available ? 1 : 0, id];

        db.run(sql, params, function (err) {
            if (err) return next(err);

            if (this.changes === 0) {
                const error = new Error('Book not found');
                error.status = 404;
                return next(error);
            }

            res.status(200).json({
                message: 'Book updated successfully',
                book: {
                    id,
                    title,
                    author,
                    year: Number(year),
                    category,
                    available
                }
            });
        });
    })

    // DML: DELETE a book
    .delete(requireAuth, (req, res, next) => {
        const id = Number(req.params.id);

        db.get('SELECT * FROM books WHERE id = ?', [id], (err, row) => {
            if (err) return next(err);

            if (!row) {
                const error = new Error('Book not found');
                error.status = 404;
                return next(error);
            }

            db.run('DELETE FROM books WHERE id = ?', [id], (delErr) => {
                if (delErr) return next(delErr);

                res.status(200).json({
                    message: 'Book deleted successfully',
                    book: formatBook(row)
                });
            });
        });
    });

module.exports = router;