import express from 'express';
import { verifyToken } from '../auth';

const router = express.Router();

// Ban a user
router.post('/admin/users/ban', verifyToken, async (req, res) => {
  try {
    const { userId, reason } = req.body;
    const adminUser = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!adminUser || !adminUser.isAdmin) {
      throw new Error('Unauthorized');
    }
    const userToBan = await prisma.user.update({
      where: { id: userId },
      data: {
        isBanned: true,
        banReason: reason,
      },
    });
    res.json(userToBan);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Unban a user
router.post('/admin/users/unban', verifyToken, async (req, res) => {
  try {
    const { userId } = req.body;
    const adminUser = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!adminUser || !adminUser.isAdmin) {
      throw new Error('Unauthorized');
    }
    const userToUnban = await prisma.user.update({
      where: { id: userId },
      data: {
        isBanned: false,
        banReason: null,
      },
    });
    res.json(userToUnban);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// List all products
router.get('/admin/products', verifyToken, async (req, res) => {
  try {
    const adminUser = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!adminUser || !adminUser.isAdmin) {
      throw new Error('Unauthorized');
    }
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Add a product
router.post('/admin/products', verifyToken, async (req, res) => {
  try {
    const adminUser = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!adminUser || !adminUser.isAdmin) {
      throw new Error('Unauthorized');
    }
    const product = await prisma.product.create({
      data: req.body,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update a product
router.put('/admin/products/:id', verifyToken, async (req, res) => {
  try {
    const adminUser = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!adminUser || !adminUser.isAdmin) {
      throw new Error('Unauthorized');
    }
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete a product
router.delete('/admin/products/:id', verifyToken, async (req, res) => {
  try {
    const adminUser = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!adminUser || !adminUser.isAdmin) {
      throw new Error('Unauthorized');
    }
    const product = await prisma.product.delete({
      where: { id: req.params.id },
    });
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
