import React, { useEffect, useState } from 'react';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import './Tab.css';
import axios from 'axios';


export default function Cattab() {
  const [categories, setCategories] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [updatedCategoryName, setUpdatedCategoryName] = useState('');

  // Fetch categories from the backend
  useEffect(() => {
    fetch('http://localhost:8081/categories')
      .then((response) => response.json())
      .then((data) => setCategories(data))
      .catch((error) => console.error('Error fetching categories:', error));
  }, []);

  // Handle edit button click
  const handleEdit = (index) => {
    setEditIndex(index);
    setUpdatedCategoryName(categories[index].category_name);
  };

  // Handle update category (Only updating category_name)
  const handleUpdate = async (categoryID) => {
    try {
      const response = await fetch(`http://localhost:8081/categories/${categoryID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category_name: updatedCategoryName }),
      });

      if (response.ok) {
        alert('Category updated successfully!');
        setCategories(categories.map((cat) => 
          cat.category_id === categoryID ? { ...cat, category_name: updatedCategoryName } : cat
        ));
        setEditIndex(null); // Exit edit mode
      } else {
        alert('Please enter a category name.');
      }
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  // Handle delete category
  const handleDeleteCategory = async (categoryID) => {
    const isConfirmed = window.confirm('Are you sure you want to delete this category?');
    if (!isConfirmed) return;
  
    try {
      await axios.delete(`http://localhost:8081/delete-category/${categoryID}`);
      setCategories((prevCategories) => prevCategories.filter((cat) => cat.category_id !== categoryID));
      alert('Category deleted successfully!');
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Failed to delete the category. Please try again.');
    }
  };
  
  
  

  return (
    <div className='cattab'>
      <h2 style={{fontSize:'35px',fontWeight:'bold'}}>Manage Categories</h2>
      <br></br>
      <Table responsive="sm" striped bordered hover>
        <thead>
          <tr>
            <th>Category ID</th>
            <th>Category Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.length > 0 ? (
            categories.map((category, index) => (
              <tr key={category.category_id}>
                <td>{category.category_id}</td>
                <td>
                  {editIndex === index ? (
                    <Form.Control
                      type="text"
                      value={updatedCategoryName}
                      onChange={(e) => setUpdatedCategoryName(e.target.value)}
                    />
                  ) : (
                    category.category_name
                  )}
                </td>
                <td>
                  {editIndex === index ? (
                    <Button variant="success" onClick={() => handleUpdate(category.category_id)}>Save</Button>
                  ) : (
                    <Button variant="warning" onClick={() => handleEdit(index)}>Edit</Button>
                  )}
                  {' '}
                    <Button variant="danger" onClick={() => handleDeleteCategory (category.category_id)}>Delete</Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" className="text-center">No categories available</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}
