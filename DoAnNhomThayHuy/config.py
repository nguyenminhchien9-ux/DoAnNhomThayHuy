import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Application configuration"""
    
    # Flask
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    FLASK_DEBUG = FLASK_ENV == 'development'
    DEBUG = FLASK_DEBUG
    FLASK_PORT = int(os.getenv('FLASK_PORT', 3001))
    
    # Backend Node.js
    NODEJS_BACKEND_URL = os.getenv('NODEJS_BACKEND_URL', 'http://localhost:5000')
    BACKEND_TIMEOUT = int(os.getenv('BACKEND_TIMEOUT', 5))
    
    # SQL Server (HUMAN database)
    SQL_SERVER_CONFIG = {
        'user': os.getenv('SQL_USER', 'sa'),
        'password': os.getenv('SQL_PASSWORD', '123456'),
        'server': os.getenv('SQL_SERVER', 'localhost'),
        'database': os.getenv('SQL_DATABASE', 'HUMAN'),
        'options': {
            'encrypt': os.getenv('SQL_ENCRYPT', 'false').lower() == 'true',
            'trustServerCertificate': True
        }
    }
    
    # MySQL (Payroll database)
    MYSQL_CONFIG = {
        'host': os.getenv('MYSQL_HOST', 'localhost'),
        'user': os.getenv('MYSQL_USER', 'root'),
        'password': os.getenv('MYSQL_PASSWORD', '12345678'),
        'database': os.getenv('MYSQL_DATABASE', 'ppayroll')
    }
    
    # Sample data (fallback)
    SAMPLE_EMPLOYEES = [
        {'id': 1, 'name': 'Nguyễn Văn A', 'email': 'nguyenvana@company.com', 'position': 'Manager', 'department': 'IT', 'created_at': '2024-01-15'},
        {'id': 2, 'name': 'Trần Thị B', 'email': 'tranthib@company.com', 'position': 'Developer', 'department': 'IT', 'created_at': '2024-02-20'},
        {'id': 3, 'name': 'Lê Văn C', 'email': 'levanc@company.com', 'position': 'Designer', 'department': 'Design', 'created_at': '2024-03-10'},
    ]
    
    SAMPLE_PAYROLL = [
        {'id': 1, 'employee_id': 1, 'employee_name': 'Nguyễn Văn A', 'salary': 15000000, 'bonus': 2000000, 'deduction': 750000, 'tax': 1500000, 'net_salary': 14750000, 'payment_date': '2024-01-31'},
        {'id': 2, 'employee_id': 2, 'employee_name': 'Trần Thị B', 'salary': 12000000, 'bonus': 1500000, 'deduction': 600000, 'tax': 1200000, 'net_salary': 11700000, 'payment_date': '2024-01-31'},
    ]

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    TESTING = False

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False

class TestingConfig(Config):
    """Testing configuration"""
    DEBUG = True
    TESTING = True

# Select config based on environment
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}

def get_config(env=None):
    """Get configuration object"""
    if env is None:
        env = os.getenv('FLASK_ENV', 'development')
    return config.get(env, config['default'])
