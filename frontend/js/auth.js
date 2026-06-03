// Authentication session management

const USER_ID_KEY = 'nexus_user_id';
const USERNAME_KEY = 'nexus_username';
const EMAIL_KEY = 'nexus_email';
const TOKEN_KEY = 'nexus_token';

// Auth namespace object
window.Auth = {
    isLoggedIn: function() {
        return localStorage.getItem(TOKEN_KEY) !== null;
    },
    
    getUser: function() {
        if (!this.isLoggedIn()) return null;
        return {
            id: parseInt(localStorage.getItem(USER_ID_KEY), 10),
            username: localStorage.getItem(USERNAME_KEY),
            email: localStorage.getItem(EMAIL_KEY),
            token: localStorage.getItem(TOKEN_KEY)
        };
    },
    
    setSession: function(id, username, email, token) {
        localStorage.setItem(USER_ID_KEY, id);
        localStorage.setItem(USERNAME_KEY, username);
        localStorage.setItem(EMAIL_KEY, email);
        localStorage.setItem(TOKEN_KEY, token);
    },
    
    clearSession: function() {
        localStorage.removeItem(USER_ID_KEY);
        localStorage.removeItem(USERNAME_KEY);
        localStorage.removeItem(EMAIL_KEY);
        localStorage.removeItem(TOKEN_KEY);
    },
    
    logout: function() {
        this.clearSession();
        alert("You have successfully logged out.");
        window.location.href = 'index.html';
    },
    
    // Updates headers or page layouts depending on auth state
    updateNavbar: function() {
        const navContainer = document.getElementById('auth-nav-container');
        if (!navContainer) return;
        
        if (this.isLoggedIn()) {
            const user = this.getUser();
            navContainer.innerHTML = `
                <div class="flex items-center gap-3 text-sm">
                    <span class="text-slate-400 hidden sm:inline">Welcome, <strong class="text-brand-500 font-semibold">${user.username}</strong></span>
                    <button id="logout-btn" class="py-2 px-4 bg-slate-800 border border-slate-700/50 hover:border-red-500/30 hover:text-red-400 font-semibold rounded-xl transition-all duration-300">
                        Logout <i class="fa-solid fa-right-from-bracket ml-1.5 text-xs"></i>
                    </button>
                </div>
            `;
            
            document.getElementById('logout-btn').addEventListener('click', () => {
                this.logout();
            });
        } else {
            navContainer.innerHTML = `
                <a href="login.html" class="py-2 px-4 bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold rounded-xl text-sm transition-all duration-300 glow-button flex items-center gap-1.5">
                    Login / Join <i class="fa-solid fa-arrow-right-to-bracket text-xs"></i>
                </a>
            `;
        }
    },
    
    // Protection guard for pages (redirects if not authenticated)
    guardPage: function() {
        if (!this.isLoggedIn()) {
            const currentPage = window.location.pathname.split('/').pop() || 'index.html';
            alert("This section requires authentication. Redirecting to the Login portal.");
            window.location.href = `login.html?redirect=${currentPage}`;
        }
    }
};

// Auto-run when DOM loads to update standard navbar bindings
window.addEventListener('DOMContentLoaded', () => {
    window.Auth.updateNavbar();
});
