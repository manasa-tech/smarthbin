from pymongo import MongoClient
from config import Config

_client = None
_db = None


def get_db():
    global _client, _db
    if _db is not None:
        return _db
    if not Config.MONGO_URI:
        return None
    _client = MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=3000)
    _db = _client[Config.MONGO_DB_NAME]
    return _db


def get_collection(name: str):
    db = get_db()
    return db[name] if db is not None else None