import React, { useState } from "react";

const MAX_TIME_UNIT = 500;

const getInitialProcesses = () => [
  { pid: "P1", arrival: "", burst: "" },
  { pid: "P2", arrival: "", burst: "" },
  { pid: "P3", arrival: "", burst: "" },
];

function fcfs(processes) {
  const sorted = [...processes].sort((a, b) => a.arrival - b.arrival);
  const results = [];
  const timeline = [];
  let time = 0;

  for (const p of sorted) {
    if (p.arrival > time) {
      for (let i = 0; i < p.arrival - time; i++) timeline.push("IDLE");
      time = p.arrival;
    }

    for (let i = 0; i < p.burst; i++) timeline.push(p.pid);
    const completion = time + p.burst;
    results.push({
      ...p,
      completion,
      turnaround: completion - p.arrival,
      waiting: completion - p.arrival - p.burst,
    });
    time = completion;
  }

  const compressedTimeline = timeline.reduce((acc, cur) => {
    if (!acc.length || acc[acc.length - 1] !== cur) acc.push(cur);
    return acc;
  }, []);

  return { results, timeline: compressedTimeline };
}

export default function FCFSSimulator() {
  const [processes, setProcesses] = useState(getInitialProcesses());
  const [results, setResults] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [error, setError] = useState("");

  const updateField = (i, field, value) => {
    const copy = [...processes];
    setError("");
    if (field !== "pid") {
      if (!/^\d*$/.test(value)) return;
      copy[i][field] = value === "" ? "" : parseInt(value);
    } else copy[i][field] = value;
    setProcesses(copy);
  };

  const addProcess = () => {
    setProcesses([...processes, { pid: `P${processes.length + 1}`, arrival: "", burst: "" }]);
    setResults(null);
    setTimeline(null);
  };

  const removeProcess = (i) => {
    const copy = processes.filter((_, idx) => idx !== i);
    copy.forEach((p, idx) => (p.pid = `P${idx + 1}`));
    setProcesses(copy);
    setResults(null);
    setTimeline(null);
    setError("");
  };

  const simulate = () => {
    setError("");
    const validProcesses = [];

    for (const p of processes) {
      if (!p.pid.trim()) return setError("PID cannot be empty.");
      if (p.arrival === "" || p.burst === "") return setError(`All fields must be filled for ${p.pid}`);
      const arrival = Number(p.arrival);
      const burst = Number(p.burst);
      if (arrival < 0 || burst <= 0) return setError(`${p.pid}: Invalid time values`);
      if (arrival > MAX_TIME_UNIT || burst > MAX_TIME_UNIT) return setError(`${p.pid}: Max time exceeded`);
      validProcesses.push({ pid: p.pid, arrival, burst });
    }

    if (!validProcesses.length) return setError("No processes to simulate");

    const output = fcfs(validProcesses);
    setResults(output.results);
    setTimeline(output.timeline);
  };

  const avgW = results ? results.reduce((a, b) => a + b.waiting, 0) / results.length : 0;
  const avgT = results ? results.reduce((a, b) => a + b.turnaround, 0) / results.length : 0;

  return (
    <main className="min-h-screen bg-black text-white p-6 md:p-10">

      <h1 className="text-5xl font-bold text-center text-red-500 mb-10">
        FCFS Scheduling Simulator
      </h1>

      {/* Input Table */}
      <div className="bg-red-900/20 border border-red-700 p-6 rounded-xl shadow-xl mb-10 max-w-4xl mx-auto">
        {error && <p className="text-red-400 font-bold mb-3">{error}</p>}

        <table className="min-w-full mb-4 text-center">
          <thead className="bg-red-700/30">
            <tr>
              <th className="p-3 border border-red-700">PID</th>
              <th className="p-3 border border-red-700">Arrival</th>
              <th className="p-3 border border-red-700">Burst</th>
              <th className="p-3 border border-red-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p, i) => (
              <tr key={i} className="hover:bg-red-800/20">
                <td className="p-3 border border-red-700">{p.pid}</td>
                <td className="p-3 border border-red-700">
                  <input
                    value={p.arrival}
                    onChange={(e) => updateField(i, "arrival", e.target.value)}
                    className="w-full rounded-md bg-black border border-red-700 p-2 text-center"
                  />
                </td>
                <td className="p-3 border border-red-700">
                  <input
                    value={p.burst}
                    onChange={(e) => updateField(i, "burst", e.target.value)}
                    className="w-full rounded-md bg-black border border-red-700 p-2 text-center"
                  />
                </td>
                <td className="p-3 border border-red-700">
                  <button
                    onClick={() => removeProcess(i)}
                    className="bg-red-600 hover:bg-red-700 px-4 py-1 rounded-lg"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex gap-3">
          <button onClick={addProcess} className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg font-bold">
            + Add Process
          </button>
          <button onClick={simulate} className="bg-red-800 hover:bg-red-900 px-5 py-2 rounded-lg font-bold">
            Simulate
          </button>
        </div>
      </div>

      {/* Output */}
      {results && timeline && (
        <div className="bg-red-900/20 border border-red-700 p-6 rounded-xl shadow-xl max-w-4xl mx-auto">

          <h2 className="text-3xl font-bold text-red-400 mb-6">Simulation Output</h2>

          {/* Gantt Chart */}
          <div className="mb-6">
            <p className="mb-2 font-bold">Gantt Chart:</p>
            <div className="flex gap-2 overflow-x-auto">
              {timeline.map((t, idx) => (
                <span
                  key={idx}
                  className={`px-4 py-2 rounded-lg ${
                    t === "IDLE"
                      ? "bg-gray-700 text-gray-300"
                      : "bg-red-600 text-white"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Table */}
          <table className="min-w-full text-center">
            <thead className="bg-red-700/30">
              <tr>
                <th className="p-2 border border-red-700">PID</th>
                <th className="p-2 border border-red-700">Arrival</th>
                <th className="p-2 border border-red-700">Burst</th>
                <th className="p-2 border border-red-700">Completion</th>
                <th className="p-2 border border-red-700">Turnaround</th>
                <th className="p-2 border border-red-700">Waiting</th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => (
                <tr key={p.pid} className="hover:bg-red-800/20">
                  <td className="p-2 border border-red-700">{p.pid}</td>
                  <td className="p-2 border border-red-700">{p.arrival}</td>
                  <td className="p-2 border border-red-700">{p.burst}</td>
                  <td className="p-2 border border-red-700">{p.completion}</td>
                  <td className="p-2 border border-red-700">{p.turnaround}</td>
                  <td className="p-2 border border-red-700">{p.waiting}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 flex gap-10 text-lg">
            <p>
              Avg Waiting: <span className="text-red-400">{avgW.toFixed(2)}</span>
            </p>
            <p>
              Avg Turnaround: <span className="text-red-400">{avgT.toFixed(2)}</span>
            </p>
          </div>

        </div>
      )}
    </main>
  );
}
