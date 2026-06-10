import couponRepository from '../repositories/coupon.repository.js';

export const getAllCoupons = async () => couponRepository.getAll();

export const createCoupon = async (data) => couponRepository.create(data);

export const updateCoupon = async (id, data) => couponRepository.update(id, data);

export const deleteCoupon = async (id) => couponRepository.remove(id);

export const validateCoupon = async (code, cartTotal) => couponRepository.validateCode(code, cartTotal);
