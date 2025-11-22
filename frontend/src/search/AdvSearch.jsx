import * as React from 'react';
import "./AdvSearch.css";
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import AdvSearchContent from './AdvSearchContent';


export default function Advancesearch () {
    return(
  <div >
    
    <p className="txt">Try advanced search for a perfect search</p>
    <Link to="/AdvSearchContent" >
    <button className="btn" >Advance Search</button>
   </Link>

 
 
 </div>
    );

}     
