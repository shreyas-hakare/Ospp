// Banker's Algorithm Interactive Simulator

let numProcesses = 5;
let numResources = 3;
let available = [3, 3, 2];
let allocation = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
  [0, 0, 2]
];
let maxMatrix = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
  [4, 3, 3]
];

// Step-by-step state
let stepState = null;

const resourceName = (idx) => String.fromCharCode(65 + idx);

function init() {
  bindEvents();
  renderAll();
}

function bindEvents() {
  document.getElementById("btnApplyDimensions").addEventListener("click", handleDimensionChange);
  document.getElementById("btnPresetSafe").addEventListener("click", loadSafePreset);
  document.getElementById("btnPresetUnsafe").addEventListener("click", loadUnsafePreset);
  document.getElementById("btnRandom").addEventListener("click", loadRandomState);
  document.getElementById("btnReset").addEventListener("click", resetAll);
  document.getElementById("btnRunSafety").addEventListener("click", () => runSafetyCheck(false));
  document.getElementById("btnStepSafety").addEventListener("click", stepSafetyCheck);
  document.getElementById("btnSubmitRequest").addEventListener("click", handleResourceRequest);
  document.getElementById("btnClearLog").addEventListener("click", clearLogs);
}

function handleDimensionChange() {
  const p = parseInt(document.getElementById("numProcesses").value, 10);
  const r = parseInt(document.getElementById("numResources").value, 10);
  if (isNaN(p) || p < 2 || p > 10 || isNaN(r) || r < 1 || r > 6) {
    alert("Please enter 2–10 processes and 1–6 resource types.");
    return;
  }
  numProcesses = p;
  numResources = r;
  available = Array(numResources).fill(2);
  allocation = Array.from({ length: numProcesses }, () => Array(numResources).fill(0));
  maxMatrix = Array.from({ length: numProcesses }, () => Array(numResources).fill(3));
  resetExecutionState();
  renderAll();
  addLog(`Grid updated to ${numProcesses} processes and ${numResources} resource types.`, "info");
}

function loadSafePreset() {
  numProcesses = 5;
  numResources = 3;
  document.getElementById("numProcesses").value = 5;
  document.getElementById("numResources").value = 3;
  available = [3, 3, 2];
  allocation = [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2]
  ];
  maxMatrix = [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3]
  ];
  resetExecutionState();
  renderAll();
  addLog("Loaded classic Safe State preset (Silberschatz OS textbook example).", "info");
}

function loadUnsafePreset() {
  numProcesses = 4;
  numResources = 3;
  document.getElementById("numProcesses").value = 4;
  document.getElementById("numResources").value = 3;
  available = [1, 0, 0];
  allocation = [
    [1, 1, 0],
    [2, 0, 1],
    [0, 1, 1],
    [1, 0, 0]
  ];
  maxMatrix = [
    [3, 2, 2],
    [4, 1, 3],
    [2, 3, 2],
    [3, 2, 2]
  ];
  resetExecutionState();
  renderAll();
  addLog("Loaded Unsafe State preset (insufficient Available resources to satisfy any process Need).", "info");
}

function loadRandomState() {
  available = Array.from({ length: numResources }, () => Math.floor(Math.random() * 4) + 1);
  allocation = Array.from({ length: numProcesses }, () =>
    Array.from({ length: numResources }, () => Math.floor(Math.random() * 3))
  );
  maxMatrix = allocation.map(row =>
    row.map(val => val + Math.floor(Math.random() * 4))
  );
  resetExecutionState();
  renderAll();
  addLog("Generated randomized Allocation, Max, and Available matrices.", "info");
}

function resetAll() {
  available = Array(numResources).fill(0);
  allocation = Array.from({ length: numProcesses }, () => Array(numResources).fill(0));
  maxMatrix = Array.from({ length: numProcesses }, () => Array(numResources).fill(0));
  resetExecutionState();
  renderAll();
  clearLogs();
  addLog("All matrices reset to zero.", "info");
}

function resetExecutionState() {
  stepState = null;
  document.getElementById("safeSequenceBox").classList.add("hidden");
  document.getElementById("requestFeedback").classList.add("hidden");
  setStatusBadge("Ready", "status-idle");
  clearRowHighlights();
}

function setStatusBadge(text, className) {
  const badge = document.getElementById("systemStatusBadge");
  badge.textContent = text;
  badge.className = `status-pill ${className}`;
}

function renderAll() {
  renderAvailableVector();
  renderRequestControls();
  renderMatrices();
}

