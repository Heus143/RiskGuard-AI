
import { useState } from "react";

import {
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

import api from "../api";


export default function Reports() {
  const [downloading, setDownloading] = useState(null);
  const [error, setError] = useState("");


  // ==============================
  // DOWNLOAD REPORT
  // ==============================

  async function download(path, name, type) {
    if (downloading !== null) return;

    setDownloading(type);
    setError("");

    try {
      const response = await api.get(path, {
        responseType: "blob",
      });

      const blobUrl = URL.createObjectURL(response.data);

      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = name;

      document.body.appendChild(link);
      link.click();
      link.remove();

      // Allow the browser to start the download
      window.setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 1000);

    } catch (err) {
      setError(
        "Report download failed. Please try again."
      );
    } finally {
      setDownloading(null);
    }
  }


  return (
    <>

      {/* PAGE HEADING */}
      <div className="page-heading">

        <div>
          <h1>Reports</h1>

          <p>
            Export risk information for review and documentation.
          </p>
        </div>

      </div>


      {/* ERROR MESSAGE */}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}


      {/* REPORT CARDS */}
      <div className="report-grid">


        {/* CSV REPORT */}
        <section className="panel report-card">

          <div className="report-icon green">
            <FileSpreadsheet />
          </div>

          <h3>Risk Register CSV</h3>

          <p>
            Download risk records, scores, severity, owners
            and mitigation plans as a spreadsheet-compatible CSV.
          </p>

          <button
            type="button"
            className="primary"
            disabled={downloading !== null}
            onClick={() =>
              download(
                "/reports/risks.csv",
                "risk-register.csv",
                "csv"
              )
            }
          >
            <Download size={16} />

            {downloading === "csv"
              ? "Downloading..."
              : "Download CSV"}
          </button>

        </section>


        {/* PDF REPORT */}
        <section className="panel report-card">

          <div className="report-icon red">
            <FileText />
          </div>

          <h3>Risk Assessment PDF</h3>

          <p>
            Generate a printable summary of recorded risks
            and their current severity.
          </p>

          <button
            type="button"
            className="primary"
            disabled={downloading !== null}
            onClick={() =>
              download(
                "/reports/risks.pdf",
                "risk-assessment-report.pdf",
                "pdf"
              )
            }
          >
            <Download size={16} />

            {downloading === "pdf"
              ? "Downloading..."
              : "Download PDF"}
          </button>

        </section>

      </div>

    </>
  );
}
