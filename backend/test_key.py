"""
Quick test to verify Gemini API key works via OpenAI-compatible endpoint
"""
import os
import sys
from openai import OpenAI
from dotenv import load_dotenv

# Fix unicode output on Windows
sys.stdout.reconfigure(encoding='utf-8')

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("ERROR: GEMINI_API_KEY not found in .env file")
    exit(1)

print(f"Using API key: {api_key[:10]}...{api_key[-4:]}")
print(f"Endpoint: https://generativelanguage.googleapis.com/v1beta/openai/")

client = OpenAI(
    api_key=api_key,
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
)

try:
    completion = client.chat.completions.create(
        model="gemini-flash-latest",
        messages=[{"role": "user", "content": "Say 'CyberAgent is online!' in one sentence."}],
        max_tokens=50
    )
    print("✅ SUCCESS:", completion.choices[0].message.content)
except Exception as e:
    error_str = str(e)
    if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
        print("⚠️  RATE LIMITED - Key is VALID but free tier quota exceeded.")
        print("   The integration is working correctly. Wait a moment and try again,")
        print("   or upgrade to a paid plan at https://ai.google.dev")
    else:
        print("❌ ERROR:", error_str)
