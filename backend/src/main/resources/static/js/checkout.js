let cart = [];
let shippingData = {};
let paymentMethod = 'credit';

// Load cart and initialize
document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
        window.location.href = 'login.html';
    }
    
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        window.location.href = 'products.html';
    }
    
    updateCartCount();
    updateOrderSummary();
    loadUserEmail();
});

function loadUserEmail() {
    const email = sessionStorage.getItem('userEmail');
    if (email) {
        document.getElementById('email').value = email;
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

function updateOrderSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    let itemsHtml = '';
    cart.forEach(item => {
        itemsHtml += `
            <div class="summary-item">
                <span>${item.name} x ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    const summaryHtml = `
        <h3>Order Summary</h3>
        ${itemsHtml}
        <div class="summary-item">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-item">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="summary-item">
            <span>Tax (8%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
    
    document.getElementById('orderSummary').innerHTML = summaryHtml;
}

function showPayment() {
    // Validate shipping form
    const shippingForm = document.getElementById('shippingForm');
    if (!shippingForm.checkValidity()) {
        shippingForm.reportValidity();
        return;
    }
    
    // Save shipping data
    shippingData = {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        zipCode: document.getElementById('zipCode').value,
        phone: document.getElementById('phone').value
    };
    
    // Update steps
    document.querySelectorAll('.step')[0].classList.remove('active');
    document.querySelectorAll('.step')[1].classList.add('active');
    
    // Show payment section
    document.getElementById('shippingSection').style.display = 'none';
    document.getElementById('paymentSection').style.display = 'block';
    
    // Setup payment method toggle
    setupPaymentMethodToggle();
}

function setupPaymentMethodToggle() {
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            const cardDetails = document.getElementById('cardDetails');
            if (this.value === 'cash') {
                cardDetails.style.display = 'none';
            } else {
                cardDetails.style.display = 'block';
            }
        });
    });
}

function showShipping() {
    // Update steps
    document.querySelectorAll('.step')[1].classList.remove('active');
    document.querySelectorAll('.step')[0].classList.add('active');
    
    // Show shipping section
    document.getElementById('paymentSection').style.display = 'none';
    document.getElementById('shippingSection').style.display = 'block';
}

function showReview() {
    // Get payment method
    paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    // Update steps
    document.querySelectorAll('.step')[1].classList.remove('active');
    document.querySelectorAll('.step')[2].classList.add('active');
    
    // Show review section
    document.getElementById('paymentSection').style.display = 'none';
    document.getElementById('reviewSection').style.display = 'block';
    
    // Update review sections
    updateReviewAddress();
    updateReviewPayment();
    updateReviewItems();
    updateReviewSummary();
    
    // Enable terms checkbox listener
    document.getElementById('termsCheckbox').addEventListener('change', function() {
        document.getElementById('placeOrderBtn').disabled = !this.checked;
    });
}

function updateReviewAddress() {
    const addressHtml = `
        <p><strong>${shippingData.fullName}</strong></p>
        <p>${shippingData.address}</p>
        <p>${shippingData.city}, ${shippingData.state} ${shippingData.zipCode}</p>
        <p>Email: ${shippingData.email}</p>
        <p>Phone: ${shippingData.phone}</p>
    `;
    document.getElementById('reviewAddress').innerHTML = addressHtml;
}

function updateReviewPayment() {
    let paymentHtml = '';
    if (paymentMethod === 'cash') {
        paymentHtml = '<p>Cash on Delivery</p>';
    } else {
        const cardNumber = document.getElementById('cardNumber').value;
        const last4 = cardNumber.slice(-4);
        paymentHtml = `
            <p>${paymentMethod === 'credit' ? '💳 Credit Card' : '💳 Debit Card'}</p>
            <p>Card ending in ${last4}</p>
        `;
    }
    document.getElementById('reviewPayment').innerHTML = paymentHtml;
}

