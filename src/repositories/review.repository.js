import db from '../config/db.js';

const getByProduct = async (productId) => {
  const [rows] = await db.query(`
    SELECT r.*, u.email as user_email FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.product_id = ?
    ORDER BY r.created_at DESC
  `, [productId]);
  return rows;
};

const getByUser = async (userId) => {
  const [rows] = await db.query(
    'SELECT r.*, p.name as product_name, p.image_url FROM reviews r JOIN products p ON r.product_id = p.id WHERE r.user_id = ? ORDER BY r.created_at DESC',
    [userId]
  );
  return rows;
};

const upsert = async (userId, productId, rating, comment) => {
  const [existing] = await db.query(
    'SELECT * FROM reviews WHERE user_id = ? AND product_id = ?',
    [userId, productId]
  );

  let result;
  if (existing.length > 0) {
    await db.query(
      'UPDATE reviews SET rating = ?, comment = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND product_id = ?',
      [rating, comment, userId, productId]
    );
    result = { rating, comment, isUpdate: true };
  } else {
    const [insert] = await db.query(
      'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)',
      [userId, productId, rating, comment]
    );
    result = { id: insert.insertId, rating, comment, isUpdate: false };
  }

  return result;
};

const remove = async (userId, reviewId) => {
  const [result] = await db.query('DELETE FROM reviews WHERE id = ? AND user_id = ?', [reviewId, userId]);
  return result.affectedRows > 0;
};

const removeByUserAndProduct = async (userId, productId) => {
  await db.query('DELETE FROM reviews WHERE user_id = ? AND product_id = ?', [userId, productId]);
};

const recalculateProductRating = async (productId) => {
  const [stats] = await db.query(
    'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = ?',
    [productId]
  );

  const avg = stats[0]?.avg_rating ? parseFloat(Number(stats[0].avg_rating).toFixed(1)) : 0;
  const count = stats[0]?.count || 0;

  await db.query(
    'UPDATE products SET rating = ?, review_count = ? WHERE id = ?',
    [avg, count, productId]
  );

  return { avg, count };
};

export { recalculateProductRating };

export default { getByProduct, getByUser, upsert, remove, removeByUserAndProduct, recalculateProductRating };
