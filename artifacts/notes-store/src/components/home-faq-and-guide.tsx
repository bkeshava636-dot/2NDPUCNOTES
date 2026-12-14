import { useState } from "react";
import { Link } from "wouter";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  BookOpen,
  HelpCircle,
  Award,
  CheckCircle2,
  FileText,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  GraduationCap
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export function HomeFaqAndGuide() {
  const { language, t } = useLanguage();
  const isKn = language === "kn";

  const faqs = [
    {
      q: t(
        "What is the examination pattern and marking scheme for Karnataka 2nd PUC Science?",
        "ಕರ್ನಾಟಕ ದ್ವಿತೀಯ ಪಿಯುಸಿ ವಿಜ್ಞಾನ ಪರೀಕ್ಷೆಯ ಅಂಕ ಹಂಚಿಕೆ ಮತ್ತು ಮಾದರಿ ಹೇಗಿರುತ್ತದೆ?"
      ),
      a: t(
        "For Physics, Chemistry, Biology, and Computer Science, the Karnataka Pre-University examination consists of a 70-mark theory paper and a 30-mark practical examination. Mathematics consists of an 80-mark theory paper and a 20-mark internal assessment. The theory papers follow the revised KSEAB blueprint divided into Part A (Multiple Choice Questions & Fill in the Blanks, 20 marks), Part B (2-mark short answers, 10 marks), Part C (3-mark analytical questions, 15 marks), and Part D (5-mark long answers, derivations, and numericals, 25 marks).",
        "ಭೌತಶಾಸ್ತ್ರ, ರಸಾಯನಶಾಸ್ತ್ರ, ಜೀವಶಾಸ್ತ್ರ ಹಾಗೂ ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ ವಿಷಯಗಳಲ್ಲಿ 70 ಅಂಕಗಳ ಥಿಯರಿ ಮತ್ತು 30 ಅಂಕಗಳ ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆ ಇರುತ್ತದೆ. ಗಣಿತ ವಿಷಯದಲ್ಲಿ 80 ಅಂಕಗಳ ಥಿಯರಿ ಮತ್ತು 20 ಅಂಕಗಳ ಆಂತರಿಕ ಮೌಲ್ಯಮಾಪನ ಇರುತ್ತದೆ. ಪರೀಕ್ಷಾ ಪತ್ರಿಕೆಯು ಭಾಗ ಎ (ಎಂಸಿಕ್ಯೂ ಮತ್ತು ಬಿಟ್ಟ ಸ್ಥಳ, 20 ಅಂಕ), ಭಾಗ ಬಿ (2 ಅಂಕಗಳ ಪ್ರಶ್ನೆಗಳು, 10 ಅಂಕ), ಭಾಗ ಸಿ (3 ಅಂಕಗಳ ಪ್ರಶ್ನೆಗಳು, 15 ಅಂಕ) ಮತ್ತು ಭಾಗ ಡಿ (5 ಅಂಕಗಳ ದೀರ್ಘ ಉತ್ತರ ಮತ್ತು ಲೆಕ್ಕಗಳು, 25 ಅಂಕ) ಒಳಗೊಂಡಿರುತ್ತದೆ."
      ),
    },
    {
      q: t(
        "Are the study notes and solutions on 2PUC aligned with the rationalized NCERT syllabus?",
        "2PUC ನಲ್ಲಿರುವ ನೋಟ್ಸ್ ಪರಿಷ್ಕೃತ ಎನ್‌ಸಿಇಆರ್‌ಟಿ (NCERT) ಪಠ್ಯಕ್ರಮಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತವೆಯೇ?"
      ),
      a: t(
        "Yes, 100%. All chapter notes, question banks, and solutions on 2PUC strictly follow the rationalized NCERT syllabus and the Department of Pre-University Education (DPUE) Karnataka guidelines. Deleted syllabus topics have been pruned to ensure students focus exclusively on exam-relevant concepts and weightages.",
        "ಹೌದು, ನೂರಕ್ಕೆ ನೂರು. 2PUC ನಲ್ಲಿರುವ ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳ ನೋಟ್ಸ್, ಪ್ರಶ್ನೋತ್ತರಗಳು ಹಾಗೂ ಪರಿಹಾರಗಳು ಕರ್ನಾಟಕ ಪದವಿ ಪೂರ್ವ ಶಿಕ್ಷಣ ಇಲಾಖೆ ಹಾಗೂ ಪರಿಷ್ಕೃತ ಎನ್‌ಸಿಇಆರ್‌ಟಿ ಪಠ್ಯಕ್ರಮವನ್ನು ಕಟ್ಟುನಿಟ್ಟಾಗಿ ಅನುಸರಿಸುತ್ತವೆ. ಪರೀಕ್ಷೆಗೆ ನಿಗದಿಪಡಿಸದ ಅಧ್ಯಾಯಗಳನ್ನು ಕೈಬಿಡಲಾಗಿದ್ದು, ವಿದ್ಯಾರ್ಥಿಗಳು ಪರೀಕ್ಷೆಗೆ ಅಗತ್ಯವಿರುವ ವಿಷಯಗಳ ಮೇಲೆ ಮಾತ್ರ ಗಮನ ಹರಿಸಬಹುದು."
      ),
    },
    {
      q: t(
        "What is a 'Passing Package' and how does it help 2nd PUC students?",
        "ದ್ವಿತೀಯ ಪಿಯುಸಿ 'ಪಾಸಿಂಗ್ ಪ್ಯಾಕೇಜ್' ಎಂದರೇನು? ಅದು ಹೇಗೆ ಸಹಾಯಕ?"
      ),
      a: t(
        "A Passing Package is a curated, high-yield compilation of guaranteed and repeatedly asked board exam questions designed specifically to help students secure passing marks (minimum 21/70 in theory) and build confidence. It includes standard derivations (such as Mirror Formula, Lens Maker's Formula, AC Generator in Physics), predictable chemical reactions and definitions in Chemistry, fixed 5-mark matrix equations and differential equations in Mathematics, and high-frequency genetics and human physiology diagrams in Biology.",
        "ಪಾಸಿಂಗ್ ಪ್ಯಾಕೇಜ್ ಎನ್ನುವುದು ವಾರ್ಷಿಕ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಪುನರಾವರ್ತನೆಯಾಗುವ ಮುಖ್ಯ ಪ್ರಶ್ನೆಗಳು, ಡೆರಿವೇಶನ್‌ಗಳು ಮತ್ತು ರೇಖಾಚಿತ್ರಗಳ ವಿಶೇಷ ಸಂಕಲನವಾಗಿದೆ. ಕನಿಷ್ಠ ಉತ್ತೀರ್ಣ ಅಂಕಗಳನ್ನು (70ಕ್ಕೆ 21) ಸುಲಭವಾಗಿ ಗಳಿಸಲು ಮತ್ತು ಕಡಿಮೆ ಅವಧಿಯಲ್ಲಿ ಉತ್ತಮ ಅಂಕ ಪಡೆಯಲು ಇದು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ನೆರವಾಗುತ್ತದೆ."
      ),
    },
    {
      q: t(
        "How are Model Question Papers (MQPs) and Blueprints useful for exam prep?",
        "ಮಾದರಿ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳು (MQP) ಮತ್ತು ಬ್ಲೂಪ್ರಿಂಟ್ ಏಕೆ ಮುಖ್ಯ?"
      ),
      a: t(
        "Karnataka KSEAB publishes annual blueprints specifying the exact chapter-wise marks distribution, cognitive levels (Knowledge, Understanding, Application, Higher-Order Thinking), and optional choice format. Practicing model papers under timed conditions teaches time management, helps identify weak chapters, and trains students to write answers according to the official valuation scheme.",
        "ವಾರ್ಷಿಕ ಬ್ಲೂಪ್ರಿಂಟ್ ಪ್ರತಿ ಅಧ್ಯಾಯಕ್ಕೆ ನಿಗದಿಪಡಿಸಿದ ಅಂಕಗಳು, ಪ್ರಶ್ನೆಗಳ ವಿಧ ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ಸ್ಪಷ್ಟಪಡಿಸುತ್ತದೆ. ಮಾದರಿ ಪತ್ರಿಕೆಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡುವುದರಿಂದ ಸಮಯ ನಿರ್ವಹಣೆ ಕಲಿಯಬಹುದು ಮತ್ತು ಮೌಲ್ಯಮಾಪನ ನಿಯಮಗಳಿಗೆ ಅನುಗುಣವಾಗಿ ನಿಖರ ಉತ್ತರ ಬರೆಯಲು ತರಬೇತಿ ಸಿಗುತ್ತದೆ."
      ),
    },
    {
      q: t(
        "What are the requirements for Karnataka 2nd PUC Science Practical Examinations?",
        "ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆಯ (Practical Exam) ನಿಯಮಗಳು ಹಾಗೂ ಅಂಕ ವಿತರಣೆ ಹೇಗಿರುತ್ತದೆ?"
      ),
      a: t(
        "The 30-mark practical examination is conducted by external examiners in college laboratories. The standard marks breakup comprises: Major Experiment / Procedure & Execution (10 marks), Calculations & Result with Units (6 marks), Practical Record Book submission (4 marks), and Viva Voce oral questions (4 to 6 marks). On 2PUC, we provide comprehensive lab manuals, viva questions with answers, and step-by-step experiment schemes.",
        "30 ಅಂಕಗಳ ಪ್ರಾಯೋಗಿಕ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಪ್ರಯೋಗ ನಿರ್ವಹಣೆ (10 ಅಂಕ), ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಫಲಿತಾಂಶ (6 ಅಂಕ), ಪ್ರಾಯೋಗಿಕ ದಾಖಲೆ ಪುಸ್ತಕ/ರೆಕಾರ್ಡ್ (4 ಅಂಕ) ಹಾಗೂ ಮೌಖಿಕ ಪ್ರಶ್ನೆಗಳು/ವೈವಾ (4-6 ಅಂಕ) ಒಳಗೊಂಡಿರುತ್ತದೆ. 2PUC ನಲ್ಲಿ ಪ್ರಾಯೋಗಿಕ ಕೈಪಿಡಿಗಳು ಮತ್ತು ವೈವಾ ಪ್ರಶ್ನೋತ್ತರಗಳು ಲಭ್ಯವಿದೆ."
      ),
    },
    {
      q: t(
        "Can students and teachers contribute their own handwritten notes or question papers?",
        "ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಶಿಕ್ಷಕರು ತಮ್ಮ ನೋಟ್ಸ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬಹುದೇ?"
      ),
      a: t(
        "Yes! Through our 'Contribute Notes' portal, lecturers and students can upload helpful handwritten notes, college preparatory question papers, and study summaries directly to our secure Google Drive repository. After editorial review for quality and accuracy, approved materials are shared freely to benefit learners across Karnataka.",
        "ಖಂಡಿತವಾಗಿ! ನಮ್ಮ 'ನೋಟ್ಸ್ ಹಂಚಿಕೊಳ್ಳಿ' ಪುಟದ ಮೂಲಕ ಉಪನ್ಯಾಸಕರು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳು ಉತ್ತಮ ಗುಣಮಟ್ಟದ ನೋಟ್ಸ್ ಹಾಗೂ ಮಾದರಿ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳನ್ನು ನೇರವಾಗಿ ನಮ್ಮ ಗೂಗಲ್ ಡ್ರೈವ್‌ಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಬಹುದು. ಶೈಕ್ಷಣಿಕ ಪರಿಶೀಲನೆಯ ನಂತರ ಅವುಗಳನ್ನು ರಾಜ್ಯದ ಎಲ್ಲ ವಿದ್ಯಾರ್ಥಿಗಳ ಹಿತದೃಷ್ಟಿಯಿಂದ ಪ್ರಕಟಿಸಲಾಗುತ್ತದೆ."
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* ── Section A: Compact Blueprint Highlights ── */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link href="/category/mcq">
          <div className="group rounded-2xl bg-white dark:bg-[#151D2E] border border-[#e2e8f0] dark:border-[#293548] hover:border-blue-300 dark:hover:border-indigo-500/40 p-4 transition-all hover:shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-[#1C2638] text-[#2563eb] dark:text-[#818CF8]">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0f172a] dark:text-[#F1F5F9] truncate">
                  {t("Part A • 20 Marks", "ಭಾಗ ಎ • 20 ಅಂಕ")}
                </p>
                <p className="text-[11px] text-[#64748b] dark:text-[#A1AEC2] truncate">
                  {t("15 MCQs + 5 Fill-in-Blanks", "15 ಎಂಸಿಕ್ಯೂ + 5 ಬಿಟ್ಟ ಸ್ಥಳ")}
                </p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#94a3b8] group-hover:text-[#2563eb] shrink-0" />
          </div>
        </Link>

        <Link href="/category/notes">
          <div className="group rounded-2xl bg-white dark:bg-[#151D2E] border border-[#e2e8f0] dark:border-[#293548] hover:border-emerald-300 dark:hover:border-emerald-500/40 p-4 transition-all hover:shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0f172a] dark:text-[#F1F5F9] truncate">
                  {t("Part C & D • 40 Marks", "ಭಾಗ ಸಿ & ಡಿ • 40 ಅಂಕ")}
                </p>
                <p className="text-[11px] text-[#64748b] dark:text-[#A1AEC2] truncate">
                  {t("Derivations & Numericals", "ಡೆರಿವೇಶನ್‌ಗಳು & ಲೆಕ್ಕಗಳು")}
                </p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#94a3b8] group-hover:text-emerald-600 shrink-0" />
          </div>
        </Link>

        <Link href="/category/practical">
          <div className="group rounded-2xl bg-white dark:bg-[#151D2E] border border-[#e2e8f0] dark:border-[#293548] hover:border-purple-300 dark:hover:border-purple-500/40 p-4 transition-all hover:shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400">
                <Award className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0f172a] dark:text-[#F1F5F9] truncate">
                  {t("Practicals • 30 Marks", "ಪ್ರಾಯೋಗಿಕ • 30 ಅಂಕ")}
                </p>
                <p className="text-[11px] text-[#64748b] dark:text-[#A1AEC2] truncate">
                  {t("Lab Manuals & Viva Voce", "ಲ್ಯಾಬ್ ರೆಕಾರ್ಡ್ & ವೈವಾ")}
                </p>
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-[#94a3b8] group-hover:text-purple-600 shrink-0" />
          </div>
        </Link>
      </section>

      {/* ── Section B: Frequently Asked Questions (Clean Accordion) ── */}
      <section className="bg-white dark:bg-[#151D2E] border border-[#e2e8f0] dark:border-[#293548] rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center gap-2.5 mb-3">
          <HelpCircle className="h-4.5 w-4.5 text-[#2563eb] dark:text-[#818CF8]" />
          <h2 className="text-base sm:text-lg font-bold text-[#0f172a] dark:text-[#F1F5F9] tracking-tight">
            {t("Frequently Asked Questions", "ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೋತ್ತರಗಳು (FAQ)")}
          </h2>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="border-b border-[#f1f5f9] dark:border-[#293548] last:border-b-0">
              <AccordionTrigger className="text-left font-semibold text-xs sm:text-sm text-[#1e293b] dark:text-[#F1F5F9] hover:text-[#2563eb] dark:hover:text-[#818CF8] transition-colors py-3">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#475569] dark:text-[#A1AEC2] leading-relaxed pb-3">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
