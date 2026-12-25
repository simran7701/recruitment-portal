const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
    {
        id: {
            type: Number,
            required: true,
            unique: true,
            min: 1
        },
        candidateName: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            trim: true
        },
        role: {
            type: String,
            required: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["Pending", "Selected", "Rejected"],
            default: "Pending"
        }
    },
    {
        timestamps: true,
        versionKey: false,
        id: false
    }
);

module.exports = mongoose.models.Candidate || mongoose.model("Candidate", candidateSchema);
