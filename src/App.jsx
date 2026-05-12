import { useState } from 'react';

export default function App() {
  const [files, setFiles] = useState([]);
  const [outputDir, setOutputDir] = useState('');
  const [log, setLog] = useState([]);
  const [format, setFormat] = useState('jpg');
  const [quality, setQuality] = useState(80);
  const [mode, setMode] = useState('ratio');
  const [value, setValue] = useState(100);

  const appendLog = (msg) => setLog((v) => [...v, msg]);

  const pickImages = async () => {
    const selected = await window.imageTool.pickImages();
    setFiles(selected);
    setLog([]);
    if (selected.length) appendLog(`已选择 ${selected.length} 张图片`);
  };

  const processImages = async () => {
    if (!files.length) {
      appendLog('请先选择图片。');
      return;
    }
    appendLog('开始处理...');
    const options = {
      mode,
      ratio: mode === 'ratio' ? Number(value) : undefined,
      longEdge: mode === 'longEdge' ? Number(value) : undefined,
      width: mode === 'width' ? Number(value) : undefined,
      height: mode === 'height' ? Number(value) : undefined,
      format,
      quality: Number(quality)
    };

    const res = await window.imageTool.processImages({ files, options });
    setOutputDir(res.outputDir);
    appendLog(`处理完成，共 ${res.results.length} 张。`);
    res.results.forEach((r, i) => appendLog(`${i + 1}. ${r.output} (${r.width}x${r.height})`));
  };

  const exportZip = async () => {
    if (!outputDir) return;
    appendLog('正在生成 ZIP...');
    const res = await window.imageTool.exportZip({ outputDir });
    appendLog(res.canceled ? '已取消导出。' : `ZIP 导出完成：${res.zipPath}`);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-slate-100 p-6 text-slate-900">
      <section className="mx-auto w-full max-w-5xl rounded-3xl border border-slate-200 bg-white/80 p-7 shadow-2xl backdrop-blur">
        <h1 className="text-3xl font-semibold">Image Batch Studio</h1>
        <p className="mt-2 text-slate-500">Electron + React + Vite + Tailwind 本地批量图片处理</p>

        <div className="mt-5 flex items-center gap-3">
          <button onClick={pickImages} className="rounded-xl bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">选择图片</button>
          <span className="text-slate-500">{files.length ? `已选择 ${files.length} 张图片` : '尚未选择图片'}</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="text-sm text-slate-500">输出格式
            <select value={format} onChange={(e) => setFormat(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900">
              <option value="jpg">JPG</option><option value="png">PNG</option>
            </select>
          </label>

          <label className="text-sm text-slate-500">压缩质量 (1-100)
            <input type="number" min="1" max="100" value={quality} onChange={(e) => setQuality(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900" />
          </label>

          <label className="text-sm text-slate-500">缩放模式
            <select value={mode} onChange={(e) => setMode(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900">
              <option value="ratio">按比例 (%)</option><option value="longEdge">按长边像素</option><option value="width">按宽度像素</option><option value="height">按高度像素</option>
            </select>
          </label>

          <label className="text-sm text-slate-500">数值
            <input type="number" min="1" value={value} onChange={(e) => setValue(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900" />
          </label>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={processImages} className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-50">批量处理</button>
          <button onClick={exportZip} disabled={!outputDir} className="rounded-xl border border-slate-300 bg-white px-4 py-2 disabled:opacity-50">导出 ZIP</button>
        </div>

        <pre className="mt-5 min-h-44 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-wrap">{log.join('\n')}</pre>
      </section>
    </main>
  );
}
