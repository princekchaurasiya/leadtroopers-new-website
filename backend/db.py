"""MongoDB motor client — single shared instance."""
import os
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from config import ROOT_DIR  # noqa: F401  (ensures .env loaded)

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("lead-troopers")
