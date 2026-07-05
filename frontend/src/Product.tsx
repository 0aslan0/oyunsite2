import React, { useState } from 'react';
import { getToken } from './auth';
import { motion } from 'framer-motion';

function Product({ productId }) {
  const [product, setProduct] = useState(null);
  const [guessedPrice, setGuessedPrice] = useState('');
  const [error, setError] = useState(null);

  const fetchProductDetails = async () => {
    try {
      const response = await fetch(`/product/${productId}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data);
      } else {
        throw new Error('Failed to fetch product details');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleGuessPrice = async () => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch(`/product/${productId}/guess`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ guessedPrice }),
      });

      if (response.ok) {
        const data = await response.json();
        setError(data.error);
      } else {
        throw new Error('Failed to submit guess');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h1>Product Details</h1>
      {product && (
        <div>
          <h2>{product.title}</h2>
          <img src={product.image} alt={product.title} />
          <p>{product.description}</p>
          <button onClick={fetchProductDetails}>Fetch Product Details</button>
          <input
            type="number"
            value={guessedPrice}
            onChange={(e) => setGuessedPrice(e.target.value)}
            placeholder="Guess the price"
          />
          <button onClick={handleGuessPrice}>Submit Guess</button>
          {error !== null && <p>Error: {error}</p>}
        </div>
      )}
    </motion.div>
  );
}

export default Product;
