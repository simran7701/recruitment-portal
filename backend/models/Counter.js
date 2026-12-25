const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            required: true
        },
        seq: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        versionKey: false,
        collection: "counters"
    }
);

module.exports = mongoose.models.Counter || mongoose.model("Counter", counterSchema);
