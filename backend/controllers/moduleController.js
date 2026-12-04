// Module logic: list and create the signed-in user's modules
import Module from '../models/Module.js';
import Question from '../models/Question.js';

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

// GET /api/modules/:id: one module (loadOwnedModule already checked the owner)
export async function getModule(req, res) {
    res.json(req.module);
}

// PUT /api/modules/:id: change the title, link or text
export async function updateModule(req, res) {
    const { title, link, text } = req.body;
    if (title !== undefined) {
        if (!title.trim()) {
            return res.status(400).json({ message: 'Module title is required' });
        }
        req.module.title = title;
    }
    if (link !== undefined) req.module.link = link;
    if (text !== undefined) req.module.text = text;
    const saved = await req.module.save();
    res.json(saved);
}

// DELETE /api/modules/:id: delete the module and all of its questions
export async function deleteModule(req, res) {
    await Question.deleteMany({ module: req.module._id });
    await req.module.deleteOne();
    res.json({ message: 'Module deleted', id: req.module._id });
}