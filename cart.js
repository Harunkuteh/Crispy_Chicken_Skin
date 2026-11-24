
/* =================================
   CCS CART
================================= */

function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}


/* ===== นับจำนวนสินค้า ===== */
function getCartCount() {

    const cart = getCart();

    return cart.reduce(function(total, item) {
        return total + Number(item.quantity || 0);
    }, 0);

}


/* ===== อัปเดตเลขตะกร้า ===== */
function updateCartCount() {

    const count = getCartCount();

    const counters = document.querySelectorAll("#cart-count");

    counters.forEach(function(counter) {
        counter.textContent = count;
    });

}


/* ===== เพิ่มสินค้า ===== */
function addCart(name, price, button) {

    const card = button.closest(".card");

    const input = card.querySelector(".qty");

    let quantity = Number(input.value);

    if (!quantity || quantity < 1) {
        quantity = 1;
    }


    let cart = getCart();


    /* เช็กว่ามีสินค้านี้อยู่แล้วหรือไม่ */
    const product = cart.find(function(item) {
        return item.name === name;
    });


    if (product) {

        product.quantity =
            Number(product.quantity) + quantity;

    } else {

        cart.push({
            name: name,
            price: Number(price),
            quantity: quantity
        });

    }


    /* บันทึกตะกร้า */
    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );


    /* อัปเดตเลขตะกร้าทันที */
    updateCartCount();


    alert("เพิ่มสินค้า " + quantity + " ชิ้นแล้ว");
}


/* ===== เมื่อเปิดหน้า ===== */
document.addEventListener("DOMContentLoaded", function() {

    updateCartCount();

});
