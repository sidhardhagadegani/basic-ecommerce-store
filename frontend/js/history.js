// Config API host
const API_BASE = 'http://localhost:8000/api';

// DOM Elements
const historyList = document.getElementById('history-list');
const historyLoading = document.getElementById('history-loading');
const historyEmpty = document.getElementById('history-empty');
const historyError = document.getElementById('history-error');
const historyErrorMsg = document.getElementById('history-error-msg');
const refreshBtn = document.getElementById('refresh-history-btn');

// Initial load
window.addEventListener('DOMContentLoaded', () => {
    loadOrderHistory();
    
    refreshBtn.addEventListener('click', () => {
        loadOrderHistory();
    });
});

// Fetch past transactions
async function loadOrderHistory() {
    try {
        // Toggle view states
        historyLoading.classList.remove('hidden');
        historyList.classList.add('hidden');
        historyEmpty.classList.add('hidden');
        historyError.classList.add('hidden');
        
        const user = window.Auth.getUser();
        const userIdParam = user ? `?user_id=${user.id}` : '';
        const response = await fetch(`${API_BASE}/orders${userIdParam}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const orders = await response.json();
        renderOrderHistory(orders);
    } catch (err) {
        console.error("Failed loading order history:", err);
        historyErrorMsg.textContent = `Unable to fetch order history. Ensure FastAPI is running at ${API_BASE} and SQL tables are seeded. Error: ${err.message}`;
        historyError.classList.remove('hidden');
    } finally {
        historyLoading.classList.add('hidden');
    }
}

// Render dynamic rows of expandable cards
function renderOrderHistory(orders) {
    historyList.innerHTML = '';
    
    if (orders.length === 0) {
        historyEmpty.classList.remove('hidden');
        return;
    }
    
    historyList.classList.remove('hidden');
    
    orders.forEach(order => {
        const itemCard = document.createElement('div');
        itemCard.className = 'glass-panel rounded-2xl overflow-hidden transition-all duration-300';
        
        // Status class formatting
        let statusClass = 'bg-slate-800 text-slate-400 border border-slate-700/50';
        if (order.status === 'Pending') {
            statusClass = 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
        } else if (order.status === 'Processing') {
            statusClass = 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
        } else if (order.status === 'Delivered') {
            statusClass = 'bg-brand-500/10 text-brand-500 border border-brand-500/20';
        }
        
        // Date formatting
        let orderDateString = order.created_at;
        try {
            // SQLite defaults to UTC timestamp. Format nicely:
            const date = new Date(order.created_at + ' UTC');
            orderDateString = date.toLocaleString(undefined, { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        } catch (e) {
            // fallback
        }
        
        itemCard.innerHTML = `
            <!-- Accordion Header -->
            <button class="w-full p-6 text-left flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/20 transition-colors duration-200">
                <div class="space-y-1.5">
                    <div class="flex items-center gap-3">
                        <span class="font-bold text-white tracking-wide">#NEXUS-${order.id}</span>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusClass}">${order.status}</span>
                    </div>
                    <p class="text-xs text-slate-500"><i class="fa-solid fa-calendar-day mr-1"></i> ${orderDateString}</p>
                </div>
                
                <div class="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 border-slate-800/80 pt-3 md:pt-0">
                    <div class="text-left md:text-right space-y-0.5">
                        <span class="text-xs text-slate-500 block">Total Purchase</span>
                        <span class="text-lg font-bold text-brand-500">$${order.total_amount.toFixed(2)}</span>
                    </div>
                    <div class="h-8 w-8 bg-slate-800/80 border border-slate-700/50 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-white transition-colors duration-200 toggle-arrow-icon">
                        <i class="fa-solid fa-chevron-down transition-transform duration-300"></i>
                    </div>
                </div>
            </button>
            
            <!-- Accordion Body (Collapsed by default) -->
            <div class="max-h-0 overflow-hidden transition-all duration-300 ease-in-out bg-slate-950/20 border-t border-transparent accordion-content">
                <div class="p-6 space-y-6 text-sm">
                    <!-- Delivery Info Details -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-800/80">
                        <div class="space-y-1">
                            <span class="text-xs text-slate-500 uppercase font-semibold tracking-wider">Customer Contact</span>
                            <p class="text-slate-200 font-medium">${order.customer_name}</p>
                            <p class="text-slate-400 text-xs">${order.customer_email}</p>
                        </div>
                        <div class="space-y-1">
                            <span class="text-xs text-slate-500 uppercase font-semibold tracking-wider">Shipment Address</span>
                            <p class="text-slate-200 leading-normal">${order.shipping_address}</p>
                        </div>
                    </div>
                    
                    <!-- Item List -->
                    <div class="space-y-3">
                        <span class="text-xs text-slate-500 uppercase font-semibold tracking-wider block mb-2">Order Breakdown</span>
                        <div class="space-y-2">
                            ${order.order_items.map(item => `
                                <div class="flex justify-between items-center py-2 px-3 rounded-lg bg-slate-900/40 border border-slate-900/60">
                                    <div class="flex items-center gap-2.5">
                                        <span class="text-brand-500 font-bold bg-brand-500/10 px-2 py-0.5 rounded text-xs">x${item.quantity}</span>
                                        <span class="text-slate-200 text-xs">${item.name}</span>
                                    </div>
                                    <span class="text-slate-300 text-xs font-semibold">$${(item.price * item.quantity).toFixed(2)} <span class="text-[10px] text-slate-500 font-normal">($${item.price.toFixed(2)} ea)</span></span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add Accordion Action handler
        const buttonTrigger = itemCard.querySelector('button');
        const contentDiv = itemCard.querySelector('.accordion-content');
        const arrowIcon = itemCard.querySelector('.toggle-arrow-icon i');
        
        buttonTrigger.addEventListener('click', () => {
            const isCollapsed = contentDiv.style.maxHeight === '' || contentDiv.style.maxHeight === '0px';
            
            if (isCollapsed) {
                contentDiv.style.maxHeight = contentDiv.scrollHeight + 'px';
                contentDiv.classList.remove('border-transparent');
                contentDiv.classList.add('border-slate-800');
                arrowIcon.classList.add('rotate-180');
            } else {
                contentDiv.style.maxHeight = '0px';
                contentDiv.classList.remove('border-slate-800');
                contentDiv.classList.add('border-transparent');
                arrowIcon.classList.remove('rotate-180');
            }
        });
        
        historyList.appendChild(itemCard);
    });
}
