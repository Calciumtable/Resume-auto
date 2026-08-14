"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Resume,
  ResumeBasics,
  ResumeWork,
  ResumeEducation,
  ResumeSkill,
  ResumeProject,
  Language,
} from "@resume/schema";
import { emptyResume, cloneResume } from "@resume/schema";

interface ResumeState {
  resume: Resume;
  // 基础信息
  setBasics: (patch: Partial<ResumeBasics>) => void;
  // 工作经历
  addWork: () => void;
  updateWork: (index: number, patch: Partial<ResumeWork>) => void;
  removeWork: (index: number) => void;
  // 教育经历
  addEducation: () => void;
  updateEducation: (index: number, patch: Partial<ResumeEducation>) => void;
  removeEducation: (index: number) => void;
  // 技能
  addSkill: () => void;
  updateSkill: (index: number, patch: Partial<ResumeSkill>) => void;
  removeSkill: (index: number) => void;
  // 项目
  addProject: () => void;
  updateProject: (index: number, patch: Partial<ResumeProject>) => void;
  removeProject: (index: number) => void;
  // 全局
  setTemplate: (template: string) => void;
  setLanguage: (language: Language) => void;
  resetResume: () => void;
  importResume: (resume: Resume) => void;
}

const touch = (resume: Resume): Resume => ({
  ...resume,
  meta: { ...resume.meta, updatedAt: new Date().toISOString() },
});

export const useResumeStore = create<ResumeState>()(
  persist(
    (set, get) => ({
      resume: emptyResume(),

      setBasics: (patch) =>
        set((state) => ({
          resume: touch({ ...state.resume, basics: { ...state.resume.basics, ...patch } }),
        })),

      addWork: () =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            work: [
              ...state.resume.work,
              { company: "", position: "", startDate: "", endDate: "", summary: {}, highlights: [] },
            ],
          }),
        })),

      updateWork: (index, patch) =>
        set((state) => {
          const work = [...state.resume.work];
          if (index < 0 || index >= work.length) return state;
          work[index] = { ...work[index], ...patch };
          return { resume: touch({ ...state.resume, work }) };
        }),

      removeWork: (index) =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            work: state.resume.work.filter((_, i) => i !== index),
          }),
        })),

      addEducation: () =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            education: [
              ...state.resume.education,
              { institution: "", area: "", studyType: "", startDate: "", endDate: "" },
            ],
          }),
        })),

      updateEducation: (index, patch) =>
        set((state) => {
          const education = [...state.resume.education];
          if (index < 0 || index >= education.length) return state;
          education[index] = { ...education[index], ...patch };
          return { resume: touch({ ...state.resume, education }) };
        }),

      removeEducation: (index) =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            education: state.resume.education.filter((_, i) => i !== index),
          }),
        })),

      addSkill: () =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            skills: [...state.resume.skills, { name: "", level: "", keywords: [] }],
          }),
        })),

      updateSkill: (index, patch) =>
        set((state) => {
          const skills = [...state.resume.skills];
          if (index < 0 || index >= skills.length) return state;
          skills[index] = { ...skills[index], ...patch };
          return { resume: touch({ ...state.resume, skills }) };
        }),

      removeSkill: (index) =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            skills: state.resume.skills.filter((_, i) => i !== index),
          }),
        })),

      addProject: () =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            projects: [
              ...state.resume.projects,
              { name: "", description: {}, highlights: [], keywords: [], startDate: "", endDate: "" },
            ],
          }),
        })),

      updateProject: (index, patch) =>
        set((state) => {
          const projects = [...state.resume.projects];
          if (index < 0 || index >= projects.length) return state;
          projects[index] = { ...projects[index], ...patch };
          return { resume: touch({ ...state.resume, projects }) };
        }),

      removeProject: (index) =>
        set((state) => ({
          resume: touch({
            ...state.resume,
            projects: state.resume.projects.filter((_, i) => i !== index),
          }),
        })),

      setTemplate: (template) =>
        set((state) => ({
          resume: touch({ ...state.resume, meta: { ...state.resume.meta, template } }),
        })),

      setLanguage: (language) =>
        set((state) => ({
          resume: touch({ ...state.resume, meta: { ...state.resume.meta, language } }),
        })),

      resetResume: () => set({ resume: emptyResume() }),

      importResume: (resume) => set({ resume: cloneResume(resume) }),
    }),
    {
      name: "resume-auto-storage",
      version: 1,
      partialize: (state) => ({ resume: state.resume }),
    }
  )
);

// 简单封装，方便在非 React 环境读取
export function getStoredResume(): Resume | null {
  try {
    const raw = localStorage.getItem("resume-auto-storage");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { resume?: Resume } };
    return parsed.state?.resume ?? null;
  } catch {
    return null;
  }
}
