import express from "express";
import Threads from "../models/Thread.js";
import getOpenAIAPIResponce from "../utils/openai.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Protect all chat & thread routes
router.use(authenticateToken);

// Get all threads for the authenticated user
router.get("/thread", async (req, res) => {
    try {
        const threads = await Threads
            .find({ userId: req.user.userId })
            .select("ThreadID title createdAt updatedAt")
            .sort({ updatedAt: -1 });

        return res.json(threads);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Failed to fetch threads"
        });
    }
});

// Get messages for one thread (authorized by ownership)
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Threads.findOne({ ThreadID: threadId });

        if (!thread) {
            return res.status(404).json({
                error: "Thread not found"
            });
        }

        if (!thread.userId || (thread.userId.toString() !== req.user.userId && req.user.role !== "admin")) {
            return res.status(403).json({
                error: "You are not authorized to access this thread"
            });
        }

        return res.json(thread.messages);
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Failed to fetch chat"
        });
    }
});

// Delete a thread (authorized by ownership)
router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Threads.findOne({ ThreadID: threadId });

        if (!thread) {
            return res.status(404).json({
                error: "Thread not found"
            });
        }

        if (!thread.userId || (thread.userId.toString() !== req.user.userId && req.user.role !== "admin")) {
            return res.status(403).json({
                error: "You are not authorized to delete this thread"
            });
        }

        await Threads.deleteOne({ _id: thread._id });

        return res.status(200).json({
            success: "Thread deleted successfully"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Failed to delete thread"
        });
    }
});

// Chat route
router.post("/chat", async (req, res) => {
    const { threadId, message, mode } = req.body;

    if (
        typeof threadId !== "string" ||
        !threadId.trim() ||
        typeof message !== "string" ||
        !message.trim()
    ) {
        return res.status(400).json({
            error: "threadId and message are required"
        });
    }

    const cleanMessage = message.trim();

    try {
        let thread = await Threads.findOne({
            ThreadID: threadId
        });

        if (thread && (!thread.userId || (thread.userId.toString() !== req.user.userId && req.user.role !== "admin"))) {
            return res.status(403).json({
                error: "You are not authorized to post to this thread"
            });
        }

        if (!thread) {
            thread = new Threads({
                ThreadID: threadId,
                userId: req.user.userId,
                title: cleanMessage.slice(0, 60),
                messages: [
                    {
                        role: "user",
                        content: cleanMessage
                    }
                ]
            });
        } else {
            thread.messages.push({
                role: "user",
                content: cleanMessage
            });
        }

        const assistantReply = await getOpenAIAPIResponce(thread.messages, mode);

        thread.messages.push({
            role: "assistant",
            content: assistantReply
        });

        thread.updatedAt = new Date();

        await thread.save();

        return res.json({
            reply: assistantReply,
            title: thread.title
        });
    } catch (err) {
        console.error("Chat error:", err);
        return res.status(500).json({
            error: err.message || "Something went wrong"
        });
    }
});

export default router;
