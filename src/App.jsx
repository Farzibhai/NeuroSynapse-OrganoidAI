
import React, {
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  getHealth,
  getSummary,
  getMorphology,
  analyzeImage,
  getMeaDemo,
  searchResearch,
  analyzeMea
} from './api';
import {
  Activity, Atom, BrainCircuit, ChartNoAxesCombined, ChevronDown, CircleHelp,
  FileText, FlaskConical, Gauge, Image as ImageIcon, LayoutDashboard, Menu,
  Microscope, Plus, Search, Settings2, ShieldCheck, Upload, Workflow, X,
  ArrowUpRight, Download, Clock3, Sparkles, Layers3, Scan, Waves, Check,
  Play, RefreshCw, Filter, Bell, ChevronRight, Database, Cpu, CircleDot
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis, BarChart, Bar
} from 'recharts';

const nav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'WORKSPACE' },
  { id: 'image', label: 'Image Analysis', icon: Microscope, group: 'WORKSPACE' },
  { id: 'morphology', label: 'Morphology Lab', icon: Layers3, group: 'WORKSPACE' },
  { id: 'mea', label: 'MEA Analytics', icon: Waves, group: 'ANALYSIS' },
  { id: 'comparison', label: 'Drug Comparison', icon: FlaskConical, group: 'ANALYSIS' },
  { id: 'hub', label: 'AI Research Hub', icon: BrainCircuit, group: 'INTELLIGENCE' },
];
const activity = [
  { time: 'Just now', title: 'Workspace initialized', detail: 'NeuroSynapse demo environment', icon: Cpu, tone: 'teal' },
  { time: '12 min ago', title: 'MEA sample loaded', detail: 'MEA-DEMO-008 · 60 time points', icon: Waves, tone: 'blue' },
  { time: 'Yesterday', title: 'Morphology review', detail: 'ORG-DEMO-024 · Example dataset', icon: Layers3, tone: 'purple' },
];
const wave = Array.from({length: 90}, (_, i) => ({ t: i, voltage: +(Math.sin(i*.35)*.24 + Math.sin(i*1.12)*.1 + (i%19===0?.65:0) + (i%31===0?-.32:0)).toFixed(3) }));
const trend = [
  {t:'00:00', control:21, treated:18}, {t:'02:00',control:24,treated:20}, {t:'04:00',control:19,treated:17},
  {t:'06:00',control:28,treated:21}, {t:'08:00',control:31,treated:24}, {t:'10:00',control:27,treated:22},
  {t:'12:00',control:34,treated:26}, {t:'14:00',control:30,treated:23}, {t:'16:00',control:36,treated:25}
];
const morphRows = [
  {id:'ORG-DEMO-024', day:'D21', area:1240, circularity:.82, branches:18, group:'Control'},
  {id:'ORG-DEMO-025', day:'D21', area:1385, circularity:.76, branches:22, group:'Treatment A'},
  {id:'ORG-DEMO-026', day:'D24', area:1198, circularity:.88, branches:15, group:'Control'},
  {id:'ORG-DEMO-027', day:'D24', area:1512, circularity:.71, branches:26, group:'Treatment B'},
  {id:'ORG-DEMO-028', day:'D28', area:1430, circularity:.79, branches:21, group:'Treatment A'},
];
const drugs = [
  {name:'Compound A', group:'Treatment A', viability:86, activity:72, morphology:81},
  {name:'Compound B', group:'Treatment B', viability:74, activity:58, morphology:69},
  {name:'Vehicle', group:'Control', viability:92, activity:89, morphology:91},
];
function Badge({children,tone='teal'}){return <span className={`badge ${tone}`}>{children}</span>}
function SectionTitle({eyebrow,title,description,action}){return <div className="section-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>}
function Stat({icon:Icon,label,value,foot,tone='teal'}){return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{foot}</small></div></div>}
function OrganoidArt({large=false}){return <div className={`organoid-art ${large?'large':''}`}><div className="organoid-glow"/><div className="organoid-core">{Array.from({length:26},(_,i)=><i key={i} style={{left:`${12+(i*37)%76}%`,top:`${9+(i*29)%78}%`,width:6+(i%4)*3,height:6+(i%4)*3,opacity:.4+(i%5)*.1}}/>)}</div><span className="art-caption"><i/> Illustrative organoid preview</span></div>}
function Dashboard({ go, summary, apiStatus }){return <><SectionTitle eyebrow="OVERVIEW / RESEARCH WORKSPACE" title="Research dashboard" description="A unified workspace for organoid imaging, morphology and electrophysiology." action={<button className="btn primary" onClick={()=>go('image')}><Plus size={16}/> New analysis</button>}/>
<div className="stats-grid">
  <Stat
    icon={Microscope}
    label="Image samples"
    value={summary ? summary.image_samples : '—'}
    foot={apiStatus === 'connected' ? 'API data' : 'Waiting for API'}
  />

  <Stat
    icon={Activity}
    label="MEA recordings"
    value={summary ? summary.mea_recordings : '—'}
    foot="API data"
    tone="blue"
  />

  <Stat
    icon={Layers3}
    label="Morphology runs"
    value={summary ? summary.morphology_runs : '—'}
    foot="API data"
    tone="purple"
  />

  <Stat
    icon={Workflow}
    label="Workflows"
    value={summary ? summary.workflows : '—'}
    foot="API data"
    tone="amber"
  />
</div>
<div className="dashboard-grid"><div className="panel chart-panel"><div className="panel-heading"><div><h2>Network activity overview</h2><p>Example group-level activity across a sample recording</p></div><Badge tone="blue">Sample dataset</Badge></div><div className="legend"><span><i className="dot teal-dot"/>Control demo</span><span><i className="dot blue-dot"/>Treatment demo</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend}><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#42d7c2" stopOpacity={.25}/><stop offset="100%" stopColor="#42d7c2" stopOpacity={0}/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#729dff" stopOpacity={.2}/><stop offset="100%" stopColor="#729dff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#26364a" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="t" tick={{fill:'#8292a8',fontSize:10}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#8292a8',fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#101c2a',border:'1px solid #2a3a4e',borderRadius:10,color:'#e8f0f7'}}/><Area dataKey="control" name="Control demo" stroke="#42d7c2" fill="url(#g1)" strokeWidth={2}/><Area dataKey="treated" name="Treatment demo" stroke="#729dff" fill="url(#g2)" strokeWidth={2}/></AreaChart></ResponsiveContainer></div><div className="chart-foot"><span><ShieldCheck size={14}/> Synthetic example data</span><span>Not experimental evidence</span></div></div><div className="panel featured"><div className="panel-heading"><div><h2>Featured sample</h2><p>Illustrative microscopy view</p></div><button className="icon-btn" onClick={()=>go('image')}><ArrowUpRight size={16}/></button></div><OrganoidArt/><div className="sample-meta"><div><strong>ORG-DEMO-024</strong><span>Example organoid sample</span></div><Badge>Demo</Badge></div><div className="tags"><span>Brightfield</span><span>Day 21</span><span>Batch A</span></div><button className="btn secondary full" onClick={()=>go('image')}>Open Image Analysis <ArrowUpRight size={15}/></button></div></div><div className="panel recent"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest events in this demo workspace</p></div><Badge tone="green">Live UI</Badge></div>{activity.map((a,i)=><div className="activity-row" key={i}><div className={`activity-icon ${a.tone}`}><a.icon size={16}/></div><div className="activity-text"><strong>{a.title}</strong><small>{a.detail}</small></div><time>{a.time}</time></div>)}</div></>}

function ImageLab() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(false);
  const [error, setError] = useState('');
  const [polarity, setPolarity] = useState('auto');

  const input = useRef(null);
const regions = result?.regions || [];

const totalArea = regions.reduce(
  (sum, region) => sum + Number(region.area_px2 || 0),
  0
);

const averageArea = regions.length
  ? totalArea / regions.length
  : 0;

const largestArea = regions.length
  ? Math.max(...regions.map(region => Number(region.area_px2) || 0))
  : 0;

const averageCircularity = regions.length
  ? regions.reduce(
      (sum, region) => sum + Number(region.circularity || 0),
      0
    ) / regions.length
  : 0;

const getEquivalentDiameter = area =>
  Math.sqrt((4 * Number(area || 0)) / Math.PI);
  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function choose(selectedFile) {
    if (!selectedFile) return;

    const allowed = [
      'image/png',
      'image/jpeg',
      'image/tiff'
    ];

    if (!allowed.includes(selectedFile.type)) {
      setError('Please upload a PNG, JPG or TIFF image.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('Maximum upload size is 10 MB.');
      return;
    }

    setFile(selectedFile);
    setResult(null);
    setError('');
  }

  async function runAnalysis() {
    if (!file) return;

    setProgress(true);
    setError('');
    setResult(null);

    try {
      const data = await analyzeImage(file, polarity);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to process image.');
    } finally {
      setProgress(false);
    }
  }

  function downloadProcessedImage() {
    if (!result?.annotated_image) return;

    const link = document.createElement('a');
    link.href = result.annotated_image;
    link.download = 'neurosynapse-processed.jpg';
    link.click();
  }

  function downloadCSV() {
    if (!result) return;

    const rows = [
      ['Region', 'Area (px²)', 'Perimeter (px)', 'Circularity'],
      ...result.regions.map(region => [
        region.region_id,
        region.area_px2,
        region.perimeter_px,
        region.circularity
      ])
    ];

    const csv = rows.map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'neurosynapse-image-results.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <>
      <SectionTitle
        eyebrow="WORKSPACE / IMAGE PIPELINE"
        title="Image Analysis"
        description="Upload microscopy images and process candidate regions using the NeuroSynapse Python backend."
        action={<Badge tone="green">API connected</Badge>}
      />

      <div className="two-col">

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Image input</h2>
              <p>Upload an image for processing</p>
            </div>
            <ImageIcon size={18} className="muted-icon" />
          </div>

          <div
            className="dropzone"
            onClick={() => input.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              choose(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              ref={input}
              type="file"
              accept=".png,.jpg,.jpeg,.tif,.tiff"
              onChange={e => choose(e.target.files?.[0])}
            />

            <div className="upload-icon">
              <Upload size={22} />
            </div>

            <strong>
              {file ? file.name : 'Drop an image here or browse'}
            </strong>

            <small>PNG, JPG, TIFF · Maximum 10 MB</small>

            <span className="btn secondary">Browse image</span>
          </div>

          {file && (
            <div className="fileline">
              <span>
                <ImageIcon size={15} />
                {file.name} · {(file.size / 1024).toFixed(0)} KB
              </span>

              <button
                className="icon-btn"
                onClick={() => {
                  setFile(null);
                  setResult(null);
                  setError('');
                  if (input.current) input.current.value = '';
                }}
              >
                <X size={15} />
              </button>
            </div>
          )}

          <div className="toolbar">
            <label>
              <small>Foreground polarity</small>
              <select
                value={polarity}
                onChange={e => setPolarity(e.target.value)}
              >
                <option value="auto">Automatic</option>
                <option value="bright">Bright regions</option>
                <option value="dark">Dark regions</option>
              </select>
            </label>
          </div>

          <button
            className="btn primary full"
            disabled={!file || progress}
            onClick={runAnalysis}
          >
            {progress
              ? <RefreshCw className="spin" size={16} />
              : <Scan size={16} />
            }

            {progress ? 'Processing image...' : 'Run image analysis'}
          </button>

          {error && (
            <div className="notice">
              <ShieldCheck size={16} />
              <div>
                <strong>Analysis error</strong>
                <span>{error}</span>
              </div>
            </div>
          )}

          <p className="fineprint">
            Processing is performed by the Python FastAPI backend
            using classical OpenCV image segmentation.
          </p>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Image preview</h2>
              <p>Original and processed image</p>
            </div>

            <Badge tone={result ? 'green' : 'gray'}>
              {result ? 'Processed' : file ? 'Ready' : 'No image'}
            </Badge>
          </div>

          <div className="preview-box">
            {result?.annotated_image ? (
              <img
                src={result.annotated_image}
                alt="Image with candidate regions annotated"
              />
            ) : preview ? (
              <img src={preview} alt="Original microscopy image" />
            ) : (
              <OrganoidArt large />
            )}
          </div>

          {result && (
            <div className="notice success">
              <Check size={16} />
              <div>
                <strong>Backend processing completed</strong>
                <span>
                  {result.candidate_region_count} candidate regions detected.
                </span>
              </div>
            </div>
          )}

          {result && (
            <div className="button-row">
              <button
                className="btn secondary"
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = preview;
                  link.download = file.name;
                  link.click();
                }}
              >
                <Download size={15} /> Original
              </button>

              <button
                className="btn secondary"
                onClick={downloadProcessedImage}
              >
                <Download size={15} /> Processed
              </button>
            </div>
          )}
        </div>
      </div>

      {result && (
        <>
          <div className="stats-grid compact">
            <Stat
              icon={ImageIcon}
              label="Image dimensions"
              value={`${result.dimensions.width} × ${result.dimensions.height}`}
              foot="Pixels"
            />

            <Stat
              icon={Scan}
              label="Candidate regions"
              value={result.candidate_region_count}
              foot="Threshold-based detection"
              tone="blue"
            />

            <Stat
              icon={Gauge}
              label="Threshold method"
              value="Otsu"
              foot={`${result.selected_polarity} foreground`}
              tone="purple"
            />
            <Stat
  icon={Gauge}
  label="Average circularity"
  value={averageCircularity.toFixed(4)}
  foot="Mean across candidate regions"
  tone="green"
/>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Detected region measurements</h2>
                <p>Preliminary OpenCV measurements in pixel units</p>
              </div>

              <button className="btn secondary" onClick={downloadCSV}>
                <Download size={15} /> Export CSV
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
  <tr>
    <th>Region</th>
    <th>Area (px²)</th>
    <th>Perimeter (px)</th>
    <th>Circularity</th>
    <th>Equivalent Diameter (px)</th>
  </tr>
</thead>

<tbody>
  {result.regions.map(region => (
    <tr key={region.region_id}>
      <td className="id-cell">
        Region {region.region_id}
      </td>

      <td>
        {Number(region.area_px2).toLocaleString()}
      </td>

      <td>
        {Number(region.perimeter_px).toLocaleString()}
      </td>

      <td>
        {Number(region.circularity).toFixed(4)}
      </td>

      <td>
        {getEquivalentDiameter(region.area_px2).toFixed(2)}
      </td>
    </tr>
  ))}

  {result.regions.length === 0 && (
    <tr>
      <td colSpan="5" className="empty">
        No candidate regions were detected.
        Try changing the foreground polarity.
      </td>
    </tr>
  )}
</tbody>
              </table>
            </div>
          </div>

          <div className="panel info-panel">
            <ShieldCheck size={18} />
            <div>
              <strong>Scientific interpretation notice</strong>
              <p>{result.notice} Area is measured in pixels, not calibrated physical units. Results depend on image contrast, thresholding and preprocessing. They require validation before scientific use.</p>
            </div>
          </div>
        </>
      )}
    </>
  );
}


function Morphology({ samples = [] }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');

  const rows = samples.map(sample => ({
    id: sample.id,
    day: sample.day,
    area: sample.area_px2,
    circularity: sample.circularity,
    branches: sample.branches,
    group: sample.group
  }));

  const filteredRows = rows.filter(row =>
    (
      row.id.toLowerCase().includes(query.toLowerCase()) ||
      row.group.toLowerCase().includes(query.toLowerCase())
    ) &&
    (group === 'All' || row.group === group)
  );

  function csv() {
    const lines = [
      'Sample,Day,Area (px2),Circularity,Branches,Group',
      ...filteredRows.map(row =>
        `${row.id},${row.day},${row.area},${row.circularity},${row.branches},${row.group}`
      )
    ];

    download('neurosynapse-morphology.csv', lines.join('\n'));
  }

  return (
    <>
      <SectionTitle
        eyebrow="ANALYSIS / IMAGE FEATURES"
        title="Morphology Lab"
        description="Review morphology records retrieved from the NeuroSynapse API."
        action={
          <button className="btn secondary" onClick={csv}>
            <Download size={15} /> Export CSV
          </button>
        }
      />

      <div className="stats-grid compact">
        <Stat
          icon={Layers3}
          label="Samples in view"
          value={filteredRows.length}
          foot="API records"
        />

        <Stat
          icon={Gauge}
          label="Mean area"
          value={
            filteredRows.length
              ? Math.round(
                  filteredRows.reduce((sum, row) => sum + row.area, 0) /
                  filteredRows.length
                ).toLocaleString()
              : '—'
          }
          foot="px² · synthetic demo"
          tone="blue"
        />

        <Stat
          icon={CircleDot}
          label="Mean circularity"
          value={
            filteredRows.length
              ? (
                  filteredRows.reduce(
                    (sum, row) => sum + row.circularity,
                    0
                  ) / filteredRows.length
                ).toFixed(2)
              : '—'
          }
          foot="Synthetic example metric"
          tone="purple"
        />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Sample morphology table</h2>
            <p>Records retrieved from FastAPI · Synthetic example data</p>
          </div>

          <Badge tone="amber">Demo data</Badge>
        </div>

        <div className="toolbar">
          <div className="searchbox">
            <Search size={15} />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search sample or group..."
            />
          </div>

          <select
            value={group}
            onChange={event => setGroup(event.target.value)}
          >
            <option>All</option>
            <option>Control</option>
            <option>Treatment A</option>
            <option>Treatment B</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sample ID</th>
                <th>Day</th>
                <th>Area (px²)</th>
                <th>Circularity</th>
                <th>Branches</th>
                <th>Group</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map(row => (
                <tr key={row.id}>
                  <td className="id-cell">{row.id}</td>
                  <td>{row.day}</td>
                  <td>{row.area.toLocaleString()}</td>
                  <td>{row.circularity.toFixed(2)}</td>
                  <td>{row.branches}</td>
                  <td>
                    <Badge
                      tone={
                        row.group === 'Control'
                          ? 'green'
                          : row.group === 'Treatment A'
                          ? 'blue'
                          : 'purple'
                      }
                    >
                      {row.group}
                    </Badge>
                  </td>
                </tr>
              ))}

              {!filteredRows.length && (
                <tr>
                  <td colSpan="6" className="empty">
                    No matching samples.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel info-panel">
        <Database size={18} />
        <div>
          <strong>API connection active</strong>
          <p>
            These records are retrieved from the Python FastAPI
            morphology endpoint. The current backend values are
            synthetic examples, not experimental measurements.
          </p>
        </div>
      </div>
    </>
  );
}



function MEALab() {
  const [result, setResult] = useState(null);
  const [channel, setChannel] = useState('');
  const [file, setFile] = useState(null);
  const [threshold, setThreshold] = useState(3);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const inputRef = useRef(null);

  const isUploaded = result?.mode === 'uploaded-csv';

  useEffect(() => {
    let active = true;

    getMeaDemo()
      .then(data => {
        if (active) {
          setResult(data);
          setChannel(data.channels?.[0]?.name || '');
        }
      })
      .catch(err => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const channels = result?.channels || [];

  const activeChannel = channels.some(c => c.name === channel)
    ? channel
    : channels[0]?.name || '';

  const metrics = channels.find(c => c.name === activeChannel);
const comparisonData = channels.map(ch => ({
  channel: ch.name,
  rms: Number(ch.rms) || 0,
  std: Number(ch.std) || 0,
  peakToPeak: Number(ch.peak_to_peak) || 0,
  eventRate: Number(ch.event_rate_hz) || 0
}));
  const chartData = (result?.chart_data || []).map(point => ({
    time: point.time_s,
    voltage: point[activeChannel]
  })).filter(point => Number.isFinite(point.voltage));

  const selectedEvents = (result?.raster_events || [])
    .filter(event => event.channel === activeChannel);

  async function uploadAnalysis() {
    if (!file) {
      setError('Please select a CSV file first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await analyzeMea(file, threshold);

      setResult(data);
      setChannel(data.channels?.[0]?.name || '');
    } catch (err) {
      setError(err.message || 'MEA analysis failed.');
    } finally {
      setLoading(false);
    }
  }

  async function resetDemo() {
    setLoading(true);
    setError('');
    setFile(null);
    setResult(null);
    setChannel('');

    if (inputRef.current) {
      inputRef.current.value = '';
    }

    try {
      const data = await getMeaDemo();

      setResult(data);
      setChannel(data.channels?.[0]?.name || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function exportResults() {
    if (!result) return;

    const escapeCSV = value =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;

    const lines = [
      [
        'Channel',
        'Mean',
        'RMS',
        'Standard Deviation',
        'Peak-to-Peak',
        'Threshold',
        'Candidate Events',
        'Event Rate (Hz)'
      ].join(','),

      ...channels.map(m => [
        escapeCSV(m.name),
        m.mean,
        m.rms,
        m.std,
        m.peak_to_peak,
        m.threshold_mv,
        m.event_count,
        m.event_rate_hz
      ].join(','))
    ];

    const blob = new Blob([lines.join('\n')], {
      type: 'text/csv;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'neurosynapse-mea-results.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

function exportPDFReport() {
  if (!result) return;

  const doc = new jsPDF();

  const events = result.raster_events || [];

  // REPORT TITLE
  doc.setFontSize(20);
  doc.setTextColor(20, 65, 85);
  doc.text('NeuroSynapse OrganoidAI', 14, 20);

  doc.setFontSize(15);
  doc.setTextColor(50, 60, 70);
  doc.text('MEA Analysis Report', 14, 30);

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Generated: ${new Date().toLocaleString()}`,
    14,
    38
  );

  // RECORDING OVERVIEW
  doc.setFontSize(13);
  doc.setTextColor(20, 65, 85);
  doc.text('1. Recording Overview', 14, 51);

  autoTable(doc, {
    startY: 56,
    head: [['Parameter', 'Value']],
    body: [
      ['Data source', isUploaded ? 'Uploaded CSV' : 'Synthetic demo'],
      ['Filename', result.filename || 'Not specified'],
      ['Channels', String(result.channel_count ?? channels.length)],
      ['Sampling rate', `${result.sampling_rate_hz} Hz`],
      ['Duration', `${result.duration_s} seconds`],
      ['Sample count', String(result.sample_count)],
      ['Voltage unit', result.voltage_unit || 'Not specified']
    ],
    theme: 'grid',
    headStyles: { fillColor: [25, 105, 115] },
    styles: { fontSize: 9 }
  });

  // CHANNEL MEASUREMENTS
  doc.setFontSize(13);
  doc.setTextColor(20, 65, 85);
  doc.text(
    '2. Channel Measurements',
    14,
    doc.lastAutoTable.finalY + 12
  );

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 17,
    head: [[
      'Channel',
      'Mean',
      'RMS',
      'Std Dev',
      'Peak-to-Peak',
      'Events',
      'Event Rate'
    ]],
    body: channels.map(ch => [
      ch.name,
      Number(ch.mean).toFixed(5),
      Number(ch.rms).toFixed(5),
      Number(ch.std).toFixed(5),
      Number(ch.peak_to_peak).toFixed(5),
      String(ch.event_count),
      Number(ch.event_rate_hz).toFixed(3)
    ]),
    theme: 'grid',
    headStyles: { fillColor: [25, 105, 115] },
    styles: { fontSize: 7 },
    horizontalPageBreak: true
  });

  // CANDIDATE EVENT SUMMARY
  doc.addPage();

  doc.setFontSize(13);
  doc.setTextColor(20, 65, 85);
  doc.text('3. Candidate Event Summary', 14, 20);

  autoTable(doc, {
    startY: 26,
    head: [['Channel', 'Candidate Events', 'Event Rate (Hz)']],
    body: channels.map(ch => [
      ch.name,
      String(ch.event_count),
      Number(ch.event_rate_hz).toFixed(3)
    ]),
    theme: 'grid',
    headStyles: { fillColor: [25, 105, 115] },
    styles: { fontSize: 9 }
  });

  // EVENT TIMESTAMPS
  doc.setFontSize(13);
  doc.setTextColor(20, 65, 85);
  doc.text(
    '4. Candidate Event Timestamps',
    14,
    doc.lastAutoTable.finalY + 12
  );

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 17,
    head: [['Channel', 'Event Time (seconds)']],
    body: events.length
      ? events.map(event => [
          event.channel,
          Number(event.time_s).toFixed(6)
        ])
      : [['No candidate events', '']],
    theme: 'grid',
    headStyles: { fillColor: [25, 105, 115] },
    styles: { fontSize: 8 }
  });

  // SCIENTIFIC LIMITATIONS
  let finalY = doc.lastAutoTable.finalY + 14;

  if (finalY > 250) {
    doc.addPage();
    finalY = 20;
  }

  doc.setFontSize(13);
  doc.setTextColor(20, 65, 85);
  doc.text('5. Scientific Limitations', 14, finalY);

  doc.setFontSize(9);
  doc.setTextColor(70, 70, 70);

  const disclaimer =
    `${result.notice || ''} ` +
    'Threshold-crossing events are preliminary algorithmic ' +
    'candidates, not validated neuronal spikes. Synthetic demo ' +
    'signals are illustrative and are not experimental recordings. ' +
    'Verify the original recording metadata and voltage units ' +
    'before scientific interpretation.';

  const wrappedText = doc.splitTextToSize(disclaimer, 180);

  doc.text(wrappedText, 14, finalY + 8);

  // PAGE NUMBERS
  const pageCount = doc.internal.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);

    doc.text(
      `NeuroSynapse OrganoidAI | Page ${page} of ${pageCount}`,
      14,
      287
    );
  }

  // DOWNLOAD
  doc.save('NeuroSynapse_MEA_Analysis_Report.pdf');
}

  return (
    <>
      <SectionTitle
        eyebrow="ANALYSIS / ELECTROPHYSIOLOGY"
        title="MEA Analytics"
        description="Explore multichannel signals, review channel measurements and analyze CSV recordings."
        action={
          <Badge tone={isUploaded ? 'green' : 'amber'}>
            {isUploaded ? 'Uploaded CSV' : 'Synthetic demo'}
          </Badge>
        }
      />

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recording input</h2>
            <p>Upload a CSV containing time_s and numeric channel columns.</p>
          </div>
          <Activity size={19} />
        </div>

{/* MULTICHANNEL MEA RASTER PLOT */}
<div className="panel">
  <div className="panel-header">
    <div>
      <h3>Multichannel Raster Plot</h3>
      <p className="muted">
        Candidate event distribution across electrode channels
      </p>
    </div>
    <span className="badge">All channels</span>
  </div>

  <div style={{ marginTop: 24 }}>
    {channels.map((ch) => {
      const events = (result?.raster_events || []).filter(
        (event) => event.channel === ch.name
      );

      const duration = result?.duration_s || 1;

      return (
        <div
          key={ch.name}
          style={{
            display: "grid",
            gridTemplateColumns: "100px 1fr",
            alignItems: "center",
            marginBottom: 18,
            gap: 12
          }}
        >
          <strong style={{ fontSize: 12 }}>
            {ch.name}
          </strong>

          <div
            style={{
              position: "relative",
              height: 30,
              background: "rgba(255,255,255,0.035)",
              borderRadius: 6,
              border: "1px solid rgba(255,255,255,0.07)"
            }}
          >
            {events.map((event, index) => {
              const position =
                (event.time_s / duration) * 100;

              return (
                <span
                  key={`${ch.name}-${event.time_s}-${index}`}
                  title={`${ch.name}: ${event.time_s.toFixed(4)} s`}
                  style={{
                    position: "absolute",
                    left: `${Math.min(100, Math.max(0, position))}%`,
                    top: 4,
                    height: 20,
                    width: 2,
                    background: "#42dbc0",
                    borderRadius: 2
                  }}
                />
              );
            })}
          </div>
        </div>
      );
    })}
  </div>

{/* MEA CHANNEL ACTIVITY HEATMAP */}
<div className="panel" style={{ marginTop: 20 }}>
  <div className="panel-header">
    <div>
      <h3>Channel Activity Heatmap</h3>
      <p className="muted">
        Candidate event density across channels and time intervals
      </p>
    </div>
    <span className="badge">20 time bins</span>
  </div>

  {(() => {
    const binCount = 20;
    const duration = result?.duration_s || 1;
    const events = result?.raster_events || [];

    const rows = channels.map((ch) => {
      const channelEvents = events.filter(
        (event) => event.channel === ch.name
      );

      const counts = Array(binCount).fill(0);

      channelEvents.forEach((event) => {
        const index = Math.min(
          binCount - 1,
          Math.max(
            0,
            Math.floor((event.time_s / duration) * binCount)
          )
        );

        counts[index] += 1;
      });

      return { name: ch.name, counts };
    });

    const maxCount = Math.max(
      1,
      ...rows.flatMap((row) => row.counts)
    );

    return (
      <>
        <div style={{ marginTop: 24 }}>
          {rows.map((row) => (
            <div
              key={row.name}
              style={{
                display: "grid",
                gridTemplateColumns: "100px 1fr",
                gap: 12,
                alignItems: "center",
                marginBottom: 14
              }}
            >
              <strong style={{ fontSize: 12 }}>
                {row.name}
              </strong>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${binCount}, minmax(0, 1fr))`,
                  gap: 4
                }}
              >
                {row.counts.map((count, index) => {
                  const intensity = count / maxCount;

                  return (
                    <div
                      key={index}
                      title={`${row.name} | ${(
                        index * duration / binCount
                      ).toFixed(2)}–${(
                        (index + 1) * duration / binCount
                      ).toFixed(2)} s | ${count} events`}
                      style={{
                        height: 34,
                        borderRadius: 4,
                        background: `rgba(66, 219, 192, ${
                          0.08 + intensity * 0.92
                        })`,
                        border: "1px solid rgba(66,219,192,0.15)"
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginLeft: 112,
            fontSize: 11,
            opacity: 0.65
          }}
        >
          <span>0 s</span>
          <span>{(duration / 2).toFixed(2)} s</span>
          <span>{duration.toFixed(2)} s</span>
        </div>

        <div style={{ marginTop: 22 }}>
          <p className="muted" style={{ fontSize: 12 }}>
            Activity intensity: lower event count to higher event count
          </p>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 5
          }}>
            {[0.08, 0.3, 0.55, 0.8, 1].map((opacity, index) => (
              <div
                key={index}
                style={{
                  width: 35,
                  height: 13,
                  borderRadius: 3,
                  background: `rgba(66,219,192,${opacity})`
                }}
              />
            ))}
            <span className="muted" style={{ fontSize: 11 }}>
              Low → High
            </span>
          </div>
        </div>
      </>
    );
  })()}

  <p className="muted" style={{ marginTop: 18, fontSize: 12 }}>
    Heatmap intensity represents the number of algorithmically detected
    candidate events per time interval. It is not a direct measurement
    of neuronal activity.
  </p>
</div>

  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      marginLeft: 112,
      fontSize: 11,
      opacity: 0.65
    }}
  >
    <span>0 s</span>
    <span>{(result?.duration_s / 2 || 0).toFixed(2)} s</span>
    <span>{(result?.duration_s || 0).toFixed(2)} s</span>
  </div>

  <div style={{ marginTop: 20, fontSize: 12, opacity: 0.7 }}>
    <span style={{ color: "#42dbc0" }}>━</span>
    {" "}Candidate threshold-crossing event
  </div>

  <p className="muted" style={{ marginTop: 14 }}>
    Events are algorithmically detected threshold crossings.
    They should not be interpreted as validated neuronal spikes.
  </p>


</div>

        <div className="toolbar">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={e => {
              setFile(e.target.files?.[0] || null);
              setError('');
            }}
          />

          <button
            className="btn primary"
            disabled={!file || loading}
            onClick={uploadAnalysis}
          >
            {loading ? 'Analyzing...' : 'Analyze CSV'}
          </button>

          <button
            className="btn secondary"
            disabled={loading}
            onClick={resetDemo}
          >
            Load demo signals
          </button>
        </div>

        <div className="toolbar">
          <label>
            <small>Threshold multiplier</small>
            <select
              value={threshold}
              onChange={e => setThreshold(Number(e.target.value))}
            >
              <option value="1">1 × robust deviation</option>
              <option value="2">2 × robust deviation</option>
              <option value="3">3 × robust deviation</option>
              <option value="4">4 × robust deviation</option>
              <option value="5">5 × robust deviation</option>
              <option value="6">6 × robust deviation</option>
              <option value="7">7 × robust deviation</option>
              <option value="8">8 × robust deviation</option>
              <option value="9">9 × robust deviation</option>
              <option value="10">10 × robust deviation</option>
            </select>
          </label>

          {file && <Badge tone="blue">{file.name}</Badge>}
        </div>

        {error && (
          <div className="notice">
            <ShieldCheck size={16} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {loading && (
        <div className="panel">
          <p className="empty">Loading MEA recording...</p>
        </div>
      )}

      {!loading && result && (
        <>
          <div className="stats-grid compact">
            <Stat
              icon={Database}
              label="Channels"
              value={result.channel_count}
              foot="Electrode channels"
            />

            <Stat
              icon={Clock3}
              label="Sampling rate"
              value={`${result.sampling_rate_hz} Hz`}
              foot="Estimated from timestamps"
              tone="blue"
            />

            <Stat
              icon={Waves}
              label="Duration"
              value={`${result.duration_s} s`}
              foot={`${result.sample_count?.toLocaleString()} samples`}
              tone="purple"
            />

            <Stat
              icon={Activity}
              label="Candidate events"
              value={metrics?.event_count ?? '—'}
              foot="Selected channel"
              tone="amber"
            />
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Electrophysiology signal</h2>
                <p>
                  {activeChannel || 'No channel selected'}
                  {' · '}
                  {result.sampling_rate_hz} Hz
                </p>
              </div>

              <select
                value={activeChannel}
                onChange={e => setChannel(e.target.value)}
              >
                {channels.map(item => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="signal-chart">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      stroke="#26364a"
                      strokeDasharray="3 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="time"
                      tick={{ fill: '#8292a8', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      tick={{ fill: '#8292a8', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        background: '#101c2a',
                        border: '1px solid #2a3a4e',
                        borderRadius: 10,
                        color: '#e8f0f7'
                      }}
                      labelFormatter={value => `${value} seconds`}
                    />

                    <Line
                      type="monotone"
                      dataKey="voltage"
                      stroke="#42d7c2"
                      strokeWidth={1.8}
                      dot={false}
                      name="Signal"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="empty">No chart data available.</p>
              )}
            </div>

            <p className="fineprint">
              Signal values retain the input units. The backend currently
              labels voltage as assumed mV; verify the original recording
              metadata before interpreting physical units.
            </p>
          </div>

          <div className="stats-grid compact">
            <Stat
              icon={Activity}
              label="Mean"
              value={metrics ? metrics.mean.toFixed(5) : '—'}
              foot="Signal average"
            />

            <Stat
              icon={Gauge}
              label="RMS"
              value={metrics ? metrics.rms.toFixed(5) : '—'}
              foot="Root mean square"
              tone="blue"
            />

            <Stat
              icon={Waves}
              label="Peak-to-peak"
              value={metrics ? metrics.peak_to_peak.toFixed(5) : '—'}
              foot="Maximum minus minimum"
              tone="purple"
            />

            <Stat
              icon={Activity}
              label="Standard deviation"
              value={metrics ? metrics.std.toFixed(5) : '—'}
              foot="Signal variability"
              tone="amber"
            />
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Channel measurements</h2>
                <p>Descriptive statistics for all electrode channels.</p>
              </div>

              
<div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
  <button className="btn secondary" onClick={exportResults}>
    <Download size={15} /> Export CSV
  </button>

  <button className="btn primary" onClick={exportPDFReport}>
    <Download size={15} /> Download PDF Report
  </button>
</div>

            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th>Mean</th>
                    <th>RMS</th>
                    <th>Std</th>
                    <th>Peak-to-peak</th>
                    <th>Events</th>
                    <th>Event rate (Hz)</th>
                  </tr>
                </thead>

                <tbody>
                  {channels.map(m => (
                    <tr key={m.name}>
                      <td className="id-cell">{m.name}</td>
                      <td>{m.mean.toFixed(5)}</td>
                      <td>{m.rms.toFixed(5)}</td>
                      <td>{m.std.toFixed(5)}</td>
                      <td>{m.peak_to_peak.toFixed(5)}</td>
                      <td>{m.event_count}</td>
                      <td>{m.event_rate_hz.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

{/* INTERACTIVE CHANNEL COMPARISON DASHBOARD */}
<div className="panel">
  <div className="panel-heading">
    <div>
      <h2>Channel Comparison Dashboard</h2>
      <p>
        Compare signal characteristics across all electrode channels.
      </p>
    </div>
    <Activity size={19} />
  </div>

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
      gap: 22,
      marginTop: 24
    }}
  >
    {/* RMS COMPARISON */}
    <div>
      <h3>RMS Voltage</h3>
      <p className="muted">Signal magnitude by channel</p>

      <div style={{ width: "100%", height: 230 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData}>
            <CartesianGrid stroke="#26364a" strokeDasharray="3 4" />
            <XAxis
              dataKey="channel"
              tick={{ fill: "#8292a8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#8292a8", fontSize: 10 }}
              width={48}
            />
            <Tooltip
              contentStyle={{
                background: "#101c2a",
                border: "1px solid #2a3a4e",
                borderRadius: 10,
                color: "#e8f0f7"
              }}
            />
            <Bar
              dataKey="rms"
              name="RMS"
              fill="#42d7c2"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* STANDARD DEVIATION */}
    <div>
      <h3>Signal Variability</h3>
      <p className="muted">Standard deviation by channel</p>

      <div style={{ width: "100%", height: 230 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData}>
            <CartesianGrid stroke="#26364a" strokeDasharray="3 4" />
            <XAxis
              dataKey="channel"
              tick={{ fill: "#8292a8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#8292a8", fontSize: 10 }}
              width={48}
            />
            <Tooltip
              contentStyle={{
                background: "#101c2a",
                border: "1px solid #2a3a4e",
                borderRadius: 10,
                color: "#e8f0f7"
              }}
            />
            <Bar
              dataKey="std"
              name="Standard deviation"
              fill="#8b83ed"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* PEAK TO PEAK */}
    <div>
      <h3>Peak-to-Peak Amplitude</h3>
      <p className="muted">Signal range by channel</p>

      <div style={{ width: "100%", height: 230 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData}>
            <CartesianGrid stroke="#26364a" strokeDasharray="3 4" />
            <XAxis
              dataKey="channel"
              tick={{ fill: "#8292a8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#8292a8", fontSize: 10 }}
              width={48}
            />
            <Tooltip
              contentStyle={{
                background: "#101c2a",
                border: "1px solid #2a3a4e",
                borderRadius: 10,
                color: "#e8f0f7"
              }}
            />
            <Bar
              dataKey="peakToPeak"
              name="Peak-to-peak"
              fill="#e5ad62"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* EVENT RATE */}
    <div>
      <h3>Candidate Event Rate</h3>
      <p className="muted">Threshold-crossing candidates per second</p>

      <div style={{ width: "100%", height: 230 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData}>
            <CartesianGrid stroke="#26364a" strokeDasharray="3 4" />
            <XAxis
              dataKey="channel"
              tick={{ fill: "#8292a8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#8292a8", fontSize: 10 }}
              width={48}
            />
            <Tooltip
              contentStyle={{
                background: "#101c2a",
                border: "1px solid #2a3a4e",
                borderRadius: 10,
                color: "#e8f0f7"
              }}
            />
            <Bar
              dataKey="eventRate"
              name="Candidate events / second"
              fill="#4d9ee8"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>

  <div className="fineprint" style={{ marginTop: 20 }}>
    All charts use measurements from the current recording.
    Event rates represent algorithmically detected threshold-crossing
    candidates, not validated neuronal firing rates.
    Verify voltage units against the original recording metadata.
  </div>
</div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Candidate event timestamps</h2>
                <p>
                  {activeChannel} · {selectedEvents.length} detected
                  threshold-crossing candidates
                </p>
              </div>
              <Badge tone="blue">Not validated spikes</Badge>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th>Event time (seconds)</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedEvents.slice(0, 100).map((event, index) => (
                    <tr key={`${event.channel}-${event.time_s}-${index}`}>
                      <td className="id-cell">{event.channel}</td>
                      <td>{event.time_s.toFixed(6)}</td>
                    </tr>
                  ))}

                  {!selectedEvents.length && (
                    <tr>
                      <td colSpan="2" className="empty">
                        No candidate events detected for this channel.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {selectedEvents.length > 100 && (
              <p className="fineprint">
                Showing the first 100 of {selectedEvents.length} events.
              </p>
            )}
          </div>

          <div className="panel info-panel">
            <ShieldCheck size={18} />
            <div>
              <strong>Scientific interpretation and limitations</strong>
              <p>
                {result.notice}
                {' '}Threshold-crossing events are preliminary candidates,
                not confirmed neuronal spikes. Synthetic demo signals
                are not experimental recordings.
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}


function Comparison(){const [left,setLeft]=useState('Compound A'),[right,setRight]=useState('Vehicle');const a=drugs.find(d=>d.name===left),b=drugs.find(d=>d.name===right);const data=[{metric:'Viability',a:a.viability,b:b.viability},{metric:'Network activity',a:a.activity,b:b.activity},{metric:'Morphology score',a:a.morphology,b:b.morphology}];return <><SectionTitle eyebrow="ANALYSIS / TREATMENT REVIEW" title="Drug Comparison" description="Compare illustrative group-level indicators side by side." action={<Badge tone="amber">Example dataset</Badge>}/><div className="panel"><div className="panel-heading"><div><h2>Choose comparison groups</h2><p>Change either selection to update the chart</p></div><FlaskConical size={18} className="muted-icon"/></div><div className="compare-selects"><label>Group A<select value={left} onChange={e=>setLeft(e.target.value)}>{drugs.map(d=><option key={d.name}>{d.name}</option>)}</select></label><div className="versus">VS</div><label>Group B<select value={right} onChange={e=>setRight(e.target.value)}>{drugs.map(d=><option key={d.name}>{d.name}</option>)}</select></label></div><div className="comparison-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} barGap={8}><CartesianGrid stroke="#26364a" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="metric" tick={{fill:'#9aabc0',fontSize:10}} axisLine={false} tickLine={false}/><YAxis domain={[0,100]} tick={{fill:'#8292a8',fontSize:10}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#101c2a',border:'1px solid #2a3a4e',borderRadius:10,color:'#e8f0f7'}}/><Bar dataKey="a" name={left} fill="#42d7c2" radius={[5,5,0,0]}/><Bar dataKey="b" name={right} fill="#779dff" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div><div className="legend"><span><i className="dot teal-dot"/>{left}</span><span><i className="dot blue-dot"/>{right}</span></div></div><div className="panel info-panel"><ShieldCheck size={18}/><div><strong>Interpretation note</strong><p>Scores are fabricated for demonstrating interactive comparison controls. They do not represent drug efficacy, safety, toxicity, or biological response and should not guide experimental or clinical decisions.</p></div></div></>}
function ResearchHub(){const [steps,setSteps]=useState([false,false,false,false]),[started,setStarted]=useState(false),[report,setReport]=useState(false);const labels=[['Input validation','Check sample metadata and file formats'],['Image feature extraction','Connect a validated segmentation model'],['MEA feature analysis','Connect spike and burst analysis pipeline'],['Research summary','Compile reviewed outputs into a report']];const done=steps.filter(Boolean).length;function run(){setStarted(true);setSteps([true,true,true,true])}function makeReport(){const body=`NEUROSYNAPSE ORGANOIDAI — DEMO RESEARCH SUMMARY\nGenerated: ${new Date().toLocaleString()}\n\nWorkspace status: Prototype demonstration\nWorkflow checklist: ${done}/4 marked complete\n\nIMPORTANT: This report contains no experimental findings. All charts, measurements and signals in this prototype are synthetic examples.\n\nNext steps: Connect validated image segmentation, morphology extraction, MEA signal processing, secure data storage and review workflows.`;download('neurosynapse-demo-report.txt',body);setReport(true)}return <><SectionTitle eyebrow="INTELLIGENCE / WORKFLOW" title="AI Research Hub" description="A transparent workflow console and report builder for the OrganoidAI prototype." action={<Badge tone="purple"><Sparkles size={12}/> AI-ready</Badge>}/><div className="hub-grid"><div className="panel"><div className="panel-heading"><div><h2>Research workflow</h2><p>Prototype pipeline stages and readiness</p></div><Badge tone={started?'green':'blue'}>{started?'Demo completed':'Ready to run'}</Badge></div><div className="progress-track"><span style={{width:`${done/4*100}%`}}/></div><div className="progress-label"><span>{done} of 4 stages checked</span><span>{Math.round(done/4*100)}%</span></div><div className="workflow-list">{labels.map(([title,desc],i)=><label className="workflow-step" key={title}><input type="checkbox" checked={steps[i]} onChange={e=>setSteps(s=>s.map((v,j)=>j===i?e.target.checked:v))}/><span className="step-check">{steps[i]?<Check size={14}/>:i+1}</span><span className="step-copy"><strong>{title}</strong><small>{desc}</small></span><Badge tone={steps[i]?'green':'gray'}>{steps[i]?'Checked':'Pending'}</Badge></label>)}</div><div className="button-row"><button className="btn primary" onClick={run}><Play size={15}/> Run demo workflow</button><button className="btn secondary" onClick={()=>{setSteps([false,false,false,false]);setStarted(false);setReport(false)}}><RefreshCw size={15}/> Reset</button></div><p className="fineprint">Running this workflow checks off the UI stages only. It does not invoke an AI model.</p></div><div className="panel hub-aside"><div className="ai-orb"><BrainCircuit size={28}/></div><Badge tone="purple">Research assistant concept</Badge><h2>From raw data to insight</h2><p>One coordinated workspace for imaging, morphology and electrophysiology review.</p><div className="hub-points"><span><Check size={14}/> Traceable workflow stages</span><span><Check size={14}/> Human review checkpoints</span><span><Check size={14}/> Exportable demo summary</span></div><button className="btn secondary full" onClick={makeReport}><FileText size={15}/> Generate research report</button>{report&&<p className="report-confirm"><Check size={14}/> Demo report downloaded.</p>}</div></div><div className="panel info-panel"><ShieldCheck size={18}/><div><strong>Responsible AI boundary</strong><p>The current application is a frontend prototype. AI-generated interpretations, biological conclusions and automated recommendations are not implemented. Any future model output should include provenance, uncertainty, validation and researcher review.</p></div></div></>}
function download(name,text){const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}

function AIResearchHub() {
  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function handleSearch(event) {
    event.preventDefault();

    if (query.trim().length < 3) {
      setError('Enter at least 3 characters.');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);
    setArticles([]);

    try {
      const data = await searchResearch(query.trim(), 10);
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.message || 'Unable to search research papers.');
    } finally {
      setLoading(false);
    }
  }

  function exportResults() {
    if (!articles.length) return;

    const headers = [
      'PMID',
      'Title',
      'Authors',
      'Journal',
      'Year',
      'Abstract',
      'URL'
    ];

    const escapeCSV = value =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;

    const rows = articles.map(article => [
      article.pmid,
      article.title,
      article.authors.join('; '),
      article.journal,
      article.year,
      article.abstract,
      article.url
    ]);

    const csv = [
      headers,
      ...rows
    ].map(row => row.map(escapeCSV).join(',')).join('\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'neurosynapse-research-results.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <>
      <SectionTitle
        eyebrow="RESEARCH / LITERATURE INTELLIGENCE"
        title="AI Research Hub"
        description="Explore published biomedical literature and retrieve research abstracts from NCBI PubMed."
        action={<Badge tone="green">PubMed connected</Badge>}
      />

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h2>Research paper search</h2>
            <p>Search real biomedical research publications.</p>
          </div>
        </div>

        <form onSubmit={handleSearch}>
          <div style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap'
          }}>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Try: brain organoid morphology"
              style={{
                flex: 1,
                minWidth: 220,
                padding: 13,
                borderRadius: 9,
                border: '1px solid var(--border)',
                background: 'var(--panel)',
                color: 'var(--text)'
              }}
            />

            <button
              className="btn primary"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search research'}
            </button>
          </div>
        </form>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          marginTop: 15
        }}>
          {[
            'brain organoid',
            'organoid morphology',
            'neural electrophysiology',
            'multi electrode array'
          ].map(term => (
            <button
              key={term}
              type="button"
              className="btn secondary"
              onClick={() => setQuery(term)}
            >
              {term}
            </button>
          ))}
        </div>

        {error && (
          <div className="notice" style={{ marginTop: 15 }}>
            <strong>Search error</strong>
            <span>{error}</span>
          </div>
        )}
      </div>

      {searched && !loading && !error && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h2>Research results</h2>
              <p>
                {articles.length} publications retrieved from PubMed.
              </p>
            </div>

            <button
              className="btn secondary"
              onClick={exportResults}
              disabled={!articles.length}
            >
              Export CSV
            </button>
          </div>

          {!articles.length ? (
            <p className="empty">
              No publications found. Try another search phrase.
            </p>
          ) : (
            <div style={{
              display: 'grid',
              gap: 15
            }}>
              {articles.map(article => (
                <article
                  key={article.pmid}
                  style={{
                    padding: 17,
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    background: 'var(--panel)'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap'
                  }}>
                    <Badge tone="blue">
                      PMID: {article.pmid}
                    </Badge>

                    <span className="muted">
                      {article.year}
                    </span>
                  </div>

                  <h3 style={{ marginTop: 12 }}>
                    {article.title}
                  </h3>

                  <p className="muted">
                    {article.authors.slice(0, 5).join(', ')}
                    {article.authors.length > 5 ? ' et al.' : ''}
                  </p>

                  <p>
                    <strong>Journal:</strong> {article.journal}
                  </p>

                  <details style={{ marginTop: 12 }}>
                    <summary style={{
                      cursor: 'pointer',
                      fontWeight: 600
                    }}>
                      Read abstract
                    </summary>

                    <p style={{
                      whiteSpace: 'pre-line',
                      lineHeight: 1.7,
                      marginTop: 12
                    }}>
                      {article.abstract}
                    </p>
                  </details>

                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn secondary"
                    style={{
                      display: 'inline-flex',
                      marginTop: 15,
                      textDecoration: 'none'
                    }}
                  >
                    View original publication ↗
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="panel">
          <p>Searching PubMed and retrieving article information...</p>
        </div>
      )}

      <div className="panel info-panel">
        <div>
          <strong>Research source and scientific notice</strong>
          <p>
            Literature is retrieved from NCBI PubMed using its
            E-utilities API. Article abstracts and bibliographic
            information are supplied by the original records.
            The presence of an article in search results does not
            establish that its findings are independently verified.
            Review the original publication before drawing scientific
            conclusions.
          </p>
          <p>
            Source: NCBI PubMed —
            {' '}
            <a
              href="https://pubmed.ncbi.nlm.nih.gov/"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://pubmed.ncbi.nlm.nih.gov/
            </a>
          </p>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState('');

  const [summary, setSummary] = useState(null);
  const [morphology, setMorphology] = useState([]);
  const [apiStatus, setApiStatus] = useState('checking');
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadBackendData() {
      try {
        const [health, summaryData, morphologyData] =
          await Promise.all([
            getHealth(),
            getSummary(),
            getMorphology()
          ]);

        if (!active) return;

        if (health.status !== 'ok') {
          throw new Error('Backend health check failed');
        }

        setSummary(summaryData);
        setMorphology(morphologyData.samples || []);
        setApiStatus('connected');
        setApiError('');
      } catch (error) {
        if (!active) return;

        setApiStatus('disconnected');
        setApiError(error.message);
      }
    }

    loadBackendData();

    return () => {
      active = false;
    };
  }, []);

  const navItem =
    nav.find(item => item.id === page) || nav[0];

  function go(id) {
    setPage(id);
    setMobile(false);
  }

  let content;

  switch (page) {
    case 'image':
      content = <ImageLab />;
      break;

    case 'morphology':
      content = (
        <Morphology samples={morphology} />
      );
      break;

    case 'mea':
      content = <MEALab />;
      break;

    case 'comparison':
      content = <Comparison />;
      break;

    case 'hub':
      content = <ResearchHub />;
      break;

    default:
      content = (
        <Dashboard
          go={go}
          summary={summary}
          apiStatus={apiStatus}
        />
      );
  }

  return (
    <div className="app-shell">

      {mobile && (
        <button
          className="scrim"
          onClick={() => setMobile(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${mobile ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <BrainCircuit size={22} />
          </div>

          <div>
            <strong>NeuroSynapse</strong>
            <span>
              ORGANOID<span className="brand-accent">AI</span>
            </span>
          </div>

          <button
            className="mobile-close icon-btn"
            onClick={() => setMobile(false)}
          >
            <X size={17} />
          </button>
        </div>

        <div className="workspace-switch">
          <div className="workspace-icon">
            <Atom size={16} />
          </div>

          <div>
            <strong>Research workspace</strong>
            <small>Personal environment</small>
          </div>

          <ChevronDown size={14} />
        </div>

        <nav>
          {['WORKSPACE', 'ANALYSIS', 'INTELLIGENCE'].map(group => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>

              {nav.filter(n => n.group === group).map(item => (
                <button
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  onClick={() => go(item.id)}
                >
                  <item.icon size={16} />
                  <span>{item.label}</span>
                  {page === item.id && <i />}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-head">
              <span className="live-dot" />
              SYSTEM STATUS
            </div>

            <strong>
              {apiStatus === 'connected'
                ? 'Backend connected'
                : apiStatus === 'checking'
                ? 'Checking backend...'
                : 'Backend disconnected'}
            </strong>

            <small>
              {apiStatus === 'connected'
                ? 'FastAPI responding'
                : apiStatus === 'checking'
                ? 'Please wait'
                : 'Check Python server'}
            </small>
          </div>

          <button
            className="nav-item"
            onClick={() => go('hub')}
          >
            <CircleHelp size={16} />
            <span>Help & documentation</span>
          </button>

          <div className="profile">
            <div className="avatar">NS</div>
            <div>
              <strong>Researcher</strong>
              <small>Demo account</small>
            </div>
            <Settings2 size={16} />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="mobile-menu icon-btn"
              onClick={() => setMobile(true)}
            >
              <Menu size={19} />
            </button>

            <div className="breadcrumbs">
              Workspace <ChevronRight size={13} />
              <strong>{navItem.label}</strong>
            </div>
          </div>

          <div className="top-right">
            <div className="top-search">
              <Search size={14} />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search workspace"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    const q = search.toLowerCase();

                    go(
                      q.includes('image') ? 'image' :
                      q.includes('mea') ? 'mea' :
                      q.includes('drug') ? 'comparison' :
                      q.includes('morph') ? 'morphology' :
                      'dashboard'
                    );
                  }
                }}
              />

              <kbd>⌘ K</kbd>
            </div>

            <button className="icon-btn top-icon" title="Notifications">
              <Bell size={17} />
            </button>

            <div className="top-avatar">NS</div>
          </div>
        </header>

        <div className="page-content">

          {apiStatus === 'disconnected' && (
            <div className="panel info-panel">
              <ShieldCheck size={18} />
              <div>
                <strong>Backend connection unavailable</strong>
                <p>{apiError}</p>
              </div>
            </div>
          )}

          {content}

          <footer className="footer">
            <span>© 2026 NeuroSynapse OrganoidAI</span>
            <span>
              <span className="live-dot" />
              {apiStatus === 'connected'
                ? 'Connected · Synthetic demo data'
                : 'Local prototype'}
            </span>
          </footer>

        </div>
      </main>
    </div>
  );
}

