# Library Management REST API – SQLite Database Integration

## Student Information

- **Name:** Machar Wuor Machar
- **NIM:** 20250040207
- **Assignment:** Connecting into Databases
- **Project:** Library Management REST API
- **Database:** SQLite
- **Backend:** Node.js, Express 5 and JavaScript
- **API testing:** Postman

## 1. Project Overview

This project extends the Library Management REST API by connecting it to an SQLite database. Instead of keeping book records only in a JavaScript array, the application stores them in the `books` table in `database.sqlite`.

The API supports creating, reading, updating and deleting book records (CRUD). It also includes category filtering, title searching, request logging, input validation, authentication for the DELETE route, and JSON error handling.

Each book has these fields:

- `id` – automatically generated primary key
- `title` – book title
- `author` – author's name
- `year` – publication year
- `category` – book category
- `available` – availability (`true` or `false` in API responses)

## 2. Project Structure

```text
project/
├── database.js
├── database.sqlite
├── index.js
├── middleware.js
├── package.json
├── package-lock.json
├── README.md
├── .gitignore
├── routes/
│   └── books.js
└── screenshots/
    └── Postman evidence
```

## 3. Database Connection and Table Creation

The `database.js` file uses the `sqlite3` package to open the database file. The database file is located in the project root and is named `database.sqlite`.

When the application starts, it runs this SQL table definition if the table does not already exist:

```sql
CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    year INTEGER NOT NULL,
    category TEXT NOT NULL,
    available INTEGER NOT NULL DEFAULT 1
);
```

This is a DDL (Data Definition Language) statement because it creates the database table and defines its columns.

If the `books` table is empty, `database.js` inserts five initial book records. This allows a fresh database to start with sample data. Existing records are not re-seeded when the table already contains data.

## 4. SQL Operations (DML)

The routes in `routes/books.js` use SQL statements to work with the database:

| Operation | SQL statement | Purpose |
|---|---|---|
| Read all books | `SELECT * FROM books` | Retrieve all books |
| Read one book | `SELECT * FROM books WHERE id = ?` | Retrieve a book by ID |
| Add a book | `INSERT INTO books (...) VALUES (...)` | Insert a new record |
| Update a book | `UPDATE books SET ... WHERE id = ?` | Change an existing record |
| Delete a book | `DELETE FROM books WHERE id = ?` | Remove a record |
| Filter category | `SELECT * FROM books WHERE LOWER(category) = LOWER(?)` | Find books by category |
| Search title | `SELECT * FROM books WHERE LOWER(title) LIKE LOWER(?)` | Search titles |

These are DML (Data Manipulation Language) operations because they retrieve or modify records in the table. The application uses parameterized SQL queries (`?`) to pass values safely rather than concatenating user input into SQL strings.

The API converts SQLite's integer value for `available` (1 or 0) into a JavaScript boolean (`true` or `false`) in its JSON responses.

## 5. Installation

Install Node.js, then open this project folder in VS Code. Open the integrated terminal and run:

```bash
npm install
```

This installs the dependencies listed in `package.json`, including Express, SQLite3 and Nodemon.

## 6. Start the Server

Run:

```bash
npm run dev
```

The API runs at:

```text
http://localhost:3000
```

The terminal should show that the server is running and that it connected to the SQLite database.

The SQLite database file is included in this repository. If `database.sqlite` is not present in a fresh copy, the application creates it and creates/seeds the table when it starts.

## 7. API Endpoints

| Method | Endpoint | Description | Expected status |
|---|---|---|---|
| GET | `/` | Welcome message | 200 |
| GET | `/books` | Retrieve all books | 200 |
| GET | `/books/:id` | Retrieve one book | 200 / 404 |
| POST | `/books` | Add a book | 201 / 400 |
| PUT | `/books/:id` | Update a book | 200 / 400 / 404 |
| DELETE | `/books/:id` | Delete a book | 200 / 401 / 404 |
| GET | `/books/category` | Retrieve all books | 200 |
| GET | `/books/category/:name` | Filter books by category | 200 |
| GET | `/books/search?title=Bumi` | Search by title (bonus) | 200 / 400 |
| GET | `/files/*path` | Demonstrate an Express 5 named wildcard | 200 |
| Other paths | Any unknown URL | JSON not-found response | 404 |

## 8. Example POST Request

Send a POST request to `http://localhost:3000/books` with **Body → raw → JSON**:

```json
{
  "title": "Atomic Habits",
  "author": "James Clear",
  "year": 2018,
  "category": "Self-help",
  "available": true
}
```

The database automatically generates the new `id`. A successful insert returns `201 Created`.

## 9. Authentication

The DELETE endpoint uses the `requireAuth` middleware. In Postman, open **Authorization**, choose **Bearer Token**, and enter:

```text
library-secret
```

The request must send the header:

```text
Authorization: Bearer library-secret
```

A DELETE request without the correct token returns `401 Unauthorized`.

## 10. Validation and Error Handling

The API validates required book fields before inserting or updating a record.

Examples of responses:

- Invalid or missing book fields: `400 Bad Request`
- Book ID does not exist: `404 Not Found`
- Unknown endpoint: `404 Not Found`
- DELETE request without a valid token: `401 Unauthorized`

Errors are returned as JSON. The `notFound` and `errorHandler` middleware are defined in `middleware.js` and registered after the application routes in `index.js`.

## 11. Middleware and Routing

The application uses these middleware components:

1. `logger` – logs the request method and URL.
2. `express.json()` – parses JSON request bodies.
3. `requireAuth` – protects the DELETE route.
4. `notFound` – handles unknown endpoints.
5. `errorHandler` – sends errors as JSON.

Book endpoints are separated into `routes/books.js` and mounted in `index.js` using:

```js
app.use('/books', booksRouter);
```

## 12. Postman Evidence

The `screenshots/` folder contains the supplied Postman screenshots. The evidence includes the welcome route, book listing, POST, PUT, DELETE, category filtering, wildcard route, unknown URL, title search, invalid POST input, and unknown book ID.

The screenshots are supporting evidence. The source code and SQLite database are the working project.

## 13. GitHub Submission

Upload the project source files, `database.sqlite`, `README.md`, and the `screenshots/` folder to the GitHub repository.

Do **not** upload `node_modules/`. GitHub can recreate the dependencies from `package.json` and `package-lock.json` by running `npm install`.
