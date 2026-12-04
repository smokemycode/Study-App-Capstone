// Lets a request through only if it has a valid login token
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Not signed in' });
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET );
        const user = await User.findById(payload.id);
        if (!user) {
            return res.status(401).json({ message: 'User no longer exists' });
        }
        req.user =user
        next();
    } catch {
        return res.status(401).json({ message: 'Session expired, please sign in again' });
    }
}