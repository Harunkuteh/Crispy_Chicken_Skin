let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart() {
  const item = {
    name: "หนังไก่กรอบ",
    price: 59,
    qty: document.getElementById("qty").value,
    flavor: document.getElementById("flavor").value
  };
  cart.push(item);
  localStorage.setItem("cart", JSON.stringify(cart));
  alert("เพิ่มสินค้าแล้ว");
}

function checkout() {
  let name = document.getElementById("name").value;
  let address = document.getElementById("address").value;

  let message = `🛒 ออเดอร์ใหม่\nชื่อ: ${name}\nที่อยู่: ${address}\n`;
  let total = 0;

  cart.forEach(i => {
    message += `- ${i.name} (${i.flavor}) x${i.qty}\n`;
    total += i.price * i.qty;
  });

  message += `รวมทั้งหมด ${total} บาท`;

  fetch(`https://api.telegram.org/botYOUR_BOT_TOKEN/sendMessage`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      chat_id: "YOUR_CHAT_ID",
      text: message
    })
  }).then(() => {
    localStorage.clear();
    window.location.href = "thankyou.html";
  });
}
