import json
from sqlite3 import Connection
from typing import List, Optional, Dict, Any
from .schemas import CheckoutRequest

def get_products(conn: Connection) -> List[Dict[str, Any]]:
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, description, price, image_url, stock_quantity FROM products")
    rows = cursor.fetchall()
    return [dict(row) for row in rows]

def get_product(conn: Connection, product_id: int) -> Optional[Dict[str, Any]]:
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, description, price, image_url, stock_quantity FROM products WHERE id = ?", (product_id,))
    row = cursor.fetchone()
    return dict(row) if row else None

def create_order(conn: Connection, checkout: CheckoutRequest, total_amount: float, items_detail: list) -> int:
    cursor = conn.cursor()
    order_items_json = json.dumps(items_detail)
    cursor.execute('''
        INSERT INTO orders (user_id, customer_name, customer_email, shipping_address, total_amount, status, order_items)
        VALUES (?, ?, ?, ?, ?, 'Pending', ?)
    ''', (checkout.user_id, checkout.customer_name, checkout.customer_email, checkout.shipping_address, total_amount, order_items_json))
    conn.commit()
    return cursor.lastrowid

def update_product_stock(conn: Connection, product_id: int, new_stock: int):
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE products SET stock_quantity = ? WHERE id = ?
    ''', (new_stock, product_id))
    conn.commit()

def get_orders(conn: Connection, user_id: Optional[int] = None) -> List[Dict[str, Any]]:
    cursor = conn.cursor()
    if user_id is not None:
        cursor.execute("SELECT id, user_id, customer_name, customer_email, shipping_address, total_amount, status, created_at, order_items FROM orders WHERE user_id = ? ORDER BY id DESC", (user_id,))
    else:
        cursor.execute("SELECT id, user_id, customer_name, customer_email, shipping_address, total_amount, status, created_at, order_items FROM orders ORDER BY id DESC")
        
    rows = cursor.fetchall()
    
    orders_list = []
    for row in rows:
        order_dict = dict(row)
        try:
            order_dict['order_items'] = json.loads(order_dict['order_items'])
        except Exception:
            order_dict['order_items'] = []
        orders_list.append(order_dict)
        
    return orders_list

# User operations
def create_user(conn: Connection, username: str, email: str, password_hash: str, salt: str) -> int:
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO users (username, email, password_hash, salt)
        VALUES (?, ?, ?, ?)
    ''', (username, email, password_hash, salt))
    conn.commit()
    return cursor.lastrowid

def get_user_by_username(conn: Connection, username: str) -> Optional[Dict[str, Any]]:
    cursor = conn.cursor()
    cursor.execute("SELECT id, username, email, password_hash, salt, created_at FROM users WHERE username = ?", (username,))
    row = cursor.fetchone()
    return dict(row) if row else None

def get_user_by_email(conn: Connection, email: str) -> Optional[Dict[str, Any]]:
    cursor = conn.cursor()
    cursor.execute("SELECT id, username, email, password_hash, salt, created_at FROM users WHERE email = ?", (email,))
    row = cursor.fetchone()
    return dict(row) if row else None

