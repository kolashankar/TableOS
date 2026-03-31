import socketio
import logging

logger = logging.getLogger(__name__)

sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",
    logger=False,
    engineio_logger=False,
)

sio_app = socketio.ASGIApp(sio, socketio_path="/socket.io")


@sio.event
async def connect(sid, environ):
    logger.info(f"Socket connected: {sid}")


@sio.event
async def disconnect(sid):
    logger.info(f"Socket disconnected: {sid}")


@sio.event
async def join_tenant(sid, data):
    tenant_id = data.get("tenant_id", "")
    if tenant_id:
        await sio.enter_room(sid, f"tenant_{tenant_id}")
        logger.info(f"Socket {sid} joined tenant_{tenant_id}")


@sio.event
async def join_order(sid, data):
    order_id = data.get("order_id", "")
    if order_id:
        await sio.enter_room(sid, f"order_{order_id}")
        logger.info(f"Socket {sid} joined order_{order_id}")


async def emit_order_update(tenant_id: str, order_id: str, status: str, order_data: dict = None):
    """Emit order status update to tenant room and order room."""
    payload = {"order_id": order_id, "status": status, "order": order_data}
    await sio.emit("order_update", payload, room=f"tenant_{tenant_id}")
    await sio.emit("order_status", payload, room=f"order_{order_id}")


async def emit_new_order(tenant_id: str, order_data: dict):
    """Emit new order event to tenant room."""
    await sio.emit("new_order", {"order": order_data}, room=f"tenant_{tenant_id}")


async def emit_kitchen_update(tenant_id: str, data: dict = None):
    """Emit kitchen queue update."""
    await sio.emit("kitchen_update", data or {}, room=f"tenant_{tenant_id}")
