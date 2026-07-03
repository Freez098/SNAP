"use client";
import { useState, useEffect, useRef } from "react";
import Topbar from "@/components/shared/Topbar";
import {
  FileQuestion, Sparkles, CheckCircle2, XCircle, Trophy, RefreshCw,
  Upload, ChevronDown, FileText, Eye, Plus, Trash2, CheckSquare,
  AlignLeft, List, Shuffle
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useAIFetch } from "@/hooks/useAIFetch";

// ─────────────────────────────────────────────
//  TRANSLATIONS
// ─────────────────────────────────────────────
const getT = (lang) => ({
  EN: {
    title: "Smart Study Material Quiz", subtitle: "Feature #3 · Universal Learning",
    tagline: "Upload PDF/notes or type topic — AI auto-generates exam practice questions",
    uploadErr: "Please upload an image or PDF file.",
    noExp: "No additional explanation available.", clickGen: "Click Generate to create questions",
    selectFile: "Choose PDF / Take Photo", fileHint: "You can capture a photo or choose a document",
    orType: "or type topic", topicPlaceholder: "Example: Fotosintesis Tumbuhan...",
    soalSuffix: "questions", generating: "Generating questions...",
    genBtn: "Generate Quiz with AI", manualBtn: "Create Manual Quiz",
    manualTitle: "Add Question", questionNo: "Question #",
    cancel: "Cancel", typeQuestion: "Type your question here...",
    optionPrefix: "Option", expOptional: "Explanation (optional)",
    addThisQuestion: "Add Question", doneStartQuiz: "Done & Start Quiz",
    minOneAlert: "Please create at least 1 question!", mcqTitle: "Questions",
    reset: "Reset", submitAnswers: "Submit Answers",
    congrats: "🎉 Great job!", keepPracticing: "💪 Keep practicing!",
    scoreResult: "Correct {score} out of {total} questions",
    tryAgain: "Try Again", yourAnswer: "Your answer", correctAnswer: "Correct answer",
    questionPrefix: "Question", quizSettings: "Quiz Settings (Optional)",
    difficulty: "Difficulty", outputLanguage: "Output Language",
    easy: "Easy", medium: "Medium", hard: "Hard",
    changeFile: "Change File", recentResults: "Recent Quiz Results",
    colTitle: "Title", colTopic: "Topic", colDate: "Date", colScore: "Score", colAction: "Action",
    viewDetails: "View Details", noHistory: "No quiz history yet. Generate your first quiz!",
    quizType: "Quiz Type", multipleChoice: "Multiple Choice", trueFalse: "True / False",
    shortAnswer: "Short Answer", mixed: "Mixed", trueOpt: "True", falseOpt: "False",
    yourShortAnswer: "Type your answer...", keyAnswer: "Key answer / keyword",
    selectType: "Question Type", addOption: "Add option", minOptions: "Minimum 2 options",
    notAnswered: "Not answered", correct: "Correct!", wrong: "Wrong",
    shortAnswerHint: "Short answer — type key words",
  },
  ID: {
    title: "Smart Study Material Quiz", subtitle: "Fitur #3 · Universal Learning",
    tagline: "Upload PDF/foto catatan atau ketik topik — AI buat soal latihan UTS/UAS otomatis",
    uploadErr: "Silakan upload file berupa gambar atau PDF.",
    noExp: "Tidak ada penjelasan tambahan.", clickGen: "Klik Generate untuk membuat soal",
    selectFile: "Pilih PDF / Ambil Foto", fileHint: "Bisa langsung foto materi atau pilih file",
    orType: "atau ketik topik", topicPlaceholder: "Contoh: Fotosintesis Tumbuhan...",
    soalSuffix: "soal", generating: "Membuat soal...",
    genBtn: "Generate Soal dengan AI", manualBtn: "Buat Kuis Manual",
    manualTitle: "Tambah Soal", questionNo: "Soal ke-",
    cancel: "Batal", typeQuestion: "Ketik pertanyaan di sini...",
    optionPrefix: "Pilihan", expOptional: "Penjelasan jawaban (opsional)",
    addThisQuestion: "Tambah Soal", doneStartQuiz: "Selesai & Mulai Kuis",
    minOneAlert: "Buat minimal 1 soal dulu!", mcqTitle: "Soal",
    reset: "Reset", submitAnswers: "Submit Jawaban",
    congrats: "🎉 Mantap!", keepPracticing: "💪 Terus berlatih!",
    scoreResult: "Benar {score} dari {total} soal",
    tryAgain: "Coba Lagi", yourAnswer: "Jawabanmu", correctAnswer: "Jawaban benar",
    questionPrefix: "Soal", quizSettings: "Pengaturan Kuis (Opsional)",
    difficulty: "Kesulitan", outputLanguage: "Bahasa Output",
    easy: "Mudah", medium: "Sedang", hard: "Sulit",
    changeFile: "Ganti File", recentResults: "Hasil Kuis Terbaru",
    colTitle: "Judul", colTopic: "Topik", colDate: "Tanggal", colScore: "Skor", colAction: "Aksi",
    viewDetails: "Lihat Detail", noHistory: "Belum ada riwayat kuis. Generate kuis pertamamu!",
    quizType: "Tipe Soal", multipleChoice: "Pilihan Ganda", trueFalse: "Benar / Salah",
    shortAnswer: "Isian Singkat", mixed: "Campuran",
    trueOpt: "Benar", falseOpt: "Salah",
    yourShortAnswer: "Ketik jawabanmu...", keyAnswer: "Kunci jawaban / kata kunci",
    selectType: "Tipe Pertanyaan", addOption: "Tambah pilihan", minOptions: "Minimal 2 pilihan",
    notAnswered: "Tidak dijawab", correct: "Benar!", wrong: "Salah",
    shortAnswerHint: "Isian singkat — ketik kata kunci",
  },
  ZH: {
    title: "智能学习材料测验", subtitle: "功能 #3 · 通用学习",
    tagline: "上传PDF/笔记或输入主题 — AI自动生成考试练习题",
    uploadErr: "请上传图片或PDF文件。",
    noExp: "暂无附加解释。", clickGen: "点击生成按钮以生成测验题目",
    selectFile: "选择 PDF / 拍照", fileHint: "您可以直接拍摄材料或选择文件",
    orType: "或输入主题", topicPlaceholder: "例如：光合作用...",
    soalSuffix: "道题", generating: "正在生成题目...",
    genBtn: "用 AI 生成测验", manualBtn: "手动创建测验",
    manualTitle: "添加题目", questionNo: "题目 #",
    cancel: "取消", typeQuestion: "在此输入题目...",
    optionPrefix: "选项", expOptional: "答案解析（选填）",
    addThisQuestion: "添加题目", doneStartQuiz: "完成并开始测验",
    minOneAlert: "请至少创建1个问题！", mcqTitle: "道题",
    reset: "重置", submitAnswers: "提交答案",
    congrats: "🎉 太棒了！", keepPracticing: "💪 继续努力！",
    scoreResult: "正确答对 {score} 道题（共 {total} 道）",
    tryAgain: "再试一次", yourAnswer: "您的答案", correctAnswer: "正确答案",
    questionPrefix: "题目", quizSettings: "测验设置（可选）",
    difficulty: "难度", outputLanguage: "输出语言",
    easy: "简单", medium: "中等", hard: "困难",
    changeFile: "更换文件", recentResults: "最近测验结果",
    colTitle: "标题", colTopic: "主题", colDate: "日期", colScore: "分数", colAction: "操作",
    viewDetails: "查看详情", noHistory: "暂无测验记录，快来生成第一个测验吧！",
    quizType: "题型", multipleChoice: "选择题", trueFalse: "判断题",
    shortAnswer: "简答题", mixed: "混合题型",
    trueOpt: "对", falseOpt: "错",
    yourShortAnswer: "输入您的答案...", keyAnswer: "参考答案 / 关键词",
    selectType: "题目类型", addOption: "添加选项", minOptions: "最少2个选项",
    notAnswered: "未作答", correct: "正确！", wrong: "错误",
    shortAnswerHint: "简答题 — 输入关键词",
  },
}[lang] || {
  title: "Smart Study Material Quiz", subtitle: "Feature #3 · Universal Learning",
  tagline: "Upload PDF/notes or type topic — AI auto-generates exam practice questions",
  uploadErr: "Please upload an image or PDF file.",
  noExp: "No additional explanation available.", clickGen: "Click Generate to create questions",
  selectFile: "Choose PDF / Take Photo", fileHint: "You can capture a photo or choose a document",
  orType: "or type topic", topicPlaceholder: "Example: Fotosintesis Tumbuhan...",
  soalSuffix: "questions", generating: "Generating questions...",
  genBtn: "Generate Quiz with AI", manualBtn: "Create Manual Quiz",
  manualTitle: "Add Question", questionNo: "Question #",
  cancel: "Cancel", typeQuestion: "Type your question here...",
  optionPrefix: "Option", expOptional: "Explanation (optional)",
  addThisQuestion: "Add Question", doneStartQuiz: "Done & Start Quiz",
  minOneAlert: "Please create at least 1 question!", mcqTitle: "Questions",
  reset: "Reset", submitAnswers: "Submit Answers",
  congrats: "🎉 Great job!", keepPracticing: "💪 Keep practicing!",
  scoreResult: "Correct {score} out of {total} questions",
  tryAgain: "Try Again", yourAnswer: "Your answer", correctAnswer: "Correct answer",
  questionPrefix: "Question", quizSettings: "Quiz Settings (Optional)",
  difficulty: "Difficulty", outputLanguage: "Output Language",
  easy: "Easy", medium: "Medium", hard: "Hard",
  changeFile: "Change File", recentResults: "Recent Quiz Results",
  colTitle: "Title", colTopic: "Topic", colDate: "Date", colScore: "Score", colAction: "Action",
  viewDetails: "View Details", noHistory: "No quiz history yet. Generate your first quiz!",
  quizType: "Quiz Type", multipleChoice: "Multiple Choice", trueFalse: "True / False",
  shortAnswer: "Short Answer", mixed: "Mixed", trueOpt: "True", falseOpt: "False",
  yourShortAnswer: "Type your answer...", keyAnswer: "Key answer / keyword",
  selectType: "Question Type", addOption: "Add option", minOptions: "Minimum 2 options",
  notAnswered: "Not answered", correct: "Correct!", wrong: "Wrong",
  shortAnswerHint: "Short answer — type key words",
});

