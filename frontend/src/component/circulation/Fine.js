import React, { useState, useEffect } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import InputGroup from 'react-bootstrap/InputGroup';

export default function Fine({ dueDate, fineAmount, loanId, onFinePaid }) {
    const [show, setShow] = useState(false);
    const [calculatedFine, setCalculatedFine] = useState(fineAmount);
    const [formattedDueDate, setFormattedDueDate] = useState("");

    useEffect(() => {
        if (dueDate) {
            setFormattedDueDate(new Date(dueDate).toLocaleDateString());
        }
    }, [dueDate]);

    useEffect(() => {
        if (fineAmount > 0) {
            setShow(true);
            setCalculatedFine(fineAmount);
        }
    }, [fineAmount]);

    const handlePayment = async () => {
        try {
            const response = await fetch("http://localhost:8081/payFine", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ loanId }) // Send loanId to backend
            });

            const data = await response.json();
            if (response.ok) {
                alert(`Fine of LKR${calculatedFine} paid successfully!`);
                onFinePaid(); // Notify parent component to reset fine
                handleClose();
            } else {
                alert(data.error || "Error processing payment");
            }
        } catch (error) {
            alert("Payment failed. Please try again.");
            console.error("Payment error:", error);
        }
    };

    const handleClose = () => {
        setShow(false);
        setCalculatedFine(0);
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>Fine Payment</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group>
                        <Form.Label>Due Date</Form.Label>
                        <Form.Control type="text" value={formattedDueDate} readOnly />
                    </Form.Group>

                    <br />

                    <Form.Group>
                        <Form.Label>Fine Amount</Form.Label>
                        <InputGroup>
                            <InputGroup.Text>LKR</InputGroup.Text>
                            <Form.Control value={calculatedFine} readOnly />
                            <InputGroup.Text>.00</InputGroup.Text>
                        </InputGroup>
                    </Form.Group>
                </Form>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
                <Button variant="primary" onClick={handlePayment} disabled={calculatedFine === 0}>
                    Pay 
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
