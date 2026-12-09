
/* =================================
   CCS CRISPY CHICKEN SKIN
   SHOPPING CART SYSTEM
================================= */

// ข้อมูลสินค้า
const PRODUCTS = {
  original: {
    name: "Original",
    price: 50,
    image: "Images/original.png"
  },

  bbq: {
    name: "BBQ",
    price: 55,
    image: "Images/bbq.png"
  },

  spicy: {
    name: "Spicy",
    price: 55,
    image: "Images/spicy.png"
  }
};

// ชื่อพื้นที่จัดเก็บตะกร้า
const CART_KEY = "ccs_cart";

// อ่านข้อมูลตะกร้า
function getCart() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(CART_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    return saved.filter(item => {
      return (
        item &&
        PRODUCTS[item.id] &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 99
      );
    });

  } catch (error) {
    console.error("Cannot read cart:", error);
    return [];
  }
}

// บันทึกข้อมูลตะกร้า
function saveCart(cart) {
  localStorage.setItem(
    CART_KEY,
    JSON.stringify(cart)
  );

  updateCartCount();
}

// คำนวณจำนวนสินค้าทั้งหมด
function getCartCount() {
  return getCart().reduce((total, item) => {
    return total + item.quantity;
  }, 0);
}

// อัปเดตตัวเลขบนไอคอนตะกร้า
function updateCartCount() {
  const total = getCartCount();

  document.querySelectorAll("#cart-count").forEach(element => {
    element.textContent = total;
  });
}

// เพิ่มสินค้าลงตะกร้า
function addCart(id, quantity = 1) {
  const amount = Number(quantity);

  if (!PRODUCTS[id]) {
    alert("ไม่พบสินค้าที่เลือก");
    return;
  }

  if (
    !Number.isInteger(amount) ||
    amount < 1 ||
    amount > 99
  ) {
    alert("กรุณาเลือกจำนวนสินค้าระหว่าง 1-99 ซอง");
    return;
  }

  const cart = getCart();

  const existing = cart.find(item => item.id === id);

  if (existing) {
    if (existing.quantity + amount > 99) {
      alert("สินค้าแต่ละรสชาติใส่ตะกร้าได้สูงสุด 99 ซอง");
      return;
    }

    existing.quantity += amount;

  } else {
    cart.push({
      id: id,
      quantity: amount
    });
  }

  saveCart(cart);

  alert("เพิ่มสินค้าลงตะกร้าเรียบร้อยแล้ว!");
}

// ทำให้ตัวเลขตะกร้าอัปเดตเมื่อเปิดหน้าเว็บ
document.addEventListener("DOMContentLoaded", updateCartCount);

// อัปเดตเมื่อเปลี่ยนแท็บหรือหน้าต่าง
window.addEventListener("storage", function(event) {
  if (event.key === CART_KEY) {
    updateCartCount();
  }
});
