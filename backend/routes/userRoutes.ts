import express from 'express';
import { verifyToken } from '../auth';

const router = express.Router();

// Get user profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.userId;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }
    res.json(user);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

export default router;
