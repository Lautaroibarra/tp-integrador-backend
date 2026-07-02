# API REST con Express, MongoDB y Autenticación JWT

## Descripción

Este proyecto consiste en una API REST desarrollada con **Node.js**, **Express** y **MongoDB**, implementando autenticación mediante **JSON Web Tokens (JWT)**, autorización por **roles de usuario**, validación de datos con **Zod** y siguiendo la arquitectura **MVC (Modelo - Vista - Controlador)**.

Cada usuario puede registrarse, iniciar sesión y administrar sus propios juegos, protegidos mediante autenticación. Los usuarios con rol **admin** cuentan además con endpoints exclusivos para gestionar los juegos de todos los usuarios.

## Tecnologías utilizadas

* Node.js
* Express.js
* MongoDB
* Mongoose
* JSON Web Token (JWT)
* bcrypt
* Zod
* dotenv
* cors
* nodemon

## Arquitectura del proyecto

```
project/
│
├── src/
│   ├── config/
│   │   └── mongoDbConnection.js
│   │
│   ├── controllers/
│   │   ├── authControllers.js
│   │   └── gameControllers.js
│   │
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   ├── validateMiddleware.js
│   │   └── limiterMiddleware.js
│   │
│   ├── models/
│   │   ├── GameModel.js
│   │   └── UserModel.js
│   │
│   ├── schemas/
│   │   ├── authSchema.js
│   │   └── gameSchema.js
│   │
│   ├── routes/
│   │   ├── authRouter.js
│   │   └── gameRouter.js
│   │
│   └── app.js
│
├── .env
├── .env.example
├── package.json
└── README.md
```

## Instalación

1. Clonar el repositorio.

```bash
git clone <url-del-repositorio>
```

2. Entrar en la carpeta del proyecto.

```bash
cd nombre-del-proyecto
```

3. Instalar las dependencias.

```bash
npm install
```

4. Crear un archivo `.env` utilizando `.env.example` como referencia.

