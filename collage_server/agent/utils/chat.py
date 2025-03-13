import string


def truncate_history(history, n):
    """Truncates the previous chat history to the last n words."""
    history_text = "\n".join(
        [f"{msg['role']}: {msg['content']}" for msg in history])
    words = history_text.split()  # Split into words
    truncated_text = " ".join(words[-n:])  # Keep only the last n words
    return truncated_text


def basic_clean_query(query):
    """Cleans the query by removing punctuation and extra spaces."""
    # Convert to lowercase (optional)
    query = query.lower()
    # Remove punctuation
    query = query.translate(str.maketrans("", "", string.punctuation))
    # Remove extra spaces
    query = " ".join(query.split())
    return query
