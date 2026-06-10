import * as wishlistService from '../services/wishlist.service.js';

export const getWishlist = async (req, res, next) => {
  try {
    const items = await wishlistService.getUserWishlist(req.user.id);
    res.json(items);
  } catch (err) {
    next(err);
  }
};

export const addWishlistItem = async (req, res, next) => {
  try {
    const productId = req.body.product_id || req.body.productId;
    if (!productId) return res.status(400).json({ message: 'Product id is required' });

    const item = await wishlistService.addToWishlist(req.user.id, productId);
    if (!item) return res.status(409).json({ message: 'Product already in wishlist' });

    res.status(201).json({ message: 'Added to wishlist' });
  } catch (err) {
    next(err);
  }
};

export const removeWishlistItem = async (req, res, next) => {
  try {
    const productId = req.params.productId;
    if (!productId) return res.status(400).json({ message: 'Product id is required' });

    const deleted = await wishlistService.removeFromWishlist(req.user.id, productId);
    if (!deleted) return res.status(404).json({ message: 'Product not in wishlist' });

    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};

export const clearUserWishlist = async (req, res, next) => {
  try {
    await wishlistService.clearWishlist(req.user.id);
    res.json({ message: 'Wishlist cleared' });
  } catch (err) {
    next(err);
  }
};
