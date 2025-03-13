import os
import pandas as pd
from dotenv import load_dotenv
from llama_index.agent.openai import OpenAIAgent
from llama_index.llms.openai import OpenAI

from collage_server.agent.web_search import search_web
from collage_server.agent.utils.chat import truncate_history, basic_clean_query
from collage_server.agent.prompt.mentor import *
from collage_server.agent.rmp_search import find_professors_in_query


load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")


class Custom_Agent:
    """Collage AI Agent that's customized to Collage's own workflows."""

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
            professors_df = pd.read_csv("./collage_server/data/rmp.csv")
            professor_data = find_professors_in_query(query, professors_df)

            question = augument_user_input(
                question, professor_data, page_summaries, history_text)
            return self.chat(question)

    """-------- The following functions are helper functions ----------"""

    def form_search_query(self, question, history_text):
        """Generate a Google search query."""
        system_query_prompt = (
            f"You are an AI agent that can search via Google. "
            f"You are tasked with coming up with a query to Google search based a UMich student's questions.\n"
            f"Only output the query itself. Example, 'apple company linkedin umich' or 'umich eecs 281 reddit coursicle workload'\n"
            f"Always include the word linkedin in your query"
            f"Do not restrict the query to one domain. e.g. Do not use site:xxx.com\n"
            f"Avoid using the word alumni in the query\n"
        )
        query_input = (
            f"The student's question is: {question}\n"
            f"The student's previous chat history: {history_text}\n"
        )
        agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=True,
            system_prompt=system_query_prompt,
        )
        query = str(agent.chat(system_query_prompt, query_input))
        return query

    def chat(self, question):
        """Wrapper of the OpenAI chat function."""
        agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=True,
            system_prompt=self.system_prompt,
        )
        return str(agent.chat(question))
