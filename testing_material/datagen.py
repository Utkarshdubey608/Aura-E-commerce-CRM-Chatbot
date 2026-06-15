import random
import json
from faker import Faker
from datetime import datetime, timedelta

# Init Faker
fake = Faker()
Faker.seed(42)
random.seed(42)

# Define specs for each category - UPDATED to match backend expectations
realistic_specs = {
    "laptop": {
        "battery": ["42Wh", "50Wh", "60Wh", "70Wh", "86Wh"],
        "graphics": ["Intel Iris Xe", "NVIDIA RTX 3050", "AMD Radeon RX Vega 8", "NVIDIA RTX 4060", "Intel UHD Graphics"],
        "os": ["Windows 11", "Ubuntu 22.04", "macOS Ventura", "Windows 10", "macOS Monterey"],
        "processor": ["Intel Core i5", "Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7", "Intel Core i3", "AMD Ryzen 9"],
        "ram": ["8GB", "16GB", "32GB", "4GB", "12GB"],
        "screenSize": ["13.3-inch", "14-inch", "15.6-inch", "17.3-inch", "16-inch"],
        "storage": ["256GB SSD", "512GB SSD", "1TB SSD", "128GB SSD", "2TB SSD"]
    },
    "mobile": {
        "battery": ["4000mAh", "4500mAh", "5000mAh", "3500mAh", "6000mAh"],
        "camera": ["50MP Dual", "64MP Triple", "108MP Quad", "48MP Single", "200MP Triple"],
        "os": ["Android 13", "iOS 17", "Android 12", "iOS 16", "Android 14"],
        "processor": ["Snapdragon 8 Gen 1", "MediaTek Dimensity 920", "Apple A16 Bionic", "Snapdragon 778G", "Apple A15 Bionic"],
        "ram": ["6GB", "8GB", "12GB", "4GB", "16GB"],
        "screenSize": ["6.1-inch", "6.5-inch", "6.7-inch", "5.8-inch", "6.8-inch"],
        "storage": ["128GB", "256GB", "512GB", "64GB", "1TB"]
    },
    "tv": {
        "screenSize": ["32-inch", "43-inch", "55-inch", "65-inch", "75-inch"],
        "resolution": ["HD", "Full HD", "4K Ultra HD", "8K Ultra HD"],
        "smartTv": ["Yes", "No"],
        "ports": ["2 HDMI, 1 USB", "3 HDMI, 2 USB", "4 HDMI, 3 USB", "2 HDMI, 2 USB"],
        "refreshRate": ["60Hz", "120Hz", "144Hz"]
    },
    "earphones": {
        "battery": ["4hrs", "8hrs", "12hrs", "24hrs", "6hrs"],
        "bluetooth": ["5.0", "5.2", "5.3", "4.2"],
        "noiseCancellation": ["Yes", "No"],
        "type": ["TWS", "Neckband", "Wired", "Over-ear"]
    },
    "harddrive": {
        "capacity": ["500GB", "1TB", "2TB", "4TB", "8TB"],
        "interface": ["USB 3.0", "USB-C", "Thunderbolt", "SATA"],
        "speed": ["5400 RPM", "7200 RPM", "SSD", "10000 RPM"],
        "type": ["External", "Internal"]
    },
    "watch": {
        "batteryLife": ["7 days", "10 days", "14 days", "5 days", "21 days"],
        "connectivity": ["Bluetooth", "WiFi", "LTE", "Bluetooth + WiFi"],
        "displayType": ["AMOLED", "LCD", "OLED", "E-ink"],
        "waterResistance": ["Yes", "5ATM", "IP68", "IP67"],
        "features": ["Heart Rate", "GPS", "Sleep Tracking", "Blood Oxygen", "ECG"]
    }
}

# Updated brands to match common searches
brands = {
    "laptop": ["HP", "Dell", "Lenovo", "Asus", "Acer", "Apple", "MSI"],
    "mobile": ["Samsung", "Apple", "OnePlus", "Xiaomi", "Realme", "Oppo", "Vivo"],
    "tv": ["Sony", "Samsung", "LG", "TCL", "Mi", "Toshiba"],
    "earphones": ["Boat", "JBL", "Sony", "Realme", "Apple", "Samsung", "Sennheiser"],
    "harddrive": ["Seagate", "WD", "Toshiba", "Samsung", "Kingston", "Crucial"],
    "watch": ["Fossil", "Apple", "Noise", "Fire-Boltt", "Samsung", "Amazfit"]
}

tags_options = {
    "laptop": ["Gaming", "Ultrabook", "Budget", "Student", "Business", "Creative"],
    "mobile": ["Flagship", "Budget", "Camera", "5G", "Gaming", "Compact"],
    "tv": ["Smart", "4K", "Budget", "LED", "QLED", "OLED"],
    "earphones": ["TWS", "Budget", "ANC", "Gaming", "Sports", "Premium"],
    "harddrive": ["External", "Portable", "Fast", "Backup", "Gaming"],
    "watch": ["Smart", "Fitness", "Luxury", "Budget", "Sports", "Health"]
}

