const path = require("path");
const runtimePort = process.env.PORT;

require("dotenv").config({
    path: path.join(__dirname, ".env"),
    override: true
});
require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const mongoose = require("mongoose");
const Candidate = require("./models/Candidate");
const Counter = require("./models/Counter");

const app = express();
const PORT = Number(runtimePort || process.env.PORT || 5000);

// Middleware
app.use(express.json());

function toApplication(candidate) {
    const application = {
        id: candidate.id,
        candidateName: candidate.candidateName,
        jobTitle: candidate.role,
        status: candidate.status
    };

    if (candidate.email !== undefined) {
        application.email = candidate.email;
    }

    return application;
}

function sendDatabaseError(res, action, error) {
    console.error(`Candidate ${action} failed:`, error.name);
    return res.status(500).json({
        message: `Unable to ${action} candidate`
    });
}

// GET - Home API
app.get("/", (req, res) => {
    res.send("Recruitment Portal API is running!");
});

// GET - All applications
app.get("/applications", async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ id: 1 }).lean();
        res.json(candidates.map(toApplication));
    } catch (error) {
        sendDatabaseError(res, "load", error);
    }
});

// POST - Create new application
app.post("/applications", async (req, res) => {
    const { candidateName, jobTitle, email } = req.body || {};

    // Validation
    if (
        typeof candidateName !== "string" ||
        !candidateName.trim() ||
        typeof jobTitle !== "string" ||
        !jobTitle.trim()
    ) {
        return res.status(400).json({
            message: "Valid candidate name and job title are required"
        });
    }

    if (email !== undefined && typeof email !== "string") {
        return res.status(400).json({
            message: "Email must be a string"
        });
    }

    try {
        const counter = await Counter.findOneAndUpdate(
            { _id: "candidate" },
            { $inc: { seq: 1 } },
            { new: true }
        ).lean();

        if (!counter) {
            throw new Error("Candidate ID counter is not initialized");
        }

        const candidate = await Candidate.create({
            id: counter.seq,
            candidateName: candidateName.trim(),
            email: email === undefined ? undefined : email.trim(),
            role: jobTitle.trim()
        });

        res.status(201).json({
            message: "Application created successfully",
            application: toApplication(candidate)
        });
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
            return res.status(400).json({
                message: "Valid candidate name and job title are required"
            });
        }
        sendDatabaseError(res, "create", error);
    }
});

// PUT - Update application status
app.put("/applications/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Valid candidate ID is required"
        });
    }

    try {
        const candidate = await Candidate.findOne({ id });

        if (!candidate) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const { status } = req.body || {};

        // Only Pending applications can be updated
        if (candidate.status !== "Pending") {
            return res.status(400).json({
                message: "Only Pending applications can be updated"
            });
        }

        const allowedStatuses = ["Selected", "Rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Status must be Selected or Rejected"
            });
        }

        candidate.status = status;
        await candidate.save();

        res.json({
            message: "Application status updated successfully",
            application: toApplication(candidate)
        });
    } catch (error) {
        sendDatabaseError(res, "update", error);
    }
});

// DELETE - Delete application
app.delete("/applications/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Valid candidate ID is required"
        });
    }

    try {
        const candidate = await Candidate.findOneAndDelete({ id });

        if (!candidate) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.json({
            message: "Application deleted successfully"
        });
    } catch (error) {
        sendDatabaseError(res, "delete", error);
    }
});

async function startServer() {
    if (!process.env.MONGODB_URI) {
        console.error("MongoDB Error: MONGODB_URI is missing from backend/.env");
        process.exitCode = 1;
        return;
    }

    console.log("Starting MongoDB connection...");

    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });

        await Candidate.init();
        const highestCandidate = await Candidate.findOne()
            .sort({ id: -1 })
            .select({ id: 1 })
            .lean();

        await Counter.updateOne(
            { _id: "candidate" },
            { $max: { seq: highestCandidate ? highestCandidate.id : 0 } },
            { upsert: true }
        );

        console.log("MongoDB connected successfully");
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("MongoDB startup error:", error.name);
        process.exitCode = 1;
    }
}

startServer();

