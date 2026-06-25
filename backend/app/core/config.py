from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    redis_url: str = "redis://localhost:6379"
    mongo_uri: str = ""
    postgres_url: str = ""
    cache_ttl_minutes: int = 45
    scraper_timeout_seconds: int = 8
    allowed_origin: str = "http://localhost:3000"
    admin_secret_key: str = "changeme"
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "bd_tech_aggregator"
    server_salt: str = "default_salt"

    pickaboo_api_key: str = ""    
    gemini_api_key: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