# Enhanced features pool with more variety
features_pool = [
    "IPX4", "ANC", "Bluetooth 5.3", "LED Display", "Fast Charging", 
    "Waterproof", "Voice Assistant", "Wireless Charging", "Fingerprint Scanner",
    "Face Recognition", "Dual Camera", "Night Mode", "Gaming Mode",
    "Dolby Atmos", "HDR Support", "USB-C", "Thunderbolt", "RGB Lighting"
]

# More diverse review titles and comments
review_titles = [
    "Absolutely love it", "Could be better", "Best purchase ever", "Not as expected", 
    "Solid choice", "Premium feel", "Average product", "Value for money", 
    "Top-notch quality", "Would buy again", "Exceeded expectations", "Good but not great",
    "Perfect for my needs", "Disappointed", "Amazing quality", "Worth the price"
]

review_comments = [
    "I've been using this for a few weeks now and it's absolutely worth every penny.",
    "The design is amazing and it fits perfectly with my other devices.",
    "Performance-wise it's solid, but I had some minor issues with battery life.",
    "Customer support was really helpful when I had a problem.",
    "It's better than I expected and works flawlessly out of the box.",
    "Sound quality is impressive for this price range.",
    "The product arrived on time and in great packaging.",
    "I've had better from this brand in the past, but still okay for casual users.",
    "One of the best I've used so far. Highly recommend to others.",
    "Super durable, I accidentally dropped it and it's still good!",
    "Build quality feels premium and sturdy.",
    "Interface is intuitive and easy to use.",
    "Battery life could be better for the price point.",
    "Great features but setup was a bit complicated.",
    "Perfect size and weight for daily use.",
    "Color accuracy is excellent for creative work.",
    "Gaming performance exceeded my expectations.",
    "Connectivity issues occasionally but overall satisfied."
]

def random_price_history(base_price):
    """Generate realistic price history with seasonal variations"""
    history = []
    current_date = datetime.today()
    
    for i in range(6):  # 6 months of history
        # Add some realistic price fluctuations
        if i == 0:
            price = base_price  # Current price
        else:
            # Prices generally decrease over time with some fluctuations
            price_change = random.randint(-3000, 1500)  # More likely to decrease
            price = max(base_price * 0.7, base_price - (i * 500) + price_change)
        
        history.append({
            "date": (current_date - timedelta(days=i*30)).strftime('%Y-%m-%d'),
            "price": int(price)
        })
    
    return history

def generate_review():
    """Generate more realistic reviews with varied ratings"""
    # Weight ratings towards higher values (more realistic)
    rating_weights = [0.05, 0.1, 0.15, 0.3, 0.4]  # 1-star to 5-star weights
    rating = random.choices([1, 2, 3, 4, 5], weights=rating_weights)[0]
    
    return {
        "comment": random.choice(review_comments),
        "date": fake.date_between(start_date='-2y', end_date='today').strftime('%Y-%m-%d'),
        "rating": rating + random.uniform(-0.4, 0.4),  # Add some decimal variation
        "title": random.choice(review_titles),
        "user": fake.user_name()
    }

def generate_realistic_name(category, brand):
    """Generate more realistic product names"""
    model_numbers = {
        "laptop": ["Inspiron", "Pavilion", "ThinkPad", "VivoBook", "MacBook", "Legion", "Predator"],
        "mobile": ["Galaxy", "iPhone", "OnePlus", "Redmi", "Realme", "Reno", "Find"],
        "tv": ["Bravia", "QLED", "OLED", "NanoCell", "Crystal", "Android TV"],
        "earphones": ["WH", "AirPods", "Galaxy Buds", "Tune", "WF", "QuietComfort"],
        "harddrive": ["Elements", "My Passport", "Backup Plus", "Portable", "External"],
        "watch": ["Watch", "Galaxy Watch", "Smartwatch", "Fit", "Active", "Classic"]
    }
    
    model_prefix = random.choice(model_numbers.get(category, ["Model"]))
    model_suffix = random.choice([
        str(random.randint(100, 999)),
        f"{random.randint(10, 99)}Pro",
        f"{random.randint(1, 9)}Gen{random.randint(1, 3)}",
        f"Series {random.randint(1, 9)}"
    ])
    
    return f"{brand} {model_prefix} {model_suffix}"

