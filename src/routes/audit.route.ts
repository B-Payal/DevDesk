import { Router } from "express";
import { createAuditController } from "../controllers/audit.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// Start a workspace documentation audit
router.post(
    "/:workspaceId", authMiddleware,
    createAuditController
);

export default router;