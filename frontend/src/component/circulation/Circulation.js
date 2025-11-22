import React, { useState, useEffect } from 'react';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Button from 'react-bootstrap/Button';
import Fine from './Fine'; // Import Fine Component
import './circulation.css';

export default function Circulation() {
  const [bookId, setBookId] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [memberId, setMemberId] = useState('');
  const [memberName, setMemberName] = useState('');
  const [action, setAction] = useState('');
  const [loading, setLoading] = useState(false);
  const [fineAmount, setFineAmount] = useState(0);
  const [dueDate, setDueDate] = useState('');
  const [showFine, setShowFine] = useState(false);
  const [loanId, setLoanId] = useState(null);
  const [error, setError] = useState('');
  const [loans, setLoans] = useState([]); // State to store loan data

  // Fetch all loans on component mount
  useEffect(() => {
    fetchLoans();
  }, []);

  // Fetch all loans from the backend
  const fetchLoans = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8081/loans');
      const data = await response.json();
      if (response.ok) {
        setLoans(data);
      } else {
        setError('Failed to fetch loans');
      }
    } catch (error) {
      setError('Error fetching loans');
    }
    setLoading(false);
  };

  // Fetch book details
  const fetchBookDetails = async () => {
    if (!bookId) {
      alert("Please enter a Book ID");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8081/book/${bookId}`);
      const data = await response.json();

      if (response.ok) {
        setBookTitle(data.title || 'Unknown Book');
      } else {
        setBookTitle('Book Not Found');
      }
    } catch (error) {
      console.error("Error fetching book:", error);
      setBookTitle('Error retrieving book');
    }
    setLoading(false);
  };

  // Fetch member details
  const fetchMemberDetails = async () => {
    if (!memberId) {
      alert("Please enter a Member ID");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8081/member/${memberId}`);
      const data = await response.json();

      if (response.ok) {
        setMemberName(data.name || 'Unknown Member');
      } else {
        setMemberName('Member Not Found');
      }
    } catch (error) {
      console.error("Error fetching member:", error);
      setMemberName('Error retrieving member');
    }
    setLoading(false);
  };

  // Handle loan submission (Borrow/Return)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!memberId || !bookId || !action || action === "Choose...") {
      alert("Please fill all fields correctly.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:8081/loan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, bookId, action })
      });

      const data = await response.json();
      alert(data.message);

      if (action === "Return" && data.fineAmount > 0) {
        setFineAmount(data.fineAmount);
        setDueDate(data.dueDate);
        setLoanId(data.loanId);
        setShowFine(true);
      } else {
        setFineAmount(0);
        setShowFine(false);
      }

      // Fetch updated loans after submission
      fetchLoans();
    } catch (error) {
      alert("Error processing loan");
    }
    setLoading(false);
  };

  // Reset all fields
  const handleReset = () => {
    setBookId('');
    setBookTitle('');
    setMemberId('');
    setMemberName('');
    setAction('');
    setFineAmount(0);
    setDueDate('');
    setShowFine(false);
  };

  return (
    <div className='form1'>
      <form onSubmit={handleSubmit}>
        {/* Member ID Input */}
        <Row>
          <Form.Label column lg={2}>Member ID</Form.Label>
          <Col>
            <div className="io">
              <Form.Control 
                type="text" 
                placeholder="Enter member ID"  
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)} 
              />
              <Button onClick={fetchMemberDetails} disabled={loading || !memberId}>
                {loading ? "Loading..." : "Enter"}
              </Button>
              <Form.Control type="text" placeholder="Member Name" readOnly value={memberName} />
            </div>
          </Col>
        </Row>

        <br />

        {/* Book ID Input */}
        <Row>
          <Form.Label column lg={2}>Book ID</Form.Label>
          <Col>
            <div className="io">
              <Form.Control 
                type="text" 
                placeholder="Enter book ID"  
                value={bookId}
                onChange={(e) => setBookId(e.target.value)} 
              />
              <Button onClick={fetchBookDetails} disabled={loading || !bookId}>
                {loading ? "Loading..." : "Enter"}
              </Button>
              <Form.Control type="text" placeholder="Book Name" readOnly value={bookTitle} />
            </div>
          </Col>
        </Row>

        <br />

        {/* Action Dropdown */}
        <Row>
          <Form.Label column lg={2}>Action</Form.Label>
          <Col>
            <Form.Select value={action} onChange={e => setAction(e.target.value)}>
              <option>Choose...</option>
              <option>Return</option>
              <option>Borrow</option>
            </Form.Select>
          </Col>
        </Row>

        <br />

        {/* Submit and Reset Buttons */}
        <Row>
          <Col>
            <div className="io ton">
              <Button 
                variant="primary" 
                type="submit" 
                disabled={loading || action === "Choose..." || !bookId || !memberId}
              >
                {loading ? "Processing..." : "Submit"}
              </Button>
              <Button variant="danger" type="button" onClick={handleReset}>
                Reset
              </Button>
            </div>
          </Col>
        </Row>
      </form>

      {/* Show Fine Component if there's a fine */}
      {showFine && (
        <Fine
          dueDate={dueDate}
          fineAmount={fineAmount}
          loanId={loanId}
          onFinePaid={() => {
            setFineAmount(0);
            setShowFine(false);
          }}
        />
      )}
    </div>
  );
}