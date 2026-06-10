import reviewRepository from '../repositories/review.repository.js';

export const getProductReviews = async (productId) => reviewRepository.getByProduct(productId);

export const getUserReviews = async (userId) => reviewRepository.getByUser(userId);

export const submitReview = async (userId, productId, data) => {
  const review = await reviewRepository.upsert(userId, productId, data.rating, data.comment || '');
  await reviewRepository.recalculateProductRating(productId);
  return review;
};

export const deleteReview = async (userId, reviewId, productId) => {
  const deleted = await reviewRepository.remove(userId, reviewId);
  if (deleted) {
    await reviewRepository.recalculateProductRating(productId);
  }
  return deleted;
};
