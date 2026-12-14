const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// DDL: Create the books table if it does not exist
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            year INTEGER NOT NULL,
            category TEXT NOT NULL,
            available INTEGER NOT NULL DEFAULT 1
        )
    `, (err) => {
        if (err) {
            console.error('Error creating books table:', err.message);
            return;
        }

        // Seed initial 5 books if the table is empty
        db.get('SELECT COUNT(*) AS count FROM books', (err, row) => {
            if (!err && row.count === 0) {
                const insertStmt = db.prepare(`
                    INSERT INTO books (title, author, year, category, available)
                    VALUES (?, ?, ?, ?, ?)
                `);

                const initialBooks = [
                    ['Laskar Pelangi', 'Andrea Hirata', 2005, 'Fiction', 1],
                    ['Bumi', 'Tere Liye', 2014, 'Fantasy', 1],
                    ['Negeri 5 Menara', 'Ahmad Fuadi', 2009, 'Drama', 0],
                    ['The Alchemist', 'Paulo Coelho', 1988, 'Fiction', 1],
                    ['Harry Potter', 'J.K. Rowling', 1997, 'Fantasy', 1]
                ];

                initialBooks.forEach((book) => insertStmt.run(book));
                insertStmt.finalize();
                console.log('Seeded initial books into SQLite database.');
            }
        });
    });
});

module.exports = db;