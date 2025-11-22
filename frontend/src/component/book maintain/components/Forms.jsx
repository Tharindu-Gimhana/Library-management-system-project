import React, { useState, useEffect } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import axios from 'axios';
import './Forms.css';
import Tab2 from './Tab2';
import Navig from '../../loged/Navig';

export default function Forms() {
  const [formData, setFormData] = useState({
    bookID: '',
    title: '',
    isbn: '',
    authorName: '',
    publisher: '',
    publicationYear: '',
    copiesAvailable: 0,
    availabilityOfEbooks: false,
    category: '',
  });

  const [categories, setCategories] = useState([]);

  // Fetch categories when the component mounts
  useEffect(() => {
    axios.get("http://localhost:8081/categories")
      .then(response => {
        console.log('Categories fetched:', response.data);  // Debugging line
        setCategories(response.data);
      })
      .catch(error => {
        console.error("Error fetching categories:", error);
      });
  }, []);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const bookData = {
      book_id: formData.bookID,
      title: formData.title,
      author: formData.authorName,
      publisher: formData.publisher,
      publication_year: parseInt(formData.publicationYear, 10),
      isbn: formData.isbn,
      copies_available: parseInt(formData.copiesAvailable, 10),
      availability_of_ebooks: formData.availabilityOfEbooks,
      category_id: formData.category,
    };

    try {
      const response = await axios.post('http://localhost:8081/add-book', bookData);  // Removed the {book_id} placeholder
      alert('Book registered successfully!');
      console.log(response.data);
      
      // Clear the form
      setFormData({
        bookID: '',
        title: '',
        isbn: '',
        authorName: '',
        publisher: '',
        publicationYear: '',
        copiesAvailable: 0,
        availabilityOfEbooks: false,
        category: '',
      });
    } catch (error) {
      alert('Error registering the book');
      console.error('There was an error!', error);
    }
  };

  return (
    <div>
      <Navig/>
    <div className="form-container">
      <h2 className="form-title"style={{fontSize:'35px',fontWeight:'bold'}}>Register Book</h2>
      <Form onSubmit={handleSubmit}>
        
        {/* Book ID Field */}
        <Form.Group className="mb-3">
          <Form.Label>Book ID</Form.Label>
          <Form.Control
            type="text"
            name="bookID"
            value={formData.bookID}
            onChange={handleInputChange}
            placeholder="Enter book ID"
            required
          />
        </Form.Group>

        {/* Book Name Field */}
        <Form.Group className="mb-3">
          <Form.Label>Title</Form.Label>
          <Form.Control
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter book title"
            required
          />
        </Form.Group>

        {/* ISBN Field */}
        <Form.Group className="mb-3">
          <Form.Label>ISBN</Form.Label>
          <Form.Control
            type="text"
            name="isbn"
            value={formData.isbn}
            onChange={handleInputChange}
            placeholder="Enter ISBN number"
          />
        </Form.Group>

        {/* Author Name Field */}
        <Form.Group className="mb-3">
          <Form.Label>Author Name</Form.Label>
          <Form.Control
            type="text"
            name="authorName"
            value={formData.authorName}
            onChange={handleInputChange}
            placeholder="Enter author name"
          />
        </Form.Group>

        {/* Publisher Field */}
        <Form.Group className="mb-3">
          <Form.Label>Publisher</Form.Label>
          <Form.Control
            type="text"
            name="publisher"
            value={formData.publisher}
            onChange={handleInputChange}
            placeholder="Enter publisher"
          />
        </Form.Group>

        {/* Publication Year Field */}
        <Form.Group className="mb-3">
          <Form.Label>Publication Year</Form.Label>
          <Form.Control
            type="number"
            name="publicationYear"
            value={formData.publicationYear}
            onChange={handleInputChange}
            placeholder="Enter Publication Year"
          />
        </Form.Group>

        {/* Copies Available Field */}
        <Form.Group className="mb-3">
          <Form.Label>Copies Available</Form.Label>
          <Form.Control
            type="number"
            name="copiesAvailable"
            value={formData.copiesAvailable}
            onChange={handleInputChange}
            min="1"
          />
        </Form.Group>

        {/* Availability of E-books Checkbox */}
        <Form.Group className="mb-3">
          <Form.Check
            type="checkbox"
            label="E-book Available"
            name="availabilityOfEbooks"
            checked={formData.availabilityOfEbooks}
            onChange={handleInputChange}
          />
        </Form.Group>

        {/* Category Selection */}
        <Form.Group className="mb-3">
          <Form.Label>Category</Form.Label>
          <Form.Control
              as="select"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
          >
              <option value="">Select Category</option>
              {categories.length > 0 ? (
                  categories.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                          {cat.category_name}
                      </option>
                  ))
              ) : (
                  <option value="">No categories available</option>
              )}
          </Form.Control>
        </Form.Group>

        {/* Submit Button */}
        <Button variant="primary" type="submit">
          Submit
        </Button>
      </Form>
    </div>
    <Tab2/>
    </div>
  );
}
