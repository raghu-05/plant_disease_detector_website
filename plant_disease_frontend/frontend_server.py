from flask import Flask, render_template, redirect, url_for

app = Flask(__name__)

@app.route('/')
def home():
    """Renders the main user interface page for analysis."""
    return render_template('index.html')

@app.route('/map')
def map_view():
    """Renders the outbreak map page."""
    return render_template('map.html')

# ADD THIS NEW ROUTE
@app.route('/history')
def history_view():
    """Renders the diagnosis history page."""
    return render_template('history.html')

# --- ADD NEW ROUTES ---
@app.route('/login')
def login_page():
    return render_template('login.html')

@app.route('/register')
def register_page():
    return render_template('register.html')

# --- ADD NEW ROUTES ---
@app.route('/forgot-password')
def forgot_password_page():
    return render_template('forgot_password.html')

@app.route('/reset-password')
def reset_password_page():
    return render_template('reset_password.html')

@app.route('/about')
def about():
    return render_template('about.html')
# --- END NEW ---

if __name__ == '__main__':
    # Run on port 5000 to avoid conflict with the backend on port 8000
    app.run(debug=True, port=5000)