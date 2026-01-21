import psycopg2
from psycopg2 import OperationalError

def test_conn(db_name, user, password, host, port):
    try:
        conn = psycopg2.connect(
            dbname=db_name,
            user=user,
            password=password,
            host=host,
            port=port
        )
        conn.close()
        print(f"SUCCESS: Connected to '{db_name}'")
        return True
    except OperationalError as e:
        print(f"FAILED: Could not connect to '{db_name}'")
        print(f"Error: {e}")
        return False

print("--- Testing Connection ---")
# 1. Test Target DB
if test_conn("privacy_project", "postgres", "root", "localhost", "5432"):
    print("Target database exists and is accessible.")
else:
    print("\n--- Testing 'postgres' Maintenance DB ---")
    # 2. Test Default DB (to see if creds are good)
    if test_conn("postgres", "postgres", "root", "localhost", "5432"):
        print("Credentials are correct, but 'privacy_project' database probably DOES NOT EXIST.")
        print("Please create the 'privacy_project' database in pgAdmin.")
    else:
        print("Credentials rejected or Server not reachable.")
