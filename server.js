
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ==================================
// CHECK ENVIRONMENT
// ==================================

if (
  !process.env.TELEGRAM_BOT_TOKEN ||
  !process.env.TELEGRAM_CHAT_ID
) {
  console.error("กรุณาตรวจสอบไฟล์ .env");
  process.exit(1);
}

// Node.js 18 ขึ้นไปรองรับ fetch ในตัว
if (typeof fetch !== "function") {
  console.error("กรุณาใช้ Node.js เวอร์ชัน 18 ขึ้นไป");
  process.exit(1);
}

// ==================================
// MIDDLEWARE
// ==================================

app.use(express.json({ limit: "20kb" }));

app.use(express.static(__dirname));

// ==================================
// PRODUCT DATA
// ==================================

const PRODUCTS = {
  original: {
    name: "Original",
    price: 50
  },

  bbq: {
    name: "BBQ",
    price: 55
  },

  spicy: {
    name: "Spicy",
    price: 55
  }
};

// ==================================
// HEALTH CHECK
// ==================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CCS API is working"
  });
});

// ==================================
// ORDER API
// ==================================

app.post("/api/order", async (req, res) => {

  try {

    const { customer, items } = req.body || {};

    // ตรวจสอบข้อมูลลูกค้า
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

    const note =
      typeof customer.note === "string"
        ? customer.note.trim()
        : "";

    if (!name || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: "กรุณากรอกข้อมูลให้ครบถ้วน"
      });
    }

    // ตรวจสอบรายการสินค้า
    if (
      !Array.isArray(items) ||
      items.length < 1 ||
      items.length > 3
    ) {
      return res.status(400).json({
        success: false,
        message: "รายการสินค้าไม่ถูกต้อง"
      });
    }

    let total = 0;
    const lines = [];
    const seen = new Set();

    // คำนวณราคาจากข้อมูลสินค้าฝั่ง Server
    for (const item of items) {

      if (!item || typeof item !== "object") {
        return res.status(400).json({
          success: false,
          message: "ข้อมูลสินค้าไม่ถูกต้อง"
        });
      }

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

      const subtotal =
        product.price * item.quantity;

      total += subtotal;

      lines.push(
        `${product.name} x ${item.quantity} = ${subtotal} บาท`
      );
    }

    // ==================================
    // CREATE TELEGRAM MESSAGE
    // ==================================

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

    // ==================================
    // SEND TO TELEGRAM
    // ==================================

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

    // ตรวจสอบผลจาก Telegram
    if (
      !telegramResponse.ok ||
      !result.ok
    ) {

      console.error(
        "Telegram Error:",
        result
      );

      return res.status(502).json({
        success: false,
        message: "ส่งข้อความ Telegram ไม่สำเร็จ"
      });
    }

    // ==================================
    // ORDER SUCCESS
    // ==================================

    console.log(
      `New CCS order received: ${name} | ${total} บาท`
    );

    return res.status(200).json({
      success: true,
      message: "ส่งคำสั่งซื้อเรียบร้อยแล้ว"
    });

  } catch (error) {

    console.error(
      "Order System Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่"
    });

  }

});

// ==================================
// ERROR HANDLING
// ==================================

app.use((err, req, res, next) => {

  console.error("Server Error:", err);

  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      success: false,
      message: "รูปแบบ JSON ไม่ถูกต้อง"
    });
  }

  res.status(500).json({
    success: false,
    message: "เกิดข้อผิดพลาดในเซิร์ฟเวอร์"
  });

});

// ==================================
// START SERVER
// ==================================

app.listen(PORT, () => {

  console.log("--------------------------------");
  console.log("CCS CRISPY CHICKEN SKIN");
  console.log("--------------------------------");
  console.log(
    `Server running at http://localhost:${PORT}`
  );
  console.log(
    `Health Check: http://localhost:${PORT}/api/health`
  );
  console.log("--------------------------------");

});
