import { Router } from "express";

import {authMiddleware} from "../middlewares/auth.middleware.js";
import { askDevDeskController } from "../controllers/ai.controller.js";
import { ToolCallingController } from "../controllers/toolCalling.controller.js";

const router = Router();

router.post(
    "/ask",
    authMiddleware,
    askDevDeskController
);
router.post(
    "/ask-tools",
    authMiddleware,
    ToolCallingController
)

export default router;