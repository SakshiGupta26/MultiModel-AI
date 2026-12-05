import { UserModel } from '../models/user.model.js';

export async function createUser(input) {
  return UserModel.create(input);
}

export async function findUserByEmail(email) {
  return UserModel.findOne({ email }).select('+password').exec();
}

export async function findUserById(id) {
  return UserModel.findById(id).exec();
}

export async function findUserByIdWithRefreshToken(id) {
  return UserModel.findById(id).select('+refreshToken').exec();
}

export async function updateRefreshToken(id, token, expectedToken) {
  const filter = { _id: id };
  if (expectedToken !== undefined) filter.refreshToken = expectedToken;
  return UserModel.findOneAndUpdate(filter, { refreshToken: token }, { new: true }).exec();
}

export async function clearRefreshToken(id, token) {
  return UserModel.findOneAndUpdate(
    { _id: id, refreshToken: token }, { refreshToken: null }, { new: true },
  ).exec();
}