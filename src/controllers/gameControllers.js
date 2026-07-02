import { Game } from "../models/GameModel.js";

// arma el filtro de mongo en base a los query params que mande el cliente
const buildGameFilter = (query) => {
  const filter = {}

  if (query.name) {
    filter.name = { $regex: query.name, $options: "i" }
  }
  if (query.plataform) {
    filter.plataform = { $regex: query.plataform, $options: "i" }
  }
  if (query.tags) {
    filter.tags = { $regex: query.tags, $options: "i" }
  }
  if (query.rating) {
    filter.rating = query.rating
  }
  if (query.available !== undefined) {
    filter.available = query.available === "true"
  }
  if (query.minPrice || query.maxPrice) {
    filter.price = {}
    if (query.minPrice) filter.price.$gte = Number(query.minPrice)
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice)
  }
  if (query.minStock || query.maxStock) {
    filter.stock = {}
    if (query.minStock) filter.stock.$gte = Number(query.minStock)
    if (query.maxStock) filter.stock.$lte = Number(query.maxStock)
  }

  return filter
}

// arma sort + paginación en base a los query params
const buildGameOptions = (query) => {
  const allowedSortFields = ["name", "price", "stock", "createdAt", "updatedAt"]
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : "createdAt"
  const order = query.order === "asc" ? 1 : -1

  const page = Math.max(Number(query.page) || 1, 1)
  const limit = Math.max(Number(query.limit) || 10, 1)

  return {
    sort: { [sortBy]: order },
    skip: (page - 1) * limit,
    limit
  }
}

const getGames = async (req, res) => {
  try {
    const userLogged = req.userLogged
    const filter = { userId: userLogged.id, ...buildGameFilter(req.query) }
    const { sort, skip, limit } = buildGameOptions(req.query)

    const filterGames = await Game.find(filter, { userId: 0 })
      .sort(sort)
      .skip(skip)
      .limit(limit)

    res.json({
      success: true,
      data: filterGames,
      message: "Games fetched successfully"
    })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error fetching games" })
  }
}

// solo admin: trae los juegos de TODOS los usuarios, con filtros opcionales por query params
// (incluido ?userId= para ver los juegos de un usuario puntual)
const getAllGames = async (req, res) => {
  try {
    const filter = buildGameFilter(req.query)
    if (req.query.userId) {
      filter.userId = req.query.userId
    }
    const { sort, skip, limit } = buildGameOptions(req.query)

    const allGames = await Game.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)

    res.json({
      success: true,
      data: allGames,
      message: "All games fetched successfully"
    })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error fetching all games" })
  }
}

const getGame = async (req, res) => {
  try {
    const id = req.params.id
    const foundGame = await Game.findById(id, { userId: 0 })
    if (!foundGame) res.status(404).json({ error: "Not found" })
    res.json(foundGame)
  } catch (error) {
    res.status(400).json({ error: "Invalid ID format" })
  }
}

const createGame = async (req, res) => {
  try {
    const body = req.body
    const userLogged = req.userLogged

    const newGame = await Game.create({
      name: body.name,
      price: body.price,
      category: body.category,
      stock: body.stock,
      available: body.stock > 0,
      userId: userLogged.id
    })

    newGame.save()

    // destructuring para eliminar el userId del objeto gameo y quedarnos con el resto de la data
    const { userId, ...publicDataGame } = newGame.toObject()

    res.json({
      success: true,
      data: publicDataGame,
      message: "Game created successfully"
    })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error creating game" })
  }
}

const updateGame = async (req, res) => {
  try {
    const id = req.params.id
    const body = req.body

    const updatedGame = await Game.findByIdAndUpdate(id, { ...body, available: body.stock > 0 }, { new: true, projection: { userId: 0 } })

    if (!updatedGame) {
      return res.status(404).json({ success: false, error: "Game not found" })
    }

    res.json({
      success: true,
      data: updatedGame,
      message: "Game updated successfully"
    })
  } catch (error) {
    res.status(400).json({ success: false, error: "Invalid ID format" })
  }
}

const deleteGame = async (req, res) => {
  try {
    const { id } = req.params

    const deletedGame = await Game.findByIdAndDelete(id)

    if (!deletedGame) {
      return res.status(404).json({ success: false, error: "Game not found" })
    }

    const game = deletedGame.toObject()
    delete game.userId

    const publicDataGame = { ...deletedGame }

    res.json({ success: true, data: game, message: "Game deleted successfully" })
  } catch (error) {
    res.status(400).json({ success: false, error: "Invalid ID format" })
  }
}

// solo admin: puede eliminar el juego de cualquier usuario, y devuelve el userId dueño del juego eliminado
const deleteGameAdmin = async (req, res) => {
  try {
    const { id } = req.params

    const deletedGame = await Game.findByIdAndDelete(id)

    if (!deletedGame) {
      return res.status(404).json({ success: false, error: "Game not found" })
    }

    const publicDataGame = deletedGame.toObject()

    res.json({ success: true, data: publicDataGame, message: "Game deleted successfully by admin" })
  } catch (error) {
    res.status(400).json({ success: false, error: "Invalid ID format" })
  }
}

export { getGames, getAllGames, getGame, createGame, updateGame, deleteGame, deleteGameAdmin }
