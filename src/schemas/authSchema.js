import { z } from "zod"

const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-]).{8,}$/

const registerSchema = z.object({
  username: z.string().min(3, "El username debe tener al menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().regex(
    passwordRegex,
    "La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial"
  )
})

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida")
})

export { registerSchema, loginSchema }
