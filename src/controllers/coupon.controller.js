import Joi from 'joi';
import * as couponService from '../services/coupon.service.js';

const couponCreateSchema = Joi.object({
  code: Joi.string().trim().min(1).max(50).required(),
  discount_type: Joi.string().valid('percentage', 'fixed').required(),
  discount_value: Joi.number().positive().max(999999).required(),
  min_purchase: Joi.number().min(0).default(0),
  max_discount: Joi.number().min(0).allow(null).default(null),
  usage_limit: Joi.number().integer().min(1).allow(null).default(null),
  valid_from: Joi.date().iso().allow(null).default(null),
  valid_until: Joi.date().iso().allow(null).default(null),
  is_active: Joi.boolean().default(true),
}).required();

export const getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await couponService.getAllCoupons();
    res.json(coupons);
  } catch (err) {
    next(err);
  }
};

export const createCoupon = async (req, res, next) => {
  try {
    const { error, value } = couponCreateSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) return res.status(400).json({ message: error.details[0].message });

    const coupon = await couponService.createCoupon(value);
    res.status(201).json(coupon);
  } catch (err) {
    next(err);
  }
};

export const updateCoupon = async (req, res, next) => {
  try {
    const { error, value } = couponCreateSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) return res.status(400).json({ message: error.details[0].message });

    const coupon = await couponService.updateCoupon(req.params.id, value);
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' });

    res.json(coupon);
  } catch (err) {
    next(err);
  }
};

export const deleteCoupon = async (req, res, next) => {
  try {
    const deleted = await couponService.deleteCoupon(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
};

export const validateCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    const cartTotal = req.body.cart_total || 0;

    if (!code) return res.status(400).json({ message: 'Coupon code is required' });

    const result = await couponService.validateCoupon(code, cartTotal);
    if (!result.valid) return res.status(400).json({ message: result.message });

    res.json(result);
  } catch (err) {
    next(err);
  }
};
