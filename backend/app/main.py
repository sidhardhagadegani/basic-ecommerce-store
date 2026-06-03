from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import sqlite3
import hashlib
import secrets

from .database import get_db_connection
from .schemas import (
    ProductResponse, CheckoutRequest, OrderResponse,
    UserRegisterRequest, UserLoginRequest, AuthResponse
)
from . import crud

app = FastAPI(title="E-Commerce API", version="1.0.0")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper functions for auth
def hash_password(password: str, salt: bytes = None) -> tuple:
    if salt is None:
        salt = secrets.token_bytes(16)
    pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    return pwd_hash.hex(), salt.hex()

def verify_password(plain_password: str, hashed_password: str, salt_hex: str) -> bool:
    try:
        salt = bytes.fromhex(salt_hex)
        pwd_hash = hashlib.pbkdf2_hmac('sha256', plain_password.encode('utf-8'), salt, 100000)
        return pwd_hash.hex() == hashed_password
    except Exception:
        return False

# Dependency to get db connection
def get_db():
    conn = get_db_connection()
    try:
        yield conn
    finally:
        conn.close()

@app.get("/api/products", response_model=List[ProductResponse])
def get_products(db: sqlite3.Connection = Depends(get_db)):
    try:
        return crud.get_products(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/products/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: sqlite3.Connection = Depends(get_db)):
    product = crud.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.post("/api/cart/checkout")
def checkout(payload: CheckoutRequest, db: sqlite3.Connection = Depends(get_db)):
    db.execute("BEGIN TRANSACTION")
    try:
        total_amount = 0.0
        items_detail = []
        
        # 1. Validate stock and calculate total
        for item in payload.items:
            product = crud.get_product(db, item.product_id)
            if not product:
                db.rollback()
                raise HTTPException(
                    status_code=400, 
                    detail=f"Product with ID {item.product_id} does not exist."
                )
            
            if product["stock_quantity"] < item.quantity:
                db.rollback()
                raise HTTPException(
                    status_code=400, 
                    detail=f"Insufficient stock for '{product['name']}'. Requested: {item.quantity}, Available: {product['stock_quantity']}."
                )
                
            item_total = product["price"] * item.quantity
            total_amount += item_total
            
            items_detail.append({
                "product_id": item.product_id,
                "name": product["name"],
                "quantity": item.quantity,
                "price": product["price"]
            })
            
            # Deduct stock
            new_stock = product["stock_quantity"] - item.quantity
            crud.update_product_stock(db, item.product_id, new_stock)
            
        # 2. Insert order
        order_id = crud.create_order(db, payload, total_amount, items_detail)
        db.commit()
        
        return {
            "order_id": order_id,
            "total_amount": round(total_amount, 2),
            "message": "Order processed successfully."
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Checkout failed: {str(e)}")

@app.get("/api/orders", response_model=List[OrderResponse])
def get_orders(user_id: Optional[int] = None, db: sqlite3.Connection = Depends(get_db)):
    try:
        return crud.get_orders(db, user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# Authentication Routes
@app.post("/api/auth/register", response_model=AuthResponse)
def register(payload: UserRegisterRequest, db: sqlite3.Connection = Depends(get_db)):
    # Check if username or email already exists
    existing_user = crud.get_user_by_username(db, payload.username)
    if existing_user:
        raise HTTPException(status_code=400, detail="Username is already registered.")
        
    existing_email = crud.get_user_by_email(db, payload.email)
    if existing_email:
        raise HTTPException(status_code=400, detail="Email address is already registered.")
        
    # Create user
    pwd_hash, salt = hash_password(payload.password)
    try:
        user_id = crud.create_user(db, payload.username, payload.email, pwd_hash, salt)
        # Create a simple mock token
        token = f"mock-token-{user_id}-{secrets.token_hex(16)}"
        return {
            "token": token,
            "id": user_id,
            "username": payload.username,
            "email": payload.email
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: UserLoginRequest, db: sqlite3.Connection = Depends(get_db)):
    # Try username search first
    user = crud.get_user_by_username(db, payload.username_or_email)
    if not user:
        # Try email search
        user = crud.get_user_by_email(db, payload.username_or_email)
        
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
        
    # Verify password hash
    if not verify_password(payload.password, user["password_hash"], user["salt"]):
        raise HTTPException(status_code=401, detail="Invalid username or password.")
        
    # Generate token
    token = f"mock-token-{user['id']}-{secrets.token_hex(16)}"
    return {
        "token": token,
        "id": user["id"],
        "username": user["username"],
        "email": user["email"]
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "E-Commerce Backend"}

