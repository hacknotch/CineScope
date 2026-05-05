import httpx

# Using the provided TMDB API Read Access Token (Bearer Token)
TMDB_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyYmIwMjMxOTQzZTJhODA3ZDliNjBlZTdkMjdkYzA1MyIsIm5iZiI6MTc3NzkzOTkyNC43NjE5OTk4LCJzdWIiOiI2OWY5MzVkNDA5N2ZiYjc0ZDNlOWMwMDYiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.8fb4IajtBm0Up68CkXAZ9H6yB5UoBJgddprlrEbDFUY"
TMDB_BASE = "https://api.themoviedb.org/3"
POSTER_BASE = "https://image.tmdb.org/t/p/w500"

HEADERS = {
    "Authorization": f"Bearer {TMDB_TOKEN}",
    "accept": "application/json"
}

async def search_movie(movie_name: str) -> dict:
    """Search movie by name using Bearer Token for better reliability."""
    url = f"{TMDB_BASE}/search/movie"
    params = {
        "query": movie_name,
        "language": "en-US",
        "page": 1
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=HEADERS)
            response.raise_for_status()
            data = response.json()
        
        if not data.get("results"):
            print(f"No results found for movie: {movie_name}")
            return None
        
        movie = data["results"][0]
        return {
            "id": movie["id"],
            "title": movie["title"],
            "year": movie.get("release_date", "")[:4],
            "overview": movie.get("overview", ""),
            "poster_url": f"{POSTER_BASE}{movie.get('poster_path')}" if movie.get("poster_path") else None,
            "rating": movie.get("vote_average", 0)
        }
    except Exception as e:
        print(f"TMDB Search Error Detail: {e}")
        return None

async def fetch_movie_reviews(movie_id: int) -> list:
    """Fetch user reviews for a specific movie from TMDB."""
    url = f"{TMDB_BASE}/movie/{movie_id}/reviews"
    params = {
        "language": "en-US",
        "page": 1
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=HEADERS)
            response.raise_for_status()
            data = response.json()
        
        return [
            {"author": r["author"], "content": r["content"]}
            for r in data.get("results", [])[:5]
        ]
    except Exception as e:
        print(f"TMDB Reviews Error Detail: {e}")
        return []
