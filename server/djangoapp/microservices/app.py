from pathlib import Path

from flask import Flask, jsonify
from nltk import data
from nltk.sentiment import SentimentIntensityAnalyzer

app = Flask(__name__)
data.path.insert(0, str(Path(__file__).resolve().parent))
analyzer = SentimentIntensityAnalyzer()


@app.get("/")
def home():
    return ("Welcome to the Sentiment Analyzer. "
            "Use /analyze/text to get the sentiment.")


@app.get("/analyze/<path:input_txt>")
def analyze_sentiment(input_txt):
    score = analyzer.polarity_scores(input_txt)["compound"]
    sentiment = "neutral"
    if score >= 0.05:
        sentiment = "positive"
    elif score <= -0.05:
        sentiment = "negative"
    return jsonify(sentiment=sentiment)


if __name__ == "__main__":
    app.run(port=5050)