function renderAvailableVector() {
  const container = document.getElementById("availableContainer");
  container.innerHTML = "";
  for (let j = 0; j < numResources; j++) {
    const cell = document.createElement("div");
    cell.className = "vector-cell";
    cell.innerHTML = `
      <span>${resourceName(j)}</span>
      <input type="number" min="0" value="${available[j]}" data-res="${j}" />
    `;
    cell.querySelector("input").addEventListener("change", (e) => {
      available[j] = Math.max(0, parseInt(e.target.value, 10) || 0);
      resetExecutionState();
    });
    container.appendChild(cell);
  }
}

function renderRequestControls() {
  const select = document.getElementById("requestProcess");
  select.innerHTML = "";
  for (let i = 0; i < numProcesses; i++) {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = `Process P${i}`;
    select.appendChild(opt);
  }

  const vecContainer = document.getElementById("requestVectorContainer");
  vecContainer.innerHTML = "";
  for (let j = 0; j < numResources; j++) {
    const cell = document.createElement("div");
    cell.className = "vector-cell";
    cell.innerHTML = `
      <span>${resourceName(j)}</span>
      <input type="number" min="0" value="0" id="req_res_${j}" />
    `;
    vecContainer.appendChild(cell);
  }
}

function renderMatrices() {
  renderEditableMatrix("allocationTable", allocation, "alloc");
  renderEditableMatrix("maxTable", maxMatrix, "max");
  renderNeedMatrix();
}

function renderEditableMatrix(containerId, matrixData, type) {
  const container = document.getElementById(containerId);
  let html = `<table class="matrix-table"><thead><tr><th>Proc</th>`;
  for (let j = 0; j < numResources; j++) {
    html += `<th>${resourceName(j)}</th>`;
  }
  html += `</tr></thead><tbody>`;

  for (let i = 0; i < numProcesses; i++) {
    html += `<tr data-row="${i}"><td class="proc-label">P${i}</td>`;
    for (let j = 0; j < numResources; j++) {
      html += `<td><input type="number" min="0" value="${matrixData[i][j]}" data-type="${type}" data-i="${i}" data-j="${j}" /></td>`;
    }
    html += `</tr>`;
  }
  html += `</tbody></table>`;
  container.innerHTML = html;

  container.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", (e) => {
      const i = parseInt(e.target.dataset.i, 10);
      const j = parseInt(e.target.dataset.j, 10);
      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
      if (type === "alloc") {
        allocation[i][j] = val;
      } else {
        maxMatrix[i][j] = val;
      }
      resetExecutionState();
      renderNeedMatrix();
    });
  });
}

function computeNeedMatrix() {
  const need = [];
  for (let i = 0; i < numProcesses; i++) {
    const row = [];
    for (let j = 0; j < numResources; j++) {
      row.push(maxMatrix[i][j] - allocation[i][j]);
    }
    need.push(row);
  }
  return need;
}

function renderNeedMatrix() {
  const need = computeNeedMatrix();
  const container = document.getElementById("needTable");
  let html = `<table class="matrix-table"><thead><tr><th>Proc</th>`;
  for (let j = 0; j < numResources; j++) {
    html += `<th>${resourceName(j)}</th>`;
  }
  html += `</tr></thead><tbody>`;

  for (let i = 0; i < numProcesses; i++) {
    html += `<tr data-row="${i}"><td class="proc-label">P${i}</td>`;
    for (let j = 0; j < numResources; j++) {
      const negClass = need[i][j] < 0 ? "need-negative" : "";
      html += `<td><span class="need-val ${negClass}">${need[i][j]}</span></td>`;
    }
    html += `</tr>`;
  }
  html += `</tbody></table>`;
  container.innerHTML = html;
}

function validateMatrices(need) {
  for (let i = 0; i < numProcesses; i++) {
    for (let j = 0; j < numResources; j++) {
      if (need[i][j] < 0) {
        addLog(`Validation Error: Allocation exceeds Max for P${i} on Resource ${resourceName(j)}.`, "fail");
        setStatusBadge("Invalid Matrix", "status-unsafe");
        return false;
      }
    }
  }
  return true;
}

