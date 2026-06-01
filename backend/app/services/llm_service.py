import os, json, re
from dotenv import load_dotenv

load_dotenv()
LLM_PROVIDER  = os.getenv("LLM_PROVIDER", "groq")
GROQ_MODEL    = "llama-3.3-70b-versatile"
GEMINI_MODEL  = "gemini-2.5-flash"


# ── Low-level callers ────────────────────────────────────────────────────────

def _call_groq(system_prompt: str, messages: list,
               temperature: float = 0.7, max_tokens: int = 2000) -> str:
    from groq import Groq
    client = Groq(api_key=os.getenv("GROQ_API_KEY", "").strip())
    msgs = [{"role": "system", "content": system_prompt}]
    for m in messages:
        role = "user" if m["role"] == "user" else "assistant"
        msgs.append({"role": role, "content": m["text"]})
    r = client.chat.completions.create(
        model=GROQ_MODEL, messages=msgs,
        temperature=temperature, max_tokens=max_tokens,
    )
    return r.choices[0].message.content


def _call_gemini(system_prompt: str, messages: list,
                 temperature: float = 0.7, max_tokens: int = 2000) -> str:
    from google import genai
    from google.genai import types
    client = genai.Client(api_key=os.getenv("GOOGLE_API_KEY", "").strip())
    contents = [
        types.Content(role="user" if m["role"] == "user" else "model",
                      parts=[types.Part(text=m["text"])])
        for m in messages
    ]
    r = client.models.generate_content(
        model=GEMINI_MODEL, contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=temperature,
            max_output_tokens=max_tokens,
            tools=[types.Tool(google_search=types.GoogleSearch())],
        ),
    )
    return r.text


def _call_openai(system_prompt: str, messages: list,
                 temperature: float = 0.7, max_tokens: int = 2000) -> str:
    from langchain_openai import ChatOpenAI
    from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
    llm = ChatOpenAI(model="gpt-4o-mini", api_key=os.getenv("OPENAI_API_KEY"),
                     temperature=temperature, max_tokens=max_tokens)
    msgs = [SystemMessage(content=system_prompt)]
    for m in messages:
        msgs.append(HumanMessage(content=m["text"]) if m["role"] == "user"
                    else AIMessage(content=m["text"]))
    return llm.invoke(msgs).content


def _llm(system_prompt: str, messages: list,
         temperature: float = 0.7, max_tokens: int = 2000) -> str:
    if LLM_PROVIDER == "openai":
        return _call_openai(system_prompt, messages, temperature, max_tokens)
    if LLM_PROVIDER == "gemini":
        return _call_gemini(system_prompt, messages, temperature, max_tokens)
    return _call_groq(system_prompt, messages, temperature, max_tokens)


# ── Intent classification ────────────────────────────────────────────────────

def _parse_json(text: str) -> dict:
    text = re.sub(r"```json\s*|\s*```", "", text).strip()
    return json.loads(text)


def classify_intent(message: str) -> dict:
    from app.prompts.templates import INTENT_CLASSIFICATION_PROMPT
    try:
        result = _llm(
            system_prompt="Classify financial chat intent. Return only valid JSON, nothing else.",
            messages=[{"role": "user", "text": INTENT_CLASSIFICATION_PROMPT.format(message=message)}],
            temperature=0.1, max_tokens=300,
        )
        return _parse_json(result)
    except Exception as e:
        print(f"Intent error: {e}")
        return _fallback_intent(message)


