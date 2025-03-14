from llama_index.core.query_pipeline import QueryPipeline as QP
from llama_index.llms.openai import OpenAI
from llama_index.core.agent import FnAgentWorker
from typing import Dict, Tuple, Any

from collage_server.agent.db.utils import *


def find_in_db(query):
    """Find relevant information in the database."""
    qp = QP(verbose=True)
    qp.add_modules(
        {
            "agent_input": agent_input_component,
            "react_prompt": react_prompt_component,
            "llm": OpenAI(model="gpt-4o-mini"),
            "react_output_parser": parse_react_output,
            "run_tool": run_tool,
            "process_response": process_response,
        }
    )

    # link input to react prompt to parsed out response (either tool action/input or observation)
    qp.add_chain(["agent_input", "react_prompt", "llm", "react_output_parser"])

    # add conditional link from react output to tool call (if not done)
    qp.add_link(
        "react_output_parser",
        "run_tool",
        condition_fn=lambda x: not x["done"],
        input_fn=lambda x: x["reasoning_step"],
    )
    # add conditional link from react output to final response processing (if done)
    qp.add_link(
        "react_output_parser",
        "process_response",
        condition_fn=lambda x: x["done"],
        input_fn=lambda x: x["reasoning_step"],
    )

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
        qp.set_state(
            {
                "task": task,
                "current_reasoning": [],
            }
        )
        state["is_first"] = False

    # no explicit input here, just run root node
    response_str, is_done = qp.run()
    # if done, store output and log to memory
    # a core memory module is available in the `task` variable. Of course you can log
    # and store your own memory as well
    state["__output__"] = response_str
    if is_done:
        task.memory.put_messages(
            [
                ChatMessage(content=task.input, role=MessageRole.USER),
                ChatMessage(content=response_str, role=MessageRole.ASSISTANT),
            ]
        )
    return state, is_done