Ejemplo:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/nombre_base
JWT_SECRET=tu_clave_secreta
```

5. Iniciar el servidor.

Modo desarrollo:

```bash
npm run dev
```

Modo producción:

```bash
npm start
```

---

# Roles de usuario

Cada usuario tiene un campo `role` que puede ser:

* `user` (por defecto, asignado automáticamente al registrarse)
* `admin` (se asigna manualmente en la base de datos; no se puede auto-asignar desde `/auth/register`)

El rol viaja codificado dentro del JWT y se usa para restringir el acceso a ciertos endpoints mediante el middleware `requireRole`.

---

# Validación de datos (Zod)

Los endpoints que reciben `body` validan los datos con **Zod** antes de llegar al controller. Si el body no cumple el schema, la API responde `400` con el detalle de los campos inválidos:

```json
{
  "success": false,
  "error": "Validation error",
  "errors": [
    { "field": "email", "message": "Email inválido" }
  ]
}
```

---

# Endpoints

## Autenticación

### Registrar usuario

**POST**

```
/auth/register
```

Body:

```json
{
  "username": "lautaro",
  "email": "lautaro@email.com",
  "password": "Contrasenia1!"
}
```

> La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial.

Respuesta:

```json
{
  "success": true,
  "data": {
    "id": "...",
    "username": "lautaro",
    "email": "lautaro@email.com",
    "role": "user",
    "createdAt": "...",
    "updatedAt": "..."
  },
  "message": "User registered successfully"
}
```

---

### Iniciar sesión

**POST**

```
/auth/login
```

Body:

```json
{
  "email": "lautaro@email.com",
  "password": "Contrasenia1!"
}
```

Respuesta:

```json
{
  "success": true,
  "data": { "token": "jwt_token" },
  "message": "Login successful"
}
```

> El `token` incluye `id`, `username`, `email` y `role` del usuario.

---

## Juegos (protegidos)

Todas las siguientes rutas requieren enviar el token en el header:

```
Authorization: Bearer <token>
```

### Obtener mis juegos

**GET**

```
/games
```

Devuelve únicamente los juegos del usuario autenticado. Soporta query params opcionales para filtrar, ordenar y paginar:

| Query param | Descripción |
|---|---|
| `name` | Búsqueda parcial (case-insensitive) por nombre |
| `plataform` | Búsqueda parcial por plataforma |
| `tags` | Búsqueda parcial por tags |
| `rating` | Filtro exacto por rating |
| `available` | `true` / `false` |
| `minPrice`, `maxPrice` | Rango de precio |
| `minStock`, `maxStock` | Rango de stock |
| `sortBy` | `name`, `price`, `stock`, `createdAt`, `updatedAt` (default: `createdAt`) |
| `order` | `asc` / `desc` (default: `desc`) |
| `page` | Número de página (default: `1`) |
| `limit` | Resultados por página (default: `10`) |

Ejemplo:

```
GET /games?minPrice=1000&sortBy=price&order=asc&page=2&limit=5
```

---

### Obtener un juego

**GET**

```
/games/:id
```

---

### Crear juego

**POST**

```
/games
```

Body:

```json
{
  "name": "Minecraft",
  "price": 5000,
  "tags": "sandbox",
  "rating": "9",
  "plataform": "PC",
  "stock": 10
}
```

---

### Actualizar juego

**PUT**

```
/games/:id
```

Body (todos los campos opcionales):

```json
{
  "stock": 15
}
```

---

### Eliminar juego

**DELETE**

```
/games/:id
```

---

## Juegos — solo admin

Las siguientes rutas, además del token, requieren que el usuario tenga `role: "admin"`. Si no cumple el rol, la API responde `403 Forbidden`.

### Obtener todos los juegos (de todos los usuarios)

**GET**

```
/games/all
```

Soporta los mismos query params que `GET /games` (filtro, orden y paginación), más:

| Query param | Descripción |
|---|---|
| `userId` | Filtra los juegos por dueño puntual |

Ejemplo:

```
GET /games/all?plataform=pc&userId=64f1a2b3c4d5e6f7g8h9i0j1
```

---

### Eliminar el juego de cualquier usuario

**DELETE**

```
/games/admin/:id
```

Igual que `DELETE /games/:id`, pero pensado para que un admin borre juegos de cualquier usuario. La respuesta incluye el `userId` dueño del juego eliminado.

---

# Variables de entorno

El proyecto utiliza las siguientes variables:

```env
PORT=
JWT_SECRET=
URI_DB=
```

## Archivo `.env.example`

```env
PORT=3000
JWT_SECRET=your_secret_key
URI_DB=mongodb://localhost:27017/database_name
```

# Manejo de errores

La aplicación implementa un middleware centralizado para controlar errores y devolver respuestas consistentes al cliente, además de las validaciones de Zod y de rol descritas arriba.

Ejemplo:

```json
{
  "success": false,
  "error": "Unauthorized"
}
```

# Pruebas

Se incluye una colección para probar los endpoints utilizando:

* Postman
* Thunder Client

Importar la colección y ejecutar las peticiones siguiendo el orden:

1. Register
2. Login
3. Copiar el token recibido
4. Utilizar el token para acceder a las rutas protegidas
5. (Opcional) Asignar `role: "admin"` a un usuario en la base de datos para probar los endpoints de admin

# Funcionalidades

* Registro de usuarios
* Inicio de sesión
* Contraseñas encriptadas con bcrypt
* Autenticación mediante JWT
* Roles de usuario (`user` / `admin`) con middleware de autorización
* Validación de datos con Zod en registro, login y CRUD de juegos
* Middleware de protección de rutas
* CRUD de juegos asociado al usuario autenticado
* Filtros, ordenamiento y paginación por query params
* Endpoints exclusivos de admin para gestionar juegos de todos los usuarios
* Arquitectura MVC
* Conexión a MongoDB mediante Mongoose
* Variables de entorno con dotenv

# Autor: Lautaro Ibarra

Proyecto desarrollado como trabajo práctico para la materia de Backend utilizando Express, MongoDB y autenticación JWT.
