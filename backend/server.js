const express = require('express');
const cors = require('cors');
// const mysql = require('mysql');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const router = express.Router();
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json()); // Allow JSON body parsing
 

// MySQL Database Connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'miniproject' // Ensure correct database name
});

connection.connect(err => {
    if (err) {
        console.error('Database connection failed:', err.stack);
        return;
    }
    console.log('Connected to MySQL database');
});

// Route to Get Book by ID
app.get('/book/:id', (req, res) => {
    const bookId = req.params.id;
    const sql = "SELECT title FROM Books WHERE book_id = ?"; // Fetch only title

    connection.query(sql, [bookId], (err, data) => {
        if (err) {
            console.error('Query error:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        if (data.length === 0) return res.status(404).json({ message: "Book not found" });
        return res.json({ title: data[0].title });
    });
});

// Route to Get Member Name by ID
app.get('/member/:id', (req, res) => {
    const memberId = req.params.id;
    const sql = "SELECT first_name, last_name FROM Members WHERE member_id = ?"; 

    connection.query(sql, [memberId], (err, data) => {
        if (err) {
            console.error('Query error:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        if (data.length === 0) return res.status(404).json({ message: "Member not found" });

        const fullName = `${data[0].first_name} ${data[0].last_name}`;
        return res.json({ name: fullName });
    });
});

app.post('/loan', (req, res) => {
    const { memberId, bookId, action } = req.body;

    if (!memberId || !bookId || !action) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const currentDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 weeks from loan date
    const dueDateFormatted = dueDate.toISOString().slice(0, 10);

    if (action === "Borrow") {
        // Check if book is available
        connection.query("SELECT copies_available FROM Books WHERE book_id = ?", [bookId], (err, data) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (data.length === 0 || data[0].copies_available <= 0) {
                return res.status(400).json({ error: "Book not available" });
            }

            // Insert new loan record
            const sql = "INSERT INTO Loans (member_id, book_id, loan_date, due_date) VALUES (?, ?, ?, ?)";
            connection.query(sql, [memberId, bookId, currentDate, dueDateFormatted], (err) => {
                if (err) return res.status(500).json({ error: 'Error inserting loan' });

                // Decrease book copies
                connection.query("UPDATE Books SET copies_available = copies_available - 1 WHERE book_id = ?", [bookId]);

                return res.json({ message: "Book borrowed successfully", dueDate: dueDateFormatted });
            });
        });

    } else if (action === "Return") {
        // Find the active loan record
        const sql = "SELECT loan_id, due_date FROM Loans WHERE member_id = ? AND book_id = ? AND return_date IS NULL";
        connection.query(sql, [memberId, bookId], (err, data) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (data.length === 0) return res.status(400).json({ error: "No active loan found" });

            const loanId = data[0].loan_id;
            const dueDate = new Date(data[0].due_date);
            const returnDate = new Date(currentDate);

            let fineAmount = 0;
            if (returnDate > dueDate) {
                const daysLate = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
                fineAmount = daysLate * 20; // ₹2 per late day

                // Insert fine record
                const fineSql = "INSERT INTO Fines (loan_id, fine_amount, paid) VALUES (?, ?, FALSE)";
                connection.query(fineSql, [loanId, fineAmount]);
            }

            // Mark loan as returned
            const updateLoan = "UPDATE Loans SET return_date = ? WHERE loan_id = ?";
            connection.query(updateLoan, [currentDate, loanId]);

            // Increase book copies
            connection.query("UPDATE Books SET copies_available = copies_available + 1 WHERE book_id = ?", [bookId]);

            // Send dueDate, fineAmount, and loanId in response
            return res.json({ 
                message: "Book returned successfully", 
                fineAmount, 
                dueDate: data[0].due_date, 
                loanId 
            });
        });
    } else {
        return res.status(400).json({ error: "Invalid action" });
    }
});


// Handle Fine Payment
app.post("/payFine", (req, res) => {
    const { loanId } = req.body;

    if (!loanId) {
        return res.status(400).json({ error: "Missing loan ID" });
    }

    // Update the fine to mark it as paid
    const updateFineQuery = `UPDATE Fines SET paid = TRUE WHERE loan_id = ? AND paid = FALSE`;
    connection.query(updateFineQuery, [loanId], (err, result) => {
        if (err) {
            console.error("Database error while updating fine:", err);
            return res.status(500).json({ error: "Database error" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "No unpaid fine found for this loan" });
        }

        return res.json({ message: "Fine paid successfully!" });
    });
});


app.get('/loans', (req, res) => {
    const sql = `
      SELECT l.loan_id, l.member_id, l.book_id, l.loan_date, l.due_date, l.return_date, 
             IFNULL(f.fine_amount, 0) AS fine_amount, f.paid AS fine_paid
      FROM Loans l
      LEFT JOIN Fines f ON l.loan_id = f.loan_id
      ORDER BY l.loan_id DESC
    `;
  
    connection.query(sql, (err, data) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      return res.json(data);
    });
  });

// Endpoint to get total books
app.get('/api/stats/total-books', (req, res) => {
    connection.query('SELECT COUNT(*) AS total_books FROM Books', (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results[0].total_books);
    });
});
  