function updateReviewItems() {
    let itemsHtml = '';
    cart.forEach(item => {
        itemsHtml += `
            <div class="summary-item">
                <span>${item.name} x ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    document.getElementById('reviewItems').innerHTML = itemsHtml;
}

function updateReviewSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    const summaryHtml = `
        <div class="summary-item">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-item">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="summary-item">
            <span>Tax (8%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-item" style="font-weight: bold; font-size: 1.2rem; margin-top: 10px;">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
    document.getElementById('reviewSummary').innerHTML = summaryHtml;
}

async function placeOrder() {
    if (!document.getElementById('termsCheckbox').checked) {
        alert('Please agree to the Terms and Conditions');
        return;
    }
    
    // Process payment first
    const paymentResult = await processPayment();
    
    if (!paymentResult.success) {
        alert('Payment failed: ' + paymentResult.error);
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    // Create order data that matches your backend Order model
    const orderData = {
        userId: sessionStorage.getItem('userEmail'),
        items: cart.map(item => ({
            productId: item.productId,
            productName: item.name,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.price * item.quantity
        })),
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total,
        shippingAddress: {
            fullName: shippingData.fullName,
            email: shippingData.email,
            address: shippingData.address,
            city: shippingData.city,
            state: shippingData.state,
            zipCode: shippingData.zipCode,
            phone: shippingData.phone
        },
        paymentMethod: paymentResult.method === 'cash' ? 'cash' : 'card',
        status: paymentResult.method === 'cash' ? 'PENDING' : 'PAID',
        orderDate: new Date().toISOString()  // Add this if your backend expects it
    };
    
    console.log('Sending order data:', JSON.stringify(orderData, null, 2));
    
    try {
        const response = await fetch('http://localhost:8080/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        
        const responseText = await response.text();
        console.log('Response status:', response.status);
        console.log('Response body:', responseText);
        
        if (response.ok) {
            alert('✅ Order placed successfully! Check your email for confirmation.');
            
            // Clear cart
            localStorage.removeItem('cart');
            
            // Parse the response to get order ID
            try {
                const order = JSON.parse(responseText);
                window.location.href = `order-confirmation.html?orderId=${order.id}`;
            } catch {
                window.location.href = 'order-confirmation.html';
            }
        } else {
            alert('Error placing order: ' + responseText);
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Error placing order: ' + error.message);
    }
}
function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    return subtotal + shipping + tax;
}

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('userEmail');
    window.location.href = 'login.html';
});

// Initialize Stripe
const stripe = Stripe('pk_test_51TCgvMEfTzYEfQt2URJURL3OayQ041jsL8xEEBVpTCEQCHhYIjgpX8G9XOiO7SmZhHEDg8acqJXohiJ2fYVOR9s800MXV7a8tZ');
let stripeCardElement = null;

function setupPaymentMethodToggle() {
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            const cardDetails = document.getElementById('cardDetails');
            const stripeSection = document.getElementById('cardPaymentSection');
            
            if (this.value === 'cash') {
                cardDetails.style.display = 'none';
                stripeSection.style.display = 'none';
            } else {
                cardDetails.style.display = 'block';
                stripeSection.style.display = 'block';
                initializeStripeElements();
            }
        });
    });
}

function initializeStripeElements() {
    if (!stripeCardElement) {
        const elements = stripe.elements();
        const style = {
            base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                    color: '#aab7c4',
                },
            },
        };
        
        stripeCardElement = elements.create('card', { style: style });
        stripeCardElement.mount('#card-element');
        
        stripeCardElement.on('change', function(event) {
            const displayError = document.getElementById('card-errors');
            if (event.error) {
                displayError.textContent = event.error.message;
            } else {
                displayError.textContent = '';
            }
        });
    }
}

async function processPayment() {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    if (paymentMethod === 'cash') {
        return { success: true, method: 'cash' };
    }
    
    // Calculate total amount in cents
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    const total = Math.round((subtotal + shipping + tax) * 100); // Convert to cents
    
    try {
        // Create payment intent on backend
        const response = await fetch('http://localhost:8080/api/payments/create-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                orderId: Date.now(), // Temporary ID
                amount: total,
                currency: 'usd'
            })
        });
        
        const paymentIntent = await response.json();
        
        // Confirm payment with Stripe
        const { error, paymentIntent: confirmedIntent } = await stripe.confirmCardPayment(
            paymentIntent.clientSecret,
            {
                payment_method: {
                    card: stripeCardElement,
                    billing_details: {
                        name: shippingData.fullName,
                        email: shippingData.email
                    }
                }
            }
        );
        
        if (error) {
            return { success: false, error: error.message };
        }
        
        if (confirmedIntent.status === 'succeeded') {
            return { success: true, method: 'card', paymentIntentId: confirmedIntent.id };
        }
        
    } catch (error) {
        console.error('Payment error:', error);
        return { success: false, error: 'Payment processing failed' };
    }
}

async function placeOrder() {
    if (!document.getElementById('termsCheckbox').checked) {
        alert('Please agree to the Terms and Conditions');
        return;
    }
    
    // Process payment first
    const paymentResult = await processPayment();
    
    if (!paymentResult.success) {
        alert('Payment failed: ' + paymentResult.error);
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    const orderData = {
    userId: sessionStorage.getItem('userEmail'),
    items: cart.map(item => ({
        productId: item.productId,
        productName: item.name,
        quantity: item.quantity,
        price: item.price,  // Make sure price is included
        // subtotal: item.price * item.quantity  // Don't send subtotal, let backend calculate
    })),
    subtotal: subtotal,
    shipping: shipping,
    tax: tax,
    total: total,
    shippingAddress: {
        fullName: shippingData.fullName,
        email: shippingData.email,
        address: shippingData.address,
        city: shippingData.city,
        state: shippingData.state,
        zipCode: shippingData.zipCode,
        phone: shippingData.phone
    },
    paymentMethod: paymentResult.method === 'cash' ? 'cash' : 'card',
    status: paymentResult.method === 'cash' ? 'PENDING' : 'PAID'
    // Don't send orderDate, let backend handle it
};
    try {
        const response = await fetch('http://localhost:8080/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            const order = await response.json();
            alert('✅ Order placed successfully! Check your email for confirmation.');
            
            // Clear cart
            localStorage.removeItem('cart');
            
            // Redirect to order confirmation
            window.location.href = `order-confirmation.html?orderId=${order.id}`;
        } else {
            const error = await response.text();
            alert('Error placing order: ' + error);
        }
    } catch (error) {
        console.error('Error placing order:', error);
    }
}