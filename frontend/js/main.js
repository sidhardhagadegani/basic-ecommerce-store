// Config API host
const API_BASE = 'http://localhost:8000/api';

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const productsLoading = document.getElementById('products-loading');
const productsEmpty = document.getElementById('products-empty');
const searchInput = document.getElementById('search-input');

const cartBtn = document.getElementById('cart-btn');
const cartCloseBtn = document.getElementById('cart-close-btn');
const cartDrawer = document.getElementById('cart-drawer');
const cartBackdrop = document.getElementById('cart-drawer-backdrop');

const cartItemsContainer = document.getElementById('cart-items');
const cartSubtotalElement = document.getElementById('cart-subtotal');
const cartBadge = document.getElementById('cart-badge');
const clearCartBtn = document.getElementById('clear-cart-btn');
const checkoutBtn = document.getElementById('checkout-btn');

// Global product catalog storage
let allProducts = [];

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    setupCartDrawerListeners();
    setupCartUIListeners();
    
    // Sync cart on initial load
    window.Cart.triggerUpdate();
});

// Fetch catalog from API
async function fetchProducts() {
    try {
        productsLoading.classList.remove('hidden');
        productsGrid.classList.add('hidden');
        
        const response = await fetch(`${API_BASE}/products`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allProducts = await response.json();
        
        renderProducts(allProducts);
    } catch (error) {
        console.error("Error fetching products:", error);
        productsGrid.innerHTML = `
            <div class="col-span-full py-12 text-center text-red-400 glass-panel p-6 rounded-2xl">
                <i class="fa-solid fa-triangle-exclamation text-3xl mb-4"></i>
                <h4 class="font-bold text-lg">Server Connection Failure</h4>
                <p class="text-sm mt-1 text-slate-400">Unable to retrieve products. Ensure the backend API server is running at ${API_BASE}.</p>
            </div>
        `;
        productsGrid.classList.remove('hidden');
    } finally {
        productsLoading.classList.add('hidden');
    }
}

// Render product list to grid
function renderProducts(products) {
    productsGrid.innerHTML = '';
    
    if (products.length === 0) {
        productsEmpty.classList.remove('hidden');
        productsGrid.classList.add('hidden');
        return;
    }
    
    productsEmpty.classList.add('hidden');
    productsGrid.classList.remove('hidden');
    
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'glass-panel rounded-2xl overflow-hidden hover-pulse transition-all duration-300 flex flex-col group';
        
        // Stock Status Label
        let stockLabel = '';
        let addBtnDisabledAttr = '';
        let addBtnClass = 'bg-brand-500 hover:bg-brand-600 text-slate-950 glow-button';
        let addBtnLabel = 'Add to Cart <i class="fa-solid fa-cart-plus"></i>';
        
        if (product.stock_quantity === 0) {
            stockLabel = `<span class="absolute top-4 right-4 bg-red-500/90 backdrop-blur-xs text-white text-xs font-semibold px-2.5 py-1 rounded-md border border-red-400/20">Out of Stock</span>`;
            addBtnDisabledAttr = 'disabled';
            addBtnClass = 'bg-slate-800 border border-slate-700/50 text-slate-500 cursor-not-allowed';
            addBtnLabel = 'Sold Out <i class="fa-solid fa-ban"></i>';
        } else if (product.stock_quantity <= 5) {
            stockLabel = `<span class="absolute top-4 right-4 bg-amber-500/90 backdrop-blur-xs text-slate-950 text-xs font-bold px-2.5 py-1 rounded-md border border-amber-400/20">Only ${product.stock_quantity} Left</span>`;
        } else {
            stockLabel = `<span class="absolute top-4 right-4 bg-brand-500/90 backdrop-blur-xs text-slate-900 text-xs font-bold px-2.5 py-1 rounded-md">In Stock</span>`;
        }
        
        card.innerHTML = `
            <div class="relative overflow-hidden aspect-[4/3] bg-slate-950/40">
                <img src="${product.image_url}" alt="${product.name}" class="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500">
                ${stockLabel}
            </div>
            
            <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div class="space-y-2">
                    <div class="flex justify-between items-start gap-2">
                        <h3 class="font-bold text-lg text-white group-hover:text-brand-500 transition-colors">${product.name}</h3>
                        <span class="text-xl font-bold text-white tracking-tight">$${product.price.toFixed(2)}</span>
                    </div>
                    <p class="text-slate-400 text-sm line-clamp-3 leading-relaxed">${product.description}</p>
                </div>
                
                <button ${addBtnDisabledAttr} class="w-full py-3.5 px-4 font-bold rounded-xl transition-all duration-300 text-sm flex items-center justify-center gap-2 ${addBtnClass}" data-product-id="${product.id}">
                    ${addBtnLabel}
                </button>
            </div>
        `;
        
        // Add to Cart handler
        const addBtn = card.querySelector('button');
        if (product.stock_quantity > 0) {
            addBtn.addEventListener('click', () => {
                window.Cart.add(product, 1);
                // Open drawer on add
                toggleCartDrawer(true);
            });
        }
        
        productsGrid.appendChild(card);
    });
}

