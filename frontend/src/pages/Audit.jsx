
import { useEffect, useState } from "react";

import api from "../api";


export default function Audit() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);


  // ==============================
  // LOAD AUDIT LOGS
  // ==============================

  useEffect(() => {
    let isMounted = true;

    const loadAuditLogs = async () => {
      try {
        const response = await api.get("/audit-logs");

        if (isMounted) {
          setItems(
            Array.isArray(response.data)
              ? response.data
              : []
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
            "Unable to load audit logs."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAuditLogs();

    return () => {
      isMounted = false;
    };
  }, []);


  // ==============================
  // FORMAT TIMESTAMP
  // ==============================

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "N/A";

    const normalizedTimestamp =
      typeof timestamp === "string" &&
      !timestamp.endsWith("Z") &&
      !/[+-]\d{2}:\d{2}$/.test(timestamp)
        ? `${timestamp}Z`
        : timestamp;

    const date = new Date(normalizedTimestamp);

    if (Number.isNaN(date.getTime())) {
      return "Invalid date";
    }

    return date.toLocaleString();
  };


  return (
    <>

      {/* PAGE HEADING */}
      <div className="page-heading">

        <div>
          <h1>Audit Logs</h1>

          <p>
            Review recorded user and system activities.
          </p>
        </div>

      </div>


      {/* ERROR MESSAGE */}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}


      {/* AUDIT TABLE */}
      <section className="panel table-panel">

        <div className="table-scroll">

          <table>

            <thead>
              <tr>
                <th>Timestamp (Local)</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
              </tr>
            </thead>


            <tbody>

              {!loading && items.map((item) => (

                <tr key={item.id}>

                  <td>
                    {formatTimestamp(item.created_at)}
                  </td>

                  <td>
                    {item.user_email || "System"}
                  </td>

                  <td>
                    <span className="severity medium">
                      {item.action}
                    </span>
                  </td>

                  <td>
                    {item.entity_type || "-"}{" "}
                    {item.entity_id ?? ""}
                  </td>

                  <td>
                    {item.details || "-"}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>


          {/* LOADING */}
          {loading && (
            <div className="loading">
              Loading audit logs...
            </div>
          )}


          {/* EMPTY STATE */}
          {!loading && items.length === 0 && !error && (
            <div className="empty">
              No activity recorded yet.
            </div>
          )}

        </div>

      </section>

    </>
  );
}
