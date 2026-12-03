// Module: one course module a user is studying, plus its AI study guide
import mongoose from "mongoose";

const moduleSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    link : {
        type: String,
        trim: true,
    },
    text: {
        type: String,
    },
    summary: {
        type: String,
    },
    keyTerms: [{
        term: String,
        definition: String,
    }],
    codeExamples: [{
        title: String,
        code: String,
    }],
}, { timestamps: true });

// Create and export the Module model
export default mongoose.model('Module', moduleSchema);