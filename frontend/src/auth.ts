import jwt from 'jsonwebtoken';

// JWT secret key
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// Save token to local storage
export function saveToken(token: string) {
  localStorage.setItem('token', token);
}

// Get token from local storage
export function getToken() {
  return localStorage.getItem('token');
}

// Verify JWT token
export function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as { userId: number };
  } catch (error) {
    throw new Error('Invalid token');
  }
}
