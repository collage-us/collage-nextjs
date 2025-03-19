import os
from dotenv import load_dotenv
import json
import csv
import mysql.connector

load_dotenv()

connection = mysql.connector.connect(
            host=os.getenv("DB_HOST"),
            port=os.getenv("DB_PORT"),
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASSWORD'),
            database=os.getenv('DB_DATABASE'),
            auth_plugin='mysql_native_password')

def update_table():
    with connection.cursor(dictionary=True) as cursor:
        # cursor.execute("ALTER TABLE courses DROP COLUMN credit_hours")
        # cursor.execute("ALTER TABLE courses ADD course_type VARCHAR(255)")
        # cursor.execute("ALTER TABLE courses ADD credit_hours VARCHAR(255)")
        # cursor.execute("ALTER TABLE courses ADD req_name VARCHAR(255)")
        cursor.execute("""DROP TABLE majors""")
        cursor.execute("""CREATE TABLE majors (
                            major_id INT PRIMARY KEY AUTO_INCREMENT,
                            major_name VARCHAR(255) NOT NULL UNIQUE,
                            school VARCHAR(255) NOT NULL,
                            major_description TEXT,
                            major_requirements TEXT,
                            requirements_url VARCHAR(255) NOT NULL 
                        );""")
        # cursor.execute("""CREATE TABLE major_requirements(
        #                     entry_id INT PRIMARY KEY AUTO_INCREMENT,
        #                     major_id INT NOT NULL,
        #                     course_id INT NOT NULL,
        #                     FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE
        #                 );""")
        connection.commit()

def update_courses():
    all_courses = json.load(open('./validated.json', 'r'))
    with connection.cursor(dictionary=True) as cursor:
        # remove all mismatches
        # cursor.execute("""SELECT * FROM courses""")
        # result = cursor.fetchall()
        # print(result)
        select_all = """SELECT course_code FROM courses"""
        cursor.execute(select_all)
        result = cursor.fetchall()
        
        # update found
        found = set({})
        for item in result:
            course_code = item['course_code']
            # print(all_courses)
            if course_code not in all_courses:
                remove_query = """
                        DELETE FROM courses WHERE course_code = %s
                    """
                cursor.execute(remove_query, (course_code,))
                # remove query
            else:
                # update query
                found.add(course_code)
                update_query = """
                        UPDATE courses SET credit_hours = %s, topic_description = %s, course_description = %s, 
                        class_topic = %s, req_name = %s, course_type = %s WHERE course_code = %s
                    """
                course_description = ''
                if 'course_description' in all_courses[course_code].keys():
                    course_description = all_courses[course_code]['course_description']
                req_name = ''
                if 'req_name' in all_courses[course_code].keys():
                    req_name = all_courses[course_code]['req_name']
                cursor.execute(update_query, (all_courses[course_code]['credit_hours'], all_courses[course_code]['school'], 
                course_description, course_code.split(' ')[0], req_name, all_courses[course_code]['course_type'], course_code))

        connection.commit()
        print("PT 1 DONE")

        for value in all_courses.values():
            if value['course_code'] not in found:
                # insert query
                insert_query = """
                        INSERT INTO courses (course_code, course_name, credit_hours, topic_description, 
                        course_description, class_topic, req_name = %s, course_type, tag_1, tag_2, tag_3, tag_4, tag_5)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """
                course_description = ''
                if 'course_description' in value.keys():
                    course_description = value['course_description']
                req_name = ''
                if 'req_name' in value.keys():
                    req_name = value['req_name']
                cursor.execute(insert_query, (value['course_code'], value['course_title'], value['credit_hours'], value['school'], 
                                                course_description, value['course_code'].split(' ')[0], req_name, value['course_type'], 
                                                value['course_title'], value['credit_hours'], value['school'], 
                                                req_name, value['course_type']))
        
        connection.commit()
        print("PT 2 DONE")

