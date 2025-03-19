import pandas as pd

from llama_index.core.tools import BaseTool

class RMPTool(BaseTool):
    def __init__(self, csv_path):
        super().__init__(
            name="csv_tool",
            description="Searches for relevant data from a CSV file."
        )
        rmp_csv_data_path = "./collage_server/data/rmp.csv"
        self.df = pd.read_csv(rmp_csv_data_path)

    def _run(self, query: str):
        """Search in the CSV file based on user input."""
        return find_professors_in_query(query, self.df)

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
