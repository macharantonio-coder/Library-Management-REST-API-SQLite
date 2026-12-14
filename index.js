const express = require('express');

const {
    logger,
    notFound,
    errorHandler
} = require('./middleware');

const booksRouter = require('./routes/books');

const app = express();

const PORT = 3000;

// 1. Logger middleware
app.use(logger);

// 2. JSON middleware
app.use(express.json());

// 3. Welcome route
app.get('/', (req, res) => {
    res.status(200).send(
        'Welcome to Machar Wuor Machar Library Management REST API!'
    );
});

// 4. Mount books routes
app.use('/books', booksRouter);

// 5. Wildcard route (Express 5)
app.get('/files/*path', (req, res) => {
    res.status(200).json({
        message: 'Wildcard route matched',
        path: req.params.path
    });
});

// 6. Handle unknown URLs
app.use(notFound);

// 7. Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(
        `Server is running on http://localhost:${PORT}`
    );
});