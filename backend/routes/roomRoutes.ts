import express from 'express';
import { verifyToken } from '../auth';

const router = express.Router();

// Create a new room
router.post('/rooms', verifyToken, async (req, res) => {
  try {
    const { name, password } = req.body;
    const userId = req.userId;
    const room = await prisma.room.create({
      data: {
        name,
        password,
        session: {
          create: {
            user: { connect: { id: userId } },
          },
        },
      },
    });
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Join a room
router.post('/rooms/join', verifyToken, async (req, res) => {
  try {
    const { roomId, password } = req.body;
    const userId = req.userId;
    const room = await prisma.room.findUnique({
      where: { id: roomId },
    });
    if (!room || (room.password && room.password !== password)) {
      throw new Error('Invalid room or password');
    }
    await prisma.session.create({
      data: {
        user: { connect: { id: userId } },
        room: { connect: { id: roomId } },
      },
    });
    res.json(room);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
