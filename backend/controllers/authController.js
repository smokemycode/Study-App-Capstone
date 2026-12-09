// Auth logic: create an account and sign in
import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";
import { OAuth2Client } from "google-auth-library";

// One client for the whole file; it caches Google's public keys
const googleClient = new OAuth2Client();

// POST /api/auth/register
export async function register(req, res) {
	const { name, email, password } = req.body;
	if (!name || !email || !password) {
		return res
			.status(400)
			.json({ message: "Name, email and password are required" });
	}
	if (password.length < 8) {
		return res
			.status(400)
			.json({ message: "Password must be at least 8 characters long" });
	}
	const existing = await User.findOne({ email: email.toLowerCase() });
	if (existing) {
		return res
			.status(409)
			.json({ message: "An account with this email already exists" });
	}
	const user = await User.create({ name, email, password });
	res.status(201).json({
		token: generateToken(user._id),
		user: {
			_id: user._id,
			name: user.name,
			email: user.email,
			xp: user.xp,
			streak: user.streak,
		},
	});
}

// POST /api/auth/login
export async function login(req, res) {
	const { email, password } = req.body;
	if (!email || !password) {
		return res.status(400).json({ message: "Email and password are required" });
	}
	const user = await User.findOne({ email: email.toLowerCase() }).select(
		"+password",
	);
	if (!user || !user.password || !(await user.isCorrectPassword(password))) {
		return res.status(401).json({ message: "Wrong email or password" });
	}
	res.json({
		token: generateToken(user._id),
		user: {
			_id: user._id,
			name: user.name,
			email: user.email,
			xp: user.xp,
			streak: user.streak,
		},
	});
}

// GET /api/auth/me (protected): who is signed in
export async function getMe(req, res) {
	res.json({ user: req.user });
}

// POST /api/auth/google: sign in (or sign up) with a Google account
export async function googleLogin(req, res) {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ message: "Google credential is required" });
  }

  // Check the token is really from GOogle and made for OUR Client ID
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: 'Google sign-in failed' });
  }
  if (!payload.email_verified) {
    return res.status(401).json({ message: 'Google email not verified' });
  }

  // 1) Already linked? 2) Same email signed up before? Link it. 3) Brand new user? Create it.
  let user = await User.findOne({ googleId: payload.sub });
  if (!user) {
    user = await User.findOne({ email: payload.email.toLowerCase() });
    if (user) {
      user.googleId = payload.sub;
      await user.save();
    } else {
      user = await User.create({
        name: payload.name || payload.email,
        email: payload.email,
        googleId: payload.sub,
      });
    }
  }

  res.json({
    token: generateToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      xp: user.xp,
      streak: user.streak,
    },
  });
}