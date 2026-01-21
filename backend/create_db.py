import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def create_database():
    try:
        # Connect to 'postgres' db to create new db
        conn = psycopg2.connect(
            dbname="postgres",
            user="postgres",
            password="root",
            host="localhost",
            port="5432"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        
        cur = conn.cursor()
        # Check if exists
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'privacy_project'")
        exists = cur.fetchone()
        
        if not exists:
            print("Creating database 'privacy_project'...")
            cur.execute("CREATE DATABASE privacy_project")
            print("Database created successfully!")
        else:
            print("Database 'privacy_project' already exists.")
            
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Failed to create database: {e}")

if __name__ == "__main__":
    create_database()