// Search Filter Logic
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const filtered = allProducts.filter(p => p.name.toLowerCase().includes(query));
    renderProducts(filtered);
});

// Cart Drawer Open/Close Transitions
function toggleCartDrawer(open) {
    if (open) {
        cartDrawer.classList.remove('translate-x-full');
        cartBackdrop.classList.remove('opacity-0', 'pointer-events-none');
        cartBackdrop.classList.add('opacity-100');
    } else {
        cartDrawer.classList.add('translate-x-full');
        cartBackdrop.classList.remove('opacity-100');
        cartBackdrop.classList.add('opacity-0', 'pointer-events-none');
    }
}

function setupCartDrawerListeners() {
    cartBtn.addEventListener('click', () => toggleCartDrawer(true));
    cartCloseBtn.addEventListener('click', () => toggleCartDrawer(false));
    cartBackdrop.addEventListener('click', () => toggleCartDrawer(false));
}

// UI Cart Synchronization
function setupCartUIListeners() {
    // Listen to the custom cart event
    window.addEventListener('cart-updated', (event) => {
        const { cart, count, subtotal } = event.detail;
        
        // Update badge
        if (count > 0) {
            cartBadge.textContent = count;
            cartBadge.classList.remove('scale-0');
            cartBadge.classList.add('scale-100');
        } else {
            cartBadge.classList.remove('scale-100');
            cartBadge.classList.add('scale-0');
        }
        
        // Update subtotal
        cartSubtotalElement.textContent = `$${subtotal.toFixed(2)}`;
        
        // Render Cart Items
        renderCartItems(cart);
        
        // Disable Checkout if empty
        if (cart.length === 0) {
            checkoutBtn.classList.add('opacity-50', 'pointer-events-none');
            checkoutBtn.setAttribute('disabled', 'disabled');
        } else {
            checkoutBtn.classList.remove('opacity-50', 'pointer-events-none');
            checkoutBtn.removeAttribute('disabled');
        }
    });

    // Clear cart listener
    clearCartBtn.addEventListener('click', () => {
        if (window.Cart.get().length > 0) {
            if (confirm("Are you sure you want to remove all items from your cart?")) {
                window.Cart.clear();
            }
        }
    });
}

function renderCartItems(cart) {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center py-20">
                <i class="fa-solid fa-cart-shopping text-slate-600 text-4xl mb-4"></i>
                <p class="text-slate-400 font-medium">Your shopping cart is empty</p>
                <p class="text-slate-500 text-xs mt-1">Add items from our catalog to get started.</p>
            </div>
        `;
        return;
    }
    
    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'flex gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-800/80 hover:border-slate-700/60 transition-all';
        
        itemDiv.innerHTML = `
            <div class="h-16 w-16 bg-slate-900 border border-slate-700/30 rounded-lg overflow-hidden shrink-0">
                <img src="${item.image_url}" alt="${item.name}" class="object-cover w-full h-full">
            </div>
            
            <div class="flex-1 flex flex-col justify-between">
                <div>
                    <div class="flex justify-between items-start gap-1">
                        <h4 class="font-bold text-white text-sm line-clamp-1">${item.name}</h4>
                        <button class="remove-item-btn text-slate-500 hover:text-red-400 text-xs transition-colors" data-product-id="${item.id}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                    <span class="text-brand-500 text-xs font-semibold mt-0.5 block">$${item.price.toFixed(2)}</span>
                </div>
                
                <div class="flex items-center justify-between mt-2">
                    <span class="text-slate-500 text-xs">Qty:</span>
                    <div class="flex items-center border border-slate-700/60 rounded-lg bg-slate-900/50">
                        <button class="qty-minus-btn px-2.5 py-1 text-slate-400 hover:text-white transition-colors" data-product-id="${item.id}">
                            <i class="fa-solid fa-minus text-2xs"></i>
                        </button>
                        <span class="px-2 text-xs font-semibold text-white select-none">${item.quantity}</span>
                        <button class="qty-plus-btn px-2.5 py-1 text-slate-400 hover:text-white transition-colors" data-product-id="${item.id}">
                            <i class="fa-solid fa-plus text-2xs"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Remove handler
        itemDiv.querySelector('.remove-item-btn').addEventListener('click', (e) => {
            window.Cart.remove(item.id);
        });
        
        // Qty Minus
        itemDiv.querySelector('.qty-minus-btn').addEventListener('click', () => {
            if (item.quantity > 1) {
                window.Cart.updateQuantity(item.id, item.quantity - 1);
            } else {
                window.Cart.remove(item.id);
            }
        });
        
        // Qty Plus
        itemDiv.querySelector('.qty-plus-btn').addEventListener('click', () => {
            window.Cart.updateQuantity(item.id, item.quantity + 1);
        });
        
        cartItemsContainer.appendChild(itemDiv);
    });
}
