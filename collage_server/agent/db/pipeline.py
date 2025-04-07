from llama_index.core.query_pipeline import QueryPipeline as QP
from llama_index.llms.openai import OpenAI
from llama_index.core.agent import FnAgentWorker
from typing import Dict, Tuple, Any

from collage_server.agent.db.utils import *


def find_in_db(system_prompt, query):
    """Find relevant information in the database."""
    qp = QP(
        modules={
            "input": agent_input_component,
            "retry_prompt": retry_prompt,
            "llm": OpenAI(
                model="gpt-4o",
                system_prompt=system_prompt
            ),
            "sql_query_engine": sql_query_engine,
            "output_component": agent_output_component,
        },
        verbose=False,
    )
    qp.add_link(
        "input", "retry_prompt", dest_key="input", input_fn=lambda x: x["input"]
    )
    qp.add_link(
        "input",
        "retry_prompt",
        dest_key="convo_history",
        input_fn=lambda x: x["convo_history"],
    )
    qp.add_chain(
        ["retry_prompt", "llm", "sql_query_engine", "output_component"])

    agent = FnAgentWorker(
        fn=run_agent_fn,
        initial_state={"query_pipeline": qp, "is_first": True},
    ).as_agent()

    # Run agent pipeline end-to-end
    response = agent.chat(query)
    return str(response)


def run_agent_fn(state: Dict[str, Any]) -> Tuple[Dict[str, Any], bool]:
    """Run agent function."""
    task, qp = state["__task__"], state["query_pipeline"]
    # if first run, then set query pipeline state to initial variables
    if state["is_first"]:
        qp.set_state({"task": task, "convo_history": [], "count": 0})
        state["is_first"] = False

    # run the pipeline, get response
    response_str, is_done = qp.run()
    if is_done:
        state["__output__"] = response_str
    return state, is_done
