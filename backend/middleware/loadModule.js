// Finds the module named in the URL, but only if the signed-in user owns it
import mongoose from 'mongoose';
import Module from '../models/Module.js';

export async function loadOwnedModule(req, res, next) {
    const moduleId = req.params.moduleId || req.params.id;
    if (!mongoose.isValidObjectId(moduleId)) {
        return res.status(404).json({ message: 'Module not found' });
    }
    const found = await Module.findOne({ _id: moduleId, owner: req.user._id });
    if (!found) {
        return res.status(404).json({ message: 'Module not found' });
    }
    req.module = found;
    next();
}