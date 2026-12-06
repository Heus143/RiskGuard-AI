
import { useEffect, useState } from "react";

import {
  Plus,
  Trash2,
  X,
} from "lucide-react";

import api from "../api";


const blank = {
  name: "",
  description: "",
  control_type: "Preventive",
  owner: "",
  status: "Planned",
  effectiveness: "Not Assessed",
  risk_id: null,
};


export default function Controls() {
  const [items, setItems] = useState([]);
  const [risks, setRisks] = useState([]);
  const [form, setForm] = useState({ ...blank });

  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [deleting, setDeleting] = useState(null);


  // ==============================
  // LOAD CONTROLS
  // ==============================

  const load = async () => {
    setLoading(true);

    try {
      const response = await api.get("/controls");

      setItems(
        Array.isArray(response.data) ? response.data : []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load controls."
      );
    } finally {
      setLoading(false);
    }
  };


  // ==============================
  // LOAD LINKED RISKS
  // ==============================

  const loadRisks = async () => {
    try {
      const response = await api.get("/risks");

      setRisks(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Unable to load risks:", err);
    }
  };


  useEffect(() => {
    load();
    loadRisks();
  }, []);


  // ==============================
  // FORM HANDLING
  // ==============================

  const openForm = () => {
    setForm({ ...blank });
    setError("");
    setShow(true);
  };


  const closeForm = () => {
    if (saving) return;

    setShow(false);
    setForm({ ...blank });
  };


  const change = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "risk_id"
          ? value
            ? Number(value)
            : null
          : value,
    }));
  };


  // ==============================
  // CREATE CONTROL
  // ==============================

  async function save(e) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    try {
      await api.post("/controls", form);

      setShow(false);
      setForm({ ...blank });

      await load();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to save control."
      );
    } finally {
      setSaving(false);
    }
  }


  // ==============================
  // UPDATE CONTROL
  // ==============================

  async function update(control, key, value) {
    if (updating !== null) return;

    setUpdating(control.id);
    setError("");

    const updatedControl = {
      name: control.name,
      description: control.description,
      control_type: control.control_type,
      owner: control.owner,
      status:
        key === "status"
          ? value
          : control.status,
      effectiveness:
        key === "effectiveness"
          ? value
          : control.effectiveness,
      risk_id: control.risk_id,
    };

    try {
      await api.put(
        `/controls/${control.id}`,
        updatedControl
      );

      setItems((previous) =>
        previous.map((item) =>
          item.id === control.id
            ? { ...item, ...updatedControl }
            : item
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update control."
      );
    } finally {
      setUpdating(null);
    }
  }


  // ==============================
  // DELETE CONTROL
  // ==============================

  async function remove(id) {
    if (deleting !== null) return;

    if (!window.confirm("Delete this control?")) {
      return;
    }

    setDeleting(id);
    setError("");

    try {
      await api.delete(`/controls/${id}`);

      setItems((previous) =>
        previous.filter((item) => item.id !== id)
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete control."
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
          <h1>Internal Controls</h1>

          <p>
            Track preventive and detective controls linked to business risks.
          </p>
        </div>

        <button
          type="button"
          className="primary"
          onClick={openForm}
        >
          <Plus size={17} />
          Add control
        </button>

      </div>


      {/* ERROR MESSAGE */}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}


      {/* CONTROL CARDS */}
      {loading ? (
        <div className="panel loading">
          Loading controls...
        </div>
      ) : (

        <div className="control-grid">

          {items.map((control) => (

            <section
              className="panel control-card"
              key={control.id}
            >

              <div className="control-top">

                <span className="control-type">
                  {control.control_type}
                </span>

                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => remove(control.id)}
                  disabled={
                    deleting !== null ||
                    updating !== null
                  }
                  title="Delete control"
                >
                  <Trash2 size={16} />
                </button>

              </div>


              <h3>{control.name}</h3>

              <p>
                {control.description ||
                  "No description provided."}
              </p>

              <small>
                Owner: {control.owner || "Unassigned"}
              </small>


              {/* LINKED RISK */}
              <small>
                Linked risk:{" "}
                {risks.find(
                  (risk) => risk.id === control.risk_id
                )?.title || "None"}
              </small>


              {/* STATUS */}
              <label>
                Status

                <select
                  value={control.status}
                  disabled={
                    updating !== null ||
                    deleting !== null
                  }
                  onChange={(e) =>
                    update(
                      control,
                      "status",
                      e.target.value
                    )
                  }
                >
                  <option>Planned</option>
                  <option>Implemented</option>
                  <option>Under Review</option>
                  <option>Needs Improvement</option>
                </select>
              </label>


              {/* EFFECTIVENESS */}
              <label>
                Effectiveness

                <select
                  value={control.effectiveness}
                  disabled={
                    updating !== null ||
                    deleting !== null
                  }
                  onChange={(e) =>
                    update(
                      control,
                      "effectiveness",
                      e.target.value
                    )
                  }
                >
                  <option>Not Assessed</option>
                  <option>Effective</option>
                  <option>Partially Effective</option>
                  <option>Ineffective</option>
                </select>
              </label>


              {updating === control.id && (
                <small>Updating control...</small>
              )}

            </section>

          ))}


          {/* EMPTY STATE */}
          {items.length === 0 && (
            <div className="panel empty">
              No controls added yet.
            </div>
          )}

        </div>

      )}


      {/* ADD CONTROL MODAL */}
      {show && (

        <div className="modal-backdrop">

          <form
            className="modal"
            onSubmit={save}
          >

            <div className="modal-head">

              <h2>Add internal control</h2>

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


            <div className="form-grid">

              {/* CONTROL NAME */}
              <label>
                Control name

                <input
                  name="name"
                  type="text"
                  required
                  minLength={3}
                  maxLength={180}
                  value={form.name}
                  onChange={change}
                  placeholder="Enter control name"
                />
              </label>


              {/* CONTROL TYPE */}
              <label>
                Type

                <select
                  name="control_type"
                  value={form.control_type}
                  onChange={change}
                >
                  <option>Preventive</option>
                  <option>Detective</option>
                  <option>Corrective</option>
                </select>
              </label>


              {/* OWNER */}
              <label>
                Owner

                <input
                  name="owner"
                  type="text"
                  maxLength={120}
                  value={form.owner}
                  onChange={change}
                  placeholder="Enter control owner"
                />
              </label>


              {/* LINKED RISK */}
              <label>
                Linked risk

                <select
                  name="risk_id"
                  value={form.risk_id || ""}
                  onChange={change}
                >
                  <option value="">
                    None
                  </option>

                  {risks.map((risk) => (
                    <option
                      value={risk.id}
                      key={risk.id}
                    >
                      {risk.title}
                    </option>
                  ))}

                </select>
              </label>


              {/* DESCRIPTION */}
              <label className="wide">
                Description

                <textarea
                  name="description"
                  rows="3"
                  value={form.description}
                  onChange={change}
                  placeholder="Describe the internal control"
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
                {saving ? "Saving..." : "Save control"}
              </button>

            </div>

          </form>

        </div>

      )}

    </>
  );
}
