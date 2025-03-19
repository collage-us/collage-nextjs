import os
import pandas as pd
from dotenv import load_dotenv
from llama_index.agent.openai import OpenAIAgent
from llama_index.llms.openai import OpenAI

from collage_server.agent.web_search import search_web, google_search
from collage_server.agent.utils.chat import truncate_history
# import all mentor-related prompts/prompt templates
from collage_server.agent.prompt.mentor import *
from collage_server.agent.rmp_search import find_professors_in_query, rmp_search
from collage_server.agent.db import *


load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")

# Combine all tools
all_tools = [sql_tool, google_search, rmp_search]


def react_prompt_fn(state: Dict[str, Any], input: str, tools: List[BaseTool]):
    """Formats the agent prompt for reasoning across multiple tools."""
    from llama_index.core.agent import ReActChatFormatter
    task = state["task"]
    chat_formatter = ReActChatFormatter()
    cur_prompt = chat_formatter.format(tools, chat_history=task.memory.get(
    ), current_reasoning=state["current_reasoning"])
    return cur_prompt


def run_tool_fn(state: Dict[str, Any], reasoning_step: ActionReasoningStep):
    """Runs the appropriate tool based on reasoning."""
    task = state["task"]
    tool_runner_component = ToolRunnerComponent(
        all_tools, callback_manager=task.callback_manager)
    tool_output = tool_runner_component.run_component(
        tool_name=reasoning_step.action, tool_input=reasoning_step.action_input)
    observation_step = ObservationReasoningStep(observation=str(tool_output))
    state["current_reasoning"].append(observation_step)
    return observation_step.get_content(), False


run_tool = StatefulFnComponent(fn=run_tool_fn)


class LlamaIndex_Agent:
    """Collage AI Agent using LlamaIndex to scale its capabilities.
    This agent can utilize various tools and data sources via LlamaIndex.
    """

    def __init__(self, system_prompt, role="mentor", model="gpt-4o-mini"):
        self.role = role
        self.llm = OpenAI(model=model)
        self.system_prompt = system_prompt

    def generate_response(self, question, history):
        """Generate a response."""
        if self.role == "mentor":
            """Two steps: first come up with a Google Search query,
            then search the web and provide a response."""
            history_text = truncate_history(history, 200)

            # Step 1: Generate a Google search query
            query = self.form_search_query(question, history_text)

            # Step 2: Perform web search and fetch content
            page_summaries = search_web(query)

            # Add professor data to user input
            rmp_csv_data_path = "./collage_server/data/rmp.csv"
            professors_df = pd.read_csv(rmp_csv_data_path)
            professor_data = find_professors_in_query(query, professors_df)

            db_summary = find_in_db(self.system_prompt, question)

            question = augument_user_input(
                question, professor_data, page_summaries, history_text, db_summary)
            return self.chat(question)

        elif self.role == "advisor":
            """Advisor role is simpler: just chat with the user."""
            question_in = f"Previous conversation history:\n{history}\n"
            question_in += question
            return self.chat(question_in)

        else:
            """Warning: error - unsupported role."""
            return "Error: unsupported role."

    """-------- The following functions are helper functions ----------"""

    def form_search_query(self, question, history_text):
        """Generate a Google search query."""
        agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=True,
            system_prompt=query_search_system_prompt,
        )
        query = str(agent.chat(
            form_query_search_user_prompt(question, history_text)))
        return query

    def chat(self, question):
        """Wrapper of the OpenAI chat function."""
        agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=True,
            system_prompt=self.system_prompt,
        )
        return str(agent.chat(question))
