from fastapi import APIRouter, Depends, Query
from ..config.database import db
from ..middleware.auth import get_current_admin, get_current_user
import os
import json
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai", tags=["AI Features"])

async def get_ai_response(prompt: str, system_msg: str = "You are a helpful restaurant AI assistant."):
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        if not api_key:
            return None
        chat = LlmChat(api_key=api_key, session_id="tableos-ai", system_message=system_msg)
        chat.with_model("openai", "gpt-4o")
        response = await chat.send_message(UserMessage(text=prompt))
        return response
    except Exception as e:
        logger.error(f"AI error: {e}")
        return None

@router.get("/recommendations/{tenant_slug}")
async def get_recommendations(tenant_slug: str):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        return {"recommendations": []}
    items = await db.menu_items.find({"tenant_id": tenant["id"], "is_available": True}, {"_id": 0}).to_list(100)
    if not items:
        return {"recommendations": []}

    menu_list = ", ".join([f"{i['name']} (Rs {i['base_price']//100}, {'veg' if i.get('is_veg') else 'non-veg'})" for i in items[:20]])
    from datetime import datetime, timezone
    hour = datetime.now(timezone.utc).hour
    time_ctx = "morning" if hour < 12 else "afternoon" if hour < 17 else "evening"

    prompt = f"""Given this restaurant menu: {menu_list}
It's currently {time_ctx}. Recommend 5 dishes that would be perfect right now.
Return ONLY a JSON array of objects with "name" and "reason" fields. Example: [{{"name":"Butter Chicken","reason":"Perfect comfort food for the evening"}}]"""

    response = await get_ai_response(prompt, "You are a food recommendation expert. Always return valid JSON arrays only.")
    if not response:
        top = items[:5]
        return {"recommendations": [{"name": i["name"], "reason": "Popular choice", "id": i["id"]} for i in top]}

    try:
        recs = json.loads(response.strip().strip("```json").strip("```"))
        for rec in recs:
            match = next((i for i in items if i["name"].lower() == rec["name"].lower()), None)
            if match:
                rec["id"] = match["id"]
                rec["price"] = match["base_price"]
        return {"recommendations": recs[:5]}
    except:
        top = items[:5]
        return {"recommendations": [{"name": i["name"], "reason": "Chef's recommendation", "id": i["id"]} for i in top]}

@router.get("/upsell")
async def get_upsell(tenant_slug: str = Query(...), cart_items: str = Query("")):
    tenant = await db.tenants.find_one({"slug": tenant_slug}, {"_id": 0})
    if not tenant:
        return {"suggestions": []}
    items = await db.menu_items.find({"tenant_id": tenant["id"], "is_available": True}, {"_id": 0}).to_list(100)
    menu_list = ", ".join([i["name"] for i in items])

    prompt = f"""Customer has these items in cart: {cart_items}
Full menu: {menu_list}
Suggest 2 complementary items to upsell. Return ONLY a JSON array with "name" and "copy" fields.
Example: [{{"name":"Garlic Naan","copy":"Goes perfectly with your curry!"}}]"""

    response = await get_ai_response(prompt, "You are a restaurant upsell expert. Return valid JSON only.")
    if not response:
        return {"suggestions": []}
    try:
        suggestions = json.loads(response.strip().strip("```json").strip("```"))
        for s in suggestions:
            match = next((i for i in items if i["name"].lower() == s["name"].lower()), None)
            if match:
                s["id"] = match["id"]
                s["price"] = match["base_price"]
        return {"suggestions": suggestions[:2]}
    except:
        return {"suggestions": []}

@router.get("/insights")
async def get_ai_insights(current_user=Depends(get_current_admin)):
    tid = current_user["tenant_id"]
    total = await db.orders.count_documents({"tenant_id": tid})
    completed = await db.orders.count_documents({"tenant_id": tid, "status": {"$in": ["SERVED","DELIVERED","PICKED_UP"]}})
    cancelled = await db.orders.count_documents({"tenant_id": tid, "status": "CANCELLED"})

    pipe = [{"$match": {"tenant_id": tid, "status": {"$in": ["SERVED","DELIVERED","PICKED_UP"]}}}, {"$group": {"_id": None, "total": {"$sum": "$total_amount"}}}]
    rev = await db.orders.aggregate(pipe).to_list(1)
    total_rev = rev[0]["total"] if rev else 0

    pipe2 = [
        {"$match": {"tenant_id": tid}}, {"$unwind": "$items"},
        {"$group": {"_id": "$items.name", "qty": {"$sum": "$items.quantity"}}},
        {"$sort": {"qty": -1}}, {"$limit": 5}
    ]
    top_items = await db.orders.aggregate(pipe2).to_list(5)
    top_str = ", ".join([f"{t['_id']} ({t['qty']} sold)" for t in top_items])

    prompt = f"""Restaurant stats: {total} total orders, {completed} completed, {cancelled} cancelled, Rs {total_rev//100} revenue.
Top items: {top_str}.
Write a brief 3-sentence insight with one actionable suggestion for the restaurant owner."""

    response = await get_ai_response(prompt, "You are a restaurant business analyst. Be concise and actionable.")
    return {"insight": response or "Add more orders to generate AI insights.", "stats": {"total_orders": total, "completed": completed, "cancelled": cancelled, "revenue": total_rev}}

@router.post("/analyze-review")
async def analyze_review(data: dict, current_user=Depends(get_current_admin)):
    comment = data.get("comment", "")
    if not comment:
        return {"sentiment": "neutral", "themes": []}
    prompt = f"""Analyze this restaurant review: "{comment}"
Return JSON: {{"sentiment": "positive/negative/neutral", "themes": ["food quality", "service", etc], "suggested_reply": "empathetic reply"}}"""
    response = await get_ai_response(prompt, "You are a review analysis expert. Return valid JSON only.")
    try:
        return json.loads(response.strip().strip("```json").strip("```"))
    except:
        return {"sentiment": "neutral", "themes": [], "suggested_reply": "Thank you for your feedback!"}