// Core Safety Algorithm (returns { safe: boolean, sequence: number[], logs: Array })
function evaluateSafety(availVec, allocMat, needMat) {
  const work = [...availVec];
  const finish = Array(numProcesses).fill(false);
  const sequence = [];
  const trace = [];

  trace.push({
    type: "info",
    text: `Initial Work = [${work.join(", ")}]`
  });

  let progress = true;
  while (sequence.length < numProcesses && progress) {
    progress = false;
    for (let i = 0; i < numProcesses; i++) {
      if (!finish[i]) {
        const canRun = needMat[i].every((val, j) => val <= work[j]);
        if (canRun) {
          const prevWork = [...work];
          for (let j = 0; j < numResources; j++) {
            work[j] += allocMat[i][j];
          }
          finish[i] = true;
          sequence.push(i);
          progress = true;
          trace.push({
            type: "pass",
            proc: i,
            text: `P${i} executes: Need [${needMat[i].join(", ")}] ≤ Work [${prevWork.join(", ")}] → New Work = [${work.join(", ")}]`
          });
        } else {
          trace.push({
            type: "wait",
            proc: i,
            text: `P${i} must wait: Need [${needMat[i].join(", ")}] > Work [${work.join(", ")}]`
          });
        }
      }
    }
  }

  const safe = sequence.length === numProcesses;
  if (safe) {
    trace.push({
      type: "pass",
      text: `SAFE STATE: All processes completed. Safe sequence: <${sequence.map(p => "P" + p).join(", ")}>`
    });
  } else {
    const unfinished = finish
      .map((done, idx) => (!done ? `P${idx}` : null))
      .filter(Boolean);
    trace.push({
      type: "fail",
      text: `UNSAFE STATE: Deadlock possible! Unfinished processes: ${unfinished.join(", ")}`
    });
  }

  return { safe, sequence, trace };
}

function runSafetyCheck(silent = false) {
  const need = computeNeedMatrix();
  if (!validateMatrices(need)) return null;

  clearLogs();
  clearRowHighlights();
  stepState = null;

  const result = evaluateSafety(available, allocation, need);
  result.trace.forEach((item) => addLog(item.text, item.type));

  if (result.safe) {
    setStatusBadge("Safe State", "status-safe");
    displaySafeSequence(result.sequence);
    result.sequence.forEach((p) => markRowFinished(p));
  } else {
    setStatusBadge("Unsafe State", "status-unsafe");
    document.getElementById("safeSequenceBox").classList.add("hidden");
  }

  return result;
}

function stepSafetyCheck() {
  const need = computeNeedMatrix();
  if (!validateMatrices(need)) return;

  if (!stepState) {
    clearLogs();
    clearRowHighlights();
    document.getElementById("safeSequenceBox").classList.add("hidden");
    stepState = {
      work: [...available],
      finish: Array(numProcesses).fill(false),
      sequence: [],
      pointer: 0,
      madeProgressInPass: false
    };
    setStatusBadge("Stepping...", "status-idle");
    addLog(`Step Mode Started — Initial Work = [${stepState.work.join(", ")}]`, "info");
    return;
  }

  if (stepState.sequence.length === numProcesses) {
    addLog("Simulation already finished in a SAFE state.", "pass");
    return;
  }

  // Find next unfinished process
  let checked = 0;
  while (checked < numProcesses) {
    const i = stepState.pointer;
    stepState.pointer = (stepState.pointer + 1) % numProcesses;

    if (!stepState.finish[i]) {
      highlightCheckingRow(i);
      const canRun = need[i].every((val, j) => val <= stepState.work[j]);
      if (canRun) {
        const prevWork = [...stepState.work];
        for (let j = 0; j < numResources; j++) {
          stepState.work[j] += allocation[i][j];
        }
        stepState.finish[i] = true;
        stepState.sequence.push(i);
        stepState.madeProgressInPass = true;
        markRowFinished(i);
        addLog(
          `P${i} executes: Need [${need[i].join(", ")}] ≤ Work [${prevWork.join(", ")}] → New Work = [${stepState.work.join(", ")}]`,
          "pass"
        );

        if (stepState.sequence.length === numProcesses) {
          setStatusBadge("Safe State", "status-safe");
          displaySafeSequence(stepState.sequence);
          addLog(`SAFE STATE reached! Sequence: <${stepState.sequence.map(p => "P" + p).join(", ")}>`, "pass");
        }
        return;
      } else {
        addLog(`P${i} waits: Need [${need[i].join(", ")}] > Work [${stepState.work.join(", ")}]`, "wait");
        if (stepState.pointer === 0) {
          if (!stepState.madeProgressInPass) {
            setStatusBadge("Unsafe State", "status-unsafe");
            addLog("UNSAFE STATE: Full pass completed with no runnable processes.", "fail");
            stepState = null;
            return;
          }
          stepState.madeProgressInPass = false;
        }
        return;
      }
    }

    if (stepState.pointer === 0) {
      if (!stepState.madeProgressInPass) {
        setStatusBadge("Unsafe State", "status-unsafe");
        addLog("UNSAFE STATE: Full pass completed with no runnable processes.", "fail");
        stepState = null;
        return;
      }
      stepState.madeProgressInPass = false;
    }
    checked++;
  }
}

