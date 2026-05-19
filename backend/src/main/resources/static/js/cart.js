// Load cart items
function loadCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    displayCartItems(cart);
    updateCartSummary(cart);
    updateCartCount();
}

function displayCartItems(cart) {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <p>Your cart is empty</p>
                <a href="products.html" class="continue-shopping">Start Shopping</a>
            </div>
        `;
        document.getElementById('checkoutBtn').disabled = true;
        return;
    }
    
    document.getElementById('checkoutBtn').disabled = false;
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item" data-product-id="${item.productId}">
            <img src="${item.imageUrl || 'https://via.placeholder.com/100'}" alt="${item.name}">
            <div class="item-details">
                <h3>${item.name}</h3>
                <div class="item-price">$${item.price}</div>
            </div>
            <div class="item-quantity">
                <button class="quantity-btn" onclick="updateQuantity(${item.productId}, ${item.quantity - 1})">-</button>
                <input type="number" class="quantity-input" value="${item.quantity}" min="1" 
                       onchange="updateQuantity(${item.productId}, this.value)">
                <button class="quantity-btn" onclick="updateQuantity(${item.productId}, ${item.quantity + 1})">+</button>
            </div>
            <div class="item-total">$${(item.price * item.quantity).toFixed(2)}</div>
            <button class="remove-btn" onclick="removeFromCart(${item.productId})">🗑️</button>
        </div>
    `).join('');
}

function updateCartSummary(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    const summaryHtml = `
        <h3>Order Summary</h3>
        <div class="summary-row">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Tax (8%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-row total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
    
    document.getElementById('cartSummary').innerHTML = summaryHtml;
}

function updateQuantity(productId, newQuantity) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.productId === productId);
    
    if (itemIndex !== -1) {
        if (newQuantity <= 0) {
            removeFromCart(productId);
            return;
        }
        
        cart[itemIndex].quantity = parseInt(newQuantity);
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart(); // Reload cart display
    }
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.productId !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart(); // Reload cart display
    updateCartCount();
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

function proceedToCheckout() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length > 0) {
        window.location.href = 'checkout.html';
    } else {
        alert('Your cart is empty!');
    }
}

// Check authentication
document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
    loadCart();
});

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userEmail');
    window.location.href = 'login.html';
});

let appliedCoupon = null;
let discount = 0;

async function applyCoupon() {
    const couponCode = document.getElementById('couponCode').value.trim();
    
    if (!couponCode) {
        showCouponMessage('Please enter a coupon code', 'error');
        return;
    }
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    try {
        const response = await fetch(
            `http://localhost:8080/api/coupons/validate?code=${couponCode}&cartTotal=${subtotal}`
        );
        
        const result = await response.json();
        
        if (result.valid) {
            appliedCoupon = result.couponCode;
            discount = result.discount;
            showCouponMessage(result.message, 'success');
            updateCartSummaryWithDiscount();
        } else {
            showCouponMessage(result.message, 'error');
            appliedCoupon = null;
            discount = 0;
            updateCartSummaryWithDiscount();
        }
    } catch (error) {
        console.error('Error applying coupon:', error);
        showCouponMessage('Error applying coupon', 'error');
    }
}

function showCouponMessage(message, type) {
    const messageEl = document.getElementById('couponMessage');
    messageEl.textContent = message;
    messageEl.className = `coupon-message ${type}`;
}

function updateCartSummaryWithDiscount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountedSubtotal = subtotal - discount;
    const shipping = discountedSubtotal > 50 ? 0 : 5.99;
    const tax = discountedSubtotal * 0.08;
    const total = discountedSubtotal + shipping + tax;
    
    let summaryHtml = `
        <h3>Order Summary</h3>
        <div class="summary-row">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
    `;
    
    if (discount > 0) {
        summaryHtml += `
            <div class="summary-row discount-row">
                <span>Discount (${appliedCoupon}):</span>
                <span>-$${discount.toFixed(2)}</span>
            </div>
        `;
    }
    
    summaryHtml += `
        <div class="summary-row">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Tax (8%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-row total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
    
    document.getElementById('cartSummary').innerHTML = summaryHtml;
}

// Update the existing updateCartSummary function to include coupon logic
function updateCartSummary(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountedSubtotal = subtotal - discount;
    const shipping = discountedSubtotal > 50 ? 0 : 5.99;
    const tax = discountedSubtotal * 0.08;
    const total = discountedSubtotal + shipping + tax;
    
    let summaryHtml = `
        <h3>Order Summary</h3>
        <div class="summary-row">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
    `;
    
    if (discount > 0) {
        summaryHtml += `
            <div class="summary-row discount-row">
                <span>Discount (${appliedCoupon}):</span>
                <span>-$${discount.toFixed(2)}</span>
            </div>
        `;
    }
    
    summaryHtml += `
        <div class="summary-row">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span>Tax (8%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-row total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
    
    document.getElementById('cartSummary').innerHTML = summaryHtml;
}

// Update the proceedToCheckout function to include coupon data
function proceedToCheckout() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length > 0) {
        // Store coupon info in session for checkout
        if (appliedCoupon) {
            sessionStorage.setItem('appliedCoupon', JSON.stringify({
                code: appliedCoupon,
                discount: discount
            }));
        }
        window.location.href = 'checkout.html';
    } else {
        alert('Your cart is empty!');
    }
}

// Load applied coupon on page load
document.addEventListener('DOMContentLoaded', function() {
    const savedCoupon = sessionStorage.getItem('appliedCoupon');
    if (savedCoupon) {
        const coupon = JSON.parse(savedCoupon);
        appliedCoupon = coupon.code;
        discount = coupon.discount;
        document.getElementById('couponCode').value = coupon.code;
        showCouponMessage('Coupon applied!', 'success');
    }
    loadCart();
});