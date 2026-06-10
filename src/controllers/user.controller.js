import * as userService from "../services/user.service.js";
import { adminUpdateUserSchema, updatePasswordSchema, updateProfileSchema } from "../validators/userValidator.js";

export const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // ✅ Use dedicated function (clean + safe)
    const userMe = await userService.getCurrentUser(req.user.id);

    res.json(userMe);
  } catch (err) {
    next(err);
  }
};

// -----------------------------
// Update profile
// -----------------------------
export const updateProfile = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { error, value } = updateProfileSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const updatedUser = await userService.updateUserProfile(
      req.user.id,
      value
    );

    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};

// -----------------------------
// Get all users (optional)
// -----------------------------
export const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();

    // ✅ Remove sensitive fields like password
    const safeUsers = users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
    }));

    res.json(safeUsers);
  } catch (err) {
    next(err);
  }
};

export const updateUserAsAdmin = async (req, res, next) => {
  try {
    const { error, value } = adminUpdateUserSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const updatedUser = await userService.updateUserAsAdmin(req.params.id, value);
    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { error, value } = updatePasswordSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const result = await userService.updateUserPassword(req.user.id, value);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
