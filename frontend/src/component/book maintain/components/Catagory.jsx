import React, { useState } from 'react';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import './Forms.css';
import Cattab from './Cattab';
import Navig from '../../loged/Navig';

export default function Category() {
  const [categoryID, setCategoryID] = useState('');
  const [categoryName, setCategoryName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ensure categoryID follows the "Cxxx" format
    if (!categoryID.match(/^C\d{3}$/)) {
      alert('Please enter a valid Category ID (e.g., Cxxx where x is a digit).');
      return;
    }

    if (!categoryName) {
      alert('Please fill in all fields.');
      return;
    }

    const newCategory = { categoryID, categoryName };

    try {
      const response = await fetch('http://localhost:8081/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCategory),
      });

      if (response.ok) {
        alert('Category added successfully!');
        setCategoryID('');
        setCategoryName('');
      } else {
        alert('Category Already exist.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  return (
    <div><Navig/>
    <div className="form-container">
      <h2 className="form-title" style={{fontSize:'35px',fontWeight:'bold'}}>Add Category</h2>
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="formGroupcatid">
          <Form.Label>Category ID</Form.Label>
          <Form.Control
            type="text"
            placeholder="Category ID (e.g., Cxxx)"
            value={categoryID}
            onChange={(e) => setCategoryID(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="formGroupcatname">
          <Form.Label>Category Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Category Name"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
          />
        </Form.Group>

        <Button variant="primary" type="submit">
          Submit
        </Button>
      </Form>
    </div>
      <Cattab/>
    </div>
  );
}
