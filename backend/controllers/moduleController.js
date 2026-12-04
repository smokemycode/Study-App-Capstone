// Module logic: list and create the signed-in user's modules
import Module from '../models/Module.js';

// GET /api/modules: list the signed-in user's modules
export async function getModules(req, res) {
    const modules = await Module.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(modules);
}

// POST /api/modules: make a new module that belongs to the signed-in user
export async function createModule(req, res) {
    const { title, link, text } = req.body;
    if (!title || !title.trim()) {
        return res.status(400).json({ message: 'Module title is required' });
    }
    const created = await Module.create({ title, link, text, owner: req.user._id });
    res.status(201).json(created);
}