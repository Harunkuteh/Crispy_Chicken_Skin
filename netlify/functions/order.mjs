
export default async (request) => {
  if (request.method !== "POST") {
    return Response.json(
      { success: false, message: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return Response.json(
        { success: false, message: "Telegram ยังไม่ได้ตั้งค่า" },
        { status: 500 }
      );
    }

    const { customer, items } = await request.json();

    if (
      !customer ||
      typeof customer.name !== "string" ||
      typeof customer.phone !== "string" ||
      typeof customer.address !== "string"
    ) {
      return Response.json(
        { success: false, message: "ข้อมูลลูกค้าไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const name = customer.name.trim();
    const phone = customer.phone.trim();
    const address = customer.address.trim();
    const note = typeof customer.note === "string"
      ? customer.note.trim()
      : "";

    if (!name || !phone || !address) {
      return Response.json(
        { success: false, message: "กรุณากรอกข้อมูลให้ครบ" },
        { status: 400 }
      );
    }

    const products = {
      original: { name: "Original", price: 50 },
      bbq: { name: "BBQ", price: 55 },
      spicy: { name: "Spicy", price: 55 }
    };

    if (
      !Array.isArray(items) ||
      items.length < 1 ||
      items.length > 3
    ) {
      return Response.json(
        { success: false, message: "รายการสินค้าไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    let total = 0;
    const lines = [];
    const seen = new Set();

    for (const item of items) {
      const product = products[item.id];

      if (
        !product ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        seen.has(item.id)
      ) {
        return Response.json(
          { success: false, message: "ข้อมูลสินค้าไม่ถูกต้อง" },
          { status: 400 }
        );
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
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram error:", result);

      return Response.json(
        { success: false, message: "ส่ง Telegram ไม่สำเร็จ" },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      message: "ส่งคำสั่งซื้อเรียบร้อยแล้ว"
    });

  } catch (error) {
    console.error("Order function error:", error);

    return Response.json(
      { success: false, message: "เกิดข้อผิดพลาดในระบบ" },
      { status: 500 }
    );
  }
};

export const config = {
  path: "/api/order"
};
