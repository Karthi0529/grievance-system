from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Student, Staff, Grievance, Notification
from ai_service import analyze_grievance
from datetime import datetime

grievances_bp = Blueprint('grievances', __name__)


def send_notification(user_id, message, grievance_id=None, notif_type='general'):
    notif = Notification(
        user_id=user_id,
        message=message,
        grievance_id=grievance_id,
        notification_type=notif_type
    )
    db.session.add(notif)


def get_hod_for_dept(department):
    """Get HOD staff record for a department."""
    hod_staff = Staff.query.filter_by(department=department, designation='hod').first()
    return hod_staff


@grievances_bp.route('/', methods=['POST'])
@jwt_required()
def submit_grievance():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != 'student':
        return jsonify({'error': 'Only students can submit grievances'}), 403

    student = Student.query.filter_by(user_id=user_id).first()
    if not student:
        return jsonify({'error': 'Student profile not found'}), 404

    data = request.get_json()
    title = data.get('title', '')
    description = data.get('description', '')
    category = data.get('category', 'Others')

    # Get existing grievances for duplicate detection (same dept, last 30 days)
    from datetime import timedelta
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    existing = Grievance.query.join(Student).filter(
        Student.department == student.department,
        Grievance.created_at >= thirty_days_ago,
        Grievance.is_duplicate == False
    ).all()

    existing_data = [{'id': g.id, 'title': g.title, 'description': g.description}
                     for g in existing]

    # AI Analysis
    ai_result = analyze_grievance(title, description, category, existing_data)

    grievance = Grievance(
        student_id=student.id,
        title=title,
        description=description,
        category=category,
        priority=ai_result['priority'],
        ai_urgency_score=ai_result['ai_urgency_score'],
        ai_summary=ai_result['ai_summary'],
        is_duplicate=ai_result['is_duplicate'],
        duplicate_of=ai_result['duplicate_of']
    )
    db.session.add(grievance)
    db.session.flush()

    # Notify HOD
    hod = get_hod_for_dept(student.department)
    if hod:
        send_notification(
            hod.user_id,
            f"New grievance submitted by {student.name} ({student.register_number}): '{title}' - Priority: {ai_result['priority']}",
            grievance.id,
            'new_grievance'
        )

    db.session.commit()

    response = {
        'message': 'Grievance submitted successfully',
        'grievance': grievance.to_dict(),
        'ai_analysis': {
            'priority': ai_result['priority'],
            'urgency_score': ai_result['ai_urgency_score'],
            'reasoning': ai_result['ai_reasoning'],
            'is_duplicate': ai_result['is_duplicate'],
            'duplicate_of': ai_result['duplicate_of'],
            'similarity_score': ai_result['similarity_score']
        }
    }
    return jsonify(response), 201


@grievances_bp.route('/', methods=['GET'])
@jwt_required()
def get_grievances():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status_filter = request.args.get('status')
    priority_filter = request.args.get('priority')
    dept_filter = request.args.get('department')

    query = Grievance.query

    if user.role == 'student':
        student = Student.query.filter_by(user_id=user_id).first()
        query = query.filter_by(student_id=student.id)

    elif user.role in ('faculty', 'hod', 'principal'):
        staff = Staff.query.filter_by(user_id=user_id).first()
        if user.role == 'faculty':
            query = query.filter_by(assigned_to=staff.id)
        elif user.role == 'hod':
            query = query.join(Student).filter(Student.department == staff.department)
        # principal sees all

    # coordinator sees all

    if status_filter:
        query = query.filter(Grievance.status == status_filter)
    if priority_filter:
        query = query.filter(Grievance.priority == priority_filter)
    if dept_filter and user.role in ('coordinator', 'principal', 'admin'):
        query = query.join(Student).filter(Student.department == dept_filter)

    query = query.order_by(Grievance.created_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'grievances': [g.to_dict() for g in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page
    }), 200


@grievances_bp.route('/<int:gid>', methods=['GET'])
@jwt_required()
def get_grievance(gid):
    grievance = Grievance.query.get_or_404(gid)
    return jsonify(grievance.to_dict()), 200


