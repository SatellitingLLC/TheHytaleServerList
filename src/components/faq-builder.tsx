"use client";

import { useId, useRef, useState } from "react";
import { MessageCircleQuestion, Plus, Trash2 } from "lucide-react";
import {
  FAQ_BANK,
  SERVER_FAQ_ANSWER_MAX_CHARS,
  SERVER_FAQ_MAX_ITEMS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export type FaqBuilderItem = {
  question: string;
  answer: string;
};

type FaqRow = FaqBuilderItem & {
  key: string;
};

/**
 * Controlled FAQ editor shared by the owner and admin server forms. Rows stay
 * mounted in order so repeated `faq_question` / `faq_answer` fields stay
 * aligned when the form action reads them with `formData.getAll`.
 */
export function FaqBuilder({
  initialFaqs = [],
}: {
  initialFaqs?: readonly FaqBuilderItem[];
}) {
  const [rows, setRows] = useState<FaqRow[]>(() =>
    initialFaqs.map((faq, index) => ({
      key: `faq-${index}-${faq.question}`,
      question: faq.question,
      answer: faq.answer,
    })),
  );
  const nextRowId = useRef(initialFaqs.length);
  const [selectedQuestion, setSelectedQuestion] = useState("");
  const selectId = useId();

  const usedQuestions = new Set(rows.map((row) => row.question));
  const availableQuestions = FAQ_BANK.filter((item) => !usedQuestions.has(item.question));
  const atLimit = rows.length >= SERVER_FAQ_MAX_ITEMS;
  const canAdd = !atLimit && availableQuestions.length > 0;
  const selectValue = availableQuestions.some((item) => item.question === selectedQuestion)
    ? selectedQuestion
    : (availableQuestions[0]?.question ?? "");

  function addRow() {
    if (!canAdd || !selectValue) return;
    const question = selectValue;
    const key = `faq-${nextRowId.current}-${question}`;
    nextRowId.current += 1;
    setRows((current) => {
      if (
        current.length >= SERVER_FAQ_MAX_ITEMS ||
        current.some((row) => row.question === question)
      ) {
        return current;
      }
      return [...current, { key, question, answer: "" }];
    });
    setSelectedQuestion("");
  }

  function updateAnswer(key: string, answer: string) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, answer } : row)),
    );
  }

  function removeRow(key: string) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  return (
    <section className="surface rounded-3xl p-5 sm:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="icon-tile h-10 w-10 shrink-0 rounded-xl">
          <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-extrabold leading-tight">FAQ</h2>
          <p className="mt-1 text-xs leading-relaxed text-base-content/55">
            Add questions from the list and write plain-text answers, up to{" "}
            {SERVER_FAQ_ANSWER_MAX_CHARS} characters each. Answers display as plain text, not
            Markdown. Leave empty to hide the FAQ section.
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-base-content/15 bg-base-200/35 px-4 py-5 text-center">
          <p className="text-sm font-bold">No FAQ items yet</p>
          <p className="mt-1 text-xs leading-relaxed text-base-content/55">
            Choose a question from the list below to add an answer to your server page.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const answerLength = Array.from(row.answer).length;
            return (
              <div key={row.key} className="rounded-2xl border border-base-content/10 bg-base-200/35 p-4">
                <input type="hidden" name="faq_question" value={row.question} />
                <div className="flex items-start justify-between gap-3">
                  <p className="flex min-w-0 items-start gap-2 text-sm font-extrabold leading-snug">
                    <MessageCircleQuestion className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{row.question}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    aria-label={`Remove question: ${row.question}`}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-error hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                  </button>
                </div>

                <label className="form-control mt-3 block">
                  <span className="sr-only">Answer for {row.question}</span>
                  <textarea
                    name="faq_answer"
                    required
                    rows={3}
                    maxLength={SERVER_FAQ_ANSWER_MAX_CHARS}
                    value={row.answer}
                    onChange={(event) => updateAnswer(row.key, event.target.value)}
                    placeholder="Write a plain-text answer for players…"
                    className="textarea textarea-bordered w-full rounded-xl text-sm leading-relaxed"
                  />
                </label>

                <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <p className="text-[11px] leading-relaxed text-base-content/55">
                    No Markdown formatting; line breaks are preserved, Markdown syntax displays literally.
                  </p>
                  <span
                    className={cn(
                      "shrink-0 text-[11px] font-semibold tabular-nums",
                      answerLength >= SERVER_FAQ_ANSWER_MAX_CHARS ? "text-error" : "text-base-content/50",
                    )}
                  >
                    {answerLength}/{SERVER_FAQ_ANSWER_MAX_CHARS}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-base-content/10 bg-base-200/35 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold">Add a question</p>
          <span
            className={cn(
              "text-[11px] font-semibold tabular-nums",
              atLimit ? "text-error" : "text-base-content/50",
            )}
          >
            {rows.length}/{SERVER_FAQ_MAX_ITEMS} questions
          </span>
        </div>

        {atLimit ? (
          <p className="mt-2 text-xs leading-relaxed text-base-content/60">
            You have reached the {SERVER_FAQ_MAX_ITEMS}-question limit. Remove a question to add another.
          </p>
        ) : (
          availableQuestions.length === 0 && (
            <p className="mt-2 text-xs leading-relaxed text-base-content/60">
              You have added every question from the list.
            </p>
          )
        )}

        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor={selectId} className="sr-only">
            Question to add
          </label>
          <select
            id={selectId}
            value={selectValue}
            onChange={(event) => setSelectedQuestion(event.target.value)}
            disabled={!canAdd}
            className="select select-bordered w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed sm:flex-1"
          >
            {availableQuestions.length === 0 ? (
              <option value="">Every bank question has been added</option>
            ) : (
              availableQuestions.map((item) => (
                <option key={item.id} value={item.question}>
                  {item.question}
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={addRow}
            disabled={!canAdd}
            className="btn btn-outline btn-sm shrink-0 gap-1.5 rounded-xl font-bold disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add question
          </button>
        </div>
      </div>
    </section>
  );
}
