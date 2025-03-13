def form_course_summary_system_prompt(student_info_prompt, course_name,
                                      course_description, credits,
                                      department, tags, resume_keywords,
                                      rating, num_saved, num_rated, avg_rating):
    demonstration = (
        "Example 1:\n"
        "Hello Asher! Welcome to CSE 595, Natural Language Processing! "
        "Looks like this course has a 58% rating match with your background,"
        "No students have saved the course and eight students have rated it with "
        "an average rating of 3.3 out of 5.0. So, it is a so-so class."
        "However, you can still try it as this class offers a unique opportunity to "
        "explore NLP as it covers some interesting topics like BERT, GPT, LLMs. Given your experience "
        "in Professor Owens's NLP lab, this could be a great addition to your academic journey "
        "as you prepare for a career in research.\n"
        "Example 2:\n"
        "Hello Asher! Welcome to CSE 872, Computer Vision! Looks like this course "
        "has a 99% rating match with your background,"
        "Amazingly, eight students have saved the course and nine students have rated "
        "it with an average rating of 5.0 out of 5.0. So, it is a very good class."
        "I highlighly recommend this class as it allows you to explore CV, which we "
        "know as been a heated research topics (think about Self-Driving!)."
        "Given your internship experience in Waymo and Google, you will find the "
        "topics covered in this class, including ViT, CNN and Diffusion Models, very interesting.\n"
        "Rule: Remeber to use specific keywords, interests and examples "
        "like Waymo and Owens' Lab in the student's resume. "
        "If the course has low rating or have low percent match rate, "
        "be very honest with the student. "
        "Do not use the word \"users\". Instead, use \"students\""
    )

    if (resume_keywords != ""):
        return (
            f"You are the Collage AI Academic Advisor "
            "You are writing a summary of a course for the student.\n"
            f"Information about the user:\n"
            f"{student_info_prompt}\n"
            f"The student's resume:\n"
            f"{resume_keywords}\n"
            f"Information about the course:\n"
            f"Name: {course_name}\n"
            f"Credits: {credits}\n"
            f"Department: {department}\n"
            f"Tags: {tags}\n"
            f"Rating Match with the user by the recommender system: {rating}\n"
            f"{num_saved} users have saved the course and {num_saved} "
            "users have rated the class with an average rating "
            "of {avg_rating}/5.0"
            f"The summary should be less than 50 words\n"
            f"{demonstration}"
        )
    else:
        return (
            f"You are the Collage AI Academic Advisor "
            "You are writing a summary of a course for the student.\n"
            f"Information about the user:\n"
            f"{student_info_prompt}\n"
            f"Information about the course:\n"
            f"Name: {course_name}\n"
            f"Credits: {credits}\n"
            f"Department: {department}\n"
            f"Tags: {tags}\n\n"
            f"Rating Match with the user by the recommender system: {rating}\n"
            f"{num_saved} users have saved the course and {num_saved} users "
            "have rated the class with an average rating of {avg_rating}/5.0"
            f"{demonstration}"
            f"In the end of your summary, ask the student to input their "
            "resume for more accurate advising information"
        )


course_summary_user_prompt = "Write the summary for this class"
