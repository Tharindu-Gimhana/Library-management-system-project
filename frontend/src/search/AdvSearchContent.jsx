import React, { useState } from "react";
import axios from "axios";
import { TextField, Button, Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

const AdvSearchContent = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const handleSearch = () => {
    if (!searchTerm.trim()) return;
    
    axios.get(`http://localhost:8081/search?search=${encodeURIComponent(searchTerm)}`)
      .then((response) => {
        console.log("Search results:", response.data);
        setSearchResults(response.data);
      })
      .catch((error) => console.error("Error searching:", error));
  };

  return (
    <Box sx={{ textAlign: "center", p: 4, bgcolor: "#f5f5f5", minHeight: "100vh" }}>
      <Typography variant="h4" sx={{ mb: 3 }} style={{ color: "green", fontWeight: "bolder" }}>
        Advanced Search
      </Typography>

      <Box sx={{ maxWidth: 500, margin: "auto" }}>
        <TextField
          label="Search"
          fullWidth
          sx={{ mb: 2 }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </Box>

      <Button variant="contained" onClick={handleSearch} startIcon={<SearchIcon />} sx={{ mt: 2 }}>
        Search
      </Button>

      {searchResults.length > 0 && (
        <TableContainer component={Paper} sx={{ maxWidth: "90%", margin: "auto", mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#4caf50" }}>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>ID</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Title</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Author</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Category</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Publisher</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Year</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>ISBN</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>Copies</TableCell>
                <TableCell sx={{ color: "white", fontWeight: "bold" }}>E-Book</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {searchResults.map((result, index) => (
                <TableRow key={index}>
                  <TableCell>{result.book_id}</TableCell>
                  <TableCell>{result.title}</TableCell>
                  <TableCell>{result.author}</TableCell>
                  <TableCell>{result.category_name}</TableCell>
                  <TableCell>{result.publisher}</TableCell>
                  <TableCell>{result.publication_year}</TableCell>
                  <TableCell>{result.isbn}</TableCell>
                  <TableCell>{result.copies_available}</TableCell>
                  <TableCell>{result.Availability_of_Ebooks ? "Yes" : "No"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default AdvSearchContent;