def _fallback_intent(msg: str) -> dict:
    m = msg.lower()
    amount = None
    match = re.search(r'₹\s*(\d+)', msg)
    if match:
        amount = int(match.group(1))
    intent = "GENERAL_FINANCE"
    if re.search(r'\bgold\b|sona|bullion|precious metal', m):    intent = "GOLD_INVESTMENT"
    elif re.search(r'buy gold|invest.*gold|purchase.*gold', m):  intent = "PURCHASE_INTENT"
    elif re.search(r'\bsip\b|mutual fund|mf\b', m):              intent = "GOAL_PLANNING"
    elif re.search(r'tax|80c|ltcg|deduction|itr', m):            intent = "GENERAL_FINANCE"
    elif re.search(r'risk|safe|volatile|crash|market down', m):  intent = "RISK_ANALYSIS"
    elif re.search(r'save|saving|emergency fund', m):            intent = "SAVINGS_ADVICE"
    elif re.search(r'portfolio|allocation|diversi', m):          intent = "PORTFOLIO_ADVICE"
    elif re.search(r'retire|goal|education|house|car', m):       intent = "GOAL_PLANNING"
    return {
        "intent": intent, "confidence_score": 0.6,
        "gold_interest": bool(re.search(r'\bgold\b|inflation|precious', m)),
        "purchase_ready": False,
        "amount_mentioned": amount, "urgency": "medium",
        "sentiment": "neutral", "key_topics": [], "suggested_action": "",
    }


# ── Main response generator ──────────────────────────────────────────────────

def generate_response(user_message: str, history: list, profile: dict,
                      intent_data: dict, portfolio: dict) -> str:
    from app.prompts.templates import SYSTEM_PROMPT
    try:
        sys_prompt = SYSTEM_PROMPT.format(
            name=profile.get("full_name", "User"),
            age=profile.get("age", "N/A"),
            risk_profile=profile.get("risk_profile", "moderate"),
            financial_goal=profile.get("financial_goal", "wealth creation"),
            total_gold=portfolio.get("total_gold", 0),
            total_invested=portfolio.get("total_investment", 0),
        )

        intent = intent_data.get("intent", "")
        amount = intent_data.get("amount_mentioned")

        if intent == "PURCHASE_INTENT" and amount:
            sys_prompt += (f"\n\nNOTE: User wants to buy gold worth ₹{amount}. "
                           f"Confirm and include [PURCHASE_INTENT_CONFIRMED] at end.")
        elif intent == "PURCHASE_INTENT":
            sys_prompt += "\n\nNOTE: User wants to buy gold but hasn't given an amount. Ask how much they want to invest (min ₹100)."

        messages = [{"role": m["role"], "text": m["message"]} for m in history[-12:]]
        messages.append({"role": "user", "text": user_message})

        return _llm(sys_prompt, messages, temperature=0.7, max_tokens=1500)

    except Exception as e:
        print(f"LLM error: {e}")
        return ("I'm having a brief connectivity issue. Please try again in a moment — "
                "I'll give you a proper answer once I reconnect.")


# ── Recommendations ──────────────────────────────────────────────────────────

def get_recommendations(profile: dict, portfolio: dict, recent_topics: list) -> dict:
    from app.prompts.templates import RECOMMENDATION_PROMPT
    try:
        result = _llm(
            system_prompt="You are a financial advisor. Return only valid JSON.",
            messages=[{"role": "user", "text": RECOMMENDATION_PROMPT.format(
                name=profile.get("full_name", "User"),
                risk_profile=profile.get("risk_profile", "moderate"),
                financial_goal=profile.get("financial_goal", ""),
                total_gold=portfolio.get("total_gold", 0),
                total_invested=portfolio.get("total_investment", 0),
                recent_topics=", ".join(recent_topics[-5:]) if recent_topics else "None",
            )}],
            temperature=0.2, max_tokens=400,
        )
        return _parse_json(result)
    except Exception as e:
        print(f"Recommendation error: {e}")
        score = 50 + (20 if portfolio.get("total_gold", 0) > 0 else 0)
        return {
            "health_score": score,
            "health_label": "Good" if score >= 65 else "Building",
            "primary_recommendation": "Start a ₹500/month SIP in index funds",
            "reasoning": "Index funds beat inflation and build wealth systematically.",
            "allocation": {"gold": 15, "equity": 50, "debt": 30, "cash": 5},
            "tips": ["Start SIP early — time in market beats timing the market",
                     "Hold Digital Gold 3+ years for LTCG benefit",
                     "Maintain 6-month emergency fund before investing"],
        }
