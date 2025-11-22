import * as React from 'react';
import Button from '@mui/material/Button';
import SearchIcon from '@mui/icons-material/Search';
import SendIcon from '@mui/icons-material/Send';
import Stack from '@mui/material/Stack';
import "./Firsthomebutton.css";
import { Link } from 'react-router-dom';



export default function IconLabelButtons() {
  return (
    <div >
      <Link to="/AdvSearchContent">
      <Button style={{ marginRight: "10px", float:'right' }} className="sty top-right-container" variant="contained" startIcon={<SearchIcon />} >
        SEARCH BOOKS
      </Button>

      
      </Link>

      
   
    </div>
  );
}
