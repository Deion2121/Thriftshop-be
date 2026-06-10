import db from '../config/db.js';

const getAll = async (userId) => {
  const [rows] = await db.query(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
    [userId]
  );
  return rows;
};

const create = async (userId, data) => {
  const { full_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default } = data;

  if (is_default) {
    await db.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
  }

  const [result] = await db.query(
    'INSERT INTO addresses (user_id, full_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [userId, full_name, phone, address_line1, address_line2 || '', city, state, postal_code, country || 'Philippines', is_default ? 1 : 0]
  );

  return { id: result.insertId, user_id: userId, full_name, phone, address_line1, address_line2: address_line2 || '', city, state, postal_code, country: country || 'Philippines', is_default: !!is_default };
};

const update = async (userId, addressId, data) => {
  const { full_name, phone, address_line1, address_line2, city, state, postal_code, country, is_default } = data;

  if (is_default) {
    await db.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
  }

  const [result] = await db.query(
    'UPDATE addresses SET full_name = ?, phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, postal_code = ?, country = ?, is_default = ? WHERE id = ? AND user_id = ?',
    [full_name, phone, address_line1, address_line2 || '', city, state, postal_code, country || 'Philippines', is_default ? 1 : 0, addressId, userId]
  );

  if (result.affectedRows === 0) return null;

  const [rows] = await db.query('SELECT * FROM addresses WHERE id = ? AND user_id = ?', [addressId, userId]);
  return rows[0] || null;
};

const remove = async (userId, addressId) => {
  const [result] = await db.query('DELETE FROM addresses WHERE id = ? AND user_id = ?', [addressId, userId]);
  return result.affectedRows > 0;
};

const setDefault = async (userId, addressId) => {
  await db.query('UPDATE addresses SET is_default = FALSE WHERE user_id = ?', [userId]);
  const [result] = await db.query('UPDATE addresses SET is_default = TRUE WHERE id = ? AND user_id = ?', [addressId, userId]);
  return result.affectedRows > 0;
};

export default { getAll, create, update, remove, setDefault };
