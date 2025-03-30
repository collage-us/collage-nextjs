import pandas as pd

from llama_index.core.tools import BaseTool, ToolMetadata, ToolOutput

class RMPTool(BaseTool):
    def __init__(self, csv_path):
        self.df = pd.read_csv(csv_path)

    @property
    def metadata(self) -> ToolMetadata:
        return ToolMetadata(
            name="csv_tool",
            description=(
                "Searches for relevant data from a CSV file which contains "
                "name of the faculty name, department, rating (out of 5), "
                "num of ratings, percentage of students who would like to take the class again, "
                "level_of_difficulty (out of 5)"
            )
        )

    def __call__(self, query: str, **kwargs) -> ToolOutput:
        results = find_professors_in_query(query, self.df)
        return ToolOutput(content=str(results))

# Instantiate the RMP tool
rmp_search = RMPTool("./collage_server/data/rmp.csv")


def find_professors_in_query(query, professors_df):
    """Finds professors with names that match substrings in the query.
    and returns their details.
    """
    query_lower = query.lower()
    matching_rows = professors_df[professors_df['name'].str.lower().apply(
        lambda x: x in query_lower)]
    if not matching_rows.empty:
        return matching_rows.to_string(index=False)
    return ""
