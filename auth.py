from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from extensions import db
from models import User, Student, Staff, Coordinator

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    role = data.get('role')

    if not role:
        return jsonify({'error': 'Role is required'}), 400

    # Check if username/email exists
    if User.query.filter_by(username=data.get('username')).first():
        return jsonify({'error': 'Username already exists'}), 409
    if data.get('email') and User.query.filter_by(email=data.get('email')).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(
        username=data.get('username') or data.get('email'),
        email=data.get('email'),
        role=role
    )
    user.set_password(data.get('password'))
    db.session.add(user)
    db.session.flush()

    if role == 'student':
        student = Student(
            user_id=user.id,
            register_number=data.get('register_number'),
            name=data.get('name'),
            department=data.get('department'),
            year=data.get('year'),
            section=data.get('section')
        )
        db.session.add(student)

    elif role in ('faculty', 'hod', 'principal'):
        staff = Staff(
            user_id=user.id,
            name=data.get('name'),
            department=data.get('department'),
            designation=role if role != 'hod' else 'hod'
        )
        db.session.add(staff)

    elif role == 'coordinator':
        coord = Coordinator(
            user_id=user.id,
            name=data.get('name'),
            email=data.get('email')
        )
        db.session.add(coord)

    db.session.commit()
    return jsonify({'message': 'Registration successful', 'user_id': user.id}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    identifier = data.get('username') or data.get('email')
    password = data.get('password')

    user = User.query.filter(
        (User.username == identifier) | (User.email == identifier)
    ).first()

    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid credentials'}), 401

    if not user.is_active:
        return jsonify({'error': 'Account deactivated'}), 403

    # Get profile info
    profile = {}
    if user.role == 'student' and user.student_profile:
        profile = user.student_profile[0].to_dict()
    elif user.role in ('faculty', 'hod', 'principal') and user.staff_profile:
        profile = user.staff_profile[0].to_dict()
    elif user.role == 'coordinator' and user.coordinator_profile:
        profile = user.coordinator_profile[0].to_dict()

    token = create_access_token(identity=str(user.id))

    return jsonify({
        'token': token,
        'user': user.to_dict(),
        'profile': profile
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    profile = {}
    if user.role == 'student' and user.student_profile:
        profile = user.student_profile[0].to_dict()
    elif user.role in ('faculty', 'hod', 'principal') and user.staff_profile:
        profile = user.staff_profile[0].to_dict()
    elif user.role == 'coordinator' and user.coordinator_profile:
        profile = user.coordinator_profile[0].to_dict()

    return jsonify({'user': user.to_dict(), 'profile': profile}), 200
