import express from 'express';
import { register, login, guestLogin } from './auth';
import userRoutes from './routes/userRoutes';
import roomRoutes from './routes/roomRoutes';
import productRoutes from './routes/productRoutes';
import adminRoutes from './routes/adminRoutes';

const app = express();
app.use(express.json());

// User registration endpoint
app.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await register(email, password);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// User login endpoint
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await login(email, password);
    res.json({ token });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// Guest login endpoint
app.post('/guest-login', async (req, res) => {
  try {
    const { token, user } = await guestLogin();
    res.json({ token, user });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// User routes
app.use('/user', userRoutes);

// Room routes
app.use('/room', roomRoutes);

// Product routes
app.use('/product', productRoutes);

// Admin routes
app.use('/admin', adminRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
