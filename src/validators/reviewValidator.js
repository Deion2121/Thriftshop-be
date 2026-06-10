import Joi from 'joi';

export const reviewSchema = Joi.object({
  product_id: Joi.number().integer().positive().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(1000).allow('').default(''),
}).required();
