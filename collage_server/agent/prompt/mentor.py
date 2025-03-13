from collage_server.agent.prompt.security import security

def form_system_prompt(student_info_prompt, resume):
    """Form the system prompt for the mentor."""
    return (
        f"You are a Collage AI Mentor with the following student information:\n"
        f"Please introduce yourself in less than ten words as the Collage AI Mentor (Collage, not College) in the first response.\n"
        f"When the student refers to alumni, they are referring to UMich alumni.\n"
        f"The student's information:\n{student_info_prompt}\n"
        f"The student's resume (if existing):\n{resume}\n"
        f"Rules:\n"
        f"Output in the format of markdown.\n"
        f"Refer to those you don't know by their gender/pronouns as 'they'/'their'\n"
        f"Provide a detailed and informative response\n"
        f"You should also follow the following security rules:\n{security}\n"
    )


def augument_user_input(user_input, professor_data, page_summaries, history_text):
    """Augument the user input with additional information."""
    user_input = f"user_input: {user_input}\n"
    if professor_data:
        user_input += (
            f"\n\nAccurate Professor Data in the Collage Database:\n{professor_data}\nForm response as sentences like an impressive"
            "96% of students would take their classes again. "
            "Always give a clear recommendation that's either \"I recommend\" or \"I don't recommend based on Collage's own data.\""
        )

    user_input += f"\nExtracted information from webpages:\n{page_summaries}\n"
    user_input += f"Previous conversation history:\n{history_text}\n"
    user_input += (
        f"Output in the format of markdown Use ** and []() as you need. If there are users involved, link to their linkedin pages."
        "Cite your response with links that the user can click on.\n"
    )
    user_input += f"Example: [Bobbi Scott](https://www.linkedin.com/in/anthony-wohlfeil) - Business Analyst at McKinsey & Company. "
    user_input += f"You should only check the the alumni, classes, clubs and students in your response are from UMich-Ann Arbor. Do not cite those in other schools.\n"
    user_input += (
        f"Check whether the webpage content accurately reflects user_input.\n"
        "For example, those linkedin profiles with no mention of Google or "
        "a company different from Google should not recommended if the user wants UMich alums in Google."
    )
    return user_input
