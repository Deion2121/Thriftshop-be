import addressRepository from '../repositories/address.repository.js';

export const getAllAddresses = async (userId) => addressRepository.getAll(userId);

export const createAddress = async (userId, data) => addressRepository.create(userId, data);

export const updateAddress = async (userId, addressId, data) => addressRepository.update(userId, addressId, data);

export const deleteAddress = async (userId, addressId) => addressRepository.remove(userId, addressId);

export const setDefaultAddress = async (userId, addressId) => addressRepository.setDefault(userId, addressId);
