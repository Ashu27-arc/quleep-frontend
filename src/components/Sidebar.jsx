import { useState, useRef } from 'react';
import {
  FiUploadCloud,
  FiBox,
  FiTrash2,
  FiRefreshCw,
  FiAlertCircle,
  FiX,
} from 'react-icons/fi';

const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
const ALLOWED_EXTS = ['.glb', '.gltf'];

const formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const Sidebar = ({
  models,
  activeModel,
  onSelectModel,
  onUpload,
  onDeleteModel,
  onRefresh,
  isLoadingModels,
  isUploading,
  uploadProgress,
  isOpen,
  onClose,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef(null);

  const validateAndUpload = async (file) => {
    setValidationError('');
    if (!file) return;

    const fileName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTS.some((ext) => fileName.endsWith(ext));
    if (!hasValidExt) {
      setValidationError('Only .glb and .gltf files are supported.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setValidationError('File size exceeds the 50 MB limit.');
      return;
    }

    if (file.size === 0) {
      setValidationError('Cannot upload an empty file.');
      return;
    }

    try {
      await onUpload(file);
    } catch {
      // Error toast is handled by useStudioState
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndUpload(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndUpload(file);
    e.target.value = '';
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile Header */}
        <div className="lg:hidden h-14 px-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">Models Library</span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Dropzone */}
        <div className="p-4 border-b border-slate-800">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`relative rounded-xl border-2 border-dashed p-5 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-indigo-400 bg-indigo-500/10'
                : 'border-slate-700 hover:border-indigo-500/60 hover:bg-slate-800/50'
            } ${isUploading ? 'pointer-events-none opacity-80' : ''}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb,.gltf"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-10 h-10 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto mb-2.5">
              <FiUploadCloud className="w-5 h-5" />
            </div>
            <p className="text-xs font-medium text-slate-200">
              {isUploading ? `Uploading... ${uploadProgress}%` : 'Drop GLB / GLTF here'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              or click to browse (max 50 MB)
            </p>

            {isUploading && (
              <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-indigo-500 h-full transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>

          {validationError && (
            <div className="mt-2.5 flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2.5">
              <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Models List Header */}
        <div className="px-4 py-3 flex items-center justify-between border-b border-slate-800/60">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Uploaded Models ({models.length})
          </span>
          <button
            onClick={onRefresh}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh Models"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 ${isLoadingModels ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Models List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {isLoadingModels ? (
            <div className="space-y-2 p-1">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-14 rounded-xl bg-slate-800/60 animate-pulse"
                />
              ))}
            </div>
          ) : models.length === 0 ? (
            <div className="text-center py-10 px-4">
              <FiBox className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-400">No models uploaded yet</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Upload a .glb or .gltf file above to inspect it in 3D.
              </p>
            </div>
          ) : (
            models.map((model) => {
              const isActive = activeModel?._id === model._id;
              return (
                <div
                  key={model._id}
                  onClick={() => {
                    onSelectModel(model);
                    onClose?.();
                  }}
                  className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-500/15 border-indigo-500/40 text-white'
                      : 'bg-slate-800/30 border-transparent hover:bg-slate-800/70 hover:border-slate-700/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      <FiBox className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{model.name}</p>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                        <span className="uppercase font-semibold text-indigo-400">
                          {model.fileType}
                        </span>
                        <span>•</span>
                        <span>{formatBytes(model.fileSize)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteModel(model._id);
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    title="Delete Model"
                    aria-label={`Delete ${model.name}`}
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
