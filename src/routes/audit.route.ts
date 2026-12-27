import { Router } from "express";
import { createAuditController , getAuditStatusController } from "../controllers/audit.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// Start a workspace documentation audit
router.post(
    "/:workspaceId", authMiddleware,
    createAuditController
);
router.get(
    "/:auditId", authMiddleware,
    getAuditStatusController
);
export default router;