def update_icons():
    updates = [{'icon_url': 'comms', 'subjects': ['AERO', 'ALA', 'WRITING', 'URP', 'POLSCI', 'UC', 'RCCWLIT', 'COMM', 'MILSCI', 'COMPFOR', 'LSWA', 'COMPlIT', 'EEB', 'INTLSTD', 'EHS', 'ELI']},
               {'icon_url': 'cs', 'subjects': [
                   'EECS', 'TO', 'ARCH', 'SI', 'RCNSCI', 'MATSCIE', 'NAVSCI', 'BIOLCHEM', 'COGSCI', 'DATSCI']},
               {'icon_url': 'culture', 'subjects': ['AAS', 'WGS', 'RELIGION', 'REEES', 'NATIVEAM', 'PUBPOL', 'MUSEUMS', 'AMAS',
                                                    'MIDEAST', 'MENAS', 'AMCULT', 'LATINOAM', 'ISLAM', 'KRSTD', 'LACS', 'ANTHRCUL', 'ASIAN', 'CCS', 'CJS']},
               {'icon_url': 'finance', 'subjects': [
                   'ECON', 'ES', 'MUSMETH', 'PPE', 'RCCORE', 'RCSTP', 'STDABRD']},
               {'icon_url': 'history', 'subjects': [
                   'ANTHRARC', 'LING', 'RCIDIV', 'MEMS', 'ARCHAM', 'CATALAN', 'CSP', 'HISTART', 'HISTORY']},
               {'icon_url': 'math', 'subjects': ['APPHYS', 'STATS', 'PHYSICS', 'QMSS', 'NERS', 'NEURO',
                                                 'MICROBIOL', 'MATH', 'MFG', 'IOE', 'APPPHYS', 'BIOINF', 'BIOPHYS', 'BIOSTAT', 'CHEM']},
               {'icon_url': 'media', 'subjects': ['ARTDES', 'THTREMUS', 'RCMUSIC', 'RCARTS',
                                                  'RCDRAMA', 'RCHUMS', 'DIGITAL', 'PAT', 'FTVM', 'JAZZ', 'MUSICOL', 'MUSTHTRE']},
               {'icon_url': 'nature', 'subjects': ['ANATOMY', 'STS', 'PHYSIOL', 'NEUROSCI', 'MCDB',
                                                   'MACROMOL', 'ANTHRBIO', 'BIOLOGY', 'GEOG', 'BIOPHYS', 'CLIMATE', 'EARTH', 'EAS', 'ENVIRON']},
               {'icon_url': 'thought', 'subjects': ['ASTRO', 'THEORY', 'SOC', 'SPACE', 'PSYCH',
                                                    'PHIL', 'CLCIV', 'NURS', 'ORGSTUDY', 'CMPLXSYS', 'ENS', 'ENSCEN', 'HONORS', ]},
               {'icon_url': 'lang', 'subjects': ['ARABIC', 'ARMENIAN', 'YIDDISH', 'UKR', 'ROMLING', 'TURKISH', 'SPANISH', 'SLAVIC', 'ROMLANG', 'RUSSIAN', 'SCAND', 'RCLANG', 'MELANG', 'RCASL',
                                                 'PORTUG', 'POLISH', 'PERSIAN', 'ASIANLAN', 'LADINO', 'LATIN', 'JUDAIC', 'ITALIAN', 'FRENCH', 'BCS', 'GERMAN', 'GREEKMOD', 'HEBREW', 'GREEK', 'CZECH', 'DUTCH', 'ENGLISH']},
               ]
    with connection.cursor(dictionary=True) as cursor:
        for update in updates:
            update_string = "( '" + update['subjects'][0] + "'"
            for i in range(1, len(update['subjects'])):
                update_string = update_string + \
                    ", '" + update['subjects'][i] + "'"
            update_string = update_string + ')'
            full_url = """'https://firebasestorage.googleapis.com/v0/b/collage-849c3.appspot.com/o/icons%2Ficon-""" + \
                update['icon_url'] + ".svg?alt=media'"
            update_icon = "UPDATE courses SET icon_url=" + \
                full_url + " WHERE class_topic IN " + update_string
            cursor.execute(update_icon)
    connection.commit()

def remove_dupes():
    select_all = """SELECT course_id, course_code, num_ratings FROM courses"""
    seen = {}
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute(select_all)
        result = cursor.fetchall()
        remove_query = """
                    DELETE FROM courses WHERE course_id = %s
                """
        for course in result:
            if course['course_code'] in seen:
                print('DUPE')
                if course['num_ratings'] > 0:
                    #remove the other
                    cursor.execute(remove_query, (seen[course['course_code']]['course_id'],))
                    seen[course['course_code']] = course
                else:
                    #remove current 
                    cursor.execute(remove_query, (course['course_id'],))
                    seen[course['course_code']] = course
            else:
                seen[course['course_code']] = course
    connection.commit()

def get_jsons():
    all_courses = json.load(open('./validated.json', 'r'))
    filters = {'course_subject': set({}), 'school': set({}), 'course_type': set({}), 'req_name': set({})} 
    for course in all_courses.values():
        filters['course_subject'].add(course['course_code'].split(' ')[0])
        filters['school'].add(course['school'])
        filters['course_type'].add(course['course_type'])
        if 'req_name' in course.keys():
            filters['req_name'].add(course['req_name'])
    print('course_subjects:')
    print(sorted(list(filters['course_subject'])))
    print('-----------')
    print('course_schools:')
    print(sorted(list(filters['school'])))
    print('-----------')
    print('course_types:')
    print(sorted(list(filters['course_type'])))
    print('-----------')
    print('req_types:')
    print(sorted(list(filters['req_name'])))
    print('-----------')

