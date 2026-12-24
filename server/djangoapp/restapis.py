import os
from pathlib import Path
from urllib.parse import quote

import requests
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

backend_url = os.getenv("backend_url", "http://127.0.0.1:3030").rstrip("/")
sentiment_analyzer_url = os.getenv(
    "sentiment_analyzer_url",
    "http://127.0.0.1:5050").rstrip("/")


def get_request(endpoint, **kwargs):
    response = requests.get(
        f"{backend_url}{endpoint}",
        params=kwargs,
        timeout=5)
    response.raise_for_status()
    return response.json()


def analyze_review_sentiments(text):
    url = f"{sentiment_analyzer_url}/analyze/{quote(text, safe='')}"
    response = requests.get(url, timeout=3)
    response.raise_for_status()
    return response.json()


def post_review(data_dict):
    response = requests.post(
        f"{backend_url}/insert_review",
        json=data_dict,
        timeout=5)
    response.raise_for_status()
    return response.json()
