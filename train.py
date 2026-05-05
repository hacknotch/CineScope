import os
import torch
import numpy as np
import pandas as pd
from datasets import load_dataset
from transformers import (
    AutoTokenizer, 
    AutoModelForSequenceClassification, 
    TrainingArguments, 
    Trainer,
    DataCollatorWithPadding
)
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score

# Configuration
MODEL_NAME = "distilbert-base-uncased"
DATASET_NAME = "imdb"
OUTPUT_DIR = "./sentiment_model"
MAX_LENGTH = 256  # Shortened for speed, can be increased to 512 for better accuracy
BATCH_SIZE = 16
EPOCHS = 3

def compute_metrics(eval_pred):
    """
    Computes evaluation metrics for the model.
    Demonstrates understanding of precision, recall, and F1-score.
    """
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=-1)
    
    accuracy = accuracy_score(labels, predictions)
    f1 = f1_score(labels, predictions, average="weighted")
    precision = precision_score(labels, predictions, average="weighted")
    recall = recall_score(labels, predictions, average="weighted")
    
    return {
        "accuracy": accuracy,
        "f1": f1,
        "precision": precision,
        "recall": recall
    }

def train():
    print("--- Phase 1: Data Acquisition ---")
    dataset = load_dataset(DATASET_NAME)
    
    print("--- Phase 2: NLP Pipeline - Tokenization ---")
    # Tokenization is a core NLP step: converting text to numerical IDs
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    
    def preprocess_function(examples):
        return tokenizer(examples["text"], truncation=True, padding=False, max_length=MAX_LENGTH)

    tokenized_dataset = dataset.map(preprocess_function, batched=True)
    data_collator = DataCollatorWithPadding(tokenizer=tokenizer)

    print("--- Phase 3: Model Training ---")
    # Loading pre-trained DistilBERT with a classification head
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=2)

    training_args = TrainingArguments(
        output_dir=OUTPUT_DIR,
        learning_rate=2e-5,
        per_device_train_batch_size=BATCH_SIZE,
        per_device_eval_batch_size=BATCH_SIZE,
        num_train_epochs=EPOCHS,
        weight_decay=0.01,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        push_to_hub=False,
        report_to="none" # Prevents wandb/tensorboard prompts
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=tokenized_dataset["train"],
        eval_dataset=tokenized_dataset["test"],
        tokenizer=tokenizer,
        data_collator=data_collator,
        compute_metrics=compute_metrics,
    )

    print("Starting training (this will take time)...")
    trainer.train()

    print("--- Phase 4: Final Evaluation ---")
    eval_results = trainer.evaluate()
    print(f"Final Evaluation Results: {eval_results}")

    # Save the model and tokenizer
    print(f"Saving model to {OUTPUT_DIR}...")
    model.save_pretrained(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)
    print("Model saved successfully!")

if __name__ == "__main__":
    # Check for GPU availability
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Using device: {device}")
    
    if not os.path.exists(OUTPUT_DIR):
        train()
    else:
        print(f"Model already exists in {OUTPUT_DIR}. Skipping training.")
