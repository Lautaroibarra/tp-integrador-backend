import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { requireRole } from "../middlewares/roleMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { createGameSchema, updateGameSchema } from "../schemas/gameSchema.js";
import { getGames, getAllGames, getGame, createGame, updateGame, deleteGame, deleteGameAdmin } from "../controllers/gameControllers.js";

const GameRouter = Router()

// ⚠️ va antes de "/:id" para que "all" no se interprete como un id
GameRouter.get("/all", authMiddleware, requireRole("admin"), getAllGames)

GameRouter.get("/", getGames)
GameRouter.get("/:id", getGame)
GameRouter.post("/", validate(createGameSchema), createGame)
GameRouter.put("/:id", validate(updateGameSchema), updateGame)
GameRouter.delete("/:id", deleteGame)

// endpoint aparte, solo para admin
GameRouter.delete("/admin/:id", authMiddleware, requireRole("admin"), deleteGameAdmin)

export { GameRouter }
