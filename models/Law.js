
const mongoose = require("mongoose");

const lawSchema = new mongoose.Schema({
    actName: {
        type: String,
        required: true
    },

    section: {
        type: String,
        required: true
    },

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    simpleExplanation: {
        type: String,
        required: true
    },

    keywords: {
        type: [String],
        default: []
    }
});

module.exports = mongoose.model("Law", lawSchema);
