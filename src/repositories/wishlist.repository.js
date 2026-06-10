import db from '../config/db.js';

const getByUser = async (userId) => {
  const [rows] = await db.query(
    'SELECT w.id, w.user_id, w.product_id, w.created_at, p.name, p.brand, p.category, p.subCategory, p.price, p.image_url, p.sizes FROM wishlist w JOIN products p ON w.product_id = p.id WHERE w.user_id = ? ORDER BY w.created_at DESC',
    [userId]
  );
  return rows;
};

const add = async (userId, productId) => {
  try {
    const [result] = await db.query(
      'INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)',
      [userId, productId]
    );
    return { id: result.insertId, user_id: userId, product_id: productId };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return null;
    throw err;
  }
};

const remove = async (userId, productId) => {
  const [result] = await db.query('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [userId, productId]);
  return result.affectedRows > 0;
};

const clearAll = async (userId) => {
  const [result] = await db.query('DELETE FROM wishlist WHERE user_id = ?', [userId]);
  return result.affectedRows;
};

const isInWishlist = async (userId, productId) => {
  const [rows] = await db.query('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?', [userId, productId]);
  return rows.length > 0;
};

export default { getByUser, add, remove, clearAll, isInWishlist };
