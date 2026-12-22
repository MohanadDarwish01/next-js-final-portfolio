'use client';

import { create } from 'zustand';
import { getBlockDefinition } from '@/features/blocks/registry';
import { createBlockId, createContentBlock } from '@/features/projects/schemas/project.contracts';

const MAX_HISTORY = 40;

function cloneBlocks(blocks) {
  return JSON.parse(JSON.stringify(blocks || []));
}

function findBlockRecursive(blocks, id) {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.children?.length) {
      const found = findBlockRecursive(block.children, id);
      if (found) return found;
    }
  }
  return null;
}

function updateBlockRecursive(blocks, id, updater) {
  return blocks.map((block) => {
    if (block.id === id) return updater(block);
    if (block.children?.length) {
      return { ...block, children: updateBlockRecursive(block.children, id, updater) };
    }
    return block;
  });
}

function deleteBlockRecursive(blocks, id) {
  return blocks
    .filter((b) => b.id !== id)
    .map((b) =>
      b.children?.length ? { ...b, children: deleteBlockRecursive(b.children, id) } : b
    );
}

function duplicateBlockNode(block) {
  return {
    ...JSON.parse(JSON.stringify(block)),
    id: createBlockId(),
    children: (block.children || []).map(duplicateBlockNode),
  };
}

function duplicateInTree(blocks, id) {
  const result = [];
  for (const block of blocks) {
    if (block.id === id) {
      result.push(block, duplicateBlockNode(block));
    } else if (block.children?.length) {
      result.push({ ...block, children: duplicateInTree(block.children, id) });
    } else {
      result.push(block);
    }
  }
  return result;
}

function moveInArray(arr, fromIndex, toIndex) {
  const copy = [...arr];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

function moveBlockRecursive(blocks, id, direction) {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx !== -1) {
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= blocks.length) return blocks;
    return moveInArray(blocks, idx, target);
  }
  return blocks.map((b) =>
    b.children?.length ? { ...b, children: moveBlockRecursive(b.children, id, direction) } : b
  );
}

function pushHistory(state, nextBlocks) {
  const past = [...state.history.past, cloneBlocks(state.blocks)].slice(-MAX_HISTORY);
  return {
    blocks: nextBlocks,
    saveStatus: 'dirty',
    history: { past, future: [] },
  };
}

export const useBuilderStore = create((set, get) => ({
  project: null,
  title: { en: '', ar: '' },
  summary: { en: '', ar: '' },
  blocks: [],
  themeConfig: {},
  selectedBlockId: null,
  viewport: 'desktop', // 'desktop' | 'tablet' | 'mobile'
  saveStatus: 'saved', // 'saved' | 'dirty' | 'saving' | 'conflict'
  revisionHash: null,
  history: { past: [], future: [] },

  initProject: (project) => {
    const rev = project?.draftRevision || project?.publishedRevision;
    set({
      project,
      title: rev?.title || { en: 'Untitled Project', ar: 'مشروع بدون عنوان' },
      summary: rev?.summary || { en: '', ar: '' },
      blocks: cloneBlocks(rev?.blocks || []),
      themeConfig: { ...(rev?.themeConfig || {}) },
      selectedBlockId: null,
      saveStatus: 'saved',
      revisionHash: rev?.revisionHash || null,
      history: { past: [], future: [] },
    });
  },

  setViewport: (viewport) => set({ viewport }),
  selectBlock: (id) => set({ selectedBlockId: id }),

  setTitle: (lang, value) =>
    set((state) => ({
      title: { ...state.title, [lang]: value },
      saveStatus: 'dirty',
    })),

  setSummary: (lang, value) =>
    set((state) => ({
      summary: { ...state.summary, [lang]: value },
      saveStatus: 'dirty',
    })),

  updateThemeConfig: (updates) =>
    set((state) => ({
      themeConfig: { ...state.themeConfig, ...updates },
      saveStatus: 'dirty',
    })),

  addBlock: (type, { index = null, parentId = null } = {}) => {
    const def = getBlockDefinition(type);
    if (!def) return;
    const newBlock = createContentBlock({
      type: def.type,
      schemaVersion: def.schemaVersion,
      content: JSON.parse(JSON.stringify(def.defaultContent || {})),
      settings: JSON.parse(JSON.stringify(def.defaultSettings || {})),
      children: [],
    });

    set((state) => {
      let nextBlocks;
      if (parentId) {
        nextBlocks = updateBlockRecursive(state.blocks, parentId, (parent) => ({
          ...parent,
          children: [...(parent.children || []), newBlock],
        }));
      } else if (index !== null && index >= 0 && index <= state.blocks.length) {
        nextBlocks = [...state.blocks];
        nextBlocks.splice(index, 0, newBlock);
      } else {
        nextBlocks = [...state.blocks, newBlock];
      }
      return {
        ...pushHistory(state, nextBlocks),
        selectedBlockId: newBlock.id,
      };
    });
  },

  reorderTopLevel: (fromIndex, toIndex) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    set((state) => {
      if (fromIndex >= state.blocks.length || toIndex >= state.blocks.length) return state;
      const nextBlocks = moveInArray(state.blocks, fromIndex, toIndex);
      return pushHistory(state, nextBlocks);
    });
  },

  moveBlock: (id, direction) =>
    set((state) => pushHistory(state, moveBlockRecursive(state.blocks, id, direction))),

  duplicateBlock: (id) =>
    set((state) => pushHistory(state, duplicateInTree(state.blocks, id))),

  deleteBlock: (id) =>
    set((state) => ({
      ...pushHistory(state, deleteBlockRecursive(state.blocks, id)),
      selectedBlockId: state.selectedBlockId === id ? null : state.selectedBlockId,
    })),

  toggleBlockVisibility: (id) =>
    set((state) =>
      pushHistory(
        state,
        updateBlockRecursive(state.blocks, id, (b) => ({ ...b, visible: b.visible === false }))
      )
    ),

  updateBlockContent: (id, contentUpdates) =>
    set((state) =>
      pushHistory(
        state,
        updateBlockRecursive(state.blocks, id, (b) => ({
          ...b,
          content: { ...b.content, ...contentUpdates },
        }))
      )
    ),

  updateBlockSettings: (id, settingsUpdates) =>
    set((state) =>
      pushHistory(
        state,
        updateBlockRecursive(state.blocks, id, (b) => ({
          ...b,
          settings: { ...b.settings, ...settingsUpdates },
        }))
      )
    ),

  undo: () =>
    set((state) => {
      if (!state.history.past.length) return state;
      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);
      return {
        blocks: previous,
        saveStatus: 'dirty',
        history: {
          past: newPast,
          future: [cloneBlocks(state.blocks), ...state.history.future].slice(0, MAX_HISTORY),
        },
      };
    }),

  redo: () =>
    set((state) => {
      if (!state.history.future.length) return state;
      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);
      return {
        blocks: next,
        saveStatus: 'dirty',
        history: {
          past: [...state.history.past, cloneBlocks(state.blocks)].slice(-MAX_HISTORY),
          future: newFuture,
        },
      };
    }),

  getSelectedBlock: () => {
    const state = get();
    if (!state.selectedBlockId) return null;
    return findBlockRecursive(state.blocks, state.selectedBlockId);
  },

  setSaveStatus: (saveStatus) => set({ saveStatus }),
  setSavedResult: (revision, project) =>
    set((state) => ({
      project: project || state.project,
      revisionHash: revision?.revisionHash || state.revisionHash,
      saveStatus: 'saved',
    })),
}));
