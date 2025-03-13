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
