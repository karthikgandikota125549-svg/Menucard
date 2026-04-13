const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ✅ FIX: Allow all origins during development
app.use(cors());
app.use(express.json());

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("Backend working 🚀");
});

// ================= CONNECT MONGODB =================
mongoose
  .connect("mongodb://127.0.0.1:27017/foodOrderDB")
  .then(() => {
    console.log("✅ MongoDB Connected");
  })
  .catch((err) => {
    console.log("❌ DB Error:", err.message);
  });

// ================= ORDER SCHEMA =================
const orderSchema = new mongoose.Schema({
  customer: {
    name: String,
    phone: String,
    address: String,
  },
  items: [
    {
      id: Number,
      name: String,
      price: Number,
      category: String,
    },
  ],
  total: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Order = mongoose.model("Order", orderSchema);

// ================= PLACE ORDER =================
app.post("/order", async (req, res) => {
  try {
    const { customer, items, total } = req.body;

    if (!customer || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty or invalid data",
      });
    }

    const newOrder = await Order.create({
      customer,
      items,
      total,
    });

    res.json({
      success: true,
      message: "🎉 Order placed successfully!",
      order: newOrder,
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ================= GET ORDERS =================
app.get("/orders", async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

// ================= START SERVER =================
const PORT = 5001;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});