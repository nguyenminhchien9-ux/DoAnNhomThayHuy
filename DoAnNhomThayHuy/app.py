from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from config import get_config

# Load configuration
cfg = get_config()

# Create Flask app with explicit instance path to avoid pkgutil issue
app = Flask(__name__, instance_path=__file__)
CORS(app)

# Backend Node.js configuration
NODEJS_BACKEND_URL = cfg.NODEJS_BACKEND_URL
BACKEND_TIMEOUT = cfg.BACKEND_TIMEOUT

# Mock Data
MOCK_DASHBOARD = {
    'totalEmployees': 45,
    'totalPayroll': 95000000,
    'avgSalary': 2111111,
    'newEmployees': 3
}

MOCK_EMPLOYEES = {
    'success': True,
    'data': cfg.SAMPLE_EMPLOYEES,
    'total': len(cfg.SAMPLE_EMPLOYEES)
}

MOCK_PAYROLL = {
    'success': True,
    'data': cfg.SAMPLE_PAYROLL,
    'total': len(cfg.SAMPLE_PAYROLL)
}

MOCK_REPORTS = {
    'success': True,
    'data': {
        'employees': {'total_employees': 45, 'new_employees': 3},
        'payroll': {'total_records': 12, 'total_salary': 180000000, 'total_bonus': 24000000, 'avg_net_salary': 13500000}
    }
}

# ===== Middleware Routes =====

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    """Proxy dashboard data from Node.js backend"""
    try:
        response = requests.get(f'{NODEJS_BACKEND_URL}/api/dashboard', timeout=BACKEND_TIMEOUT)
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}, returning mock data")
        return jsonify(MOCK_DASHBOARD), 200

@app.route('/api/employees', methods=['GET'])
def get_employees():
    """Get employees with optional filtering"""
    try:
        response = requests.get(f'{NODEJS_BACKEND_URL}/api/employees', timeout=BACKEND_TIMEOUT)
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}, returning mock data")
        return jsonify(MOCK_EMPLOYEES), 200

@app.route('/api/employees/<int:employee_id>', methods=['GET'])
def get_employee(employee_id):
    """Get single employee by ID"""
    try:
        response = requests.get(f'{NODEJS_BACKEND_URL}/api/employees/{employee_id}', timeout=BACKEND_TIMEOUT)
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}, returning mock data")
        emp = next((e for e in cfg.SAMPLE_EMPLOYEES if e['id'] == employee_id), None)
        if emp:
            return jsonify({'success': True, 'data': emp}), 200
        return jsonify({'error': 'Employee not found'}), 404

@app.route('/api/payroll', methods=['GET'])
def get_payroll():
    """Get payroll data"""
    try:
        response = requests.get(f'{NODEJS_BACKEND_URL}/api/payroll', timeout=BACKEND_TIMEOUT)
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}, returning mock data")
        return jsonify(MOCK_PAYROLL), 200

@app.route('/api/payroll/<int:employee_id>', methods=['GET'])
def get_payroll_by_employee(employee_id):
    """Get payroll by employee ID"""
    try:
        response = requests.get(f'{NODEJS_BACKEND_URL}/api/payroll/{employee_id}', timeout=BACKEND_TIMEOUT)
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}, returning mock data")
        payroll = [p for p in cfg.SAMPLE_PAYROLL if p['employee_id'] == employee_id]
        return jsonify({'success': True, 'data': payroll}), 200

@app.route('/api/payroll/calculate', methods=['POST'])
def calculate_payroll():
    """Calculate payroll with business logic"""
    try:
        data = request.get_json()
        
        # Add Python-based calculations or validations here
        if 'employee_id' not in data:
            return jsonify({'error': 'employee_id is required'}), 400
        
        # Forward to Node.js backend
        response = requests.post(
            f'{NODEJS_BACKEND_URL}/api/payroll/calculate',
            json=data,
            timeout=BACKEND_TIMEOUT
        )
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}")
        salary = data.get('salary', 0)
        bonus = data.get('bonus', 0)
        deduction = salary * 0.05
        tax = salary * 0.1
        net_salary = salary + bonus - deduction - tax
        
        return jsonify({
            'success': True,
            'calculation': {
                'employee_id': data.get('employee_id'),
                'salary': salary,
                'bonus': bonus,
                'deduction': deduction,
                'tax': tax,
                'net_salary': net_salary
            }
        }), 200

@app.route('/api/reports', methods=['GET'])
def get_reports():
    """Generate or retrieve reports"""
    try:
        response = requests.get(f'{NODEJS_BACKEND_URL}/api/reports', timeout=BACKEND_TIMEOUT)
        return jsonify(response.json()), response.status_code
    except Exception as err:
        print(f"Backend error: {err}, returning mock data")
        return jsonify(MOCK_REPORTS), 200

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Python Middleware',
        'backend_url': NODEJS_BACKEND_URL,
        'environment': cfg.FLASK_ENV
    }), 200

# ===== Error Handlers =====

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=cfg.FLASK_DEBUG, port=cfg.FLASK_PORT)