// ─────────────────────────────────────────────
//  CONSTANTS
// ─────────────────────────────────────────────
const OUTPUT_LANGUAGES = [
  { code: "ID", label: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "EN", label: "English", flag: "🇬🇧" },
  { code: "ZH", label: "中文 (Chinese)", flag: "🇨🇳" },
];

const QUIZ_TYPES = [
  { key: "multiple_choice", icon: <List size={14} />, labelKey: "multipleChoice" },
  { key: "true_false",      icon: <CheckSquare size={14} />, labelKey: "trueFalse" },
  { key: "short_answer",    icon: <AlignLeft size={14} />, labelKey: "shortAnswer" },
  { key: "mixed",           icon: <Shuffle size={14} />, labelKey: "mixed" },
];

const DIFFICULTY_COLORS = {
  Easy:   { border: "rgba(16,185,129,0.4)",  bg: "rgba(16,185,129,0.1)",  color: "var(--emerald-400)" },
  Medium: { border: "rgba(139,92,246,0.4)",  bg: "rgba(139,92,246,0.1)",  color: "var(--purple-400)" },
  Hard:   { border: "rgba(244,63,94,0.4)",   bg: "rgba(244,63,94,0.1)",   color: "var(--rose-400)" },
};

const DIFFICULTY_PROMPTS = {
  Easy:   "Make the questions straightforward and factual (recall-level).",
  Medium: "Mix factual and comprehension-level questions.",
  Hard:   "Make the questions HOTS (Higher Order Thinking Skills) requiring analysis and critical thinking.",
};

