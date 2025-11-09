import './index.css';

const fileSelect = document.getElementById('fileSelect');
const algoSelect = document.getElementById('algo');
const workingEl = document.getElementById('working');
const resultEl = document.getElementById('result');
const statusEl = document.getElementById('status');

let selectedFilePath = null;
let fileContent = '';

function setStatus(text) {
  if (statusEl) statusEl.textContent = text || '';
}

async function populateFiles() {
  const algo = algoSelect.value;
  const files = await window.electronAPI.listFiles(algo);
  fileSelect.innerHTML = '';

  if (!files || files.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No files found';
    fileSelect.appendChild(opt);
    selectedFilePath = null;
    fileContent = '';
    setStatus('No files in data folder.');
    workingEl.textContent = '';
    resultEl.textContent = '';
    return;
  }

  for (const f of files) {
    const opt = document.createElement('option');
    opt.value = f.path;
    opt.textContent = f.name;
    fileSelect.appendChild(opt);
  }

  selectedFilePath = files[0].path;
  fileContent = await window.electronAPI.readFile(selectedFilePath);
  setStatus(`Loaded ${files[0].name} for ${algo}.`);
  workingEl.textContent =
    `Preview (${files[0].name}):\n${fileContent.slice(0, 200)}${fileContent.length > 200 ? ' …' : ''}\n`;
  resultEl.textContent = '';
}

algoSelect.addEventListener('change', async () => {
  setStatus('Loading files…');
  await populateFiles();
});

fileSelect.addEventListener('change', async (e) => {
  selectedFilePath = e.target.value;
  if (!selectedFilePath) return;
  fileContent = await window.electronAPI.readFile(selectedFilePath);
  const name = e.target.selectedOptions[0]?.text || 'Selected';
  workingEl.textContent =
    `Preview (${name}):\n${fileContent.slice(0, 200)}${fileContent.length > 200 ? ' …' : ''}\n`;
  resultEl.textContent = '';
  setStatus('File loaded.');
});

async function typeOutLogs(logs, element, delay = 40) {
  element.textContent = '';
  for (const line of logs) {
    element.textContent += line + '\n';
    element.scrollTop = element.scrollHeight;
    await new Promise(r => setTimeout(r, delay));
  }
}

function readKaratsubaProduct(res) {
  if (res == null) return undefined;
  if (typeof res === 'string') return res;
  if (typeof res.product === 'string') return res.product;
  if (typeof res.result === 'string') return res.result;
  if (res.result && typeof res.result.product === 'string') return res.result.product;
  return undefined;
}

function readClosestPair(res) {
  if (!res) return null;
  if (res.pair && typeof res.distance !== 'undefined') return res;
  if (res.result && res.result.pair && typeof res.result.distance !== 'undefined') return res.result;
  return null;
}

document.getElementById('run').addEventListener('click', async () => {
  if (!fileContent) {
    alert('Please select a valid file.');
    return;
  }

  const algo = algoSelect.value;
  setStatus(`Running ${algo}…`);
  resultEl.textContent = '';
  workingEl.textContent += `\nRunning ${algo}…\n`;

  try {
    const res = await window.electronAPI.runAlgorithm(algo, fileContent);

    if (Array.isArray(res?.logs) && res.logs.length) {
      await typeOutLogs(res.logs, workingEl);
    } else {
      workingEl.textContent += '(no detailed logs)\n';
    }

    if (algo === 'karatsuba') {
      const product = readKaratsubaProduct(res);
      resultEl.textContent = product ? `Product: ${product}` : 'Product: <unavailable>';
    } else {
      const cp = readClosestPair(res);
      if (cp) {
        const pairText =
          cp.pair && cp.pair.length === 2
            ? `(${cp.pair[0].x}, ${cp.pair[0].y}) – (${cp.pair[1].x}, ${cp.pair[1].y})`
            : 'N/A';
        resultEl.textContent =
          `Closest Pair: ${pairText}\nDistance: ${cp.distance?.toFixed ? cp.distance.toFixed(6) : cp.distance}`;
      } else {
        resultEl.textContent = 'Error: invalid closestPair result shape';
      }
    }

    if (res && res.error) {
      resultEl.textContent = `Error: ${res.error}`;
      setStatus('Failed.');
    } else {
      setStatus('Done.');
    }
  } catch (err) {
    resultEl.textContent = `Error: ${err?.message || String(err)}`;
    setStatus('Failed.');
  }
});

populateFiles();