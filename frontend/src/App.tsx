import React, { useState } from 'react';
import { saveToken } from './auth';
import i18next from './i18n';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('en');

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

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value);
    i18next.changeLanguage(e.target.value);
  };

  return (
    <div>
      <h1>{i18next.t('welcome')}</h1>
      <select value={language} onChange={handleLanguageChange}>
        <option value="en">English</option>
        <option value="tr">Türkçe</option>
      </select>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={i18next.t('email')}
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={i18next.t('password')}
      />
      <button onClick={handleRegister}>{i18next.t('register')}</button>
      <button onClick={handleLogin}>{i18next.t('login')}</button>
      <button onClick={handleGuestLogin}>{i18next.t('guestLogin')}</button>
    </div>
  );
}

export default App;
