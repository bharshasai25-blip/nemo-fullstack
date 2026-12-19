from langgraph.graph import END, START, StateGraph
from langgraph.checkpoint.memory import MemorySaver
from app.ai.state import NemoState
from app.ai.nodes import load_financial_context, generate_reply

builder = StateGraph(NemoState)
builder.add_node("load_financial_context", load_financial_context)
builder.add_node("generate_reply", generate_reply)
builder.add_edge(START, "load_financial_context")
builder.add_edge("load_financial_context", "generate_reply")
builder.add_edge("generate_reply", END)

# In-memory checkpointing is suitable for local development only. Use a durable
# checkpointer and authenticated thread ownership before production deployment.
_checkpointer = MemorySaver()
nemo_graph = builder.compile(checkpointer=_checkpointer)

def run_nemo_graph(user_id: str, message: str) -> dict:
    result = nemo_graph.invoke(
        {"user_id": user_id, "message": message},
        config={"configurable": {"thread_id": f"user:{user_id}"}},
    )
    return {"reply": result["reply"], "financial_data": result["financial_context"].get("dashboard", {})}
