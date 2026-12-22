'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getProjectById,
  publishProject,
  saveDraft,
} from '@/features/projects/services/projects.service';
import { useBuilderStore } from '../store/useBuilderStore';
import BuilderToolbar from './BuilderToolbar';
import ContentLibrary from './ContentLibrary';
import BuilderCanvas from './BuilderCanvas';
import PropertiesInspector from './PropertiesInspector';
import RevisionHistoryModal from './RevisionHistoryModal';

export default function BuilderWorkspace({ projectId, initialProject = null }) {
  const initProject = useBuilderStore((s) => s.initProject);
  const project = useBuilderStore((s) => s.project);
  const title = useBuilderStore((s) => s.title);
  const summary = useBuilderStore((s) => s.summary);
  const blocks = useBuilderStore((s) => s.blocks);
  const themeConfig = useBuilderStore((s) => s.themeConfig);
  const revisionHash = useBuilderStore((s) => s.revisionHash);
  const saveStatus = useBuilderStore((s) => s.saveStatus);
  const setSaveStatus = useBuilderStore((s) => s.setSaveStatus);
  const setSavedResult = useBuilderStore((s) => s.setSavedResult);
  const undo = useBuilderStore((s) => s.undo);
  const redo = useBuilderStore((s) => s.redo);

  const [isLoading, setIsLoading] = useState(!initialProject);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (initialProject) {
      initProject(initialProject);
      return;
    }
    let cancelled = false;
    getProjectById(projectId).then((data) => {
      if (!cancelled) {
        if (data) initProject(data);
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [projectId, initialProject, initProject]);

  const handleSaveDraft = useCallback(
    async ({ silent = false } = {}) => {
      if (!project?.id) return;
      setSaveStatus('saving');
      try {
        const res = await saveDraft(
          project.id,
          { title, summary, blocks, themeConfig },
          { expectedRevisionHash: revisionHash }
        );
        if (res.conflict) {
          setSaveStatus('conflict');
          toast.error('Draft conflict detected in mock store.');
          return;
        }
        setSavedResult(res.revision, res.project);
        if (!silent) toast.success('Draft saved (simulated local state)');
      } catch {
        setSaveStatus('dirty');
        if (!silent) toast.error('Failed to save draft');
      }
    },
    [project, title, summary, blocks, themeConfig, revisionHash, setSaveStatus, setSavedResult]
  );

  const handlePublish = useCallback(async () => {
    if (!project?.id) return;
    setIsPublishing(true);
    try {
      await handleSaveDraft({ silent: true });
      const updated = await publishProject(project.id);
      setSavedResult(updated.draftRevision, updated);
      toast.success('Project published (simulated)');
    } finally {
      setIsPublishing(false);
    }
  }, [project, handleSaveDraft, setSavedResult]);

  // Debounced simulated autosave when dirty
  useEffect(() => {
    if (saveStatus !== 'dirty' || !project?.id) return;
    const timer = setTimeout(() => {
      handleSaveDraft({ silent: true });
    }, 1800);
    return () => clearTimeout(timer);
  }, [saveStatus, project?.id, handleSaveDraft]);

  // Keyboard shortcuts (Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z, Ctrl+S)
  useEffect(() => {
    const onKeyDown = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isEditingText = tag === 'input' || tag === 'textarea';

      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveDraft();
      } else if (!isEditingText && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (!isEditingText && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSaveDraft, undo, redo]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0c0a] font-mono text-xs text-[#b6f04a]">
        Loading Visual Project Builder...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0c0a] text-sm text-zinc-400">
        Project not found.
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0a0c0a] text-white">
      <BuilderToolbar
        onSaveDraft={() => handleSaveDraft()}
        onPublish={handlePublish}
        onOpenHistory={() => setShowHistory(true)}
        isPublishing={isPublishing}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ContentLibrary />
        <BuilderCanvas />
        <PropertiesInspector />
      </div>

      {showHistory && (
        <RevisionHistoryModal
          projectId={project.id}
          onClose={() => setShowHistory(false)}
          onRestored={(restoredDraft) => {
            initProject({ ...project, draftRevision: restoredDraft });
          }}
        />
      )}
    </div>
  );
}
