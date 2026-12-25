import {
  FiBox,
  FiMaximize2,
  FiMinimize2,
  FiMenu,
  FiSliders,
  FiWifi,
  FiWifiOff,
} from 'react-icons/fi';

const TopNav = ({
  activeModel,
  backendStatus,
  isFullscreen,
  onToggleFullscreen,
  onToggleSidebar,
  onToggleProperties,
}) => {
  return (
    <header className="h-14 shrink-0 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 flex items-center justify-between z-30">
      {/* Left: Brand & Mobile Sidebar Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Toggle Models Sidebar"
          aria-label="Toggle Models Sidebar"
        >
          <FiMenu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FiBox className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white leading-none">
              3D Product Studio
            </h1>
            <p className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
              WebGL &amp; Three.js Inspector
            </p>
          </div>
        </div>
      </div>

      {/* Center: Active Model Pill */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/70 max-w-xs">
        <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
        <span className="text-xs font-medium text-slate-200 truncate">
          {activeModel ? activeModel.name : 'No model selected'}
        </span>
        {activeModel?.fileType && (
          <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-700 text-indigo-300">
            {activeModel.fileType}
          </span>
        )}
      </div>

      {/* Right: Status, Fullscreen, Mobile Properties Toggle */}
      <div className="flex items-center gap-2">
        <div
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
            backendStatus === 'online'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : backendStatus === 'offline'
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
          title={`Backend API is ${backendStatus}`}
        >
          {backendStatus === 'online' ? (
            <FiWifi className="w-3.5 h-3.5" />
          ) : (
            <FiWifiOff className="w-3.5 h-3.5" />
          )}
          <span className="capitalize">{backendStatus}</span>
        </div>

        <button
          onClick={onToggleFullscreen}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Viewer'}
          aria-label="Toggle Fullscreen"
        >
          {isFullscreen ? (
            <FiMinimize2 className="w-4 h-4" />
          ) : (
            <FiMaximize2 className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={onToggleProperties}
          className="xl:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Toggle Properties Panel"
          aria-label="Toggle Properties Panel"
        >
          <FiSliders className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export default TopNav;
