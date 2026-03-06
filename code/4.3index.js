const express = require("express");
const { createClient } = require("redis");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json());

const PORT = 3000;
const TOTAL_SEATS = 100;

const redisClient = createClient({ url: "redis://127.0.0.1:6379" });
redisClient.on("error", (err) => console.log("Redis Error:", err.message));

async function init() {
  await redisClient.connect();

  const seats = await redisClient.get("available_seats");
  if (seats === null) {
    await redisClient.set("available_seats", TOTAL_SEATS);
  }

  console.log("Connected to Redis");
  app.listen(PORT, () => console.log(`Booking system running on port ${PORT}`));
}

// Reset seats (useful for testing)
app.post("/api/reset", async (req, res) => {
  await redisClient.set("available_seats", TOTAL_SEATS);
  res.json({ success: true, remaining: TOTAL_SEATS });
});

// Book ticket (atomic)
app.post("/api/book", async (req, res) => {
  try {
    const seats = Number(await redisClient.get("available_seats"));
    if (seats <= 0) {
      return res.status(409).json({ success: false, message: "Sold out" });
    }

    const remaining = await redisClient.decr("available_seats");

    return res.json({
      success: true,
      bookingId: uuidv4(),
      remaining: Number(remaining),
    });
  } catch {
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

app.get("/api/seats", async (req, res) => {
  const remaining = Number(await redisClient.get("available_seats"));
  res.json({ remaining });
});

init();