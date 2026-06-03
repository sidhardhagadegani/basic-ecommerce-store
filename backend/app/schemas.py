from pydantic import BaseModel, Field
from typing import List, Optional

class ProductBase(BaseModel):
    name: str
    description: str
    price: float = Field(..., gt=0)
    image_url: str
    stock_quantity: int = Field(..., ge=0)

class ProductResponse(ProductBase):
    id: int

class OrderItemRequest(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)

class CheckoutRequest(BaseModel):
    user_id: Optional[int] = None
    customer_name: str = Field(..., min_length=1)
    customer_email: str = Field(..., min_length=3)
    shipping_address: str = Field(..., min_length=5)
    items: List[OrderItemRequest] = Field(..., min_items=1)

class OrderItemDetail(BaseModel):
    product_id: int
    name: str
    quantity: int
    price: float

class OrderResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    customer_name: str
    customer_email: str
    shipping_address: str
    total_amount: float
    status: str
    created_at: str
    order_items: List[OrderItemDetail]

# User Authentication schemas
class UserRegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=20, pattern="^[a-zA-Z0-9_]+$")
    email: str = Field(..., min_length=5)
    password: str = Field(..., min_length=6)

class UserLoginRequest(BaseModel):
    username_or_email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)

class AuthResponse(BaseModel):
    token: str
    id: int
    username: str
    email: str