// ─────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────
function fmtSize(b) {
  if (!b) return "";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / (1024 * 1024)).toFixed(1) + " MB";
}

function checkShortAnswer(userAns, correctAns) {
  if (!userAns || !correctAns) return false;
  return userAns.toLowerCase().trim().includes(correctAns.toLowerCase().trim());
}

function scoreQuiz(quiz, answers) {
  return quiz.reduce((acc, q) => {
    if (q.type === "short_answer") {
      return acc + (checkShortAnswer(answers[q.id], q.correctAnswer) ? 1 : 0);
    }
    return acc + (answers[q.id] === q.correct ? 1 : 0);
  }, 0);
}

// ─────────────────────────────────────────────
//  QUIZ TYPE PROMPT BUILDER
// ─────────────────────────────────────────────
function buildTypePrompt(quizType, numQ, lang, difficulty) {
  const langLabel = OUTPUT_LANGUAGES.find(l => l.code === lang)?.label || "English";
  const difficultyHint = DIFFICULTY_PROMPTS[difficulty] || DIFFICULTY_PROMPTS.Medium;

  const typeInstructions = {
    multiple_choice: `All ${numQ} questions must be type "multiple_choice". Each has "options" array (4 items) and "correct" (0-indexed integer).`,
    true_false: `All ${numQ} questions must be type "true_false". Each has "options" array with exactly 2 strings (translate "True" and "False" into ${langLabel}) and "correct" (0 or 1).`,
    short_answer: `All ${numQ} questions must be type "short_answer". Each has "correctAnswer" (a short key phrase, no "options" or "correct" field).`,
    mixed: `Mix the ${numQ} questions: use "multiple_choice", "true_false", and "short_answer" types randomly. Rules per type: multiple_choice has "options"(4 items)+"correct"(int); true_false has "options"(2 translated strings for True/False)+"correct"(int); short_answer has "correctAnswer"(string).`,
  };

  return `[STRICT INSTRUCTIONS]
Reply ONLY in ${langLabel}.
Create EXACTLY ${numQ} quiz questions.
Difficulty: ${difficulty}. ${difficultyHint}
${typeInstructions[quizType] || typeInstructions.multiple_choice}

Return ONLY a valid JSON array. No markdown, no explanation, no extra text.
Each object must have: "id"(int), "type"(string), "question"(string), "explanation"(string).
Plus type-specific fields as described above.

Example format for mixed:
[
  {"id":1,"type":"multiple_choice","question":"...","options":["A","B","C","D"],"correct":2,"explanation":"..."},
  {"id":2,"type":"true_false","question":"...","options":["True","False"],"correct":0,"explanation":"..."},
  {"id":3,"type":"short_answer","question":"...","correctAnswer":"photosynthesis","explanation":"..."}
]`;
}

