from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Student, Staff, Grievance, Notification
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/summary', methods=['GET'])
@jwt_required()
def dashboard_summary():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role == 'student':
        student = Student.query.filter_by(user_id=user_id).first()
        total = Grievance.query.filter_by(student_id=student.id).count()
        submitted = Grievance.query.filter_by(student_id=student.id, status='Submitted').count()
        assigned = Grievance.query.filter_by(student_id=student.id, status='Assigned').count()
        resolved = Grievance.query.filter_by(student_id=student.id, status='Resolved').count()
        return jsonify({
            'total': total, 'submitted': submitted,
            'assigned': assigned, 'resolved': resolved
        })

    elif user.role == 'faculty':
        staff = Staff.query.filter_by(user_id=user_id).first()
        total = Grievance.query.filter_by(assigned_to=staff.id).count()
        pending = Grievance.query.filter_by(assigned_to=staff.id, status='Assigned').count()
        in_progress = Grievance.query.filter_by(assigned_to=staff.id, status='In Progress').count()
        resolved = Grievance.query.filter_by(assigned_to=staff.id, status='Resolved').count()
        high_priority = Grievance.query.filter_by(assigned_to=staff.id, priority='High').count()
        return jsonify({
            'total': total, 'pending': pending,
            'in_progress': in_progress, 'resolved': resolved,
            'high_priority': high_priority
        })

    elif user.role == 'hod':
        staff = Staff.query.filter_by(user_id=user_id).first()
        dept = staff.department
        base = Grievance.query.join(Student).filter(Student.department == dept)
        total = base.count()
        unassigned = base.filter(Grievance.status == 'Submitted').count()
        assigned = base.filter(Grievance.status == 'Assigned').count()
        resolved = base.filter(Grievance.status == 'Resolved').count()
        high_priority = base.filter(Grievance.priority == 'High').count()

        # Faculty wise stats
        faculty_stats = db.session.query(
            Staff.name, Staff.id,
            func.count(Grievance.id).label('total'),
            func.sum(func.IF(Grievance.status == 'Resolved', 1, 0)).label('resolved')
        ).outerjoin(Grievance, Staff.id == Grievance.assigned_to)\
         .filter(Staff.department == dept, Staff.designation == 'faculty')\
         .group_by(Staff.id, Staff.name).all()

        return jsonify({
            'department': dept,
            'total': total, 'unassigned': unassigned,
            'assigned': assigned, 'resolved': resolved,
            'high_priority': high_priority,
            'faculty_stats': [
                {'name': s.name, 'id': s.id, 'total': s.total or 0, 'resolved': int(s.resolved or 0)}
                for s in faculty_stats
            ]
        })

    elif user.role in ('coordinator', 'principal', 'admin'):
        total = Grievance.query.count()
        submitted = Grievance.query.filter_by(status='Submitted').count()
        assigned = Grievance.query.filter_by(status='Assigned').count()
        resolved = Grievance.query.filter_by(status='Resolved').count()
        high_priority = Grievance.query.filter_by(priority='High').count()
        duplicates = Grievance.query.filter_by(is_duplicate=True).count()

        dept_stats = db.session.query(
            Student.department,
            func.count(Grievance.id).label('total'),
            func.sum(func.IF(Grievance.status == 'Resolved', 1, 0)).label('resolved'),
            func.sum(func.IF(Grievance.status == 'Submitted', 1, 0)).label('pending')
        ).join(Grievance, Student.id == Grievance.student_id)\
         .group_by(Student.department).all()

        return jsonify({
            'total': total, 'submitted': submitted,
            'assigned': assigned, 'resolved': resolved,
            'high_priority': high_priority, 'duplicates': duplicates,
            'dept_stats': [
                {
                    'department': s.department,
                    'total': s.total,
                    'resolved': int(s.resolved or 0),
                    'pending': int(s.pending or 0)
                }
                for s in dept_stats
            ]
        })

    return jsonify({'error': 'Unknown role'}), 400
