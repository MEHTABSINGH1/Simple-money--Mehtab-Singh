import os
def get_current_gold_price() -> float:
    return float(os.getenv("GOLD_PRICE_PER_GRAM", 9500))
def calculate_gold_quantity(amount: float) -> dict:
    price = get_current_gold_price()
    return {"amount_inr": amount, "gold_price_per_gram": price, "gold_quantity_grams": round(amount / price, 6)}
