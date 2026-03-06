const express = require("express");
const app = express();

app.use(express.json());

// In-memory storage
let cards = [];
let nextId = 1;

// Home route
app.get("/", (req, res) => {
  res.send("Playing Card Collection API is running!");
});

// GET all cards
app.get("/api/cards", (req, res) => {
  res.json(cards);
});

// POST add card
app.post("/api/cards", (req, res) => {
  const { suit, value, collection } = req.body;

  if (!suit || !value || !collection) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const newCard = {
    id: nextId++,
    suit,
    value,
    collection
  };

  cards.push(newCard);

  res.status(201).json({
    message: "Card added successfully",
    card: newCard
  });
});

// PUT update card
app.put("/api/cards/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = cards.findIndex(card => card.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Card not found." });
  }

  const { suit, value, collection } = req.body;

  cards[index] = {
    id,
    suit,
    value,
    collection
  };

  res.json({
    message: "Card updated successfully",
    updatedCard: cards[index]
  });
});

// DELETE card
app.delete("/api/cards/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = cards.findIndex(card => card.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Card not found." });
  }

  const deleted = cards.splice(index, 1);

  res.json({
    message: "Card deleted successfully",
    deletedCard: deleted[0]
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});