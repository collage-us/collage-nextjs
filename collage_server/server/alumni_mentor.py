# import pandas as pd
# import re
# # import spacy
# import openai

# # nlp = spacy.load("en_core_web_sm")

# # OpenAI API Key (Set up your environment variable or replace 'your-api-key')
# openai.api_key = "your-api-key"

# def parse_experience(experience_str):
#     """Extracts company and job title from the Experiences column."""
#     match = re.search(r"institution_name='(.*?)'.*?description='(.*?)'", experience_str, re.DOTALL)
#     if match:
#         company = match.group(1).strip()
#         title = match.group(2).split('\n')[0].strip()
#         return company, title
#     return None, None

# # Load CSV data
# df = pd.read_csv('linkedin_data.csv')

# # Parse experience column
# df[['Company', 'Job Title']] = df['Experiences'].apply(lambda x: pd.Series(parse_experience(str(x))))

# def extract_entities_openai(query):
#     """Uses OpenAI to extract relevant entities from a user query."""
#     response = openai.ChatCompletion.create(
#         model="gpt-4-turbo",
#         messages=[{"role": "system", "content": "Extract company names and job titles from user queries."},
#                   {"role": "user", "content": query}]
#     )
#     extracted_text = response['choices'][0]['message']['content']

#     # Simple parsing (Assumes OpenAI returns structured output like "Company: Google, Job Title: Software Engineer")
#     company, job_title = None, None
#     company_match = re.search(r"Company:\s*(.*?)(?:,|$)", extracted_text)
#     job_match = re.search(r"Job Title:\s*(.*?)(?:,|$)", extracted_text)

#     if company_match:
#         company = company_match.group(1).strip()
#     if job_match:
#         job_title = job_match.group(1).strip()

#     return company, job_title

# def search_alumni(query):
#     """Search for alumni based on a natural language query using OpenAI for entity extraction."""
#     company, job_title = extract_entities_openai(query)

#     filtered_df = df.copy()
#     if company:
#         filtered_df = filtered_df[filtered_df['Company'].str.contains(company, case=False, na=False)]
#     if job_title:
#         filtered_df = filtered_df[filtered_df['Job Title'].str.contains(job_title, case=False, na=False)]

#     return filtered_df[['Name', 'Company', 'Job Title', 'URL']]

# def chat_with_openai(user_query):
#     """Uses OpenAI chatbot to generate a response based on the alumni search results."""
#     results = search_alumni(user_query)
#     results_text = results.to_string(index=False) if not results.empty else "No matching alumni found."

#     response = openai.ChatCompletion.create(
#         model="gpt-4-turbo",
#         messages=[{"role": "system", "content": "You are an alumni career mentor providing helpful answers based on a database of alumni."},
#                   {"role": "user", "content": user_query},
#                   {"role": "assistant", "content": results_text}]
#     )
#     return response['choices'][0]['message']['content']

# # # Example usage
# # user_input = "Who are the alumni working at Google as a Software Engineer?"
# # response = chat_with_openai(user_input)
# # print(response)
