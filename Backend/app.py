from flask import Flask
from flask_cors import CORS

from routes.user_routes import user_bp
from routes.group_routes import group_bp
from routes.expense_routes import expense_bp

app = Flask(__name__)

CORS(app)

app.register_blueprint(user_bp)
app.register_blueprint(group_bp)
app.register_blueprint(expense_bp)

if __name__ == "__main__":
    app.run(host="localhost", port=5000, debug=True)