import sqlite3
import os
import json
import hashlib
import secrets

def get_db_path():
    db_dir = os.path.dirname(os.path.abspath(__file__))
    return os.path.join(db_dir, 'ecommerce.db')

def hash_password(password: str, salt: bytes = None) -> tuple:
    if salt is None:
        salt = secrets.token_bytes(16)
    pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    return pwd_hash.hex(), salt.hex()

def init_db():
    db_path = get_db_path()
    print(f"Initializing database at: {db_path}")
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # 1. Create users table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    # 2. Create products table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        image_url TEXT NOT NULL,
        stock_quantity INTEGER NOT NULL
    )
    ''')
    
    # 3. Create orders table with user_id relationship
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        shipping_address TEXT NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        order_items TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )
    ''')
    
    # Seed default mock user
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        print("Seeding users table...")
        pwd_hash, salt = hash_password("password123")
        cursor.execute('''
            INSERT INTO users (username, email, password_hash, salt)
            VALUES (?, ?, ?, ?)
        ''', ("intern", "intern@nexus.net", pwd_hash, salt))
        conn.commit()
        print("Default mock user seeded: Username: 'intern', Password: 'password123'")
        
    # Seed products if empty
    cursor.execute('SELECT COUNT(*) FROM products')
    if cursor.fetchone()[0] == 0:
        print("Seeding products table...")
        mock_products = [
            (
                "Quantum Mech Keyboard",
                "Elite mechanical keyboard with hot-swappable tactile switches, dynamic per-key RGB backlighting, and a premium aluminum top plate. Engineered for ultimate typing comfort and longevity.",
                149.99,
                "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=600&q=80",
                25
            ),
            (
                "Nova Sound ANC Headphones",
                "High-fidelity wireless over-ear headphones featuring Hybrid Active Noise Cancellation, custom 40mm dynamic drivers, and up to 40 hours of battery life. Experience pure sound without distractions.",
                299.99,
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
                15
            ),
            (
                "Aero Ergonomic Mouse",
                "Ultra-lightweight wireless ergonomic mouse with a high-precision 20,000 DPI optical sensor, optical mouse switches, and lag-free wireless performance. Designed for perfect grip and control.",
                79.99,
                "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80",
                40
            ),
            (
                "Apex 4K Curved Monitor",
                "Stunning 34-inch ultra-wide curved monitor with 4K UHD resolution, 144Hz refresh rate, and HDR10 support. Elevate your workspace and immersion to the next level.",
                549.99,
                "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80",
                10
            ),
            (
                "Lumina Smart LED Desk Lamp",
                "Minimalist design smart LED desk lamp with adjustable color temperature, multiple brightness levels, and seamless smart home integration. Perfect lighting for work, reading, or relaxation.",
                49.99,
                "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
                50
            ),
            (
                "Stratus Leather Laptop Sleeve",
                "Handcrafted premium top-grain leather sleeve with a soft microfiber lining. Slim design that offers maximum protection against scratches and impacts for up to 14-inch laptops.",
                89.99,
                "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
                30
            )
        ]
        
        cursor.executemany('''
        INSERT INTO products (name, description, price, image_url, stock_quantity)
        VALUES (?, ?, ?, ?, ?)
        ''', mock_products)
        
        conn.commit()
        print("Database successfully seeded with 6 premium products!")
    else:
        print("Database already contains product records. Skipping seeding.")
        
    conn.close()

if __name__ == '__main__':
    # Force reset DB tables if schema updates are active
    # By default, let's delete the database file first to ensure the schema updates completely without column-exists errors.
    db_path = get_db_path()
    if os.path.exists(db_path):
        try:
            os.remove(db_path)
            print("Resetting database schema for authentication models...")
        except Exception as e:
            print(f"Error resetting database: {e}. Running incremental table creations instead.")
            
    init_db()
