# Movie Sentiment AI - College Project

A full-stack NLP application demonstrating sentiment analysis with aspect-level breakdown using DistilBERT.

## 🏗 Architecture
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: FastAPI (Python)
- **Model**: DistilBERT (Transformers)
- **NLP Logic**: Custom Aspect Extraction + Sentiment Mapping

## 🚀 Getting Started

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```
The API will run on `http://localhost:8000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The web app will run on `http://localhost:5173`.

## 🧪 Features
- **Deep Sentiment**: Binary classification with confidence scores.
- **Aspect Analysis**: Breakdown of Acting, Direction, Story, Visuals, and Music.
- **Edge Case Detection**: Sarcasm and Mixed Sentiment flags.
- **Real-time Word Counter**: UX feature for review length.
- **Professional UI**: Dark mode, glassmorphism, and smooth animations.

## 📊 Success Metrics
- Model Accuracy: > 93% (DistilBERT benchmark)
- API Response: < 1s
- UI Performance: 60fps animations
