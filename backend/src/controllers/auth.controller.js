import * as authService from '../services/auth.service.js';

/*
 * Controllers only translate between HTTP and the service layer:
 * read validated input from req, call a service, send the response.
 * Errors thrown here reach the error middleware automatically (Express 5).
 */

export async function register(req, res) {
  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
}

export async function login(req, res) {
  const result = await authService.loginUser(req.body);
  res.json(result);
}

export function me(req, res) {
  res.json({ user: req.user });
}
