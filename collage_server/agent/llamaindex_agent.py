import os
from dotenv import load_dotenv
from llama_index.agent.openai import OpenAIAgent
from llama_index.llms.openai import OpenAI


load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")


class LlamaIndex_Agent:
    """Collage AI Agent using LlamaIndex to scale its capabilities.
    This agent can utilize various tools and data sources via LlamaIndex.
    """

    def __init__(self, system_prompt, role="mentor", model="gpt-4o-mini"):
        self.role = role
        self.llm = OpenAI(model=model)
        self.system_prompt = system_prompt
        self.agent = OpenAIAgent.from_tools(
            llm=self.llm,
            verbose=False,
            system_prompt=self.system_prompt,
        )

    def generate_response(self, question, history):
        """Generate a response."""

    def chat(self, question):
        """Wrapper of the OpenAI chat function."""
        return str(self.agent.chat(question))