function handleResourceRequest() {
  const pid = parseInt(document.getElementById("requestProcess").value, 10);
  const req = [];
  for (let j = 0; j < numResources; j++) {
    req.push(Math.max(0, parseInt(document.getElementById(`req_res_${j}`).value, 10) || 0));
  }

  const need = computeNeedMatrix();
  if (!validateMatrices(need)) return;

  const feedback = document.getElementById("requestFeedback");
  feedback.classList.remove("hidden", "feedback-safe", "feedback-unsafe");

  clearLogs();
  addLog(`Evaluating Request from P${pid}: [${req.join(", ")}]`, "info");

  // Step 1: Request <= Need
  for (let j = 0; j < numResources; j++) {
    if (req[j] > need[pid][j]) {
      const msg = `Denied: Request [${req.join(", ")}] exceeds P${pid}'s declared Need [${need[pid].join(", ")}].`;
      addLog(msg, "fail");
      feedback.textContent = msg;
      feedback.classList.add("feedback-unsafe");
      return;
    }
  }

  // Step 2: Request <= Available
  for (let j = 0; j < numResources; j++) {
    if (req[j] > available[j]) {
      const msg = `P${pid} must wait: Request [${req.join(", ")}] exceeds Available [${available.join(", ")}].`;
      addLog(msg, "wait");
      feedback.textContent = msg;
      feedback.classList.add("feedback-unsafe");
      return;
    }
  }

  // Step 3: Pretend allocation
  const tempAvail = available.map((v, j) => v - req[j]);
  const tempAlloc = allocation.map((row, i) =>
    i === pid ? row.map((v, j) => v + req[j]) : [...row]
  );
  const tempNeed = need.map((row, i) =>
    i === pid ? row.map((v, j) => v - req[j]) : [...row]
  );

  addLog(`Tentatively allocating resources. Checking safety of resulting state...`, "info");
  const sim = evaluateSafety(tempAvail, tempAlloc, tempNeed);
  sim.trace.forEach((item) => addLog(item.text, item.type));

  if (sim.safe) {
    // Commit allocation
    available = tempAvail;
    allocation = tempAlloc;
    renderAll();
    setStatusBadge("Safe State", "status-safe");
    displaySafeSequence(sim.sequence);
    const msg = `Request GRANTED to P${pid}! System remains in a SAFE state (<${sim.sequence.map(p => "P" + p).join(", ")}>).`;
    feedback.textContent = msg;
    feedback.classList.add("feedback-safe");
  } else {
    setStatusBadge("Request Denied", "status-unsafe");
    document.getElementById("safeSequenceBox").classList.add("hidden");
    const msg = `Request DENIED for P${pid}: Granting [${req.join(", ")}] would lead to an UNSAFE state. Rolled back.`;
    feedback.textContent = msg;
    feedback.classList.add("feedback-unsafe");
  }
}

function displaySafeSequence(seq) {
  const box = document.getElementById("safeSequenceBox");
  const list = document.getElementById("safeSequenceList");
  list.innerHTML = "";
  seq.forEach((p, idx) => {
    const node = document.createElement("span");
    node.className = "seq-node";
    node.textContent = `P${p}`;
    list.appendChild(node);

    if (idx < seq.length - 1) {
      const arrow = document.createElement("span");
      arrow.className = "seq-arrow";
      arrow.textContent = "→";
      list.appendChild(arrow);
    }
  });
  box.classList.remove("hidden");
}

function clearRowHighlights() {
  document.querySelectorAll("table.matrix-table tbody tr").forEach((tr) => {
    tr.classList.remove("row-finished", "row-checking");
  });
}

function markRowFinished(procIdx) {
  document.querySelectorAll(`table.matrix-table tbody tr[data-row="${procIdx}"]`).forEach((tr) => {
    tr.classList.remove("row-checking");
    tr.classList.add("row-finished");
  });
}

function highlightCheckingRow(procIdx) {
  document.querySelectorAll("table.matrix-table tbody tr").forEach((tr) => {
    tr.classList.remove("row-checking");
  });
  document.querySelectorAll(`table.matrix-table tbody tr[data-row="${procIdx}"]`).forEach((tr) => {
    tr.classList.add("row-checking");
  });
}

function addLog(message, type = "info") {
  const logBox = document.getElementById("executionLog");
  const div = document.createElement("div");
  div.className = `log-entry log-${type}`;
  div.textContent = message;
  logBox.appendChild(div);
  logBox.scrollTop = logBox.scrollHeight;
}

function clearLogs() {
  document.getElementById("executionLog").innerHTML = "";
}

document.addEventListener("DOMContentLoaded", init);
