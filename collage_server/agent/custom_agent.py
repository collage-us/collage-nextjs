import os
import pandas as pd
from dotenv import load_dotenv
from llama_index.agent.openai import OpenAIAgent
from llama_index.llms.openai import OpenAI

from collage_server.agent.web_search import search_web
from collage_server.agent.utils.chat import truncate_history
# import all mentor-related prompts/prompt templates
from collage_server.agent.prompt.mentor import *
from collage_server.agent.rmp_search import find_professors_in_query
from collage_server.agent.db import *


load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")


class Custom_Agent:
    """Collage AI Agent that's customized to Collage's own workflows.
    All tools including web search via Google Search API were built from scratch.
    Future iterations may explore using LlamaIndex to scale Agent's capabilities.
    """

    def __init__(self, system_prompt, role="mentor", model="gpt-4o-mini"):
        self.role = role
        self.llm = OpenAI(model=model)
        self.system_prompt = system_prompt

    def generate_response(self, question, history, resume=""):
        """Generate a response."""
        if self.role == "mentor":
            """Two steps: first come up with a Google Search query,
            then search the web and provide a response."""
            history_text = truncate_history(history, 10000)

            # Step 1: Generate a Google search query
            query = self.form_search_query(question, history_text)

            # Step 2: Perform web search and fetch content
            page_summaries = search_web(query)

            # Add professor data to user input
            rmp_csv_data_path = "./collage_server/data/rmp.csv"
            professors_df = pd.read_csv(rmp_csv_data_path)
            professor_data = find_professors_in_query(query, professors_df)

            # Disable db search for now because this is too slow
            db_summary = ""
            # db_summary = find_in_db(self.system_prompt, question)

            question = augument_user_input(
                question, professor_data, page_summaries,
                history_text, db_summary, resume)
            return self.chat(question)

        elif self.role == "advisor":
            """Advisor role is simpler: just chat with the user."""
            question_in = f"Previous conversation history:\n{history}\n"
            question_in += question
            return self.chat(question_in)

        else:
            """Warning: error - unsupported role."""
            return "Error: unsupported role."

    def generate_mentor_intro(self, resume=""):
        """Generate a mentor introduction without web searches or professor searches.
        This is a specialized function for the initial greeting."""
        from collage_server.agent.prompt.mentor import mentor_intro_query

        # Get the intro prompt
        intro_prompt = mentor_intro_query()

        # Add resume information if available
        if resume:
            intro_prompt += f"\n\nStudent resume information: {resume}"

        # Directly use the chat function without additional web search
        return self.chat(intro_prompt)

    """-------- The following functions are helper functions ----------"""

    def form_search_query(self, question, history_text):
        """Generate a Google search query."""
        agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=False,
            system_prompt=query_search_system_prompt,
        )
        query = str(agent.chat(
            form_query_search_user_prompt(question, history_text)))
        return query

    def chat(self, question):
        """Wrapper of the OpenAI chat function."""
        agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=False,
            system_prompt=self.system_prompt,
        )
        return str(agent.chat(question))
