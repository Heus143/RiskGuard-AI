
import { useEffect, useState } from "react";

import {
  Plus,
  Trash2,
  Pencil,
  X,
} from "lucide-react";

import api from "../api";


const blank = {
  title: "",
  description: "",
  category: "Operational",
  likelihood: 3,
  impact: 3,
  owner: "",
  status: "Open",
  mitigation_plan: "",
};


export default function Risks() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ ...blank });

  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);


  // ==============================
  // LOAD RISKS
  // ==============================

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/risks");

      setItems(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load risks."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    load();
  }, []);


  // ==============================
  // FORM HANDLING
  // ==============================

  const change = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: ["likelihood", "impact"].includes(name)
        ? Number(value)
        : value,
    }));
  };


  const openCreateForm = () => {
    setEditing(null);
    setForm({ ...blank });
    setError("");
    setShow(true);
  };


  const closeForm = () => {
    if (saving) return;

    setShow(false);
    setEditing(null);
    setForm({ ...blank });
  };


  // ==============================
  // SAVE RISK
  // ==============================

  async function save(e) {
    e.preventDefault();

    if (saving) return;

    setError("");
    setSaving(true);

    try {
      if (editing !== null) {
        await api.put(`/risks/${editing}`, form);
      } else {
        await api.post("/risks", form);
      }

      setShow(false);
      setEditing(null);
      setForm({ ...blank });

      await load();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not save risk. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }


  // ==============================
  // EDIT RISK
  // ==============================

  function edit(risk) {
    setEditing(risk.id);

    setForm({
      title: risk.title || "",
      description: risk.description || "",
      category: risk.category || "Operational",
      likelihood: risk.likelihood || 3,
      impact: risk.impact || 3,
      owner: risk.owner || "",
      status: risk.status || "Open",
      mitigation_plan: risk.mitigation_plan || "",
    });

    setError("");
    setShow(true);
  }


  // ==============================
  // DELETE RISK
  // ==============================

  async function remove(id) {
    if (deleting !== null) return;

    if (!window.confirm("Delete this risk?")) {
      return;
    }

    setDeleting(id);
    setError("");

    try {
      await api.delete(`/risks/${id}`);

      await load();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Could not delete risk."
      );
    } finally {
      setDeleting(null);
    }
  }


  // ==============================
  // RENDER
  // ==============================

  return (
    <>

      {/* PAGE HEADING */}
      <div className="page-heading">

        <div>
          <h1>Risk Register</h1>

          <p>
            Identify, assess and manage business risks.
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={openCreateForm}
        >
          <Plus size={17} />
          Add risk
        </button>

      </div>


      {/* ERROR MESSAGE */}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}


      {/* RISK TABLE */}
      <section className="panel table-panel">

        <div className="table-scroll">

          <table>

            <thead>
              <tr>
                <th>Risk</th>
                <th>Category</th>
                <th>Likelihood</th>
                <th>Impact</th>
                <th>Score</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>


            <tbody>

              {!loading && items.map((risk) => (

                <tr key={risk.id}>

                  <td>
                    <b>{risk.title}</b>

                    <small className="cell-sub">
                      {risk.owner || "Unassigned"}
                    </small>
                  </td>

                  <td>{risk.category}</td>

                  <td>{risk.likelihood}</td>

                  <td>{risk.impact}</td>

                  <td>
                    <b>{risk.score}</b>
                  </td>

                  <td>
                    <span
                      className={`severity ${
                        (risk.level || "low").toLowerCase()
                      }`}
                    >
                      {risk.level || "Unknown"}
                    </span>
                  </td>

                  <td>{risk.status}</td>

                  <td>

                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => edit(risk)}
                      title="Edit"
                      disabled={deleting !== null}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => remove(risk.id)}
                      title="Delete"
                      disabled={deleting !== null}
                    >
                      <Trash2 size={16} />
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>


          {/* LOADING STATE */}
          {loading && (
            <div className="loading">
              Loading risks...
            </div>
          )}


          {/* EMPTY STATE */}
          {!loading && items.length === 0 && (
            <div className="empty">
              No risks yet. Add your first risk to get started.
            </div>
          )}

        </div>

      </section>


      {/* CREATE / EDIT MODAL */}
      {show && (

        <div className="modal-backdrop">

          <form
            className="modal"
            onSubmit={save}
          >

            {/* MODAL HEADER */}
            <div className="modal-head">

              <h2>
                {editing !== null ? "Edit risk" : "Create risk"}
              </h2>

              <button
                type="button"
                className="icon-btn"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close"
              >
                <X />
              </button>

            </div>


            {/* FORM FIELDS */}
            <div className="form-grid">

              <label>
                Risk title

                <input
                  name="title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={180}
                  value={form.title}
                  onChange={change}
                  placeholder="Enter risk title"
                />
              </label>


              <label>
                Category

                <select
                  name="category"
                  value={form.category}
                  onChange={change}
                >
                  <option>Operational</option>
                  <option>Financial</option>
                  <option>Technology</option>
                  <option>Compliance</option>
                  <option>Strategic</option>
                  <option>Data</option>
                </select>
              </label>


              <label>
                Likelihood (1–5)

                <select
                  name="likelihood"
                  value={form.likelihood}
                  onChange={change}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>


              <label>
                Impact (1–5)

                <select
                  name="impact"
                  value={form.impact}
                  onChange={change}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>


              <label>
                Owner

                <input
                  name="owner"
                  type="text"
                  maxLength={120}
                  value={form.owner}
                  onChange={change}
                  placeholder="Enter risk owner"
                />
              </label>


              <label>
                Status

                <select
                  name="status"
                  value={form.status}
                  onChange={change}
                >
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Mitigated</option>
                  <option>Accepted</option>
                  <option>Closed</option>
                </select>
              </label>


              <label className="wide">
                Description

                <textarea
                  name="description"
                  rows="2"
                  value={form.description}
                  onChange={change}
                  placeholder="Describe the identified risk"
                />
              </label>


              <label className="wide">
                Mitigation plan

                <textarea
                  name="mitigation_plan"
                  rows="2"
                  value={form.mitigation_plan}
                  onChange={change}
                  placeholder="Describe the mitigation strategy"
                />
              </label>

            </div>


            {/* MODAL ACTIONS */}
            <div className="modal-actions">

              <button
                type="button"
                className="secondary"
                onClick={closeForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editing !== null
                    ? "Update risk"
                    : "Save risk"}
              </button>

            </div>

          </form>

        </div>

      )}

    </>
  );
}
