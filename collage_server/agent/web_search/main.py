from bs4 import BeautifulSoup
import requests
import urllib.parse
import os
from dotenv import load_dotenv
from llama_index.core.tools import BaseTool, ToolMetadata, ToolOutput

from collage_server.agent.utils.chat import basic_clean_query


load_dotenv()

API_KEY = os.getenv("GOOGLE_API")
CSE_ID = os.getenv("CSE_ID")


# LlamaIndex tool
class GoogleSearchTool(BaseTool):
    @property
    def metadata(self) -> ToolMetadata:
        return ToolMetadata(
            name="web_search",
            description=(
                "Searches the web using an external search engine and returns relevant results."
                "This tool is best used to find up-to-date information, e.g. LinkedIn and classes."
            )
        )

    def __call__(self, query: str, **kwargs) -> ToolOutput:
        results = search_web(query)
        return ToolOutput(content=str(results))

# Instantiate the web search tool
google_search = GoogleSearchTool()


def search_web(query, n=5):
    """Searches the web and returns summarized content from
    the top n search results."""
    search_results = fetch_web_search_results(basic_clean_query(query), n)
    return fetch_webpage_content(search_results)

def fetch_web_search_results(query, n):
    """Performs a Google Custom Search and extracts the top n URLs."""
    encoded_query = urllib.parse.quote_plus(query)
    search_url = f"https://www.googleapis.com/customsearch/v1?key={API_KEY}&cx={CSE_ID}&q={encoded_query}"
    # print(f"Search URL: {search_url}")
    results = []
    try:
        response = requests.get(search_url, timeout=5)
        response.raise_for_status()
        search_data = response.json()

        if "items" not in search_data:
            print("No search results found.")
            return results

        results = [
            {"title": item["title"], "url": item["link"]}
            for item in search_data["items"][:n]
        ]

    except requests.exceptions.RequestException as e:
        print(f"Search request failed: {str(e)}")

    return results


def fetch_webpage_content(search_results):
    """Fetches and summarizes the content of the top n webpages."""
    page_summaries = []
    headers = {"User-Agent": "Mozilla/5.0"}

    for result in search_results:
        try:
            page_response = requests.get(
                result["url"], headers=headers, timeout=5)
            page_response.raise_for_status()

            soup = BeautifulSoup(page_response.text, "html.parser")
            paragraphs = soup.find_all("p")
            # Filter out texts that have less than or equal to 20 characters
            text = " ".join([p.get_text()
                            for p in paragraphs if len(p.get_text()) > 20])

            summary = summarize_text(text)
            page_summaries.append(
                f"{result['title']} ({result['url']}): {summary}")

        except Exception as e:
            print(f"Failed to fetch content from {result['url']}: {str(e)}")

    return "\n\n".join(page_summaries)


def summarize_text(text, max_sentences=5):
    """Summarizes text by extracting the first few sentences."""
    sentences = text.split(". ")
    return ". ".join(sentences[:max_sentences]) + "..." if len(sentences) > max_sentences else text
