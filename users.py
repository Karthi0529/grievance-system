from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Student, Staff, Coordinator

users_bp = Blueprint('users', __name__)


@users_bp.route('/faculty/<dept>', methods=['GET'])
@jwt_required()
def get_faculty_by_dept(dept):
    faculty = Staff.query.filter_by(department=dept, designation='faculty').all()
    return jsonify({'faculty': [f.to_dict() for f in faculty]}), 200


@users_bp.route('/all', methods=['GET'])
@jwt_required()
def get_all_users():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role not in ('admin', 'coordinator', 'principal'):
        return jsonify({'error': 'Unauthorized'}), 403
    users = User.query.all()
    return jsonify({'users': [u.to_dict() for u in users]}), 200


@users_bp.route('/<int:uid>/toggle', methods=['PUT'])
@jwt_required()
def toggle_user(uid):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    target = User.query.get_or_404(uid)
    target.is_active = not target.is_active
    db.session.commit()
    return jsonify({'message': f"User {'activated' if target.is_active else 'deactivated'}"}), 200
