from extensions import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('student', 'faculty', 'hod', 'coordinator', 'principal', 'admin'), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat()
        }


class Student(db.Model):
    __tablename__ = 'students'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    register_number = db.Column(db.String(20), unique=True)
    name = db.Column(db.String(100))
    department = db.Column(db.String(50))
    year = db.Column(db.Integer)
    section = db.Column(db.String(10))
    user = db.relationship('User', backref='student_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'register_number': self.register_number,
            'name': self.name,
            'department': self.department,
            'year': self.year,
            'section': self.section
        }


class Staff(db.Model):
    __tablename__ = 'staff'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100))
    department = db.Column(db.String(50))
    designation = db.Column(db.Enum('faculty', 'hod', 'principal'))
    user = db.relationship('User', backref='staff_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'department': self.department,
            'designation': self.designation
        }


class Coordinator(db.Model):
    __tablename__ = 'coordinator'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100))
    email = db.Column(db.String(100), unique=True)
    user = db.relationship('User', backref='coordinator_profile')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'email': self.email
        }


class Grievance(db.Model):
    __tablename__ = 'grievances'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    title = db.Column(db.String(255))
    description = db.Column(db.Text)
    category = db.Column(db.String(50))
    priority = db.Column(db.Enum('High', 'Normal'), default='Normal')
    status = db.Column(db.Enum('Submitted', 'Assigned', 'In Progress', 'Resolved', 'Rejected'), default='Submitted')
    assigned_to = db.Column(db.Integer, db.ForeignKey('staff.id'))
    ai_urgency_score = db.Column(db.Float, default=0.0)
    ai_summary = db.Column(db.Text)
    is_duplicate = db.Column(db.Boolean, default=False)
    duplicate_of = db.Column(db.Integer, db.ForeignKey('grievances.id'), nullable=True)
    faculty_remarks = db.Column(db.Text)
    hod_remarks = db.Column(db.Text)
    resolved_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = db.relationship('Student', backref='grievances')
    assigned_staff = db.relationship('Staff', foreign_keys=[assigned_to], backref='assigned_grievances')

    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'student_name': self.student.name if self.student else None,
            'student_dept': self.student.department if self.student else None,
            'student_register': self.student.register_number if self.student else None,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'priority': self.priority,
            'status': self.status,
            'assigned_to': self.assigned_to,
            'assigned_staff_name': self.assigned_staff.name if self.assigned_staff else None,
            'ai_urgency_score': self.ai_urgency_score,
            'ai_summary': self.ai_summary,
            'is_duplicate': self.is_duplicate,
            'duplicate_of': self.duplicate_of,
            'faculty_remarks': self.faculty_remarks,
            'hod_remarks': self.hod_remarks,
            'resolved_at': self.resolved_at.isoformat() if self.resolved_at else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class Notification(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.Text)
    grievance_id = db.Column(db.Integer, db.ForeignKey('grievances.id'), nullable=True)
    notification_type = db.Column(db.String(50))
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'message': self.message,
            'grievance_id': self.grievance_id,
            'notification_type': self.notification_type,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat()
        }
