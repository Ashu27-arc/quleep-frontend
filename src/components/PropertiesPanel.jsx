import {
  FiRotateCcw,
  FiZoomIn,
  FiZoomOut,
  FiRefreshCw,
  FiGrid,
  FiSave,
  FiInfo,
  FiX,
} from 'react-icons/fi';

const BG_PRESETS = [
  { label: 'Studio Slate', value: '#0f172a' },
  { label: 'Obsidian', value: '#09090b' },
  { label: 'Deep Navy', value: '#0b132b' },
  { label: 'Charcoal', value: '#1e293b' },
  { label: 'Warm Gray', value: '#27272a' },
  { label: 'Light Studio', value: '#e2e8f0' },
];

const formatBytes = (bytes) => {
  if (!bytes) return '—';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const PropertiesPanel = ({
  settings,
  onUpdateSetting,
  onSaveSettings,
  isSavingSettings,
  onResetCamera,
  onZoomIn,
  onZoomOut,
  activeModel,
  modelStats,
  isOpen,
  onClose,
}) => {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 xl:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed xl:static inset-y-0 right-0 z-40 w-80 shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full xl:translate-x-0'
        }`}
      >
        <div className="h-12 px-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Studio Properties
          </span>
          <button
            onClick={onClose}
            className="xl:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Background Color */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200">
                Background Color
              </label>
              <span className="text-[11px] font-mono text-slate-400 uppercase">
                {settings.backgroundColor}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="color"
                value={settings.backgroundColor}
                onChange={(e) => onUpdateSetting('backgroundColor', e.target.value)}
                className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer p-0.5"
                aria-label="Background Color Picker"
              />
              <div className="flex flex-wrap gap-1.5">
                {BG_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    onClick={() => onUpdateSetting('backgroundColor', preset.value)}
                    title={preset.label}
                    className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                      settings.backgroundColor.toLowerCase() === preset.value.toLowerCase()
                        ? 'border-indigo-400 ring-2 ring-indigo-500/40'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: preset.value }}
                  />
                ))}
              </div>
            </div>
          </section>

          <hr className="border-slate-800" />

          {/* Wireframe & Material */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-200">Wireframe Mode</p>
                <p className="text-[11px] text-slate-400">
                  Inspect mesh topology
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.wireframe}
                onClick={() => onUpdateSetting('wireframe', !settings.wireframe)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  settings.wireframe ? 'bg-indigo-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    settings.wireframe ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-200">
                  Material Tint
                </label>
                {settings.materialColor && (
                  <button
                    onClick={() => onUpdateSetting('materialColor', '')}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 cursor-pointer"
                  >
                    Reset Original
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={settings.materialColor || '#ffffff'}
                  onChange={(e) => onUpdateSetting('materialColor', e.target.value)}
                  className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 cursor-pointer p-0.5"
                  aria-label="Material Color Picker"
                />
                <span className="text-xs text-slate-400">
                  {settings.materialColor
                    ? `Override: ${settings.materialColor.toUpperCase()}`
                    : 'Using original model materials'}
                </span>
              </div>
            </div>
          </section>

          <hr className="border-slate-800" />

          {/* Camera & Scene Controls */}
          <section className="space-y-3">
            <p className="text-xs font-semibold text-slate-200">Camera &amp; Scene</p>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={onResetCamera}
                className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
              >
                <FiRotateCcw className="w-4 h-4 text-indigo-400" />
                <span>Reset</span>
              </button>
              <button
                onClick={onZoomIn}
                className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
              >
                <FiZoomIn className="w-4 h-4 text-indigo-400" />
                <span>Zoom In</span>
              </button>
              <button
                onClick={onZoomOut}
                className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
              >
                <FiZoomOut className="w-4 h-4 text-indigo-400" />
                <span>Zoom Out</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiRefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Auto-Rotate Model</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoRotate}
                onClick={() => onUpdateSetting('autoRotate', !settings.autoRotate)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  settings.autoRotate ? 'bg-indigo-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                    settings.autoRotate ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiGrid className="w-3.5 h-3.5 text-slate-400" />
                <span>Floor Grid</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showGrid}
                onClick={() => onUpdateSetting('showGrid', !settings.showGrid)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  settings.showGrid ? 'bg-indigo-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                    settings.showGrid ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          <hr className="border-slate-800" />

          {/* Model Information */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <FiInfo className="w-3.5 h-3.5 text-indigo-400" />
              <span>Model Information</span>
            </div>

            {activeModel ? (
              <div className="rounded-xl bg-slate-800/50 border border-slate-800 p-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Name</span>
                  <span className="text-slate-200 font-medium truncate">
                    {activeModel.name}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Format</span>
                  <span className="text-indigo-400 uppercase font-semibold">
                    {activeModel.fileType}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">File Size</span>
                  <span className="text-slate-200">
                    {formatBytes(activeModel.fileSize)}
                  </span>
                </div>
                {modelStats && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Meshes</span>
                      <span className="text-slate-200">{modelStats.meshes}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Vertices</span>
                      <span className="text-slate-200">
                        {modelStats.vertices.toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Select or upload a model to view details.
              </p>
            )}
          </section>
        </div>

        {/* Save Settings Footer */}
        <div className="p-4 border-t border-slate-800 shrink-0">
          <button
            onClick={onSaveSettings}
            disabled={isSavingSettings}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-500/20 cursor-pointer"
          >
            <FiSave className="w-4 h-4" />
            <span>{isSavingSettings ? 'Saving...' : 'Save Studio Settings'}</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default PropertiesPanel;
