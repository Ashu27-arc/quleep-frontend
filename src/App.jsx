import { useState, useRef, useCallback } from 'react';
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import ModelViewer from './components/ModelViewer';
import PropertiesPanel from './components/PropertiesPanel';
import { useStudioState } from './hooks/useStudioState';
import { FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';

function App() {
  const {
    models,
    activeModel,
    setActiveModel,
    settings,
    updateSetting,
    modelStats,
    setModelStats,
    isLoadingModels,
    isUploading,
    uploadProgress,
    isSavingSettings,
    backendStatus,
    toast,
    handleUpload,
    handleDeleteModel,
    handleSaveSettings,
    refreshModels,
  } = useStudioState();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [zoomTrigger, setZoomTrigger] = useState({ seq: 0, direction: 'in' });

  const studioRef = useRef(null);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      studioRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  return (
    <div
      ref={studioRef}
      className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden"
    >
      <TopNav
        activeModel={activeModel}
        backendStatus={backendStatus}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onToggleProperties={() => setPropertiesOpen((prev) => !prev)}
      />

      <main className="flex-1 flex min-h-0 relative">
        <Sidebar
          models={models}
          activeModel={activeModel}
          onSelectModel={(model) => {
            setActiveModel(model);
            setModelStats(null);
          }}
          onUpload={handleUpload}
          onDeleteModel={handleDeleteModel}
          onRefresh={refreshModels}
          isLoadingModels={isLoadingModels}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <ModelViewer
          activeModel={activeModel}
          settings={settings}
          onStatsReady={setModelStats}
          resetTrigger={resetTrigger}
          zoomTrigger={zoomTrigger}
        />

        <PropertiesPanel
          settings={settings}
          onUpdateSetting={updateSetting}
          onSaveSettings={handleSaveSettings}
          isSavingSettings={isSavingSettings}
          onResetCamera={() => setResetTrigger((n) => n + 1)}
          onZoomIn={() =>
            setZoomTrigger((prev) => ({ seq: prev.seq + 1, direction: 'in' }))
          }
          onZoomOut={() =>
            setZoomTrigger((prev) => ({ seq: prev.seq + 1, direction: 'out' }))
          }
          activeModel={activeModel}
          modelStats={modelStats}
          isOpen={propertiesOpen}
          onClose={() => setPropertiesOpen(false)}
        />
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700 shadow-2xl text-xs font-medium text-white animate-fade-in">
          {toast.type === 'success' && (
            <FiCheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          {toast.type === 'error' && (
            <FiAlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          {toast.type === 'info' && (
            <FiInfo className="w-4 h-4 text-indigo-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
