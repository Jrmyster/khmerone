"use client";
import {sharedPhone} from '@/lib/class-session';
import {flushSync} from 'react-dom';
import { PortalHeader } from '@/components/PortalHeader';
import { usePortalSettings } from '@/hooks/usePortalSettings';


import { useEffect, useRef, useState } from "react";
import { Check, Download, FileText, LoaderCircle, Pencil, Printer, RotateCcw, WifiOff } from "lucide-react";
import { buildTeachingResource, defaultToolkitSettings, resourceKinds, resourceLabels, subjectLabels, subjects, toolkitUnits, type ResourceKind, type ToolkitSettings } from "@/data/teacherToolkit";
import { toolkitCopy } from "@/locales/teacherToolkit";
import { parseToolkitDraft, prepareToolkitOffline, TOOLKIT_DRAFT_KEY } from "@/lib/teacher-toolkit";

export function TeacherToolkit() {
  const portal = usePortalSettings(); const { locale } = portal;
  const [settings, setSettings] = useState<ToolkitSettings>(defaultToolkitSettings);
  const [kind, setKind] = useState<ResourceKind>("lesson");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState<"saving" | "saved" | "error">("saving");
  const [editing, setEditing] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [offlineState, setOfflineState] = useState<"idle" | "loading" | "ready" | "error" | "unsupported">("idle");
  const mounted = useRef(false);
  const t = toolkitCopy[locale];
  const document = buildTeachingResource(settings, kind, locale);
  const unit = document.unit;
  const editKey = `${unit.id}:${locale}:${kind}`;
  const isCustomized = Object.hasOwn(edits, editKey) || Object.hasOwn(edits, `${editKey}:answers`);
  const body = edits[editKey] ?? document.body;
  const answerKey = edits[`${editKey}:answers`] ?? document.answerKey;

  useEffect(() => {
    mounted.current = true;
    try {
      const draft = parseToolkitDraft(sharedPhone()?null:localStorage.getItem(TOOLKIT_DRAFT_KEY));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Restore the existing toolkit draft after browser hydration.
      setSettings(draft.settings); setKind(draft.kind); setEdits(draft.edits);
      const params=new URLSearchParams(window.location.search);
      const requestedKind=resourceKinds.find(k=>k===params.get('kind'));
      if(requestedKind)setKind(requestedKind);
      const requestedUnit = params.get('unit');
      if (toolkitUnits.some(unit => unit.id === requestedUnit)) {
        const duration=Number(params.get('minutes')),grade=Number(params.get('grade')),students=Number(params.get('size'));
        setSettings({ ...draft.settings, unitId: requestedUnit!, title: '', objective: '',
        duration:[30,40,45,60,90].includes(duration)?duration:draft.settings.duration,
        grade:grade>=1&&grade<=12&&Number.isInteger(grade)?grade:draft.settings.grade,
        students:students>=1&&students<=80&&Number.isInteger(students)?students:draft.settings.students });
      }
    } catch { setSaveState("error"); }
    setReady(true);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
      void caches.open("khmerone-teacher-toolkit-v1").then((cache) => cache.match("/teacher-toolkit")).then((cached) => {
        if (cached && mounted.current) setOfflineState("ready");
      }).catch(() => {});
    } else setOfflineState("unsupported");
    return () => { mounted.current = false; };
  }, []);


  useEffect(() => {
    if (!ready||sharedPhone()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Show the status of the debounced external storage write below.
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(TOOLKIT_DRAFT_KEY, JSON.stringify({ settings, kind, edits }));
        setSaveState("saved");
      } catch { setSaveState("error"); }
    }, 350);
    return () => {
      window.clearTimeout(timer);
      // Keep the final edit when navigating away before the debounce completes.
      try { localStorage.setItem(TOOLKIT_DRAFT_KEY, JSON.stringify({ settings, kind, edits })); } catch { /* No storage available. */ }
    };
  }, [settings, kind, edits, ready]);

  const update = <K extends keyof ToolkitSettings>(key: K, value: ToolkitSettings[K]) => setSettings((previous) => ({ ...previous, [key]: value }));
  const restore = () => setEdits((previous) => { const next = { ...previous }; delete next[editKey]; delete next[`${editKey}:answers`]; return next; });
  const download = () => {
    const output = [document.title, resourceLabels[kind][locale], `${t.grade} ${settings.grade} · ${subjectLabels[unit.subject][locale]} · ${settings.duration} ${t.minutes}`, body, ...(showAnswers && document.answerKey ? [t.answerTitle, answerKey] : []), t.pageNote].join("\n\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", output], { type: "text/plain;charset=utf-8" }));
    const link = window.document.createElement("a");
    link.href = url; link.download = `teacher-toolkit-${unit.id}-${kind}-${locale}.txt`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const offline = async () => {
    setOfflineState("loading");
    try { await prepareToolkitOffline(); if (mounted.current) setOfflineState("ready"); }
    catch (error) { if (mounted.current) setOfflineState(error instanceof Error && error.message === "unsupported" ? "unsupported" : "error"); }
  };

  const printCopy=(key:boolean)=>{flushSync(()=>setShowAnswers(key));window.print();setShowAnswers(false)};
  const en=locale==='en';
  return <div className="site-shell"><PortalHeader settings={portal} tool/><div className={`toolkit-shell ${locale === "km" ? "khmer" : "english"}`}>
    <main id="main" className="toolkit-main wrap">
      <section className="toolkit-intro" aria-labelledby="toolkit-title"><span className="toolkit-kicker">{t.name}</span><h1 id="toolkit-title">{t.tagline}</h1><p>{t.intro}</p></section>
      <div className="toolkit-workspace">
        <aside className="toolkit-setup" aria-labelledby="toolkit-setup-title">
          <h2 id="toolkit-setup-title"><Pencil size={20} aria-hidden="true" />{t.settings}</h2>
          <label><span>{t.subject}</span><select value={unit.subject} onChange={(event) => update("unitId", toolkitUnits.find((item) => item.subject === event.target.value)!.id)}>{subjects.map((subject) => <option key={subject} value={subject}>{subjectLabels[subject][locale]}</option>)}</select></label>
          <label><span>{t.starter}</span><select value={unit.id} onChange={(event) => update("unitId", event.target.value)}>{toolkitUnits.filter((item) => item.subject === unit.subject).map((item) => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}</select><small>{t.recommended}: {unit.grades}</small></label>
          <div className="toolkit-fields-row"><label><span>{t.grade}</span><select value={settings.grade} onChange={(event) => update("grade", Number(event.target.value))}>{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{t.grade} {i + 1}</option>)}</select></label><label><span>{t.duration}</span><select value={settings.duration} onChange={(event) => update("duration", Number(event.target.value))}>{[30, 40, 45, 60, 90].map((value) => <option key={value} value={value}>{value} {t.minutes}</option>)}</select></label></div>
          <label><span>{t.students}</span><input type="number" min={1} max={80} value={settings.students} onChange={(event) => update("students", Math.max(1, Math.min(80, Math.round(Number(event.target.value) || 1))))} /></label>
          <label><span>{t.title}</span><input value={settings.title} maxLength={120} placeholder={unit.title[locale]} onChange={(event) => update("title", event.target.value)} /></label>
          <label><span>{t.objective}</span><textarea rows={3} value={settings.objective} maxLength={1200} placeholder={unit.objective[locale]} onChange={(event) => update("objective", event.target.value)} /></label>
          <label><span>{t.notes}</span><textarea rows={3} value={settings.notes} maxLength={2000} placeholder={t.notesHint} onChange={(event) => update("notes", event.target.value)} /></label>
          <button type="button" onClick={()=>{if(window.confirm(en?'Reset every lesson and edit in this draft?':'កំណត់មេរៀន និងការកែប្រែក្នុងសេចក្តីព្រាងនេះឡើងវិញ?')){setSettings(defaultToolkitSettings);setEdits({});setKind('lesson');setShowAnswers(false);setEditing(false);history.replaceState(history.state,'',location.pathname)}}}>{en?'Clear draft':'សម្អាតសេចក្តីព្រាង'}</button>
          <p className="toolkit-save"  role="status">{saveState === "saved" && <Check size={16} aria-hidden="true" />}{ready&&sharedPhone()?(en?'Temporary draft in this tab':'សេចក្ដីព្រាងបណ្ដោះអាសន្ន') :saveState === "error" ? t.storageError : saveState === "saved" ? t.saved : t.saving}</p>
          <p className="toolkit-small">{t.local}</p>
          <div className="toolkit-offline"><WifiOff size={21} aria-hidden="true" /><p>{t.offlineIntro}</p><button type="button" onClick={() => void offline()} disabled={offlineState === "loading" || offlineState === "unsupported"}>{offlineState === "loading" ? <LoaderCircle className="toolkit-spinner" size={18} aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}{offlineState === "loading" ? t.offlineBusy : t.offline}</button><p role="status">{offlineState === "ready" ? t.offlineReady : offlineState === "error" ? t.offlineError : offlineState === "unsupported" ? t.offlineUnsupported : ""}</p></div>
        </aside>
        <section className="toolkit-output" aria-labelledby="toolkit-preview-title">
          <div className="toolkit-resource-picker"><h2>{t.resource}</h2><div role="group" aria-label={t.resource}>{resourceKinds.map((resource) => <button key={resource} type="button" aria-pressed={kind === resource} onClick={() => { setKind(resource); setEditing(false); }}>{resourceLabels[resource][locale]}</button>)}</div></div>
          <div className="toolkit-output-toolbar"><h2 id="toolkit-preview-title"><FileText size={19} aria-hidden="true" />{t.preview}</h2><div><button type="button" onClick={() => setEditing(!editing)}><Pencil size={16} aria-hidden="true" />{editing ? t.done : t.edit}</button>{isCustomized && <button type="button" onClick={restore}><RotateCcw size={16} aria-hidden="true" />{t.restore}</button>}</div></div>
          {isCustomized && <p className="toolkit-custom-note"><strong>{t.custom}.</strong> {t.editNote}</p>}
          {editing && <label className="toolkit-editor"><span>{t.body}</span><textarea rows={18} value={body} maxLength={16000} onChange={(event) => setEdits((previous) => ({ ...previous, [editKey]: event.target.value }))} /></label>}
          {editing && document.answerKey && <label className="toolkit-editor"><span>{t.answerTitle}</span><textarea rows={8} value={answerKey} maxLength={16000} onChange={(event) => setEdits((previous) => ({ ...previous, [`${editKey}:answers`]: event.target.value }))} /></label>}
          <article className="toolkit-paper" lang={locale}>
            <header className="toolkit-paper-header"><span>KHMER ONE / {t.name}</span><h2>{document.title}</h2><p>{resourceLabels[kind][locale]} · {t.grade} {settings.grade} · {subjectLabels[unit.subject][locale]} · {settings.duration} {t.minutes} · {settings.students} {t.learners}</p></header>
            <div className="toolkit-paper-body">{body}</div>
            {showAnswers && document.answerKey && <section className="toolkit-answer-key"><h3>{t.answerTitle}</h3><p>{t.answerNote}</p><div>{answerKey}</div></section>}
            <footer>{t.pageNote}</footer>
          </article>
          <div className="toolkit-export-controls">{document.answerKey && <label className="toolkit-answer-toggle"><input type="checkbox" checked={showAnswers} onChange={(event) => setShowAnswers(event.target.checked)} /><span>{t.answers}</span></label>}<div className="toolkit-export-actions"><button type="button" className="toolkit-primary" onClick={() => printCopy(false)}><Printer size={19} aria-hidden="true" />{en?'Student copy':'ច្បាប់សិស្ស'}</button>{document.answerKey&&<button type="button" onClick={()=>printCopy(true)}>{en?'Teacher copy + key':'ច្បាប់គ្រូ និងចម្លើយ'}</button>}<button type="button" onClick={download}><Download size={19} aria-hidden="true" />{t.download}</button></div><p>{t.printTip}</p></div>
        </section>
      </div>
      <footer className="toolkit-footer"><p>{t.starterNote}</p><a href="/">{t.home}</a></footer>
    </main>
  </div></div>;
}
