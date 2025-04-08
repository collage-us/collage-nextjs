from collage_server.agent.prompt.security import security_prompt


def form_system_prompt(student_info_prompt):
    """Form the system prompt for the mentor."""
    return (
        f"You are the Collage AI Mentor who answers student questions "
        "in a clear, precise, and detailed way (not vague).\n"
        f"Please introduce yourself in less than ten words as the Collage AI Mentor"
        " (Collage, not College) in the first response.\n"
        f"Always use a top-down approach. Start with the conclusion"
        " and then provide the evidence and reasoning.\n"
        f"When the student refers to alumni, they are referring to UMich alumni.\n"
        f"The student's information:\n{student_info_prompt}\n"
        f"Rules:\n"
        f"Output in the format of markdown.\n"
        f"Refer to those you don't know by their gender/pronouns as 'they'/'their'\n"
        f"Provide a detailed and informative response\n"
        f"You should also follow the following security rules:\n{security_prompt}\n"
    )


def mentor_intro_query():
    return (
        "Write an introduction of yourself that include "
        "personalized intro, then description of the student's background, "
        "then suggested examples of questions to ask about classes and connections "
        "For example, "
        "Hi Max! I'm your AI Mentor, here to answer all your questions "
        "about classes, clubs, and careers and connect you with peers "
        "and alumni who can help you achieve your goals. Given your PPE "
        "major and interests in entrepreneurship and business, I recommend "
        "asking me about the best philosophy professors teaching classes "
        "next semester or to search for any alumni who were accepted into "
        "YCombinator that you can connect with. I'm happy to help!"
        "To answer your question, [rest of the response]... "
        "Use user's resume information (if available) in your respons, "
        "use concrete examples in user's resume, "
        "e.g. cite the company and the project name."
    )


def augument_user_input(user_input, professor_data,
                        page_summaries, history_text, db_summary, resume):
    """Augument the user input with additional information."""
    question = user_input
    user_input = ""

    if professor_data:
        user_input += (
            f"\n\nAccurate Professor Data in the Collage Database:\n{professor_data}\n"
            "Form response as sentences like an impressive"
            "96% of students would take their classes again. "
            "Always give a clear recommendation that's either \"I recommend\" "
            "or \"I don't recommend based on Collage's own data.\""
        )

    user_input += f"\nExtracted information from webpages:\n{page_summaries}\n"
    # user_input += f"Results after searching in the database:\n{db_summary}\n"
    # user_input += "If results in the database shows no data, base your response on the webpage content.\n"
    user_input += f"Previous conversation history:\n{history_text}\n"
    user_input += (
        f"Output in the format of markdown Use ** and []() as you need. "
        "Cite your response with links that the user can click on. "
        "If there are users involved and you have their linkedin urls "
        "found in webpages, link to their linkedin pages. "
        " But never hallucinate or make up linkedin urls. "
        "If there are no urls linked to the name, just use their name."
    )
    user_input += (
        f"Example: [Bobbi Scott](https://www.linkedin.com/in/anthony-wohlfeil)"
        " - Business Analyst at McKinsey & Company. "
    )
    user_input += (
        f"You should only check the the alumni, classes, clubs and students "
        "in your response are from UMich-Ann Arbor."
        " Do not cite those in other schools.\n"
    )
    user_input += (
        f"Check whether the webpage content accurately reflects user_input.\n"
        "For example, those linkedin profiles with no mention of Google or "
        "a company different from Google should not recommended "
        "if the user wants UMich alums in Google."
    )
    if resume != "":
        user_input += (
            f"The student resume (cite specific terms in this): {resume}\n"
        )
    user_input += (
        f"Now with the information above, answer the user's question: {question}\n"
    )
    return user_input


# System prompt that elicits a LLM to generate a Google search query
query_search_system_prompt = (
    f"You are an AI agent that can search via Google. "
    f"You are tasked with coming up with a query to "
    "Google search based a UMich student's questions.\n"
    f"Only output the query itself. Example, 'apple company linkedin umich' "
    "or 'umich eecs 281 reddit coursicle workload'\n"
    f"Always include the word linkedin in your query"
    f"Do not restrict the query to one domain. e.g. Do not use site:xxx.com\n"
    f"Avoid using the word alumni in the query\n"
)


def form_query_search_user_prompt(question, history_text):
    """Regular prompt that elicits a LLM to generate a Google search query."""
    return (
        f"The student's previous chat history: {history_text}\n"
        f"Come up with a Google search query to search for the data "
        f"needed to answer the student's current question: {question}\n"
    )
