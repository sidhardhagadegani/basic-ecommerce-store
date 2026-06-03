import json
import urllib.request
import urllib.error
import secrets

API_URL = "http://127.0.0.1:8000/api"

def print_banner(text):
    print("\n" + "="*50)
    print(f" {text}")
    print("="*50)

def test_login(username_or_email, password, expect_success=True):
    payload = {
        "username_or_email": username_or_email,
        "password": password
    }
    req_data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        f"{API_URL}/auth/login",
        data=req_data,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            if expect_success:
                print(f"[+] Login SUCCESS for '{username_or_email}': Token: {data['token']}")
                return data
            else:
                print(f"[-] ERROR: Login succeeded for '{username_or_email}' but expected failure.")
                return None
    except urllib.error.HTTPError as e:
        if not expect_success and e.code == 401:
            print(f"[+] Login FAILED correctly for '{username_or_email}' with 401 Unauthorized.")
            return True
        else:
            print(f"[-] ERROR: Login failed unexpectedly with code {e.code} for '{username_or_email}'. Detail: {e.read().decode('utf-8')}")
            return None
    except Exception as e:
        print(f"[-] ERROR: Request failed: {e}")
        return None

def test_register(username, email, password, expect_success=True):
    payload = {
        "username": username,
        "email": email,
        "password": password
    }
    req_data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        f"{API_URL}/auth/register",
        data=req_data,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            if expect_success:
                print(f"[+] Register SUCCESS for '{username}': User ID {data['id']}, Token: {data['token']}")
                return data
            else:
                print(f"[-] ERROR: Register succeeded for '{username}' but expected failure.")
                return None
    except urllib.error.HTTPError as e:
        if not expect_success and e.code == 400:
            print(f"[+] Register FAILED correctly for '{username}' with 400 Bad Request.")
            return True
        else:
            print(f"[-] ERROR: Register failed unexpectedly with code {e.code} for '{username}'. Detail: {e.read().decode('utf-8')}")
            return None
    except Exception as e:
        print(f"[-] ERROR: Request failed: {e}")
        return None

def test_user_order_isolation(user_1_details, user_2_details):
    print("\nPlacing order for user 1 (ID: {})...".format(user_1_details['id']))
    
    # 1. Place order for User 1
    checkout_payload = {
        "user_id": user_1_details['id'],
        "customer_name": user_1_details['username'],
        "customer_email": user_1_details['email'],
        "shipping_address": "User 1 Tower, Sector 7, 00000",
        "items": [{"product_id": 1, "quantity": 1}]
    }
    req_data = json.dumps(checkout_payload).encode('utf-8')
    req = urllib.request.Request(
        f"{API_URL}/cart/checkout",
        data=req_data,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as resp:
            order_data = json.loads(resp.read().decode('utf-8'))
            order_id = order_data['order_id']
            print(f"[+] Order placed for User 1! Order ID: {order_id}")
    except Exception as e:
        print(f"[-] ERROR: Failed placing order: {e}")
        return False
        
    # 2. Query orders for User 1
    try:
        orders_1_resp = urllib.request.urlopen(f"{API_URL}/orders?user_id={user_1_details['id']}")
        orders_1 = json.loads(orders_1_resp.read().decode('utf-8'))
        print(f"[+] GET /api/orders?user_id={user_1_details['id']} retrieved {len(orders_1)} orders.")
        
        # Verify the order exists in User 1 history
        matching_order = [o for o in orders_1 if o['id'] == order_id]
        if len(matching_order) == 0:
            print("[-] ERROR: Placed order not found in user 1's history.")
            return False
        print("[+] Order successfully mapped to User 1.")
    except Exception as e:
        print(f"[-] ERROR: Query orders failed: {e}")
        return False
        
    # 3. Query orders for User 2 (Should not show User 1's order)
    try:
        orders_2_resp = urllib.request.urlopen(f"{API_URL}/orders?user_id={user_2_details['id']}")
        orders_2 = json.loads(orders_2_resp.read().decode('utf-8'))
        print(f"[+] GET /api/orders?user_id={user_2_details['id']} retrieved {len(orders_2)} orders.")
        
        matching_order_2 = [o for o in orders_2 if o['id'] == order_id]
        if len(matching_order_2) > 0:
            print("[-] ERROR: Order isolation breach! User 1's order was returned in User 2's list.")
            return False
        print("[+] SUCCESS: Order isolation verified. User 2 cannot see User 1's order.")
    except Exception as e:
        print(f"[-] ERROR: Isolation check failed: {e}")
        return False
        
    return True

if __name__ == '__main__':
    print_banner("RUNNING AUTHENTICATION INTEGRATION TESTS")
    
    # Check health
    try:
        urllib.request.urlopen(f"{API_URL}/health")
    except Exception:
        print(f"[-] ERROR: Server is not running at {API_URL}. Start it before running verification.")
        exit(1)
        
    # Test 1: Log in with default seeded user
    print("\n[*] Testing seeded login credentials...")
    user_default = test_login("intern", "password123", expect_success=True)
    if not user_default:
        exit(1)
        
    # Test 2: Log in with wrong password (should fail 401)
    print("\n[*] Testing login password rejection...")
    failed_login = test_login("intern", "wrongpassword", expect_success=False)
    if not failed_login:
        exit(1)
        
    # Test 3: Create a new user
    print("\n[*] Testing user registration...")
    rand_username = f"user_{secrets.token_hex(4)}"
    rand_email = f"{rand_username}@nexus.net"
    rand_password = "password456"
    
    user_new = test_register(rand_username, rand_email, rand_password, expect_success=True)
    if not user_new:
        exit(1)
        
    # Test 4: Register same username (should fail 400)
    print("\n[*] Testing duplicate username rejection...")
    failed_reg = test_register(rand_username, f"other_{rand_email}", rand_password, expect_success=False)
    if not failed_reg:
        exit(1)
        
    # Test 5: Verify Order isolation and relationship scoping
    print("\n[*] Testing order relationship isolation...")
    iso_ok = test_user_order_isolation(user_default, user_new)
    if not iso_ok:
        exit(1)
        
    print_banner("AUTH VERIFICATION COMPLETED: ALL AUDITS PASSED")
    exit(0)
