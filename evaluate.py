import torch
import numpy as np
from datasets import load_dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from torch.utils.data import DataLoader
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from tqdm import tqdm
import time

# Configuration
MODEL_PATH = "." # Current directory contains the model files
DATASET_NAME = "imdb"
BATCH_SIZE = 16

def run_evaluation():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"--- Evaluation Device: {device} ---")

    print(f"--- Loading Test Dataset: {DATASET_NAME} ---")
    dataset = load_dataset(DATASET_NAME)
    test_data = dataset["test"]

    print(f"--- Loading Local Model & Tokenizer from: {MODEL_PATH} ---")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_PATH)
    model.to(device)
    model.eval()
    
    def tokenize_function(examples):
        return tokenizer(examples["text"], truncation=True, padding="max_length", max_length=512)

    print("Tokenizing test data (this may take a minute)...")
    tokenized_test = test_data.map(tokenize_function, batched=True, remove_columns=["text"])
    tokenized_test.set_format("torch")

    test_loader = DataLoader(tokenized_test, batch_size=BATCH_SIZE)

    print(f"--- Starting Manual Evaluation on {len(test_data)} samples ---")
    all_preds = []
    all_labels = []
    
    start_time = time.time()
    
    with torch.no_grad():
        for batch in tqdm(test_loader, desc="Evaluating"):
            # Move batch to device
            input_ids = batch["input_ids"].to(device)
            attention_mask = batch["attention_mask"].to(device)
            labels = batch["label"].to(device)
            
            # Forward pass
            outputs = model(input_ids, attention_mask=attention_mask)
            logits = outputs.logits
            
            # Get predictions
            preds = torch.argmax(logits, dim=-1)
            
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())

    duration = time.time() - start_time
    
    # Calculate Metrics
    accuracy = accuracy_score(all_labels, all_preds)
    f1 = f1_score(all_labels, all_preds, average="weighted")
    precision = precision_score(all_labels, all_preds, average="weighted")
    recall = recall_score(all_labels, all_preds, average="weighted")

    print("\n" + "="*35)
    print("      FINAL ACCURACY REPORT")
    print("="*35)
    print(f"Accuracy:  {accuracy:.4f}")
    print(f"F1 Score:  {f1:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall:    {recall:.4f}")
    print("-" * 35)
    print(f"Total Time: {duration:.2f} seconds")
    print(f"Avg Time per Review: {duration/len(test_data)*1000:.2f}ms")
    print("="*35)
    
    if accuracy > 0.90:
        print("✅ SUCCESS: Model performance exceeds high-quality thresholds!")
    else:
        print("⚠️ NOTE: Performance is below 90%. Verify model fine-tuning steps.")

if __name__ == "__main__":
    run_evaluation()
