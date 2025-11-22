import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [role, setRole] = useState('member'); // Default role
    const [staffRole, setStaffRole] = useState(''); // Staff role field
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        const userData = {
            username,
            password,
            first_name: firstName,
            last_name: lastName,
            email,
            phone,
            address,
            role,
            date_joined: new Date().toISOString(),
            ...(role === 'staff' && { staff_role: staffRole }), // Add staff role only if user is staff
        };

        try {
            const response = await axios.post('http://localhost:8081/register', userData);
            alert(response.data.message); // Show success message
            navigate('/login'); // Redirect to login page
        } catch (error) {
            if (error.response) {
                alert(error.response.data.error);
            } else if (error.request) {
                alert('❌ No response from server. Please try again later.');
            } else {
                alert('❌ Error occurred: ' + error.message);
            }
        }
    };

    // Internal CSS using JavaScript object
    const styles = {
        body: {
            fontFamily: "'Poppins', sans-serif",
            background: "linear-gradient(135deg, #667eea, #764ba2)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            margin: 0
        },
        formContainer: {
            background: "white",
            padding: "2.5rem",
            borderRadius: "12px",
            boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.2)",
            textAlign: "center",
            maxWidth: "450px",
            animation: "fadeIn 0.5s ease-in-out"
        },
        input: {
            width: "100%",
            padding: "12px",
            margin: "10px 0",
            border: "1px solid #ddd",
            borderRadius: "8px",
            fontSize: "1rem"
        },
        button: {
            width: "100%",
            padding: "12px",
            background: "#667eea",
            color: "white",
            cursor: "pointer",
            transition: "0.3s",
            border: "none",
            borderRadius: "8px",
            fontSize: "1rem",
            marginTop: "10px"
        },
        buttonHover: {
            background: "#5a67d8"
        },
        link: {
            color: "#667eea",
            textDecoration: "none",
            fontWeight: "bold"
        }
    };

    return (
        <div style={styles.body}>
            <div style={styles.formContainer}>
                <h1>Register</h1>
                <form onSubmit={handleRegister}>
                    <input type="text" style={styles.input} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" required />
                    <input type="password" style={styles.input} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
                    <input type="text" style={styles.input} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" required />
                    <input type="text" style={styles.input} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" required />
                    <input type="email" style={styles.input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
                    <input type="tel" style={styles.input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" required />
                    <input type="text" style={styles.input} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" required />
                    <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="member">Member</option>
                        <option value="staff">Staff</option>
                    </select>
                    {role === 'staff' && (
                        <input
                            type="text"
                            style={styles.input}
                            value={staffRole}
                            onChange={(e) => setStaffRole(e.target.value)}
                            placeholder="Staff Role (e.g., Librarian)"
                            required
                        />
                    )}
                    <button
                        type="submit"
                        style={styles.button}
                        onMouseOver={(e) => (e.target.style.background = styles.buttonHover.background)}
                        onMouseOut={(e) => (e.target.style.background = styles.button.background)}
                    >
                        Register
                    </button>
                </form>
                <p>
                    Already have an account? <Link to="/login" style={styles.link}>Login here</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
