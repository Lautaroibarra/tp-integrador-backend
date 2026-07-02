import { z } from "zod"

const createGameSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  price: z.number().nonnegative("El precio no puede ser negativo").optional(),
  tags: z.string().optional(),
  rating: z.string().optional(),
  plataform: z.string().optional(),
  stock: z.number().nonnegative("El stock no puede ser negativo").optional()
})

const updateGameSchema = createGameSchema.partial()

export { createGameSchema, updateGameSchema }
