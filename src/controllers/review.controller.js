import Joi from 'joi';
import * as reviewService from '../services/review.service.js';
import { reviewSchema } from '../validators/reviewValidator.js';

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await reviewService.getProductReviews(req.params.productId);
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.productId, 10);
    if (!productId) return res.status(400).json({ message: 'Invalid product id' });

    const { error, value } = reviewSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) return res.status(400).json({ message: error.details[0].message });

    const review = await reviewService.submitReview(req.user.id, productId, value);
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const reviewId = parseInt(req.params.reviewId, 10);
    if (!reviewId) return res.status(400).json({ message: 'Invalid review id' });

    const productId = parseInt(req.params.productId, 10);

    const deleted = await reviewService.deleteReview(req.user.id, reviewId, productId);
    if (!deleted) return res.status(404).json({ message: 'Review not found' });

    res.json({ message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};

export const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await reviewService.getUserReviews();
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};

export const adminDeleteReview = async (req, res, next) => {
  try {
    const reviewId = parseInt(req.params.reviewId, 10);
    if (!reviewId) return res.status(400).json({ message: 'Invalid review id' });

    const deleted = await reviewService.deleteReview(null, reviewId, null);
    if (!deleted) return res.status(404).json({ message: 'Review not found' });

    res.json({ message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};
