import React, { useState, useEffect } from 'react';
import { getToken } from './auth';

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchProducts();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch('/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        throw new Error('Failed to fetch users');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch('/admin/products', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        throw new Error('Failed to fetch products');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleBanUser = async (userId, reason) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch('/admin/users/ban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, reason }),
      });

      if (response.ok) {
        fetchUsers();
      } else {
        throw new Error('Failed to ban user');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch('/admin/users/unban', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        fetchUsers();
      } else {
        throw new Error('Failed to unban user');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleAddProduct = async (productData) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch('/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        fetchProducts();
      } else {
        throw new Error('Failed to add product');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleUpdateProduct = async (productId, productData) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch(`/admin/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        fetchProducts();
      } else {
        throw new Error('Failed to update product');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('Please log in first');
      }

      const response = await fetch(`/admin/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchProducts();
      } else {
        throw new Error('Failed to delete product');
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleVibrate = () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(200); // Vibrate for 200ms
    }
  };

  return (
    <div>
      <h1>Admin Panel</h1>

      <h2>Users</h2>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.email} - {user.isBanned ? 'Banned' : 'Active'}
            {!user.isBanned && (
              <button onClick={() => handleBanUser(user.id, 'Reason for ban')}>
                Ban
              </button>
            )}
            {user.isBanned && (
              <button onClick={() => handleUnbanUser(user.id)}>Unban</button>
            )}
          </li>
        ))}
      </ul>

      <h2>Products</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            {product.title} - {product.isActive ? 'Active' : 'Inactive'}
            <button onClick={() => handleDeleteProduct(product.id)}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>Add Product</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          const productData = Object.fromEntries(formData.entries());
          handleAddProduct(productData);
        }}
      >
        <input type="text" name="title" placeholder="Title" required />
        <input type="text" name="brand" placeholder="Brand" required />
        <input type="text" name="image" placeholder="Image URL" required />
        <textarea name="description" placeholder="Description" required />
        <button type="submit">Add Product</button>
      </form>

      <h2>Update Product</h2>
      {products.map((product) => (
        <form
          key={product.id}
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const productData = Object.fromEntries(formData.entries());
            handleUpdateProduct(product.id, productData);
          }}
        >
          <input
            type="text"
            name="title"
            placeholder="Title"
            defaultValue={product.title}
            required
          />
          <input
            type="text"
            name="brand"
            placeholder="Brand"
            defaultValue={product.brand}
            required
          />
          <input
            type="text"
            name="image"
            placeholder="Image URL"
            defaultValue={product.image}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            defaultValue={product.description}
            required
          />
          <button type="submit">Update Product</button>
        </form>
      ))}

      <button onClick={handleVibrate}>Vibrate</button>
    </div>
  );
}

export default AdminPanel;
