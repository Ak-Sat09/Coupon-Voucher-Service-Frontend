import { login, register } from "../utils/auth";

export const registerUser = (user) => register(user);

export const loginUser = (credentials) => login(credentials);
