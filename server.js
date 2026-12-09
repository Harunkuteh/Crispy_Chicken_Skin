
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.TELEGRAM_BOT_TOKEN ||
    !process.env.TELEGRAM_CHAT_ID) {
  console.error("กรุณาตรวจสอบไฟล์ .env");
  process.exit(1);
}

app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

const PRODUCTS = {
  original: { name: "Original", price: 50 },
  bbq: { name: "BBQ", price: 55 },
  spicy: { name: "Spicy", price: 55 }
};

app.post("/api/order", async (req, res) => {
  try {
    const { customer, items } = req.body || {};

    if (
      !customer ||
      typeof customer.name !== "string" ||
      typeof customer.phone !== "string" ||
      typeof customer.address !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "ข้อมูลลูกค้าไม่ถูกต้อง"
      });
    }

    const name = customer.name.trim();
    const phone = customer.phone.trim();
    const address = customer.address.trim();
    const note = typeof customer.note === "string"
      ? customer.note.trim()
      : "";

    if (!name || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: "กรุณากรอกข้อมูลให้ครบ"
      });
    }

    if (!Array.isArray(items) || items.length < 1 || items.length > 3) {
      return res.status(400).json({
        success: false,
        message: "รายการสินค้าไม่ถูกต้อง"
      });
    }

    let total = 0;
    const lines = [];
    const seen = new Set();

    for (const item of items) {
      const product = PRODUCTS[item.id];

      if (
        !product ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        seen.has(item.id)
      ) {
        return res.status(400).json({
          success: false,
          message: "ข้อมูลสินค้าไม่ถูกต้อง"
        });
      }

      seen.add(item.id);

      const subtotal = product.price * item.quantity;
      total += subtotal;

      lines.push(
        `${product.name} x ${item.quantity} = ${subtotal} บาท`
      );
    }

    const message = [
      "🛒 คำสั่งซื้อใหม่ CCS",
      "------------------------",
      `ชื่อลูกค้า: ${name}`,
      `เบอร์โทร: ${phone}`,
      `ที่อยู่: ${address}`,
      "",
      "รายการสินค้า:",
      ...lines,
      "",
      `ยอดรวม: ${total} บาท`,
      `หมายเหตุ: ${note || "-"}`,
      "------------------------"
    ].join("\n");

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message
        })
      }
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram error:", result);

      return res.status(502).json({
        success: false,
        message: "ส่งข้อความ Telegram ไม่สำเร็จ"
      });
    }

    res.json({
      success: true,
      message: "ส่งคำสั่งซื้อเรียบร้อยแล้ว"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในระบบ"
    });
  }
});

app.listen(PORT, () => {
  console.log(`CCS Server running at http://localhost:${PORT}`);
  app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CCS API is working"
  });
});
});
