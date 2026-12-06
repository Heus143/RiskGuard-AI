
import sqlite3

from sqlalchemy import text

from app.database import Base, engine
from app import models


SQLITE_DATABASE = "riskguard.db"

TABLES = [
    "users",
    "risks",
    "controls",
    "audit_logs",
]


def migrate():
    print("Starting SQLite to PostgreSQL migration...")

    # Create PostgreSQL tables from existing models
    Base.metadata.create_all(bind=engine)

    source = sqlite3.connect(SQLITE_DATABASE)
    source.row_factory = sqlite3.Row

    try:
        with engine.begin() as target:
            # Stop if target already contains data
            for table in TABLES:
                count = target.execute(
                    text(f"SELECT COUNT(*) FROM {table}")
                ).scalar_one()

                if count > 0:
                    raise RuntimeError(
                        f"Target table '{table}' is not empty. "
                        "Migration stopped to prevent duplicates."
                    )

            # Preserve records and primary keys
            for table in TABLES:
                rows = source.execute(
                    f'SELECT * FROM "{table}" ORDER BY id'
                ).fetchall()

                if not rows:
                    print(f"{table}: 0 records")
                    continue

                columns = rows[0].keys()

                column_sql = ", ".join(
                    f'"{column}"' for column in columns
                )

                placeholders = ", ".join(
                    f":{column}" for column in columns
                )

                insert_sql = text(
                    f'INSERT INTO "{table}" '
                    f"({column_sql}) VALUES ({placeholders})"
                )

                for row in rows:
                    target.execute(
                        insert_sql,
                        dict(row),
                    )

                print(f"{table}: {len(rows)} records migrated")

            # Reset PostgreSQL auto-increment sequences
            for table in TABLES:
                target.execute(
                    text(
                        f"""
                        SELECT setval(
                            pg_get_serial_sequence(
                                '{table}', 'id'
                            ),
                            COALESCE(
                                (SELECT MAX(id) FROM {table}),
                                1
                            ),
                            EXISTS (
                                SELECT 1 FROM {table}
                            )
                        )
                        """
                    )
                )

        print("\nMigration completed successfully.")

    finally:
        source.close()


if __name__ == "__main__":
    migrate()
