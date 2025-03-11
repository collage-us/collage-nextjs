import collage_server as collage
from flask import jsonify, request
from collage_server.server.agent import collage_ai_agent
from firebase_admin import storage
from collage_server.server.pdf_parser import extract_text_from_pdf
from collage_server.server.main import firebase_jwt_required
from bs4 import BeautifulSoup
import requests
import urllib.parse
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GOOGLE_API")
CSE_ID = os.getenv("CSE_ID")

def form_prompt(student_info_prompt, resume):
    return (
        f"You are a Collage Alumni Mentor with the following student information:\n"
        f"Please introduce yourself as the Collage Alumni Mentor (Collage, not College) in the first response.\n"
        f"When the student refers to alumni, they are referring to UMich alumni.\n"
        f"The student's information:\n{student_info_prompt}\n"
        f"The student's resume:\n{resume}\n"
        f"Output in the format of markdown."
        f"Provide a detailed and informative response\n"
    )

@collage.app.route('/api/ai-alumni-mentor', methods=['POST'])
@firebase_jwt_required
def ai_alum_mentor():
    user_info = request.user
    uid = user_info['uid']
    user_email = user_info['email']

    user_input = request.json.get('query')
    history = request.json.get('history', [])

    # Database connection
    connection = collage.model.get_db()

    # Fetch resume from Firebase Storage
    resume = ""
    resume_path = f"users/{uid}/resume.pdf"
    bucket = storage.bucket("collage-849c3.appspot.com")
    blob = bucket.blob(resume_path)

    if blob.exists():
        temp_path = f"/tmp/{uid}_resume.pdf"
        blob.download_to_filename(temp_path)
        resume = extract_text_from_pdf(temp_path)

    # Fetch user details
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT user_id FROM users WHERE email = %s", (user_email,))
    user_id = cursor.fetchone()['user_id']

    with connection.cursor(dictionary=True) as cursor:
        cursor.execute("SELECT * FROM users WHERE user_id = %s", (user_id,))
        student_info = cursor.fetchone()

    student_info_prompt = str(student_info)

    # Perform web search and fetch content
    search_results = fetch_web_search_results(user_input + " linkedin umich")
    page_summaries = fetch_webpage_content(search_results)

    # Construct the system prompt
    history_text = "\n".join([f"{msg['role']}: {msg['content']}" for msg in history])
    system_prompt = form_prompt(student_info_prompt, resume)

    user_input += f"\nOnline search results:\n{search_results}\n"
    user_input += f"\nExtracted information from webpages:\n{page_summaries}\n"
    user_input += f"Previous conversation history:\n{history_text}\n"
    user_input += f"Output in the format of markdown Use ** and []() as you need. If there are users involved, link to their linkedin pages. Cite your response with links that the user can click on.\n"
    user_input += f"Example: [Bobbi Scott](https://www.linkedin.com/in/anthony-wohlfeil) - Business Analyst at McKinsey & Company. "
    response = collage_ai_agent(system_prompt, user_input)
    return jsonify({'response': response})

def fetch_web_search_results(query):
    """Performs a Google Custom Search and extracts the top n URLs."""
    n = 5

    encoded_query = urllib.parse.quote_plus(query)
    search_url = f"https://www.googleapis.com/customsearch/v1?key={API_KEY}&cx={CSE_ID}&q={encoded_query}"

    try:
        response = requests.get(search_url, timeout=5)
        response.raise_for_status()
        search_data = response.json()

        if "items" not in search_data:
            return "No search results found."

        results = [
            {"title": item["title"], "url": item["link"]}
            for item in search_data["items"][:n]
        ]
        return results

    except requests.exceptions.RequestException as e:
        return f"Search request failed: {str(e)}"

def fetch_webpage_content(search_results):
    """Fetches and summarizes the content of the top n webpages."""
    page_summaries = []
    headers = {"User-Agent": "Mozilla/5.0"}

    for result in search_results:
        try:
            page_response = requests.get(result["url"], headers=headers, timeout=5)
            page_response.raise_for_status()

            soup = BeautifulSoup(page_response.text, "html.parser")
            paragraphs = soup.find_all("p")
            text = " ".join([p.get_text() for p in paragraphs if len(p.get_text()) > 20])

            summary = summarize_text(text)
            page_summaries.append(f"{result['title']} ({result['url']}): {summary}")

        except Exception as e:
            print(f"Failed to fetch content from {result['url']}: {str(e)}")

    return "\n\n".join(page_summaries)

def summarize_text(text, max_sentences=3):
    """Summarizes text by extracting the first few sentences."""
    sentences = text.split(". ")
    return ". ".join(sentences[:max_sentences]) + "..." if len(sentences) > max_sentences else text
