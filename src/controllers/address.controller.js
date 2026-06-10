import Joi from 'joi';
import * as addressService from '../services/address.service.js';

const addressSchema = Joi.object({
  full_name: Joi.string().trim().min(1).max(255).required(),
  phone: Joi.string().trim().min(1).max(50).required(),
  address_line1: Joi.string().trim().min(1).max(255).required(),
  address_line2: Joi.string().trim().max(255).allow('').default(''),
  city: Joi.string().trim().min(1).max(100).required(),
  state: Joi.string().trim().min(1).max(100).required(),
  postal_code: Joi.string().trim().min(1).max(20).required(),
  country: Joi.string().trim().max(100).allow('').default('Philippines'),
  is_default: Joi.boolean().default(false),
}).required();

export const getAddresses = async (req, res, next) => {
  try {
    const addresses = await addressService.getAllAddresses(req.user.id);
    res.json(addresses);
  } catch (err) {
    next(err);
  }
};

export const createAddress = async (req, res, next) => {
  try {
    const { error, value } = addressSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) return res.status(400).json({ message: error.details[0].message });

    const address = await addressService.createAddress(req.user.id, value);
    res.status(201).json(address);
  } catch (err) {
    next(err);
  }
};

export const updateAddress = async (req, res, next) => {
  try {
    const addressId = parseInt(req.params.id, 10);
    if (!addressId) return res.status(400).json({ message: 'Invalid address id' });

    const { error, value } = addressSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) return res.status(400).json({ message: error.details[0].message });

    const address = await addressService.updateAddress(req.user.id, addressId, value);
    if (!address) return res.status(404).json({ message: 'Address not found' });

    res.json(address);
  } catch (err) {
    next(err);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const addressId = parseInt(req.params.id, 10);
    if (!addressId) return res.status(400).json({ message: 'Invalid address id' });

    const deleted = await addressService.deleteAddress(req.user.id, addressId);
    if (!deleted) return res.status(404).json({ message: 'Address not found' });

    res.json({ message: 'Address deleted' });
  } catch (err) {
    next(err);
  }
};

export const setDefault = async (req, res, next) => {
  try {
    const addressId = parseInt(req.params.id, 10);
    if (!addressId) return res.status(400).json({ message: 'Invalid address id' });

    const updated = await addressService.setDefaultAddress(req.user.id, addressId);
    if (!updated) return res.status(404).json({ message: 'Address not found' });

    res.json({ message: 'Default address updated' });
  } catch (err) {
    next(err);
  }
};
