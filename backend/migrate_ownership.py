"""One-time SQLite ownership migration for RiskGuard AI.

Run from the backend directory after stopping the API:
    python migrate_ownership.py

Back up riskguard.db before running this script.
"""

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "riskguard.db"


def main():
    if not DB_PATH.exists():
        raise SystemExit(f"Database not found: {DB_PATH}")

    connection = sqlite3.connect(DB_PATH)

    try:
        cursor = connection.cursor()

        cursor.execute("PRAGMA table_info(controls)")
        control_columns = {row[1] for row in cursor.fetchall()}

        if "created_by" not in control_columns:
            cursor.execute(
                "ALTER TABLE controls ADD COLUMN created_by "
                "INTEGER REFERENCES users(id)"
            )
            print("Added controls.created_by")
        else:
            print("controls.created_by already exists")

        cursor.execute("SELECT MIN(id) FROM users")
        first_user = cursor.fetchone()[0]

        if first_user is None:
            print("No users exist; ownership backfill skipped")
        else:
            # Assign owner to legacy risks that have no owner.
            cursor.execute(
                "UPDATE risks SET created_by = ? "
                "WHERE created_by IS NULL",
                (first_user,),
            )

            # Linked controls inherit their linked risk's owner.
            cursor.execute(
                """
                UPDATE controls
                SET created_by = (
                    SELECT risks.created_by
                    FROM risks
                    WHERE risks.id = controls.risk_id
                )
                WHERE created_by IS NULL
                  AND risk_id IS NOT NULL
                """
            )

            # Assign remaining unlinked legacy controls to first account.
            cursor.execute(
                "UPDATE controls SET created_by = ? "
                "WHERE created_by IS NULL",
                (first_user,),
            )

        connection.commit()
        print("Ownership migration completed.")

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    main()