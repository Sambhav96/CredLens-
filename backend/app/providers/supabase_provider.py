import logging
import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)

class SupabaseProvider:
    """
    Manages interaction with Supabase REST and Storage APIs.
    We use httpx for health checks and storage operations to maintain async compatibility.
    """
    
    def __init__(self):
        self.url = settings.SUPABASE_URL.rstrip("/")
        self.service_key = settings.SUPABASE_SERVICE_ROLE_KEY
        self.bucket = settings.SUPABASE_STORAGE_BUCKET
        
    async def health_check(self) -> bool:
        """
        Verifies the Supabase connection by pinging the Storage API for the bucket.
        """
        if not self.url or not self.service_key:
            return False
            
        headers = {
            "apikey": self.service_key,
            "Authorization": f"Bearer {self.service_key}"
        }
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                # Query the storage buckets endpoint to verify auth and availability
                response = await client.get(f"{self.url}/storage/v1/bucket/{self.bucket}", headers=headers)
                
                # If we get 200 OK, the bucket exists and auth is valid.
                # If we get 400/404, auth is valid but bucket is missing. We consider the API reachable.
                if response.status_code in [200, 400, 404]:
                    return True
                    
                logger.warning("Supabase health check returned unexpected status: %s", response.status_code)
                return False
        except Exception as e:
            logger.error("Supabase health check failed: %s", str(e))
            return False

supabase_provider = SupabaseProvider()
