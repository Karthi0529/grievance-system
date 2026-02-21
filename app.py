from flask import Flask
from flask_cors import CORS
from config import Config
from extensions import db, jwt
from routes.auth import auth_bp
from routes.grievances import grievances_bp
from routes.users import users_bp
from routes.notifications import notifications_bp
from routes.dashboard import dashboard_bp

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, supports_credentials=True)
db.init_app(app)
jwt.init_app(app)

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(grievances_bp, url_prefix='/api/grievances')
app.register_blueprint(users_bp, url_prefix='/api/users')
app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
