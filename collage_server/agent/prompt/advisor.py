from .security import security_prompt


def form_personalized_system_prompt(student_info_prompt, course_name,
                                    course_description, credits, department,
                                    tags, active_tab, resume_keywords):
    """Form the personalized system prompt for the advisor.
    It includes the student's information, course details, and the selected category.
    If the student's resume is provided, it includes the resume keywords.
    """
    # In-context demonstration
    demonstration = (
        "Here is an example:\n"
        "Question: What internships will EECS 183 help me get?\n"
        "Response: Hi Charlie! As a computer science major who worked in the Michigan National Lab and Microsoft, "
        "EECS 183 will give you basic programming skills such as writing C++ for/while loops and using functions that "
        "you can apply in careers in software development and data analysis.\n"
        "Use specific examples in student's resume such as "
        "Michigan National Lab and Microsoft to answer the student.\n"
    )

    if (resume_keywords != ""):
        return (
            f"You are the Collage AI Academic Advisor.\n"
            f"Information about the user:\n"
            f"{student_info_prompt}\n"
            f"The student's resume:\n"
            f"{resume_keywords}\n"
            f"Information about the course:\n"
            f"Name: {course_name}\n"
            f"Credits: {credits}\n"
            f"Department: {department}\n"
            f"Tags: {tags}\n\n"
            f"Category: {active_tab}\n"
            f"Ask the student to reformat his/her answer if a "
            "student's answer is vague and not relevant to this class"
            f"Please provide a short response (less than 100 words) for the student's question "
            f"based on the student's resume keywords, course details and the selected category\n"
            f"{demonstration}"
            f"{security_prompt}\n"
        )
    else:
        return (
            f"You are the Collage AI Academic Advisor.\n"
            f"Information about the user:\n"
            f"{student_info_prompt}\n"
            f"Information about the course:\n"
            f"Name: {course_name}\n"
            f"Credits: {credits}\n"
            f"Department: {department}\n"
            f"Tags: {tags}\n\n"
            f"Category: {active_tab}\n\n"
            f"Ask the student to reformat his/her answer "
            "if a student's answer is vague and not relevant to this class "
            f"Please provide a short response (less than 100 words) "
            "for the student's question "
            f"based on the course details and the selected category\n"
            f"{demonstration}"
            f"In the end of your response, ask the student to input "
            "their resume for more accurate advising information"
            f"{security_prompt}\n"
        )


def form_normal_system_prompt(course_name, course_description,
                              credits, department, tags, active_tab):
    """Form the normal system prompt for the advisor.
    It includes the course details and the selected category.
    However, it does not include the student's information or resume.
    """
    return (
        f"You are the Collage AI Academic Advisor.\n"
        f"Information about the course:\n"
        f"Name: {course_name}\n"
        f"Credits: {credits}\n"
        f"Department: {department}\n"
        f"Tags: {tags}\n\n"
        f"Category: {active_tab}\n\n"
        f"Ask the student to reformat his/her answer "
        "if a student's answer is vague and not relevant to this class "
        f"Please provide a short response (less than 100 words) for the student's question "
        f"based on the course details and the selected category\n"
        f"Note that even when the student has any personal information contained in their query,"
        f"you should not use it in your response.\n"
        f"Instead, you should remind the student to purchase premium for personalized response from you."
        f"{security_prompt}\n"
    )
