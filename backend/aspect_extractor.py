import re

class AspectExtractor:
    """
    Extracts aspects (Acting, Direction, Story, Visuals, Music) 
    and determines their sentiment based on proximity to sentiment-heavy words.
    
    This demonstrates a custom NLP logic layer on top of the base model.
    """
    ASPECT_KEYWORDS = {
        "Acting": ["acting", "actor", "actress", "performance", "cast", "portrayal"],
        "Direction": ["direction", "director", "filmmaker", "editing", "pacing", "cinematography"],
        "Story": ["story", "plot", "script", "writing", "screenplay", "narrative", "ending"],
        "Visuals": ["visuals", "cgi", "effects", "scenery", "costumes", "set design"],
        "Music": ["music", "score", "soundtrack", "audio", "sound"]
    }

    POSITIVE_WORDS = ["great", "excellent", "amazing", "wonderful", "brilliant", "stunning", "best"]
    NEGATIVE_WORDS = ["bad", "poor", "terrible", "boring", "weak", "worst", "awful", "dull"]

    def extract(self, text: str):
        text = text.lower()
        results = {}
        
        # Split into sentences to keep sentiment localized to the aspect
        sentences = re.split(r'[.!?]', text)
        
        for aspect, keywords in self.ASPECT_KEYWORDS.items():
            aspect_score = 0
            mention_count = 0
            
            for sentence in sentences:
                if any(kw in sentence for kw in keywords):
                    mention_count += 1
                    # Simple heuristic: check for pos/neg words in the same sentence
                    pos_count = sum(1 for w in self.POSITIVE_WORDS if w in sentence)
                    neg_count = sum(1 for w in self.NEGATIVE_WORDS if w in sentence)
                    aspect_score += (pos_count - neg_count)
            
            # Normalize to a 0-100 score (clamped)
            if mention_count == 0:
                results[aspect] = None # Aspect not mentioned
            else:
                # Base 50 (neutral), shift up/down
                final_score = 50 + (aspect_score * 20)
                results[aspect] = max(10, min(90, final_score))
                
        return results
