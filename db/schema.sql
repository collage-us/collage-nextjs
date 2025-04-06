CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    pronouns VARCHAR(255),
    college VARCHAR(255),
    start_year INT,
    graduation_year INT,
    enrollment_date DATE NOT NULL DEFAULT '2025-03-26',
    credits_completed INT,
    major VARCHAR(255),
    minor VARCHAR(255),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    profile_img_url VARCHAR(255),
    resume_url VARCHAR(255),
    schedule_ics_url VARCHAR(255),
    linkedin_url VARCHAR(255),
    subscribed BOOLEAN DEFAULT true,
    followers_count INT DEFAULT 0
);

CREATE TABLE user_keywords (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    keywords TEXT NOT NULL,
    resume_last_parsed TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE instructors (
    instructor_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(256) NOT NULL,
    department VARCHAR(256) NOT NULL,
    email VARCHAR(256) UNIQUE
);

CREATE TABLE courses (
    course_id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(255) NOT NULL, -- ie. EECS 183
    course_name VARCHAR(500) NOT NULL, -- ie. Intro to CS
    credit_hours INT NOT NULL, -- ie. 2.5
    location VARCHAR(255),
    instructor_id INT,
    topic_description TEXT, -- ie. Engineering
    course_description TEXT, -- ie. this class teaches you...
    class_topic VARCHAR(255), -- ie. EECS
    req_name VARCHAR(255), -- ie. Humanities (HU)
    course_type VARCHAR(255), -- ie. LEC
    icon_url VARCHAR(255),
    total_rating FLOAT DEFAULT 0.0,
    num_ratings INT DEFAULT 0,
    open_status VARCHAR(255),
    num_saves INT DEFAULT 0,
    tag_1 VARCHAR(255) NOT NULL,
    tag_2 VARCHAR(255) NOT NULL,
    tag_3 VARCHAR(255) NOT NULL,
    tag_4 VARCHAR(255) NOT NULL,
    tag_5 VARCHAR(255) NOT NULL,
    FOREIGN KEY (instructor_id) REFERENCES instructors(instructor_id) ON DELETE SET NULL
);

CREATE TABLE threads (
    thread_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE manual_tags (
    manual_tag_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    tag_name VARCHAR(255) NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);

-- CREATE TABLE user_ratings (
--     rating_id INT PRIMARY KEY AUTO_INCREMENT,
--     course_id INT NOT NULL,
--     user_email VARCHAR(255) NOT NULL,
--     rating FLOAT NOT NULL
-- );

CREATE TABLE user_ratings_new (
    rating_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    difficulty FLOAT NOT NULL,
    workload FLOAT NOT NULL,
    enjoyability FLOAT NOT NULL,
    comprehension FLOAT NOT NULL,
    resume_booster FLOAT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


CREATE TABLE connections (
    follower_id INT NOT NULL,
    followed_id INT NOT NULL,
    followed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    relationship ENUM('following', 'not-following', 'pending') DEFAULT 'not-following',
    PRIMARY KEY (follower_id, followed_id),
    FOREIGN KEY (follower_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (followed_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE profileViewers (
    viewer_id INT NOT NULL,
    viewed_id INT NOT NULL,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (viewer_id, viewed_id),
    FOREIGN KEY (viewer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (viewed_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- CREATE TABLE saved_courses (
--     user_id INT NOT NULL,
--     course_id INT NOT NULL,
--     FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
--     FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
--     PRIMARY KEY (user_id, course_id)
-- );

CREATE TABLE filters (
    filter_id INT AUTO_INCREMENT PRIMARY KEY,
    filter_cat VARCHAR(255) NOT NULL,
    filter_value VARCHAR(255) UNIQUE NOT NULL,
    filter_name VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE class_schedules (
    schedule_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    course_id INT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location VARCHAR(255),
    course_type VARCHAR(50),
    course_code VARCHAR(50) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);

CREATE TABLE class_schedule_days (
    schedule_day_id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_id INT NOT NULL,
    day_of_week ENUM('MO', 'TU', 'WE', 'TH', 'FR') NOT NULL,
    FOREIGN KEY (schedule_id) REFERENCES class_schedules(schedule_id) ON DELETE CASCADE
);

CREATE TABLE demo_users (
    demo_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    notif_id INT PRIMARY KEY AUTO_INCREMENT,
    user_email VARCHAR(255) NOT NULL UNIQUE,
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE ON UPDATE CASCADE,

    email_notifs TINYINT NOT NULL DEFAULT 1,
    friend_requests TINYINT NOT NULL DEFAULT 1,
    feedback_notifs TINYINT NOT NULL DEFAULT 0,
    scheduling_reminders TINYINT NOT NULL DEFAULT 1,
    news_notifs TINYINT NOT NULL DEFAULT 0,
    app_updates TINYINT NOT NULL DEFAULT 0,
    support_notifs TINYINT NOT NULL DEFAULT 0
);

CREATE TABLE actions (
    action_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    action_type ENUM('course_save', 'schedule_upload', 'premium_purchase', 'comment', 'join') NOT NULL,
    action_key INT,
    course_name VARCHAR(255),
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE user_subscriptions (
    user_id INT PRIMARY KEY,
    plan_type ENUM('basic', 'premium') NOT NULL DEFAULT 'basic',
    status ENUM('active', 'expired', 'canceled', 'new') NOT NULL DEFAULT 'new',
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE user_ai_usage (
    usage_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE user_interests(
    user_id INT NOT NULL,
    interest_1 VARCHAR(100) DEFAULT NULL,
    interest_2 VARCHAR(100) DEFAULT NULL,
    interest_3 VARCHAR(100) DEFAULT NULL,
    interest_4 VARCHAR(100) DEFAULT NULL,
    interest_5 VARCHAR(100) DEFAULT NULL,
    PRIMARY KEY (user_id)
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE saved_courses_current(
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    PRIMARY KEY (user_id, course_id),
    KEY course_id (course_id),
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses (course_id) ON DELETE CASCADE
);

CREATE TABLE saved_courses_past(
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    PRIMARY KEY (user_id, course_id),
    KEY course_id (course_id),
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses (course_id) ON DELETE CASCADE
);

CREATE TABLE saved_courses_planned(
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    PRIMARY KEY (user_id, course_id),
    KEY course_id (course_id),
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses (course_id) ON DELETE CASCADE
);

CREATE TABLE majors (
    major_id INT PRIMARY KEY AUTO_INCREMENT,
    major_name VARCHAR(255) NOT NULL UNIQUE,
    school VARCHAR(255) NOT NULL,
    major_description TEXT,
    major_requirements TEXT,
    requirements_url VARCHAR(255) NOT NULL,
);

CREATE TABLE major_requirements(
    entry_id INT PRIMARY KEY AUTO_INCREMENT,
    major_id INT NOT NULL,
    course_id INT NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);

CREATE TABLE ai_mentor_queries (
    query_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, -- Make id large enough to handle large number of queries
    user_id INT NOT NULL,
    time_stamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
