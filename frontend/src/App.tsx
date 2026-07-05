import React, { useState } from 'react';
import { saveToken } from './auth';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    try {
      const response = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        const data = await response.json();
        saveToken(data.token);
        alert('Registration successful');
      } else {
        throw new Error('Registration failed');
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogin = async () => {
    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        const data = await response.json();
        saveToken(data.token);
        alert('Login successful');
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleGuestLogin = async () => {
    try {
      const response = await fetch('/guest-login', {
        method: 'POST',
      });
      if (response.ok) {
        const data = await response.json();
        saveToken(data.token);
        alert('Guest login successful');
      } else {
        throw new Error('Guest login failed');
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>
      <h1>LimitYok</h1>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <button onClick={handleRegister}>Register</button>
      <button onClick={handleLogin}>Login</button>
      <button onClick={handleGuestLogin}>Guest Login</button>
    </div>
  );
}

export default App;
