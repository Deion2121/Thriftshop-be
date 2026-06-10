import db from '../config/db.js';

const getAll = async () => {
  const [rows] = await db.query('SELECT id, code, discount_type, discount_value, min_purchase, max_discount, usage_limit, used_count, valid_from, valid_until, is_active, created_at FROM coupons ORDER BY created_at DESC');
  return rows;
};

const create = async (data) => {
  const { code, discount_type, discount_value, min_purchase, max_discount, usage_limit, valid_from, valid_until, is_active } = data;
  const [result] = await db.query(
    'INSERT INTO coupons (code, discount_type, discount_value, min_purchase, max_discount, usage_limit, valid_from, valid_until, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [code, discount_type, discount_value, min_purchase || 0, max_discount || null, usage_limit || null, valid_from || new Date(), valid_until, is_active ? 1 : 0]
  );
  return { id: result.insertId, code, discount_type, discount_value, min_purchase: min_purchase || 0, max_discount, usage_limit, used_count: 0, is_active: !!is_active };
};

const update = async (id, data) => {
  const { code, discount_type, discount_value, min_purchase, max_discount, usage_limit, valid_from, valid_until, is_active } = data;
  await db.query(
    'UPDATE coupons SET code = ?, discount_type = ?, discount_value = ?, min_purchase = ?, max_discount = ?, usage_limit = ?, valid_from = ?, valid_until = ?, is_active = ? WHERE id = ?',
    [code, discount_type, discount_value, min_purchase || 0, max_discount || null, usage_limit || null, valid_from, valid_until, is_active ? 1 : 0, id]
  );
  const [rows] = await db.query('SELECT id, code, discount_type, discount_value, min_purchase, max_discount, usage_limit, used_count, valid_from, valid_until, is_active, created_at FROM coupons WHERE id = ?', [id]);
  return rows[0] || null;
};

const remove = async (id) => {
  const [result] = await db.query('DELETE FROM coupons WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const validateCode = async (code, cartTotal) => {
  const [rows] = await db.query(
    'SELECT * FROM coupons WHERE code = ? AND is_active = 1',
    [code]
  );

  if (rows.length === 0) return { valid: false, message: 'Invalid coupon code' };

  const coupon = rows[0];

  const now = new Date();
  const validFrom = new Date(coupon.valid_from || coupon.created_at || now);
  const validUntil = coupon.valid_until ? new Date(coupon.valid_until) : null;

  if (now < validFrom) return { valid: false, message: 'Coupon is not yet valid' };
  if (validUntil && now > validUntil) return { valid: false, message: 'Coupon has expired' };
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) return { valid: false, message: 'Coupon usage limit reached' };
  if (cartTotal < (coupon.min_purchase || 0)) return { valid: false, message: `Minimum purchase of PHP ${coupon.min_purchase} required` };

  let discount = 0;
  if (coupon.discount_type === 'percentage') {
    discount = Number((cartTotal * (coupon.discount_value / 100)).toFixed(2));
    if (coupon.max_discount && discount > coupon.max_discount) discount = coupon.max_discount;
  } else {
    discount = Math.min(coupon.discount_value, cartTotal);
  }

  return { valid: true, code: coupon.code, discount_type: coupon.discount_type, discount_value: coupon.discount_value, discount: Number(discount.toFixed(2)), min_purchase: coupon.min_purchase };
};

export default { getAll, create, update, remove, validateCode };