// Endpoint to get total members
app.get('/api/stats/total-members', (req, res) => {
    connection.query('SELECT COUNT(*) AS total_members FROM Members', (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results[0].total_members);
    });
});
  
// Endpoint to get total categories
app.get('/api/stats/total-categories', (req, res) => {
    connection.query('SELECT COUNT(*) AS total_categories FROM Categories', (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results[0].total_categories);
    });
});

app.get('/books', (req, res) => {
    const sql = `
        SELECT b.book_id, b.title, b.author, b.publisher, b.publication_year, 
               b.isbn, b.copies_available, b.Availability_of_Ebooks, 
               c.category_name
        FROM Books b
        LEFT JOIN Categories c ON b.category_id = c.category_id;
    `;
    connection.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Fetch members data
app.get('/members', (req, res) => {
    const sql = 'SELECT * FROM Members';
    connection.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Fetch staff data
app.get('/staff', (req, res) => {
    const sql = 'SELECT * FROM Staff';
    connection.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Fetch borrowed books (loans) data
app.get('/borrowed', (req, res) => {
    const { month } = req.query;  // Extract month parameter from query
    let sql = `SELECT * FROM loans`;
  
    if (month) {
        // If a month is specified, filter by the month in the loan_date
        sql += ` WHERE MONTH(loan_date) = ?`;
    }
  
    connection.query(sql, [month], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);  // Send loan data as JSON
    });
});

// Fetch borrowed and returned counts by month
app.get('/borrowed-returned-counts', (req, res) => {
    const sql = `
        SELECT 
            MONTH(loan_date) AS month, 
            COUNT(*) AS borrowed_count, 
            COUNT(return_date) AS returned_count
        FROM Loans
        GROUP BY MONTH(loan_date)
        ORDER BY MONTH(loan_date);
    `;
  
    connection.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/register', async (req, res) => {
    const { username, password, first_name, last_name, email, phone, address, role, staff_role } = req.body;

    if (!username || username.trim() === '') {
        return res.status(400).json({ error: '❌ Username cannot be empty' });
    }

    const checkUserSQL = 'SELECT username FROM members WHERE username = ? UNION SELECT username FROM staff WHERE username = ?';
    connection.query(checkUserSQL, [username, username], async (err, results) => {
        if (err) return res.status(500).json({ error: '❌ Database error' });
        if (results.length > 0) return res.status(400).json({ error: '❌ Username already taken' });

        try {
            const hashedPassword = await bcrypt.hash(password, 10);

            if (role === 'member') {
                const sql = 'INSERT INTO members (username, user_password, first_name, last_name, email, phone, address) VALUES (?, ?, ?, ?, ?, ?, ?)';
                connection.query(sql, [username, hashedPassword, first_name, last_name, email, phone, address], (err) => {
                    if (err) return res.status(500).json({ error: '❌ Registration failed' });
                    res.json({ message: '✅ Member registered successfully' });
                });
            } else if (role === 'staff') {
                const sql = 'INSERT INTO staff (username, staff_password, first_name, last_name, role, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)';
                connection.query(sql, [username, hashedPassword, first_name, last_name, staff_role, email, phone], (err) => {
                    if (err) return res.status(500).json({ error: '❌ Registration failed' });
                    res.json({ message: '✅ Staff registered successfully' });
                });
            } else {
                res.status(400).json({ error: '❌ Invalid role specified' });
            }
        } catch (error) {
            res.status(500).json({ error: '❌ Server error during password hashing' });
        }
    });
});

// ✅ Login Route
app.post('/login', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const table = role === 'staff' ? 'Staff' : 'Members';
        const passwordField = role === 'staff' ? 'staff_password' : 'user_password';

        connection.query(`SELECT * FROM ${table} WHERE username = ?`, [username], async (err, results) => {
            if (err) {
                console.error('❌ Database error:', err);
                return res.status(500).json({ error: '❌ Database error. Please try again.' });
            }
            if (results.length === 0) {
                return res.status(401).json({ error: '❌ User not found' });
            }

            const validPassword = await bcrypt.compare(password, results[0][passwordField]);
            if (!validPassword) {
                return res.status(401).json({ error: '❌ Incorrect password' });
            }

            res.json({ message: '✅ Login successful', role });
        });
    } catch (error) {
        console.error('❌ Unexpected error:', error);
        res.status(500).json({ error: '❌ Unexpected error occurred. Try again.' });
    }
});
// GET route to fetch categories
app.get('/categories', (req, res) => {
    const query = 'SELECT * FROM categories';
    connection.query(query, (err, results) => {
    if (err) {
        console.error('Error fetching categories:', err.message);
        return res.status(500).json({ error: 'Failed to fetch categories', details: err.message });
    }
    res.status(200).json(results);
    });
});

// Update category (Only category_name)
app.put('/categories/:categoryID', (req, res) => {
const { categoryID } = req.params;
const { category_name } = req.body;

if (!category_name) {
  return res.status(400).json({ error: 'Category name is required' });
}

const query = 'UPDATE categories SET category_name = ? WHERE category_id = ?';
connection.query(query, [category_name, categoryID], (err, results) => {
  if (err) {
    console.error('Error updating category:', err.message);
    return res.status(500).json({ error: 'Failed to update category', details: err.message });
  }

  if (results.affectedRows === 0) {
    return res.status(404).json({ error: 'Category not found' });
  }

  res.status(200).json({ message: 'Category updated successfully!' });
});
});
app.get("/categories", (req, res) => {
    const query = "SELECT category_id, category_name FROM categories";
    connection.query(query, (err, results) => {
      if (err) {
        console.error("Error fetching categories:", err);
        return res.status(500).json({ error: "Failed to fetch categories" });
      }
      res.status(200).json(results);
    });
  });
  
  // ✅ 3️⃣ GET route to fetch all books
  app.get("/get-books", (req, res) => {
    const query = "SELECT * FROM books";
    connection.query(query, (err, results) => {
      if (err) {
        console.error("Error fetching books:", err);
        return res.status(500).json({ error: "Failed to fetch books" });
      }
      res.status(200).json(results);
    });
  });
  
  // ✅ 4️⃣ POST route to add a book
  app.post("/add-book", (req, res) => {
    const { book_id, title, author, publisher, publication_year, isbn, copies_available, availability_of_ebooks, category_id } = req.body;
  
    const query = `INSERT INTO books (book_id, title, author, publisher, publication_year, isbn, copies_available, availability_of_ebooks, category_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
    connection.query(query, [book_id, title, author, publisher, publication_year, isbn, copies_available, availability_of_ebooks, category_id], (err, results) => {
      if (err) {
        console.error("Error inserting book:", err);
        return res.status(500).json({ error: "Failed to add book" });
      }
      res.status(201).json({ message: "Book added successfully", data: results });
     
    });
  });


// POST route for adding a new category
app.post('/categories', (req, res) => {
    const { categoryID, categoryName } = req.body;

    console.log('Received category data:', req.body);

    const query = 'INSERT INTO Categories (category_id, category_name) VALUES (?, ?)';

    connection.query(query, [categoryID, categoryName], (err, results) => {
        if (err) {
            console.error('Error inserting category:', err.message);
            res.status(500).json({ error: 'Failed to add category', details: err.message });
        } else {
            console.log('Category added:', results);
            res.status(201).json({ message: 'Category added successfully', data: results });
        }
    });
});

app.put('/update-book/:id', (req, res) => {
    const { id } = req.params;
    const { title, isbn, author, publisher, publication_year, copies_available, availability_of_ebooks, category_id } = req.body;

    const query = `UPDATE books SET title = ?, isbn = ?, author = ?, publisher = ?, 
                   publication_year = ?, copies_available = ?, availability_of_ebooks = ?, 
                   category_id = ? WHERE book_id = ?`;

    connection.query(query, [title, isbn, author, publisher, publication_year, copies_available, availability_of_ebooks, category_id, id], (err, result) => {
        if (err) {
            console.error('Error updating book:', err);
            return res.status(500).json({ error: 'Failed to update book' });
        }
        res.json({ message: 'Book updated successfully' });
    });
});

// DELETE route for deleting a book
app.delete('/delete-book/:book_id', (req, res) => {
    const { book_id } = req.params;

    const query = 'DELETE FROM books WHERE book_id = ?';
    connection.query(query, [book_id], (err, result) => {
        if (err) {
            console.error('Error deleting book:', err);
            return res.status(500).send({ error: 'Error deleting book', details: err });
        }
        res.status(200).send({ message: 'Book deleted successfully' });
    });
});

app.delete('/delete-category/:categoryID', async (req, res) => {
    const { categoryID } = req.params;
    const query = 'DELETE FROM categories WHERE  category_id = ?';
    connection.query(query, [categoryID], (err, result) => {
        if (err) {
            console.error('Error deleting catagory:', err);
            return res.status(500).send({ error: 'Error deleting catagaory', details: err });
        }
        res.status(200).send({ message: 'catagory deleted successfully' });
    });
});

// Get all
router.get("/dropdown", (req, res) => {
    const query = `
        SELECT 
            book_id AS value,
            title AS label
        FROM books 
        WHERE copies_available > 0
        ORDER BY title ASC
        LIMIT 100
    `;

    if (!connection) {
        return res.status(500).json({ error: "Database connection not available" });
    }

    connection.query(query, (err, results) => {
        if (err) {
            console.error("Error fetching dropdown data:", err);
            return res.status(500).json({
                error: "Failed to fetch dropdown data",
                details: err.message
            });
        }

        res.json({ success: true, data: results });
    });
});


//search
app.get("/search", async (req, res) => {
    const searchTerm = req.query.search?.trim();
    if (!searchTerm) {
        return res.status(400).json({ error: "Search term is required" });
    }

    const sqlQuery = `
        SELECT 
            b.book_id, 
            b.title, 
            b.author, 
            c.category_name, 
            b.publisher, 
            b.publication_year, 
            b.isbn, 
            b.copies_available, 
            b.Availability_of_Ebooks
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.category_id
        WHERE 
            LOWER(b.title) LIKE LOWER(?) OR
            LOWER(b.author) LIKE LOWER(?) OR
            LOWER(b.isbn) LIKE LOWER(?) OR
            LOWER(c.category_name) LIKE LOWER(?) OR
            LOWER(b.publisher) LIKE LOWER(?)
    `;

    const searchPattern = `%${searchTerm}%`;
    const values = [searchPattern, searchPattern, searchPattern, searchPattern, searchPattern];

    connection.query(sqlQuery, values, (err, results) => {
        if (err) {
            console.error("Database query failed:", err);
            return res.status(500).json({ error: "Search failed", details: err.message });
        }

        res.json(results);
    });
});


module.exports = router;


// Start the Server
const PORT = 8081;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