// ─────────────────────────────────────────────
//  QUESTION RENDERER
// ─────────────────────────────────────────────
function QuestionCard({ q, qi, answer, onAnswer, submitted, t }) {
  const isCorrect = q.type === "short_answer"
    ? checkShortAnswer(answer, q.correctAnswer)
    : answer === q.correct;

  const borderColor = !submitted ? "var(--border-1)"
    : isCorrect ? "rgba(16,185,129,0.35)" : "rgba(244,63,94,0.35)";

  return (
    <div style={{ borderRadius: 16, background: "var(--bg-card)", border: `1px solid ${borderColor}`, overflow: "hidden", transition: "border-color 0.3s" }}>
      {/* Question header */}
      <div style={{ padding: "14px 18px 12px", background: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "flex-start", gap: 10 }}>
        <span style={{ width: 26, height: 26, minWidth: 26, borderRadius: 8, background: submitted ? (isCorrect ? "var(--grad-emerald)" : "var(--grad-rose)") : "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", flexShrink: 0, transition: "background 0.3s" }}>
          {submitted ? (isCorrect ? "✓" : "✗") : qi + 1}
        </span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.5 }}>{q.question}</p>
          <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 3, display: "block" }}>
            {q.type === "multiple_choice" ? t.multipleChoice : q.type === "true_false" ? t.trueFalse : t.shortAnswer}
          </span>
        </div>
      </div>

      {/* Answer area */}
      <div style={{ padding: "12px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
        {/* Multiple Choice / True-False */}
        {(q.type === "multiple_choice" || q.type === "true_false") && q.options?.map((opt, oi) => {
          const chosen = answer === oi;
          const isRightOpt = oi === q.correct;
          let bg = "rgba(255,255,255,0.02)";
          let border = "var(--border-1)";
          let color = "var(--text-secondary)";
          if (submitted) {
            if (isRightOpt) { bg = "rgba(16,185,129,0.1)"; border = "rgba(16,185,129,0.4)"; color = "var(--emerald-400)"; }
            else if (chosen && !isRightOpt) { bg = "rgba(244,63,94,0.1)"; border = "rgba(244,63,94,0.4)"; color = "var(--rose-400)"; }
          } else if (chosen) {
            bg = "rgba(124,58,237,0.12)"; border = "rgba(124,58,237,0.4)"; color = "var(--purple-400)";
          }
          return (
            <button key={oi} onClick={() => !submitted && onAnswer(q.id, oi)}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 10, border: `1px solid ${border}`, background: bg, cursor: submitted ? "default" : "pointer", textAlign: "left", transition: "all 0.2s", width: "100%", fontFamily: "inherit" }}>
              <span style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${submitted ? (isRightOpt ? "var(--emerald-400)" : chosen ? "var(--rose-400)" : "var(--border-2)") : (chosen ? "var(--purple-400)" : "var(--border-2)")}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "border-color 0.2s" }}>
                {submitted
                  ? isRightOpt ? <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--emerald-400)" }} /> : (chosen ? <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--rose-400)" }} /> : null)
                  : chosen ? <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--purple-400)" }} /> : null}
              </span>
              <span style={{ fontSize: 13, color, fontWeight: chosen || (submitted && isRightOpt) ? 600 : 400, transition: "color 0.2s" }}>
                {opt}
              </span>
              {submitted && isRightOpt && <CheckCircle2 size={14} style={{ marginLeft: "auto", color: "var(--emerald-400)", flexShrink: 0 }} />}
              {submitted && chosen && !isRightOpt && <XCircle size={14} style={{ marginLeft: "auto", color: "var(--rose-400)", flexShrink: 0 }} />}
            </button>
          );
        })}

        {/* Short Answer */}
        {q.type === "short_answer" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input
              className="snap-input"
              placeholder={t.yourShortAnswer}
              value={answer || ""}
              onChange={e => !submitted && onAnswer(q.id, e.target.value)}
              disabled={submitted}
              style={{ opacity: submitted ? 0.8 : 1 }}
            />
            {submitted && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }}>
                <div style={{ padding: "8px 12px", borderRadius: 8, background: isCorrect ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)", border: `1px solid ${isCorrect ? "rgba(16,185,129,0.3)" : "rgba(244,63,94,0.3)"}` }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: isCorrect ? "var(--emerald-400)" : "var(--rose-400)", marginBottom: 2 }}>{t.yourAnswer}:</p>
                  <p style={{ fontSize: 13, color: isCorrect ? "var(--emerald-400)" : "var(--rose-400)" }}>{answer || `(${t.notAnswered})`}</p>
                </div>
                {!isCorrect && (
                  <div style={{ padding: "8px 12px", borderRadius: 8, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: "var(--emerald-400)", marginBottom: 2 }}>{t.correctAnswer}:</p>
                    <p style={{ fontSize: 13, color: "var(--emerald-400)" }}>{q.correctAnswer}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Explanation (after submit) */}
        {submitted && q.explanation && (
          <p style={{ fontSize: 12, color: "var(--text-muted)", background: "rgba(255,255,255,0.03)", padding: "8px 12px", borderRadius: 8, lineHeight: 1.6, marginTop: 4 }}>
            💡 {q.explanation}
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  MANUAL QUESTION FORM
// ─────────────────────────────────────────────
function ManualForm({ quiz, onAdd, onDone, onCancel, t }) {
  const [qType, setQType] = useState("multiple_choice");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState(0);
  const [shortAns, setShortAns] = useState("");
  const [exp, setExp] = useState("");

  const canAdd = question.trim() && (
    qType === "short_answer" ? shortAns.trim() :
    qType === "true_false" ? true :
    options.every(o => o.trim())
  );

  const handleAdd = () => {
    const base = { id: quiz ? quiz.length + 1 : 1, type: qType, question: question.trim(), explanation: exp || t.noExp };
    let q;
    if (qType === "multiple_choice") q = { ...base, options, correct };
    else if (qType === "true_false") q = { ...base, options: [t.trueOpt, t.falseOpt], correct };
    else q = { ...base, correctAnswer: shortAns.trim() };
    onAdd(q);
    setQuestion(""); setOptions(["", "", "", ""]); setCorrect(0); setShortAns(""); setExp("");
  };

  const typeColors = { multiple_choice: "var(--purple-400)", true_false: "var(--blue-400)", short_answer: "var(--emerald-400)", mixed: "var(--amber-400)" };

  return (
    <div className="fade-in-up" style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>{t.manualTitle} ({t.questionNo}{quiz ? quiz.length + 1 : 1})</h3>
        <button onClick={onCancel} className="snap-btn snap-btn-ghost snap-btn-sm">{t.cancel}</button>
      </div>

      {/* Type selector */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>{t.selectType}</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {QUIZ_TYPES.filter(qt => qt.key !== "mixed").map(qt => (
            <button key={qt.key} onClick={() => { setQType(qt.key); setCorrect(0); }}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 10, border: `1px solid ${qType === qt.key ? "rgba(124,58,237,0.4)" : "var(--border-1)"}`, background: qType === qt.key ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.02)", color: qType === qt.key ? "var(--purple-400)" : "var(--text-muted)", fontSize: 12.5, fontWeight: qType === qt.key ? 700 : 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
              {qt.icon} {t[qt.labelKey]}
            </button>
          ))}
        </div>
      </div>

      {/* Question input */}
      <textarea className="snap-input" placeholder={t.typeQuestion} value={question} onChange={e => setQuestion(e.target.value)} rows={2} />

      {/* MC Options */}
      {qType === "multiple_choice" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {options.map((opt, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button onClick={() => setCorrect(i)}
                style={{ width: 24, height: 24, borderRadius: "50%", border: `2px solid ${correct === i ? "var(--purple-400)" : "var(--border-2)"}`, display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", cursor: "pointer", flexShrink: 0 }}>
                {correct === i && <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--purple-400)" }} />}
              </button>
              <input className="snap-input" style={{ flex: 1, padding: "8px 12px" }} placeholder={`${t.optionPrefix} ${String.fromCharCode(65 + i)}`} value={opt} onChange={e => { const n = [...options]; n[i] = e.target.value; setOptions(n); }} />
            </div>
          ))}
          <p style={{ fontSize: 11, color: "var(--text-faint)", paddingLeft: 34 }}>⬤ = {t.correctAnswer}</p>
        </div>
      )}

      {/* True/False */}
      {qType === "true_false" && (
        <div style={{ display: "flex", gap: 12 }}>
          {[t.trueOpt, t.falseOpt].map((opt, i) => (
            <button key={i} onClick={() => setCorrect(i)}
              style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${correct === i ? "rgba(16,185,129,0.4)" : "var(--border-1)"}`, background: correct === i ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.02)", color: correct === i ? "var(--emerald-400)" : "var(--text-muted)", fontWeight: correct === i ? 700 : 500, cursor: "pointer", fontFamily: "inherit", fontSize: 13, transition: "all 0.2s" }}>
              {i === 0 ? "✓ " : "✗ "}{opt}
            </button>
          ))}
        </div>
      )}

      {/* Short Answer key */}
      {qType === "short_answer" && (
        <input className="snap-input" placeholder={t.keyAnswer} value={shortAns} onChange={e => setShortAns(e.target.value)} />
      )}

      <input className="snap-input" placeholder={t.expOptional} value={exp} onChange={e => setExp(e.target.value)} />

      <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
        <button onClick={handleAdd} disabled={!canAdd} className="snap-btn snap-btn-secondary" style={{ flex: 1, opacity: canAdd ? 1 : 0.5 }}><Plus size={14} /> {t.addThisQuestion}</button>
        <button onClick={() => { if (quiz && quiz.length > 0) { onDone(); } else { alert(t.minOneAlert); } }} className="snap-btn snap-btn-primary" style={{ flex: 1, background: "var(--grad-purple)" }}>{t.doneStartQuiz}</button>
      </div>

      {/* Queued questions preview */}
      {quiz && quiz.length > 0 && (
        <div style={{ borderTop: "1px solid var(--border-1)", paddingTop: 12 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-faint)", marginBottom: 8 }}>QUEUED ({quiz.length})</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {quiz.map((q, i) => (
              <div key={q.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 8, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-1)" }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: "var(--text-faint)", minWidth: 20 }}>#{i + 1}</span>
                <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 99, background: "rgba(124,58,237,0.1)", color: "var(--purple-400)", fontWeight: 700, flexShrink: 0 }}>
                  {q.type === "multiple_choice" ? "MC" : q.type === "true_false" ? "T/F" : "SA"}
                </span>
                <p style={{ fontSize: 12, color: "var(--text-secondary)", flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{q.question}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────
export default function QuizPage() {
  const { lang } = useLangStore();
  const t = getT(lang);
  const { aiFetch } = useAIFetch();

  // File state
  const [uploaded, setUploaded] = useState(null);
  const [fileBase64, setFileBase64] = useState(null);
  const [fileType, setFileType] = useState(null);
  const [fileSize, setFileSize] = useState(null);

  // Quiz state
  const [generating, setGen] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [isOtherNum, setIsOtherNum] = useState(false);
  const [manualMode, setManualMode] = useState(false);

  // Settings
  const [difficulty, setDifficulty] = useState("Medium");
  const [outputLang, setOutputLang] = useState("ID");
  const [quizType, setQuizType] = useState("multiple_choice");
  const [langDropOpen, setLangDropOpen] = useState(false);
  const langDropRef = useRef(null);

  // History
  const [quizHistory, setQuizHistory] = useState([]);
  const [viewingResult, setViewingResult] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("snap_quiz_history_v2");
      if (saved) setQuizHistory(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    const h = (e) => { if (langDropRef.current && !langDropRef.current.contains(e.target)) setLangDropOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const saveHistory = (quizArr, topicLabel, answersMap, scoreVal, totalVal) => {
    const entry = {
      id: Date.now(),
      title: topicLabel ? `${topicLabel} Quiz` : uploaded ? uploaded.replace(/\.[^/.]+$/, "") + " Quiz" : "Quiz",
      topic: topicLabel || (uploaded ? uploaded.replace(/\.[^/.]+$/, "") : "Document"),
      date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
      score: Math.round((scoreVal / totalVal) * 100) + "%",
      quiz: quizArr,
      answers: answersMap,
    };
    const updated = [entry, ...quizHistory].slice(0, 10);
    setQuizHistory(updated);
    try { localStorage.setItem("snap_quiz_history_v2", JSON.stringify(updated)); } catch {}
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") { alert(t.uploadErr); return; }
    setUploaded(file.name); setFileType(file.type); setFileSize(file.size);
    const reader = new FileReader();
    reader.onload = () => setFileBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (!topic && !fileBase64) return;
    setGen(true); setQuiz(null); setAnswers({});
    try {
      const systemPrompt = buildTypePrompt(quizType, numQuestions, outputLang, difficulty);
      const userContent = topic ? `Topic: ${topic}` : t.docPrompt || "the content of this document/image";
      const { data, error } = await aiFetch('/api/generate', {
        prompt: `${systemPrompt}\n\n${userContent}`,
        type: 'quiz', imageBase64: fileBase64, fileType
      });
      if (!data || error) { setGen(false); return; }
      let quizArray = [];
      try {
        const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
        quizArray = JSON.parse(jsonText);
        quizArray = quizArray.map((q, i) => ({ ...q, id: i + 1 }));
      } catch { throw new Error(t.formatErr || "Format error"); }
      setQuiz(quizArray);
    } catch (e) { alert(e.message || "Error generating quiz."); }
    finally { setGen(false); }
  };

  const handleAnswer = (qid, val) => setAnswers(a => ({ ...a, [qid]: val }));

  const answeredCount = quiz ? quiz.filter(q => {
    const a = answers[q.id];
    return q.type === "short_answer" ? (a !== undefined && a !== "") : a !== undefined;
  }).length : 0;

  const handleSubmit = () => {
    setSubmitted(true);
    const finalScore = scoreQuiz(quiz, answers);
    saveHistory(quiz, topic, answers, finalScore, quiz.length);
    
    // Award 15 SNAP Coins for completing the quiz!
    fetch("/api/economy/rewards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionType: "QUIZ_COMPLETED" })
    })
    .catch(err => console.error(err));
  };

  const handleReset = () => {
    setQuiz(null); setAnswers({}); setSubmitted(false);
    setUploaded(null); setFileBase64(null); setFileType(null); setFileSize(null); setTopic("");
  };

  const score = quiz && submitted ? scoreQuiz(quiz, answers) : 0;
  const pct = quiz && submitted ? Math.round((score / quiz.length) * 100) : 0;
  const selectedLangObj = OUTPUT_LANGUAGES.find(l => l.code === outputLang) || OUTPUT_LANGUAGES[0];

  return (
    <div className="page-shell">
      <Topbar title={t.title} subtitle={t.subtitle} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* ── Header Card ── */}
          <div style={{ borderRadius: 20, padding: 22, background: "linear-gradient(135deg,rgba(124,58,237,0.15) 0%,rgba(124,58,237,0.06) 100%)", border: "1px solid rgba(124,58,237,0.22)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -40, right: -20, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,rgba(124,58,237,0.2) 0%,transparent 70%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(124,58,237,0.45)", flexShrink: 0 }}>
                <FileQuestion size={20} color="#fff" />
              </div>
              <div>
                <h2 className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>{t.title}</h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.tagline}</p>
              </div>
            </div>
          </div>

          {/* ── GENERATOR CARD ── */}
          {!quiz && !manualMode && (
            <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "visible" }}>
              <div style={{ height: 3, background: "var(--grad-purple)", borderRadius: "18px 18px 0 0" }} />
              <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>

                {/* File row */}
                <input type="file" id="quiz-file-upload" accept="image/*,application/pdf" capture="environment" style={{ display: "none" }} onChange={handleFileUpload} />
                {uploaded ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.2)" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(244,63,94,0.12)", border: "1px solid rgba(244,63,94,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <FileText size={18} color="var(--rose-400)" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{uploaded}</p>
                      <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 1 }}>{fmtSize(fileSize)}</p>
                    </div>
                    <button onClick={() => document.getElementById("quiz-file-upload").click()}
                      style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border-2)", background: "rgba(255,255,255,0.04)", color: "var(--text-secondary)", fontSize: 12, fontWeight: 600, cursor: "pointer", flexShrink: 0, fontFamily: "inherit" }}>
                      {t.changeFile}
                    </button>
                  </div>
                ) : (
                  <div style={{ border: "1.5px dashed rgba(124,58,237,0.35)", borderRadius: 14, padding: "28px 20px", textAlign: "center", background: "rgba(255,255,255,0.02)", cursor: "pointer", transition: "all var(--t-fast)" }}
                    onClick={() => document.getElementById("quiz-file-upload").click()}>
                    <Upload size={28} style={{ color: "var(--text-faint)", margin: "0 auto 10px" }} />
                    <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{t.selectFile}</p>
                    <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 4 }}>{t.fileHint}</p>
                  </div>
                )}

                {/* OR divider */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1, height: 1, background: "var(--border-1)" }} />
                  <span style={{ fontSize: 11, color: "var(--text-faint)" }}>{t.orType}</span>
                  <div style={{ flex: 1, height: 1, background: "var(--border-1)" }} />
                </div>

                {/* Topic */}
                <input className="snap-input" placeholder={t.topicPlaceholder} value={topic} onChange={e => setTopic(e.target.value)} />

                {/* ── QUIZ SETTINGS ── */}
                <div style={{ borderRadius: 14, border: "1px solid var(--border-1)", overflow: "visible" }}>
                  <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-1)", background: "rgba(255,255,255,0.02)" }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)" }}>{t.quizSettings}</span>
                  </div>
                  <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>

                    {/* Quiz Type */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>{t.quizType}</p>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        {QUIZ_TYPES.map(qt => {
                          const active = quizType === qt.key;
                          return (
                            <button key={qt.key} onClick={() => setQuizType(qt.key)}
                              style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 12px", borderRadius: 10, border: `1px solid ${active ? "rgba(124,58,237,0.4)" : "var(--border-1)"}`, background: active ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.02)", color: active ? "var(--purple-400)" : "var(--text-muted)", fontSize: 12.5, fontWeight: active ? 700 : 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                              {qt.icon} {t[qt.labelKey]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Difficulty */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>{t.difficulty}</p>
                      <div style={{ display: "flex", gap: 8 }}>
                        {["Easy", "Medium", "Hard"].map(d => {
                          const active = difficulty === d;
                          const dc = DIFFICULTY_COLORS[d];
                          return (
                            <button key={d} onClick={() => setDifficulty(d)}
                              style={{ flex: 1, padding: "8px 4px", borderRadius: 10, border: `1px solid ${active ? dc.border : "var(--border-1)"}`, background: active ? dc.bg : "rgba(255,255,255,0.02)", color: active ? dc.color : "var(--text-muted)", fontSize: 13, fontWeight: active ? 700 : 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                              {t[d.toLowerCase()]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Output Language */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>{t.outputLanguage}</p>
                      <div style={{ position: "relative" }} ref={langDropRef}>
                        <button onClick={() => setLangDropOpen(v => !v)}
                          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 10, border: langDropOpen ? "1px solid rgba(124,58,237,0.4)" : "1px solid var(--border-1)", background: langDropOpen ? "rgba(124,58,237,0.05)" : "rgba(255,255,255,0.03)", color: "var(--text-primary)", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.18s" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ fontSize: 16 }}>{selectedLangObj.flag}</span>
                            <span>{selectedLangObj.label}</span>
                          </span>
                          <ChevronDown size={14} style={{ color: "var(--text-faint)", transform: langDropOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                        </button>
                        {langDropOpen && (
                          <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 200, background: "var(--bg-float)", border: "1px solid var(--border-2)", borderRadius: 12, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
                            {OUTPUT_LANGUAGES.map(l => (
                              <button key={l.code} onClick={() => { setOutputLang(l.code); setLangDropOpen(false); }}
                                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", border: "none", background: outputLang === l.code ? "rgba(124,58,237,0.12)" : "transparent", color: outputLang === l.code ? "var(--purple-400)" : "var(--text-secondary)", fontSize: 13, fontWeight: outputLang === l.code ? 600 : 400, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "background 0.15s" }}>
                                <span style={{ fontSize: 16 }}>{l.flag}</span> {l.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Question count */}
                <div style={{ display: "flex", gap: 8 }}>
                  {[5, 10, 15, "Other"].map(n => (
                    n === "Other" ? (
                      <div key={n} style={{ flex: 1, display: "flex" }}>
                        {isOtherNum
                          ? <input type="number" min="1" max="100" className="snap-input" style={{ width: "100%", textAlign: "center", padding: "6px", height: "32px", fontSize: 12 }} value={numQuestions} onChange={e => setNumQuestions(e.target.value)} autoFocus placeholder="Qty" />
                          : <button className="snap-chip" onClick={() => setIsOtherNum(true)} style={{ flex: 1, justifyContent: "center", background: "rgba(255,255,255,0.02)" }}>Other</button>}
                      </div>
                    ) : (
                      <button key={n} className="snap-chip" onClick={() => { setNumQuestions(n); setIsOtherNum(false); }}
                        style={{ flex: 1, justifyContent: "center", border: numQuestions === n && !isOtherNum ? "1px solid var(--purple-400)" : "1px solid var(--border-1)", color: numQuestions === n && !isOtherNum ? "var(--purple-400)" : "var(--text-secondary)", background: numQuestions === n && !isOtherNum ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.02)" }}>
                        {n} {t.soalSuffix}
                      </button>
                    )
                  ))}
                </div>

                {/* CTA */}
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <button className="snap-btn snap-btn-primary" onClick={generate} disabled={generating || (!uploaded && !topic)}
                    style={{ flex: 1, minWidth: 140, justifyContent: "center", opacity: !uploaded && !topic ? 0.5 : 1 }}>
                    {generating
                      ? <><div style={{ width: 15, height: 15, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> {t.generating}</>
                      : <><Sparkles size={15} /> {t.genBtn}</>}
                  </button>
                  <button className="snap-btn snap-btn-secondary" onClick={() => setManualMode(true)} style={{ flex: 1, minWidth: 140, justifyContent: "center", borderStyle: "dashed" }}>
                    {t.manualBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── MANUAL FORM ── */}
          {manualMode && !submitted && (
            <ManualForm quiz={quiz} t={t}
              onAdd={q => setQuiz(prev => prev ? [...prev, q] : [q])}
              onDone={() => setManualMode(false)}
              onCancel={() => setManualMode(false)}
            />
          )}

          {/* ── QUIZ QUESTIONS ── */}
          {quiz && !manualMode && !submitted && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }} className="fade-in-up">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="font-display" style={{ fontSize: 14, fontWeight: 700 }}>📝 {quiz.length} {t.mcqTitle}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, color: "var(--text-faint)" }}>{answeredCount}/{quiz.length}</span>
                  <button onClick={() => { setQuiz(null); setAnswers({}); }} className="snap-btn snap-btn-ghost snap-btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <RefreshCw size={12} /> {t.reset}
                  </button>
                </div>
              </div>
              {quiz.map((q, qi) => (
                <QuestionCard key={q.id} q={q} qi={qi} answer={answers[q.id]} onAnswer={handleAnswer} submitted={false} t={t} />
              ))}
              <button className="snap-btn snap-btn-primary" onClick={handleSubmit} disabled={answeredCount < quiz.length}
                style={{ justifyContent: "center", opacity: answeredCount < quiz.length ? 0.5 : 1 }}>
                <Trophy size={15} /> {t.submitAnswers}
              </button>
            </div>
          )}

          {/* ── RESULTS ── */}
          {submitted && (
            <div className="fade-in-up">
              <div style={{ textAlign: "center", padding: "28px 20px", borderRadius: 20, background: pct >= 70 ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", border: `1px solid ${pct >= 70 ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}`, marginBottom: 16 }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: pct >= 70 ? "var(--emerald-400)" : "var(--amber-400)", marginBottom: 6 }}>{pct >= 70 ? t.congrats : t.keepPracticing}</p>
                <p className="font-display" style={{ fontSize: 44, fontWeight: 800, color: pct >= 70 ? "var(--emerald-400)" : "var(--amber-400)", lineHeight: 1 }}>{pct}%</p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8 }}>{t.scoreResult.replace("{score}", score).replace("{total}", quiz.length)}</p>
                <button onClick={handleReset} className="snap-btn snap-btn-primary" style={{ marginTop: 16 }}>
                  <RefreshCw size={14} /> {t.tryAgain}
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {quiz.map((q, qi) => (
                  <QuestionCard key={q.id} q={q} qi={qi} answer={answers[q.id]} onAnswer={() => {}} submitted={true} t={t} />
                ))}
              </div>
            </div>
          )}

          {/* ── RECENT QUIZ RESULTS TABLE ── */}
          {!manualMode && (
            <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden", marginTop: 8 }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>📋 {t.recentResults}</span>
                {quizHistory.length > 0 && (
                  <button onClick={() => { setQuizHistory([]); try { localStorage.removeItem("snap_quiz_history_v2"); } catch {} }}
                    style={{ fontSize: 11, color: "var(--text-faint)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>Clear</button>
                )}
              </div>

              {quizHistory.length === 0 ? (
                <div style={{ padding: "32px 20px", textAlign: "center" }}>
                  <Trophy size={28} style={{ color: "var(--text-faint)", margin: "0 auto 10px" }} />
                  <p style={{ fontSize: 13, color: "var(--text-faint)" }}>{t.noHistory}</p>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
                    <thead>
                      <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                        {[t.colTitle, t.colTopic, t.colDate, t.colScore, t.colAction].map(col => (
                          <th key={col} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.06em", textTransform: "uppercase", borderBottom: "1px solid var(--border-1)", whiteSpace: "nowrap" }}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {quizHistory.map((entry, idx) => {
                        const sn = parseInt(entry.score);
                        const sc = sn >= 70 ? "var(--emerald-400)" : sn >= 50 ? "var(--amber-400)" : "var(--rose-400)";
                        const isOpen = viewingResult?.id === entry.id;
                        return (
                          <tr key={entry.id} style={{ borderBottom: idx < quizHistory.length - 1 ? "1px solid var(--border-1)" : "none" }}>
                            <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: "var(--text-primary)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.title}</td>
                            <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{entry.topic}</td>
                            <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{entry.date}</td>
                            <td style={{ padding: "12px 16px" }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: sc, background: sc + "18", padding: "3px 10px", borderRadius: 99, border: `1px solid ${sc}30` }}>{entry.score}</span>
                            </td>
                            <td style={{ padding: "12px 16px" }}>
                              <button onClick={() => setViewingResult(isOpen ? null : entry)}
                                style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 8, border: `1px solid ${isOpen ? "rgba(124,58,237,0.4)" : "var(--border-1)"}`, background: isOpen ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.03)", color: isOpen ? "var(--purple-400)" : "var(--text-secondary)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
                                <Eye size={12} /> {t.viewDetails}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ── View Details Expanded ── */}
              {viewingResult && viewingResult.quiz && (
                <div className="fade-in-up" style={{ borderTop: "1px solid var(--border-1)", padding: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{viewingResult.title}</span>
                    <button onClick={() => setViewingResult(null)} style={{ background: "none", border: "none", color: "var(--text-faint)", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 4, borderRadius: 6 }}>×</button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {viewingResult.quiz.map((q, qi) => {
                      const userAns = viewingResult.answers?.[q.id];
                      const isCorrect = q.type === "short_answer"
                        ? checkShortAnswer(userAns, q.correctAnswer)
                        : userAns === q.correct;
                      const notAnswered = userAns === undefined || userAns === null || userAns === "";
                      return (
                        <div key={q.id} style={{ borderRadius: 12, background: "rgba(255,255,255,0.02)", border: `1px solid ${isCorrect ? "rgba(16,185,129,0.25)" : "rgba(244,63,94,0.25)"}`, overflow: "hidden" }}>
                          {/* Header */}
                          <div style={{ padding: "10px 14px", background: isCorrect ? "rgba(16,185,129,0.07)" : "rgba(244,63,94,0.07)", display: "flex", gap: 8, alignItems: "flex-start" }}>
                            {isCorrect
                              ? <CheckCircle2 size={15} style={{ color: "var(--emerald-400)", flexShrink: 0, marginTop: 2 }} />
                              : <XCircle size={15} style={{ color: "var(--rose-400)", flexShrink: 0, marginTop: 2 }} />}
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: 13, fontWeight: 600 }}>{t.questionPrefix} {qi + 1}: {q.question}</p>
                              <span style={{ fontSize: 10, fontWeight: 700, color: isCorrect ? "var(--emerald-400)" : "var(--rose-400)", marginTop: 2, display: "block" }}>
                                {isCorrect ? t.correct : t.wrong}
                              </span>
                            </div>
                          </div>
                          {/* Answer detail */}
                          <div style={{ padding: "10px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
                            {/* User answer */}
                            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", minWidth: 90, paddingTop: 2 }}>{t.yourAnswer}:</span>
                              {notAnswered
                                ? <span style={{ fontSize: 12, color: "var(--text-faint)", fontStyle: "italic" }}>{t.notAnswered}</span>
                                : q.type === "short_answer"
                                  ? <span style={{ fontSize: 13, color: isCorrect ? "var(--emerald-400)" : "var(--rose-400)", fontWeight: 600, background: isCorrect ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)", padding: "2px 10px", borderRadius: 6 }}>{userAns}</span>
                                  : <span style={{ fontSize: 13, color: isCorrect ? "var(--emerald-400)" : "var(--rose-400)", fontWeight: 600, background: isCorrect ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)", padding: "2px 10px", borderRadius: 6 }}>
                                      {q.options?.[userAns]}
                                    </span>}
                            </div>
                            {/* Correct answer (only show if wrong or not answered) */}
                            {(!isCorrect || notAnswered) && (
                              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 4 }}>
                                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", minWidth: 90, paddingTop: 2 }}>{t.correctAnswer}:</span>
                                {q.type === "short_answer"
                                  ? <span style={{ fontSize: 13, color: "var(--emerald-400)", fontWeight: 600, background: "rgba(16,185,129,0.1)", padding: "2px 10px", borderRadius: 6 }}>{q.correctAnswer}</span>
                                  : <span style={{ fontSize: 13, color: "var(--emerald-400)", fontWeight: 600, background: "rgba(16,185,129,0.1)", padding: "2px 10px", borderRadius: 6 }}>
                                      {q.options?.[q.correct]}
                                    </span>}
                              </div>
                            )}
                            {/* Explanation */}
                            {q.explanation && (
                              <p style={{ fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.6, background: "rgba(255,255,255,0.02)", padding: "7px 10px", borderRadius: 8, marginTop: 2 }}>💡 {q.explanation}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
