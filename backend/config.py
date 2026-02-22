import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'grievance-system-secret-key-2024')
    SQLALCHEMY_DATABASE_URI = 'mysql+pymysql://root:dmoJgNWGEdplcaesWOnfhnjSnVlXkfMm@shortline.proxy.rlwy.net:48028/railway'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-grievance-2024')
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours

    # AI Configuration
    OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')

    # Departments
    DEPARTMENTS = [
        'CSE', 'ECE', 'EEE', 'Civil', 'Mechanical',
        'Biomedical Engineering', 'AI & DS', 'MBA'
    ]

    CATEGORIES = [
        'Academic', 'Infrastructure', 'Faculty', 'Hostel',
        'Library', 'Transport', 'Administration', 'Others'
    ]
