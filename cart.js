
/* ========================================
   CCS CART SYSTEM
   ======================================== */


/* ===== ดึงข้อมูลตะกร้า ===== */
function getCart(){

  return JSON.parse(
    localStorage.getItem("cart")
  ) || [];

}


/* ===== คำนวณจำนวนสินค้าทั้งหมด ===== */
function getCartCount(){

  const cart = getCart();

  return cart.reduce(
    (total,item) => total + Number(item.quantity || 0),
    0
  );

}


/* ===== อัปเดตเลขบนไอคอนตะกร้า ===== */
function updateCartCount(){

  const count = getCartCount();

  /* หาทุก #cart-count ในหน้านั้น */
  const cartCounters =
    document.querySelectorAll("#cart-count");

  cartCounters.forEach(counter => {

    counter.textContent = count;

  });

}


/* ===== เพิ่มสินค้า ===== */
function addCart(name,price,button){

  const card = button.closest(".card");

  const input = card.querySelector(".qty");

  let quantity = Number(input.value);

  if(quantity < 1 || isNaN(quantity)){
    quantity = 1;
  }


  let cart = getCart();


  /* เช็กว่าสินค้ามีอยู่แล้วหรือยัง */
  const existingProduct = cart.find(
    item => item.name === name
  );


  if(existingProduct){

    existingProduct.quantity =
      Number(existingProduct.quantity) + quantity;

  }else{

    cart.push({

      name:name,

      price:Number(price),

      quantity:quantity

    });

  }


  /* บันทึก */
  localStorage.setItem(
    "cart",
    JSON.stringify(cart)
  );


  /* อัปเดตเลขตะกร้าทันที */
  updateCartCount();


  alert(
    "เพิ่ม " + quantity +
    " ชิ้นลงตะกร้าแล้ว"
  );

}


/* ===== ลบสินค้าทั้งหมด ===== */
function clearCart(){

  localStorage.removeItem("cart");

  updateCartCount();

}


/* ===== ทำงานเมื่อเปิดหน้า ===== */
document.addEventListener(
  "DOMContentLoaded",
  function(){

    updateCartCount();

  }
);