@grievances_bp.route('/<int:gid>/assign', methods=['PUT'])
@jwt_required()
def assign_grievance(gid):
    """HOD assigns grievance to a faculty."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role not in ('hod', 'coordinator', 'admin'):
        return jsonify({'error': 'Unauthorized'}), 403

    grievance = Grievance.query.get_or_404(gid)
    data = request.get_json()
    faculty_id = data.get('faculty_id')  # staff.id
    hod_remarks = data.get('remarks', '')

    faculty = Staff.query.get(faculty_id)
    if not faculty:
        return jsonify({'error': 'Faculty not found'}), 404

    grievance.assigned_to = faculty_id
    grievance.status = 'Assigned'
    if hod_remarks:
        grievance.hod_remarks = hod_remarks

    # Notify faculty
    send_notification(
        faculty.user_id,
        f"Grievance #{gid} '{grievance.title}' has been assigned to you. Priority: {grievance.priority}",
        gid,
        'assigned'
    )

    # Notify student
    student_user_id = grievance.student.user_id
    send_notification(
        student_user_id,
        f"Your grievance '{grievance.title}' has been assigned to {faculty.name} for resolution.",
        gid,
        'status_update'
    )

    db.session.commit()
    return jsonify({'message': 'Grievance assigned successfully', 'grievance': grievance.to_dict()}), 200


@grievances_bp.route('/<int:gid>/update', methods=['PUT'])
@jwt_required()
def update_grievance(gid):
    """Faculty updates status / adds remarks."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role not in ('faculty', 'hod', 'coordinator', 'admin'):
        return jsonify({'error': 'Unauthorized'}), 403

    grievance = Grievance.query.get_or_404(gid)
    data = request.get_json()

    new_status = data.get('status')
    remarks = data.get('remarks', '')

    if new_status:
        grievance.status = new_status
        if new_status == 'Resolved':
            grievance.resolved_at = datetime.utcnow()

    if remarks and user.role == 'faculty':
        grievance.faculty_remarks = remarks
    elif remarks and user.role == 'hod':
        grievance.hod_remarks = remarks

    # Notify student
    send_notification(
        grievance.student.user_id,
        f"Your grievance '{grievance.title}' status updated to: {new_status}. {remarks}",
        gid,
        'status_update'
    )

    # Notify HOD on resolution
    if new_status == 'Resolved':
        hod = get_hod_for_dept(grievance.student.department)
        if hod:
            staff = Staff.query.filter_by(user_id=user_id).first()
            send_notification(
                hod.user_id,
                f"Grievance #{gid} '{grievance.title}' has been resolved by {staff.name if staff else 'faculty'}.",
                gid,
                'resolved'
            )

    db.session.commit()
    return jsonify({'message': 'Grievance updated', 'grievance': grievance.to_dict()}), 200


@grievances_bp.route('/department/<dept>/faculty', methods=['GET'])
@jwt_required()
def get_dept_faculty(dept):
    """Get faculty list for a department (for HOD to assign)."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role not in ('hod', 'coordinator', 'admin'):
        return jsonify({'error': 'Unauthorized'}), 403

    faculty_list = Staff.query.filter_by(department=dept, designation='faculty').all()
    return jsonify({'faculty': [f.to_dict() for f in faculty_list]}), 200


@grievances_bp.route('/stats/department', methods=['GET'])
@jwt_required()
def dept_stats():
    """Department-wise grievance stats for coordinator/principal."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role not in ('coordinator', 'principal', 'hod', 'admin'):
        return jsonify({'error': 'Unauthorized'}), 403

    from sqlalchemy import func
    stats = db.session.query(
        Student.department,
        Grievance.status,
        func.count(Grievance.id).label('count')
    ).join(Grievance, Student.id == Grievance.student_id)\
     .group_by(Student.department, Grievance.status).all()

    result = {}
    for dept, status, count in stats:
        if dept not in result:
            result[dept] = {'Submitted': 0, 'Assigned': 0, 'In Progress': 0, 'Resolved': 0, 'Rejected': 0, 'total': 0}
        result[dept][status] = count
        result[dept]['total'] += count

    return jsonify({'stats': result}), 200