def generate_product(category):
    """Generate a single product with realistic data"""
    spec_set = realistic_specs[category]
    specs = {k: random.choice(v) for k, v in spec_set.items()}
    
    # Generate realistic price ranges by category
    price_ranges = {
        "laptop": (25000, 150000),
        "mobile": (8000, 120000),
        "tv": (15000, 80000),
        "earphones": (500, 25000),
        "harddrive": (2000, 15000),
        "watch": (3000, 50000)
    }
    
    min_price, max_price = price_ranges.get(category, (5000, 50000))
    base_price = random.randint(min_price, max_price)
    price_history = random_price_history(base_price)
    brand = random.choice(brands[category])
    
    product = {
        "brand": brand,
        "features": random.sample(features_pool, k=random.randint(2, 4)),
        "name": generate_realistic_name(category, brand),
        "price": {
            "current": price_history[0]["price"],
            "currency": "INR",
            "priceHistory": price_history
        },
        "similarProducts": [],  # Will be populated later
        "specs": specs,
        "tags": random.sample(tags_options[category], k=random.randint(1, 3)),
        "reviews": [generate_review() for _ in range(random.randint(3, 8))]
    }
    
    return product

# Dataset generation with better distribution
TOTAL_PRODUCTS = 10000
categories = list(realistic_specs.keys())

# Better category distribution (more laptops and mobiles as they're popular)
category_weights = [0.25, 0.25, 0.15, 0.15, 0.1, 0.1]  # laptop, mobile, tv, earphones, harddrive, watch

print("🔄 Generating realistic e-commerce dataset...")
print(f"📊 Total products to generate: {TOTAL_PRODUCTS}")

# Initialize dataset structure
dataset = {"categories": {cat: {"products": {}} for cat in categories}}
product_id_counter = {cat: 0 for cat in categories}

# Generate products with weighted distribution
for i in range(TOTAL_PRODUCTS):
    if i % 1000 == 0:
        print(f"✅ Generated {i}/{TOTAL_PRODUCTS} products...")
    
    cat = random.choices(categories, weights=category_weights)[0]
    pid = f"{cat[:3]}_{product_id_counter[cat]:05d}"
    product_id_counter[cat] += 1
    dataset["categories"][cat]["products"][pid] = generate_product(cat)

print("🔗 Assigning similar products...")

# Assign similarProducts with better logic
for cat in dataset["categories"]:
    products_in_category = list(dataset["categories"][cat]["products"].items())
    
    for pid, product in products_in_category:
        # Find similar products based on price range and brand
        current_price = product.get("price", {}).get("current", 0)
        current_brand = product.get("brand", "")
        
        similar_candidates = []
        for other_pid, other_product in products_in_category:
            if other_pid == pid:
                continue
            
            other_price = other_product.get("price", {}).get("current", 0)
            other_brand = other_product.get("brand", "")
            
            # Consider similar if price is within 30% range or same brand
            price_diff = abs(current_price - other_price) / max(current_price, 1)
            if price_diff <= 0.3 or current_brand == other_brand:
                similar_candidates.append(other_pid)
        
        # Select up to 3 similar products
        num_similar = min(3, len(similar_candidates))
        dataset["categories"][cat]["products"][pid]["similarProducts"] = random.sample(
            similar_candidates, k=num_similar
        )

print("💾 Saving dataset to file...")

# Save to file with better formatting
output_filename = "realistic_ecommerce_dataset.json"
with open(output_filename, "w", encoding='utf-8') as f:
    json.dump(dataset, f, indent=2, ensure_ascii=False)

# Print statistics
print("\n📈 Dataset Generation Complete!")
print("=" * 50)
for cat in categories:
    count = len(dataset["categories"][cat]["products"])
    print(f"📱 {cat.capitalize()}: {count:,} products")

print(f"\n💾 Saved to: {output_filename}")
print(f"📏 File size: ~{len(json.dumps(dataset)) / (1024*1024):.1f} MB")

# Test compatibility with backend structure
print("\n🔍 Testing backend compatibility...")
try:
    # Test the structure your backend expects
    test_category = "laptop"
    test_products = dataset["categories"][test_category]["products"]
    
    if test_products:
        sample_product = list(test_products.values())[0]
        required_fields = ["name", "brand", "price", "specs", "features", "reviews"]
        
        missing_fields = [field for field in required_fields if field not in sample_product]
        if missing_fields:
            print(f"⚠️  Warning: Missing fields in products: {missing_fields}")
        else:
            print("✅ All required fields present in products")
        
        # Test price structure
        if "current" in sample_product.get("price", {}):
            print("✅ Price structure compatible with backend")
        else:
            print("⚠️  Warning: Price structure may not be compatible")
        
        # Test review structure  
        if sample_product.get("reviews") and "rating" in sample_product["reviews"][0]:
            print("✅ Review structure compatible with backend")
        else:
            print("⚠️  Warning: Review structure may not be compatible")
            
    print("\n🎉 Dataset is ready for your Flask chatbot!")
    
except Exception as e:
    print(f"❌ Compatibility test failed: {e}")

print("\n📝 Next steps:")
print("1. Upload this JSON file to Firebase Realtime Database")
print("2. Update your Firebase database URL in the backend")
print("3. Test the chatbot endpoints")
print("4. The data structure matches your backend expectations!")