def check_users():
    select_all = """SELECT * FROM users"""
    with connection.cursor(dictionary=True) as cursor:
        cursor.execute(select_all)
        result = cursor.fetchone()
        print(result)

def update_strings():
    c_type = "PHIL "
    numbers = [296, 303, 305, 413, 414, 288, 289, 323, 371, 385, 386, 388, 389, 391, 392, 393, 405, 406, 433, 458, 460, 461, 462, 463, 464, 466, 467, 474, 492]
    out = []
    for number in numbers:
        out.append(c_type + str(number))
    print(out)

def check_classes():
    all_courses = json.load(open('./validated.json', 'r'))
    out_list = []
    for item in all_courses.values():
        course_type, course_number = item['course_code'].split(' ')
        if course_type == 'POLSCI' and ((int(course_number) >= 300 and int(course_number) < 500)) :
            out_list.append(item['course_code'])
    print(out_list)


def upload_majors():
    with connection.cursor(dictionary=True) as cursor:
        with open('major_data.csv', 'r') as file:
            csv_reader = csv.DictReader(file)
            insert_query = """
                        INSERT INTO majors (major_name, school, major_description, major_requirements, requirements_url)
                        VALUES (%s, %s, %s, %s, %s)
                    """
            for row in csv_reader:
                if row['DEGREE']:
                    description = ''
                    if row['DESCRIPTION']:
                        description = row['DESCRIPTION']
                    req_comp = ''
                    if row['Requirements for Completion']:
                        req_comp = row['Requirements for Completion']
                    cursor.execute(insert_query, (row['DEGREE'].strip(), row['COLLEGE'].strip(), description, req_comp , ''))
        connection.commit()

def insert_major_reqs():
    with connection.cursor(dictionary=True) as cursor:
        with open('major_data.csv', 'r') as file:
            csv_reader = csv.DictReader(file)
            insert_query = """
                        INSERT INTO major_requirements (major_id, course_id)
                        VALUES (%s, %s)
                    """
            cursor.execute("""SELECT major_id, major_name FROM majors""")
            select_majors = cursor.fetchall()
            cursor.execute("""SELECT course_id, course_code FROM courses""")
            select_courses = cursor.fetchall()
            majors = {}
            for major in select_majors:
                majors[major['major_name']] = major['major_id']
            courses = {}
            for course in select_courses:
                courses[course['course_code']] = course['course_id']
            
            for row in csv_reader:
                if row['Courses Formatted']:
                    formatted = row['Courses Formatted'].split(',')
                    seen = set({})
                    for course in formatted:
                        if course.strip() in courses and course.strip() not in seen:
                            seen.add(course.strip())
                            cursor.execute(insert_query, (majors[row['DEGREE']], courses[course.strip()]))
        connection.commit()



#  or (int(course_number) >= 450 and int(course_number) < 500)
# update_table()
# print("TABLES DONE")
# update_courses()
# print("COURSES DONE")
# update_icons()
# print("ICONS DONE")
# remove_dupes()
# get_jsons()
# check_users()
# update_strings()
# check_classes()
# upload_majors()
# insert_major_reqs()

# with connection.cursor(dictionary=True) as cursor:
#     sample_query = """SELECT m.school, mr.course_id FROM majors m, major_requirements mr
#                       WHERE m.major_id=mr.major_id and m.major_name LIKE '%Computer Science%'"""
#     cursor.execute(sample_query)
#     print(cursor.fetchall())

with connection.cursor(dictionary=True) as cursor:
    # sample_query = """SELECT course_id FROM courses"""
    # cursor.execute(sample_query)
    # for entry in cursor.fetchall():
    #     count = 0
    #     cursor.execute("""SELECT COUNT(*) FROM saved_courses_past WHERE course_id=%s""", (entry['course_id'],))
    #     count += cursor.fetchone()['COUNT(*)']
    #     cursor.execute("""SELECT COUNT(*) FROM saved_courses_current WHERE course_id=%s""", (entry['course_id'],))
    #     count += cursor.fetchone()['COUNT(*)']
    #     cursor.execute("""SELECT COUNT(*) FROM saved_courses_planned WHERE course_id=%s""", (entry['course_id'],))
    #     count += cursor.fetchone()['COUNT(*)']
    #     if count > 0:
    #         cursor.execute("""UPDATE courses SET num_saves=%s WHERE course_id=%s""", (count, entry['course_id'],))
    #     print(str(entry['course_id']) + ': ' + str(count))
    cursor.execute("""SELECT num_saves FROM courses WHERE course_id=%s""", (6190,))
    print(cursor.fetchall())
    cursor.execute("""UPDATE courses SET num_saves=num_saves+1 WHERE course_id=%s""", (6190,))
    cursor.execute("""SELECT num_saves FROM courses WHERE course_id=%s""", (6190,))
    print(cursor.fetchall())
