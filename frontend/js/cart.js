// Cart helper functions using localStorage

const CART_KEY = 'ecommerce_cart';

// Dispatch a custom event to notify other UI elements that the cart changed
function dispatchCartUpdate() {
    const event = new CustomEvent('cart-updated', {
        detail: {
            cart: getCart(),
            count: getCartCount(),
            subtotal: getCartSubtotal()
        }
    });
    window.dispatchEvent(event);
}

function getCart() {
    const cartStr = localStorage.getItem(CART_KEY);
    return cartStr ? JSON.parse(cartStr) : [];
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    dispatchCartUpdate();
}

function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image_url: product.image_url,
            quantity: quantity,
            max_stock: product.stock_quantity // keep track of max stock locally for UI validation
        });
    }
    
    saveCart(cart);
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
}

function updateCartQuantity(productId, quantity) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = Math.max(1, quantity);
        // Cap at stock quantity if available
        if (item.max_stock && item.quantity > item.max_stock) {
            item.quantity = item.max_stock;
        }
        saveCart(cart);
    }
}

function clearCart() {
    localStorage.removeItem(CART_KEY);
    dispatchCartUpdate();
}

function getCartCount() {
    const cart = getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartSubtotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Make functions available globally
window.Cart = {
    get: getCart,
    save: saveCart,
    add: addToCart,
    remove: removeFromCart,
    updateQuantity: updateCartQuantity,
    clear: clearCart,
    count: getCartCount,
    subtotal: getCartSubtotal,
    triggerUpdate: dispatchCartUpdate
};
