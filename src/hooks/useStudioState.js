import { useState, useEffect, useCallback } from 'react';
import {
  fetchModels,
  uploadModel,
  deleteModel,
  fetchSettings,
  saveSettings,
  checkHealth,
} from '../services/api';

const SAMPLE_MODEL = {
  _id: 'sample-car',
  name: 'Sports Car Concept',
  originalFileName: 'sample-car.glb',
  fileUrl: '/sample-car.glb',
  fileType: 'glb',
  fileSize: 8000,
  isSample: true,
};

const DEFAULT_SETTINGS = {
  backgroundColor: '#0f172a',
  wireframe: false,
  materialColor: '',
  autoRotate: false,
  showGrid: true,
};

export const useStudioState = () => {
  const [models, setModels] = useState([]);
  const [activeModel, setActiveModel] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [modelStats, setModelStats] = useState(null);

  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'online' | 'offline' | 'checking'
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadInitialData = useCallback(async () => {
    setIsLoadingModels(true);
    try {
      await checkHealth();
      setBackendStatus('online');

      const [modelsRes, settingsRes] = await Promise.all([
        fetchModels(),
        fetchSettings(),
      ]);

      const loadedModels = modelsRes?.data || [];
      setModels(loadedModels);
      if (loadedModels.length > 0) {
        setActiveModel(loadedModels[0]);
      } else {
        setActiveModel(SAMPLE_MODEL);
      }

      if (settingsRes?.data) {
        setSettings((prev) => ({
          ...prev,
          backgroundColor: settingsRes.data.backgroundColor || prev.backgroundColor,
          wireframe: Boolean(settingsRes.data.wireframe),
          materialColor:
            settingsRes.data.materialColor && settingsRes.data.materialColor !== '#ffffff'
              ? settingsRes.data.materialColor
              : '',
          autoRotate: Boolean(settingsRes.data.autoRotate),
        }));
      }
    } catch (err) {
      setBackendStatus('offline');
      setActiveModel((prev) => prev || SAMPLE_MODEL);
      showToast(
        err?.response?.data?.message ||
          'Backend unreachable. You can still preview local or sample models.',
        'error'
      );
    } finally {
      setIsLoadingModels(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleUpload = async (file, customName) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const res = await uploadModel(file, customName, setUploadProgress);
      const newModel = res.data;
      setModels((prev) => [newModel, ...prev]);
      setActiveModel(newModel);
      setModelStats(null);
      showToast(`"${newModel.name}" uploaded successfully.`, 'success');
      return newModel;
    } catch (err) {
      const msg =
        err?.response?.data?.message || err.message || 'Failed to upload model.';
      showToast(msg, 'error');
      throw err;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteModel = async (id) => {
    try {
      await deleteModel(id);
      setModels((prev) => {
        const remaining = prev.filter((m) => m._id !== id);
        if (activeModel?._id === id) {
          setActiveModel(remaining.length > 0 ? remaining[0] : null);
          setModelStats(null);
        }
        return remaining;
      });
      showToast('Model deleted.', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to delete model.', 'error');
    }
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      await saveSettings({
        backgroundColor: settings.backgroundColor,
        wireframe: settings.wireframe,
        materialColor: settings.materialColor || '#ffffff',
        autoRotate: settings.autoRotate,
      });
      showToast('Viewer settings saved to database.', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to save settings.', 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  return {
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
    setToast,
    handleUpload,
    handleDeleteModel,
    handleSaveSettings,
    refreshModels: loadInitialData,
  };
};
