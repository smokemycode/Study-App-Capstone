// Question: one practice question inside a module
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    module: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Module',
        required: true,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    topic: {
        type: String,
        trim: true,
    },
    prompt: {
        type: String,
        required: true,
    },
    choices: [String],
    answer: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['New', 'Learning', 'Mastered'],
        default: 'New',
    },
    source: {
        type: String,
        enum: ['manual', 'AI'],
        default: 'manual',
    },
}, { timestamps: true });

// Create and export the Question model
export default mongoose.model('Question', questionSchema);