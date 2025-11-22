import React, { useEffect, useState } from 'react';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import axios from 'axios';
import './Tab.css';

export default function Tab2() {
  const [books, setBooks] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [updatedBook, setUpdatedBook] = useState({});

  // Fetch books from the server
  const fetchBooks = async () => {
    try {
      const response = await axios.get('http://localhost:8081/get-books', {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });
      setBooks(response.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  // Handle edit button click
  const handleEdit = (index) => {
    setEditIndex(index);
    setUpdatedBook({ ...books[index] }); // Set current book details in state
  };

  // Handle input change during edit
  const handleChange = (e) => {
    setUpdatedBook({
      ...updatedBook,
      [e.target.name]: e.target.value,
    });
  };

  // Handle update book action
const handleUpdate = async (originalBookID) => {
    try {
      const response = await fetch(`http://localhost:8081/update-book/${originalBookID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          book_id: updatedBook.book_id,
          title: updatedBook.title,
          isbn: updatedBook.isbn,
          author: updatedBook.author,
          publisher: updatedBook.publisher,
          publication_year: updatedBook.publication_year,
          copies_available: updatedBook.copies_available,
          availability_of_ebooks: updatedBook.availabilityofebooks,
          category_id: updatedBook.category_id,
        }),
      });

      if (response.ok) {
        alert('Book updated successfully!');
        setBooks(books.map((book) => 
          book.book_id === originalBookID 
            ? { ...book, ...updatedBook } 
            : book
        ));
        setEditIndex(null); // Exit edit mode
      } else {
        alert('Category Not exist..');
      }
    } catch (error) {
      console.error('Error updating book:', error);
    }
};


  // Handle delete book action
  const handleDelete = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await axios.delete(`http://localhost:8081/delete-book/${bookId}`);
        setBooks(books.filter((book) => book.book_id !== bookId));
      } catch (error) {
        console.error('Error deleting book:', error);
      }
    }
  };

  // Fetch books when the component mounts
  useEffect(() => {
    fetchBooks();
  }, []);

  return (
    <div className='tab'>
      <h2 style={{fontSize:'20px',fontWeight:'bold'}}>Book List</h2>
      <Table responsive="sm" striped bordered hover>
        <thead>
          <tr>
            <th>Book ID</th>
            <th>Book Name</th>
            <th>ISBN</th>
            <th>Author Name</th>
            <th>Publisher</th>
            <th>Publication Year</th>
            <th>Copies Available</th>
            <th>E-book Available</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.length > 0 ? (
            books.map((book, index) => (
              <tr key={book.book_id}>
                <td>{book.book_id}</td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="text"
                      name="title"
                      value={updatedBook.title}
                      onChange={handleChange}
                    />
                  ) : (
                    book.title
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="text"
                      name="isbn"
                      value={updatedBook.isbn}
                      onChange={handleChange}
                    />
                  ) : (
                    book.isbn
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="text"
                      name="author"
                      value={updatedBook.author}
                      onChange={handleChange}
                    />
                  ) : (
                    book.author
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="text"
                      name="publisher"
                      value={updatedBook.publisher}
                      onChange={handleChange}
                    />
                  ) : (
                    book.publisher
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="number"
                      name="publication_year"
                      value={updatedBook.publication_year}
                      onChange={handleChange}
                    />
                  ) : (
                    book.publication_year
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="number"
                      name="copies_available"
                      value={updatedBook.copies_available}
                      onChange={handleChange}
                    />
                  ) : (
                    book.copies_available
                  )}
                </td>
                <td>
                {editIndex === index ? (
                    <Form.Select
                      name="availabilityofebooks"
                      value={updatedBook.availabilityofebooks}
                      onChange={handleChange}
                    >
                      <option value="1">Yes</option>
                      <option value="0">No</option>
                    </Form.Select>
                  ) : (
                    book.availabilityofebooks === 1 ? 'Yes' : 'No'
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="text"
                      name="category_id"
                      value={updatedBook.category_id}
                      onChange={handleChange}
                    />
                  ) : (
                    book.category_id
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Button variant="success" size="sm" onClick={() => handleUpdate(book.book_id)}>
                      Save
                    </Button>
                  ) : (
                    <Button variant="warning" size="sm" onClick={() => handleEdit(index)}>
                      Edit
                    </Button>
                  )}{' '}
                  <Button variant="danger" size="sm" onClick={() => handleDelete(book.book_id)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="10" className="text-center">No books available</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}
