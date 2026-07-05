import express from 'express';
import { verifyToken } from '../auth';

const router = express.Router();

// Get product details without price
router.get('/products/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: {
        title: true,
        brand: true,
        image: true,
        description: true,
        aiDescription: true,
        categoryId: true,
        subcategory: true,
        country: true,
        currency: true,
        originalPrice: true,
        difficulty: true,
        lastUpdated: true,
        createdAt: true,
        discontinuedAt: true,
        officialUrl: true,
        isActive: true,
        addedBy: true,
        similarityScore: true,
        views: true,
        plays: true,
      },
    });
    if (!product) {
      throw new Error('Product not found');
    }
    res.json(product);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Submit price guess
router.post('/products/:id/guess', verifyToken, async (req, res) => {
  try {
    const productId = req.params.id;
    const { guessedPrice } = req.body;
    const userId = req.userId;

    // Fetch the product details
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      throw new Error('Product not found');
    }

    // Calculate the error
    const error = Math.abs(guessedPrice - product.currentPrice);

    // Save the guess to the database
    await prisma.playerGuess.create({
      data: {
        questionId: productId,
        playerId: userId,
        value: guessedPrice,
        isCorrect: guessedPrice === product.currentPrice,
        error,
        points: 100 - (error * 10), // Example scoring system
        timeTaken: 5, // Example time taken in seconds
      },
    });

    res.json({ message: 'Guess submitted successfully', error });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
