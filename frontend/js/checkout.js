// Config API host
const API_BASE = 'http://localhost:8000/api';

// DOM Elements
const checkoutForm = document.getElementById('checkout-form');
const checkoutItemsContainer = document.getElementById('checkout-items');
const subtotalVal = document.getElementById('subtotal-val');
const totalVal = document.getElementById('total-val');
const checkoutError = document.getElementById('checkout-error');
const checkoutErrorMsg = document.getElementById('checkout-error-msg');
const submitOrderBtn = document.getElementById('submit-order-btn');
const submitLoading = document.getElementById('submit-loading');

// Input fields
const fullNameInput = document.getElementById('full-name');
const emailInput = document.getElementById('email');
const addressInput = document.getElementById('address');
const cityInput = document.getElementById('city');
const zipInput = document.getElementById('zip');
const cardNumInput = document.getElementById('card-number');
const cardExpiryInput = document.getElementById('card-expiry');
const cardCvvInput = document.getElementById('card-cvv');

// Load cart items on start
window.addEventListener('DOMContentLoaded', () => {
    const cart = window.Cart.get();
    
    // Redirect if cart is empty
    if (cart.length === 0) {
        alert("Your cart is empty. Redirecting to home page.");
        window.location.href = 'index.html';
        return;
    }
    
    renderOrderSummary(cart);
});

// Render cart items to summary side-block
function renderOrderSummary(cart) {
    checkoutItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'flex justify-between items-center gap-4 text-sm';
        itemDiv.innerHTML = `
            <div class="flex items-center gap-3">
                <span class="text-brand-500 font-bold bg-brand-500/10 px-2 py-0.5 rounded text-xs">x${item.quantity}</span>
                <span class="text-slate-200 line-clamp-1">${item.name}</span>
            </div>
            <span class="text-slate-300 font-medium shrink-0">$${(item.price * item.quantity).toFixed(2)}</span>
        `;
        checkoutItemsContainer.appendChild(itemDiv);
    });
    
    const subtotal = window.Cart.subtotal();
    subtotalVal.textContent = `$${subtotal.toFixed(2)}`;
    totalVal.textContent = `$${subtotal.toFixed(2)}`;
}

// Payment Field Validation Checks
function validateCardNumber(num) {
    const raw = num.replace(/\s+/g, '');
    return /^\d{13,19}$/.test(raw); // standard digit length check
}

function validateExpiry(expiry) {
    const trimmed = expiry.replace(/\s+/g, '');
    if (!/^\d{2}\/\d{2}$/.test(trimmed)) return false;
    
    const [month, year] = trimmed.split('/').map(val => parseInt(val, 10));
    if (month < 1 || month > 12) return false;
    
    // Check if expired
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = parseInt(now.getFullYear().toString().slice(-2), 10);
    
    if (year < currentYear) return false;
    if (year === currentYear && month < currentMonth) return false;
    
    return true;
}

function validateCVV(cvv) {
    return /^\d{3,4}$/.test(cvv.trim());
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Form Submission Event
checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Hide previous error
    checkoutError.classList.add('hidden');
    
    // 1. Validation checks
    const customerName = fullNameInput.value.trim();
    const customerEmail = emailInput.value.trim();
    const street = addressInput.value.trim();
    const city = cityInput.value.trim();
    const zip = zipInput.value.trim();
    
    const cardNum = cardNumInput.value.trim();
    const cardExpiry = cardExpiryInput.value.trim();
    const cardCvv = cardCvvInput.value.trim();
    
    if (!validateEmail(customerEmail)) {
        showError("Invalid email address format.");
        return;
    }
    
    if (!validateCardNumber(cardNum)) {
        showError("Invalid Card Number. Must be between 13 to 19 digits.");
        return;
    }
    
    if (!validateExpiry(cardExpiry)) {
        showError("Invalid Expiry Date. Format must be MM/YY and expiration date must be in the future.");
        return;
    }
    
    if (!validateCVV(cardCvv)) {
        showError("Invalid CVV number. Must be 3 or 4 digits.");
        return;
    }
    
    // Format full address
    const fullAddress = `${street}, ${city}, ${zip}`;
    
    // Get payload item format
    const cart = window.Cart.get();
    const itemsPayload = cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity
    }));
    
    const user = window.Auth.getUser();
    const payload = {
        user_id: user ? user.id : null,
        customer_name: customerName,
        customer_email: customerEmail,
        shipping_address: fullAddress,
        items: itemsPayload
    };
    
    // Show spinner & disable button
    toggleSubmitState(true);
    
    try {
        const response = await fetch(`${API_BASE}/cart/checkout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.detail || "Order checkout transaction failed.");
        }
        
        // Success checkout!
        // Save order details to sessionStorage for the confirmation view
        sessionStorage.setItem('last_order_details', JSON.stringify({
            order_id: result.order_id,
            total_amount: result.total_amount,
            customer_name: customerName,
            customer_email: customerEmail,
            shipping_address: fullAddress,
            items: cart
        }));
        
        // Clear shopping cart
        window.Cart.clear();
        
        // Redirect to confirmation page
        window.location.href = 'confirmation.html';
        
    } catch (err) {
        console.error("Checkout submission failed:", err);
        showError(err.message);
        toggleSubmitState(false);
    }
});

function showError(message) {
    checkoutErrorMsg.textContent = message;
    checkoutError.classList.remove('hidden');
    // Scroll error into view
    checkoutError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function toggleSubmitState(isLoading) {
    if (isLoading) {
        submitOrderBtn.classList.add('opacity-50', 'pointer-events-none');
        submitOrderBtn.setAttribute('disabled', 'disabled');
        submitLoading.classList.remove('hidden');
    } else {
        submitOrderBtn.classList.remove('opacity-50', 'pointer-events-none');
        submitOrderBtn.removeAttribute('disabled');
        submitLoading.classList.add('hidden');
    }
}
