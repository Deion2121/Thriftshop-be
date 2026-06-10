import wishlistRepository from '../repositories/wishlist.repository.js';

export const getUserWishlist = async (userId) => wishlistRepository.getByUser(userId);

export const addToWishlist = async (userId, productId) => wishlistRepository.add(userId, productId);

export const removeFromWishlist = async (userId, productId) => wishlistRepository.remove(userId, productId);

export const clearWishlist = async (userId) => wishlistRepository.clearAll(userId);

export const checkWishlist = async (userId, productId) => wishlistRepository.isInWishlist(userId, productId);
