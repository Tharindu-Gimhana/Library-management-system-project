

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Advancesearch from './AdvSearch';
import "./about.css";
import axios from 'axios';

const About = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  

  const handleSearch = async () => {
    if (!searchTerm.trim()) return; // Stop empty searches
    try {
      const response = await axios.get('http://localhost:8081/search', {
        params: { search: searchTerm }
      });
  
      // Log response to debug
      console.log("Search Results:", response.data);
  
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error fetching search results:', error);
    }
  };


  return (
    <div className='grid-container'>
      <div className='grid-item span-col'>
        <h1>Search what you want..</h1>
        <div className='search-bar-container'>
          <input 
            type='text' 
            placeholder='Search here...' 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)}
            className='searchbar'
          />
          <button onClick={handleSearch} className='search-button'>➜</button>
        </div> <br/>
        <Link to="/">
          <button style={{ padding: '10px 20px', cursor: 'pointer' }}>Back to Home</button>
        </Link>
      </div>
      <div className='grid-item'>
      <div className='grid-item span-row'>

        
        <Advancesearch />
        </div>
      </div>
      <div className='search-results'>
  {searchResults.length > 0 ? (
    <ul>
      {searchResults.map((book, index) => (
        <li key={index}>
          <strong>ID:</strong> {book.book_id} <br />
          <strong>Title:</strong> {book.title} <br />
          <strong>Author:</strong> {book.author} <br />
          <strong>Category:</strong> {book.category_name} <br />
          <strong>publisher:</strong> {book.publisher} <br />
          <strong>publication year:</strong> {book.publication_year} <br />
          <strong>isbn:</strong> {book.isbn} <br />
          <strong>copies available:</strong> {book.copies_available} <br />
          <strong>Availability of Ebooks:</strong> {book.Availability_of_Ebooks} <br />


        </li>
      ))}
    </ul>
  ) : (
    <p>No matching books found.</p>
  )}
</div>


    </div>
  );
};

export default About;


