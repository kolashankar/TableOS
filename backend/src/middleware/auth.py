from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from ..config.settings import JWT_SECRET_KEY, JWT_ALGORITHM
from ..config.database import db
import logging

logger = logging.getLogger(__name__)
security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    user = await db.users.find_one({"id": user_id, "is_active": True}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

def require_role(*allowed_roles):
    async def role_checker(current_user=Depends(get_current_user)):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(status_code=403, detail="Access forbidden")
        return current_user
    return role_checker

get_current_super_admin = require_role("SUPER_ADMIN")
get_current_admin = require_role("ADMIN", "MANAGER", "SUPER_ADMIN")
get_current_staff = require_role("ADMIN", "MANAGER", "WAITER", "KITCHEN", "SUPER_ADMIN")
