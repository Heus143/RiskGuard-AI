
import { useState } from "react";

import {
  UploadCloud,
  FileCheck2,
} from "lucide-react";

import api from "../api";


export default function DataQuality() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");


  // ==============================
  // FILE SELECTION
  // ==============================

  function handleFileChange(e) {
    const selectedFile = e.target.files?.[0] || null;

    setError("");
    setResult(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const isCsv =
      selectedFile.name.toLowerCase().endsWith(".csv") ||
      selectedFile.type === "text/csv";

    if (!isCsv) {
      setFile(null);
      e.target.value = "";
      setError("Please select a valid CSV file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setFile(null);
      e.target.value = "";
      setError("File size must not exceed 5 MB.");
      return;
    }

    setFile(selectedFile);
  }


  // ==============================
  // ANALYZE DATASET
  // ==============================

  async function analyze(e) {
    e.preventDefault();

    if (!file || busy) return;

    setBusy(true);
    setError("");
    setResult(null);

    const body = new FormData();
    body.append("file", file);

    try {
      const response = await api.post(
        "/data-quality/analyze",
        body
      );

      setResult(response.data);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Analysis failed. Please check your CSV file and try again."
      );
    } finally {
      setBusy(false);
    }
  }


  // ==============================
  // QUALITY SCORE
  // ==============================

  const qualityScore = Math.min(
    100,
    Math.max(
      0,
      Number(result?.quality_score) || 0
    )
  );


  return (
    <>

      {/* PAGE HEADING */}
      <div className="page-heading">

        <div>
          <h1>Data Quality Analyzer</h1>

          <p>
            Inspect CSV datasets for missing, duplicate and blank values.
          </p>
        </div>

      </div>


      {/* FILE UPLOAD */}
      <section className="panel upload-panel">

        <div className="upload-icon">
          <UploadCloud size={30} />
        </div>

        <h2>Upload a CSV dataset</h2>

        <p>
          Maximum file size: 5 MB. Your file is analyzed
          in memory and is not stored.
        </p>


        <form onSubmit={analyze}>

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={busy}
          />


          {file && (
            <p className="cell-sub">
              Selected file: {file.name}
              {" "}({(file.size / 1024).toFixed(2)} KB)
            </p>
          )}


          <button
            type="submit"
            className="primary"
            disabled={!file || busy}
          >
            {busy
              ? "Analyzing..."
              : "Analyze dataset"}
          </button>

        </form>


        {/* ERROR MESSAGE */}
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

      </section>


      {/* ANALYSIS RESULTS */}
      {result && (

        <section className="panel result-panel">

          {/* RESULT HEADER */}
          <div className="result-title">

            <FileCheck2 />

            <div>
              <h2>Analysis complete</h2>
              <p>{result.filename}</p>
            </div>

          </div>


          {/* STATISTICS */}
          <div className="stats-grid compact">

            <div className="stat-card">
              <span>Rows</span>
              <strong>{result.rows ?? 0}</strong>
            </div>

            <div className="stat-card">
              <span>Columns</span>
              <strong>{result.columns ?? 0}</strong>
            </div>

            <div className="stat-card">
              <span>Missing values</span>
              <strong>{result.missing_values ?? 0}</strong>
            </div>

            <div className="stat-card">
              <span>Duplicate rows</span>
              <strong>{result.duplicate_rows ?? 0}</strong>
            </div>

          </div>


          {/* QUALITY SCORE */}
          <h3>
            Data quality score: {qualityScore}%
          </h3>

          <div className="quality-track">
            <div
              style={{
                width: `${qualityScore}%`,
              }}
            />
          </div>


          {/* BLANK VALUES */}
          <h3>Blank values by column</h3>

          {Object.entries(
            result.blank_values_by_column || {}
          ).map(([key, value]) => (

            <div
              className="quality-row"
              key={key}
            >
              <span>{key}</span>
              <b>{value}</b>
            </div>

          ))}


          {Object.keys(
            result.blank_values_by_column || {}
          ).length === 0 && (
            <div className="empty">
              No blank values found.
            </div>
          )}

        </section>

      )}

    </>
  );
}
