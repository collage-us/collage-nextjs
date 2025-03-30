import os
from dotenv import load_dotenv
from llama_index.llms.openai import OpenAI
from llama_index.core.agent import ReActChatFormatter

from collage_server.agent.web_search import google_search
# import all mentor-related prompts/prompt templates
from collage_server.agent.prompt.mentor import *
from collage_server.agent.rmp_search import rmp_search
from collage_server.agent.db import *


load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")

# Combine all tools
all_tools = [sql_tool, google_search, rmp_search]


def react_prompt_fn(state: Dict[str, Any], input: str, tools: List[BaseTool]):
    """Formats the agent prompt for reasoning across multiple tools."""
    task = state["task"]
    chat_formatter = ReActChatFormatter()
    cur_prompt = chat_formatter.format(
        tools,
        chat_history=task.memory.get(),
        current_reasoning=state["current_reasoning"]
    )
    return cur_prompt

react_prompt_component = StatefulFnComponent(
    fn=react_prompt_fn, partial_dict={"tools": all_tools}
)


def run_tool_fn(state: Dict[str, Any], reasoning_step: ActionReasoningStep):
    """Run tool and process tool output."""
    task = state["task"]
    tool_runner_component = ToolRunnerComponent(
        all_tools, callback_manager=task.callback_manager
    )
    print("Reasoning step:", reasoning_step)
    tool_output = tool_runner_component.run_component(
        tool_name=reasoning_step.action,
        tool_input=reasoning_step.action_input,
    )
    observation_step = ObservationReasoningStep(observation=str(tool_output))
    state["current_reasoning"].append(observation_step)
    # TODO: get output
    # Return tuple of current output and False for is_done
    return observation_step.get_content(), False

run_tool = StatefulFnComponent(fn=run_tool_fn)


def run_agent_fn(state: Dict[str, Any]) -> Tuple[Dict[str, Any], bool]:
    task, qp = state["__task__"], state["query_pipeline"]

    # First run: initialize convo
    if state.get("is_first", True):
        qp.set_state({
            "task": task,
            "convo_history": [],
            "current_reasoning": [],
        })
        state["is_first"] = False

    # Run full reasoning loop
    response, is_done = qp.run()
    if is_done:
        state["__output__"] = response
    return state, is_done


class LlamaIndex_Agent:
    """Collage AI Agent using LlamaIndex to scale its capabilities.
    This agent can utilize various tools and data sources via LlamaIndex.
    """

    def __init__(self, system_prompt, model="gpt-4o-mini"):
        # Construct the ReAct reasoning loop
        react_pipeline = QP(
            modules={
                "input": agent_input_component,
                "react_prompt": react_prompt_component,
                "llm": OpenAI(
                    model=model,
                    system_prompt=system_prompt,
                ),
                "parse": parse_react_output,
                "run_tool": run_tool,
                "process_response": process_response,
            },
            verbose=True,
        )
        # Reasoning loop
        react_pipeline.add_chain(["input", "react_prompt", "llm", "parse"])
        # Branch: if done → process_response, else → run_tool → loop back to prompt
        react_pipeline.add_link("parse", "process_response", condition_fn=lambda x: x["done"])
        react_pipeline.add_link("parse", "run_tool", condition_fn=lambda x: not x["done"])
        react_pipeline.add_link("run_tool", "react_prompt")

        self.agent = FnAgentWorker(
            fn=run_agent_fn,
            initial_state={"query_pipeline": react_pipeline, "is_first": True},
        ).as_agent()

    def generate_response(self, question, history):
        """Generate a response."""
        query = """
            Chat history: {history}\n
            User: {question}
        """
        response = self.agent.chat(query)
        return str(response)
