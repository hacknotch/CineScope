# CineScope: AI-Powered Movie Sentiment Analysis

## 1. Project Overview
CineScope is a full-stack, AI-driven web application designed to perform advanced sentiment analysis on movie reviews. Built as a comprehensive college ML project, it goes beyond simple positive/negative classification by offering:
*   **Deep Contextual Understanding:** Utilizing state-of-the-art Transformer models to grasp the nuances of human language, including sarcasm and mixed sentiments.
*   **Aspect-Level Analysis:** A custom NLP heuristic engine that extracts sentiment scores for specific movie elements such as Acting, Direction, Story, Music, and Visuals.
*   **Dual-Mode Interface:** 
    *   *Review Analysis Mode:* Allows users to paste manual text for instant, granular feedback.
    *   *Movie Search Mode:* Integrates with the official TMDB API to fetch live movie metadata and aggregate sentiment across real-world community reviews.

## 2. Technology Stack
*   **Machine Learning:** PyTorch, Hugging Face Transformers (DistilBERT), Datasets.
*   **Backend API:** Python, FastAPI, Uvicorn, httpx (for TMDB integration).
*   **Frontend UI:** React, Vite, Tailwind CSS, Lucide-React.

---

## 3. How the Model Was Trained
To achieve production-level accuracy, the core sentiment engine was custom-trained in a cloud environment.

### The Training Environment
*   **Hardware:** Google Colab (utilizing NVIDIA T4 GPUs for hardware-accelerated tensor operations).
*   **Base Architecture:** `distilbert-base-uncased` — A lighter, faster version of BERT that retains 97% of the original model's language understanding while being 60% faster.
*   **Dataset:** The official **IMDB 50K Movie Reviews Dataset**. This dataset contains 25,000 training reviews and 25,000 testing reviews, providing a robust mix of highly polarized, long-form cinematic opinions.

### The Fine-Tuning Process
The model underwent a process called "Transfer Learning." We took the base DistilBERT model (which already understands the English language) and updated its neural weights specifically for classifying movie reviews.
*   **Tokenization:** Text was tokenized using WordPiece, with sequences truncated and padded to a maximum length of 512 tokens.
*   **Optimization:** Trained using the AdamW optimizer with a learning rate of `2e-5` and weight decay to prevent overfitting.
*   **Output Format:** The final trained weights were exported in the secure `Safetensors` format, allowing for rapid, local loading in the FastAPI backend without relying on external cloud APIs.

---

## 4. Performance Audit: Before vs. After Training

A critical aspect of this project is demonstrating the tangible value of domain-specific fine-tuning. Here is the comparative audit of the system's performance.

### 🔴 Before Training (The Baseline Model)
Initially, the system was tested using an off-the-shelf, pre-trained model: `distilbert-base-uncased-finetuned-sst-2-english`.
*   **Training Data:** SST-2 (Stanford Sentiment Treebank), which consists mostly of short, isolated sentence snippets.
*   **Observed Accuracy on IMDB Test Set:** ~88% - 90%.
*   **Limitations Identified:**
    *   **Context Loss:** The baseline model struggled with the long-form, multi-paragraph structure of typical IMDB reviews.
    *   **Miscalibrated Confidence:** It would often assign 99% confidence to incorrect predictions when encountering complex sentence structures (e.g., "It wasn't that the acting was bad, it just lacked soul").
    *   **Domain Gap:** It lacked the specific vocabulary used by film critics.

### 🟢 After Training (The Optimized Colab Model)
By integrating the custom-trained `model.safetensors` from Google Colab, the system's performance improved dramatically.
*   **Training Data:** IMDB 50K (Target domain data).
*   **Observed Accuracy on IMDB Test Set:** **>93%** (with corresponding high F1, Precision, and Recall scores).
*   **Improvements Achieved:**
    *   **Deep Semantic Understanding:** The model now correctly interprets long-range dependencies in text, accurately classifying reviews that start negatively but conclude positively.
    *   **Stable Confidence Scores:** The probability outputs (Softmax) are now highly calibrated. A 95% confidence score on the UI genuinely reflects the statistical certainty of the text's sentiment.
    *   **Robustness to Sarcasm:** Exposure to 25,000 real-world reviews during training allowed the model to better handle sarcastic or nuanced cinematic critiques.

---
*Document prepared for final project submission and technical evaluation.*
