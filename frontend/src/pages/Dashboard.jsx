
import { useEffect, useState } from "react";

import {
  AlertTriangle,
  ShieldCheck,
  ClipboardList,
  Activity,
} from "lucide-react";

import { Bar, Doughnut } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import api from "../api";


ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);


const LEVELS = ["Low", "Medium", "High", "Critical"];


export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);


  // ==============================
  // FETCH DASHBOARD ANALYTICS
  // ==============================

  useEffect(() => {
    let isMounted = true;

    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/analytics");

        if (isMounted) {
          setData(response.data);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
            "Unable to load dashboard analytics."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      isMounted = false;
    };
  }, []);


  // ==============================
  // LOADING AND ERROR STATES
  // ==============================

  if (loading) {
    return (
      <div className="loading">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="notice" role="alert">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="notice">
        Dashboard data is unavailable.
      </div>
    );
  }


  // ==============================
  // DASHBOARD STATISTICS
  // ==============================

  const totalRisks = Number(data.total_risks) || 0;
  const openRisks = Number(data.open_risks) || 0;
  const highRisks = Number(data.high_risks) || 0;
  const criticalRisks = Number(data.critical_risks) || 0;
  const totalControls = Number(data.total_controls) || 0;

  const riskByLevel = data.risk_by_level || {};
  const riskByCategory = data.risk_by_category || {};


  const cards = [
    ["Total risks", totalRisks, ClipboardList],
    ["Open risks", openRisks, Activity],
    [
      "High / Critical",
      highRisks + criticalRisks,
      AlertTriangle,
    ],
    ["Controls tracked", totalControls, ShieldCheck],
  ];


  // ==============================
  // RISK DISTRIBUTION CHART
  // ==============================

  const doughnutData = {
    labels: LEVELS,

    datasets: [
      {
        data: LEVELS.map(
          (level) => Number(riskByLevel[level]) || 0
        ),

        backgroundColor: [
          "#22c55e",
          "#eab308",
          "#f97316",
          "#ef4444",
        ],

        borderWidth: 0,
      },
    ],
  };


  // ==============================
  // CATEGORY BAR CHART
  // ==============================

  const barData = {
    labels: Object.keys(riskByCategory),

    datasets: [
      {
        label: "Risks",

        data: Object.values(riskByCategory).map(
          (value) => Number(value) || 0
        ),

        backgroundColor: "#4263eb",
        borderRadius: 6,
      },
    ],
  };


  return (
    <>

      {/* PAGE HEADING */}
      <div className="page-heading">

        <div>
          <h1>Dashboard</h1>

          <p>
            Monitor enterprise risks, controls and operational exposure.
          </p>
        </div>

        <span className="date-tag">
          {new Date().toLocaleDateString()}
        </span>

      </div>


      {/* STATISTICS CARDS */}
      <div className="stats-grid">

        {cards.map(([label, value, Icon]) => (

          <div className="stat-card" key={label}>

            <div className="stat-top">
              <span>{label}</span>
              <Icon size={19} />
            </div>

            <strong>{value}</strong>

            <small>Current portfolio</small>

          </div>

        ))}

      </div>


      {/* CHARTS */}
      <div className="charts-grid">

        {/* RISK DISTRIBUTION */}
        <section className="panel">

          <div className="panel-head">
            <div>
              <h3>Risk distribution</h3>
              <p>Current risks by severity</p>
            </div>
          </div>

          <div className="chart-wrap">

            <Doughnut
              data={doughnutData}
              options={{
                maintainAspectRatio: false,

                plugins: {
                  legend: {
                    position: "bottom",
                  },
                },
              }}
            />

          </div>

        </section>


        {/* RISKS BY CATEGORY */}
        <section className="panel">

          <div className="panel-head">
            <div>
              <h3>Risks by category</h3>
              <p>Distribution across business areas</p>
            </div>
          </div>

          <div className="chart-wrap">

            <Bar
              data={barData}
              options={{
                maintainAspectRatio: false,

                plugins: {
                  legend: {
                    display: false,
                  },
                },

                scales: {
                  y: {
                    beginAtZero: true,

                    ticks: {
                      precision: 0,
                    },
                  },
                },
              }}
            />

          </div>

        </section>

      </div>


      {/* RISK SCORING METHODOLOGY */}
      <div className="notice">
        <b>Risk scoring methodology:</b>{" "}
        Likelihood (1–5) × Impact (1–5).
        Scores are indicative prioritization aids and should
        be reviewed by a qualified risk owner.
      </div>

    </>
  );
}
