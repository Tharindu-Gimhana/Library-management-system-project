import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('member'); // Default role
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:8081/login', { username, password, role });
            alert('✅ ' + response.data.message); // Success Alert
    
            // Store user info in localStorage
            localStorage.setItem("user", JSON.stringify({ username, role: response.data.role }));
    
            // Redirect based on role
            if (response.data.role === "staff") {
                navigate("/");
            } else {
                navigate("/member-dashboard");
            }
        } catch (error) {
            alert(error.response?.data?.error || '❌ Login failed.');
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
                <h1>Login</h1>
                <form onSubmit={handleLogin}>
                    <input
                        type="text"
                        style={styles.input}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Username"
                        required
                    />
                    <input
                        type="password"
                        style={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                    />
                    <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="member">Member</option>
                        <option value="staff">Staff</option>
                    </select>
                    <button
                        type="submit"
                        style={styles.button}
                        onMouseOver={(e) => (e.target.style.background = styles.buttonHover.background)}
                        onMouseOut={(e) => (e.target.style.background = styles.button.background)}
                    >
                        Login
                    </button>
                </form>
                <p>
                    Don't have an account? <Link to="/register" style={styles.link}>Register here</Link>
                </p>
                <p>
                    Want to update your information? <Link to="/update-user" style={styles.link}>Update here</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
