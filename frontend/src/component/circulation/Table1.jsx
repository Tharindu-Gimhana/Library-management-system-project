import React, { useEffect, useState } from 'react';
import Table from 'react-bootstrap/Table';
import axios from 'axios';
import './table.css';
import { format } from 'date-fns';

export default function Table1() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch loan records from backend
  const fetchLoans = async () => {
    try {
      const response = await axios.get('http://localhost:8081/loans');
      setLoans(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching loan records:", error);
      setError("Failed to fetch loan records. Please try again later.");
      setLoading(false);
    }
  };

  // Fetch loans on component mount & every 10 seconds
  useEffect(() => {
    fetchLoans(); // Initial fetch
    const interval = setInterval(fetchLoans, 10000); // Auto-refresh every 10 seconds
    return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);

  return (
    <div className='tab'>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      <Table responsive="sm" bordered hover>
        <thead>
          <tr>
            <th>Loan ID</th>
            <th>Member ID</th>
            <th>Book ID</th>
            <th>Loan Date</th>
            <th>Due Date</th>
            <th>Return Date</th>
            <th>Fine Amount</th>
            <th>Fine Paid</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="8" style={{ textAlign: "center" }}>Loading...</td>
            </tr>
          ) : loans.length > 0 ? (
            loans.map((loan) => (
              <tr key={loan.loan_id}>
                <td>{loan.loan_id}</td>
                <td>{loan.member_id}</td>
                <td>{loan.book_id}</td>
                <td>{format(new Date(loan.loan_date), 'yyyy-MM-dd')}</td>
                <td>{format(new Date(loan.due_date), 'yyyy-MM-dd')}</td>
                <td>{loan.return_date ? format(new Date(loan.return_date), 'yyyy-MM-dd') : "Not Returned"}</td>
                <td>LKR {loan.fine_amount || 0}</td>
                <td>{loan.fine_paid ? "Yes" : "No"}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" style={{ textAlign: "center" }}>No loan records found</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}
