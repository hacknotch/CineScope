import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch.nn.functional as F
from aspect_extractor import AspectExtractor
from tmdb import search_movie, fetch_movie_reviews
from typing import List
import time

app = FastAPI(title="Movie Sentiment AI API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model from local unzipped Colab files
# The files (config.json, model.safetensors, etc.) are in the root directory
MODEL_PATH = ".." # Points to the parent dir where model files are located
tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_PATH)
extractor = AspectExtractor()

class ReviewRequest(BaseModel):
    text: str

class SentimentResponse(BaseModel):
    sentiment: str
    confidence: float
    aspects: dict
    word_count: int
    is_sarcastic: bool
    is_mixed: bool
    processing_time: float

def detect_sarcasm(text: str) -> bool:
    """Simple heuristic for sarcasm detection for demo purposes."""
    text = text.lower()
    # Pattern: "sooo" or excessive exclamation with negative context
    if "!!!" in text and any(w in text for w in ["great", "amazing", "wonderful"]):
        if any(w in text for w in ["but", "sadly", "unfortunately"]):
            return True
    return False

@app.post("/analyze", response_model=SentimentResponse)
async def analyze_review(request: ReviewRequest):
    start_time = time.time()
    text = request.text.strip()
    
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    # Word count
    word_count = len(text.split())
    
    # NLP Inference
    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
    with torch.no_grad():
        outputs = model(**inputs)
        probs = F.softmax(outputs.logits, dim=-1)
        confidence, predicted_class = torch.max(probs, dim=1)
    
    sentiment = "POSITIVE" if predicted_class.item() == 1 else "NEGATIVE"
    conf_value = confidence.item()
    
    # Aspect Extraction
    aspects = extractor.extract(text)
    
    # Edge Cases
    is_sarcastic = detect_sarcasm(text)
    is_mixed = conf_value < 0.7  # If confidence is low, it's likely mixed
    
    return SentimentResponse(
        sentiment=sentiment,
        confidence=conf_value,
        aspects=aspects,
        word_count=word_count,
        is_sarcastic=is_sarcastic,
        is_mixed=is_mixed,
        processing_time=time.time() - start_time
    )

@app.get("/movie-info")
async def get_movie_info(title: str):
    """Fetch movie metadata from TMDB based on title."""
    movie_data = await search_movie(title)
    if not movie_data:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie_data

class MovieAnalysisRequest(BaseModel):
    movie_name: str

@app.post("/analyze-movie")
async def analyze_movie_endpoint(request: MovieAnalysisRequest):
    """Search for a movie, fetch reviews, and aggregate sentiment."""
    try:
        # 1. Search Movie
        movie_info = await search_movie(request.movie_name)
        if not movie_info:
            raise HTTPException(status_code=404, detail=f"Movie '{request.movie_name}' not found on TMDB")
        
        # 2. Fetch Reviews
        raw_reviews = await fetch_movie_reviews(movie_info["id"])
        
        # ... rest of the logic ...
        analyzed_reviews = []
        pos_count = 0
        neg_count = 0
        total_conf = 0
        
        if not raw_reviews:
            return {
                "movie": movie_info,
                "stats": {
                    "reviews_analyzed": 0,
                    "sentiment_score": 0,
                    "positive_count": 0,
                    "negative_count": 0,
                    "avg_confidence": 0
                },
                "reviews": [],
                "overall_sentiment": "NEUTRAL"
            }

        for r in raw_reviews:
            inputs = tokenizer(r["content"], return_tensors="pt", truncation=True, max_length=512)
            with torch.no_grad():
                outputs = model(**inputs)
                probs = F.softmax(outputs.logits, dim=-1)
                confidence, predicted_class = torch.max(probs, dim=1)
            
            is_pos = predicted_class.item() == 1
            if is_pos: pos_count += 1
            else: neg_count += 1
            
            total_conf += confidence.item()
            
            analyzed_reviews.append({
                "author": r["author"],
                "content": r["content"],
                "sentiment": "POSITIVE" if is_pos else "NEGATIVE",
                "confidence": confidence.item()
            })
        
        reviews_count = len(raw_reviews)
        avg_conf = total_conf / reviews_count
        sentiment_score = (pos_count / reviews_count) * 10
        
        return {
            "movie": movie_info,
            "stats": {
                "reviews_analyzed": reviews_count,
                "sentiment_score": round(sentiment_score, 1),
                "positive_count": pos_count,
                "negative_count": neg_count,
                "avg_confidence": avg_conf
            },
            "reviews": analyzed_reviews,
            "overall_sentiment": "POSITIVE" if pos_count >= neg_count else "NEGATIVE"
        }
    except Exception as e:
        print(f"Server Error in analyze-movie: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
