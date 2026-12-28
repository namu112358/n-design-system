"use client";

import { useMemo, useReducer, useRef, useState } from "react";

import type { AiChatMessage } from "@/components/ai-workspace-chat";
import {
  isEmpty,
  isVisible,
  keysOf,
  type FieldDef,
  type FormValue,
  type FormValues,
} from "@/components/form-page-field";

/** AI の返答。values を返すと、アプリ画面の欄に入る */
export type ChatFormReply = {
  text?: string;
  values?: FormValues;
  /** values をどこから読み取ったか。欄に「〜から」と出し、確かめてもらう */
  source?: string;
  /** いまの質問を後に回す */
  skip?: boolean;
};

export type ChatFormOptions = {
  /** 項目の定義。この順に聞く */
  fields: FieldDef[];
  initialValues?: FormValues;
  /** 会話の最初に出す文 */
  greeting: string;
  /** 項目ごとの聞き方と、ボタンで出す返事の候補。省いた項目は、項目名で聞く */
  questions?: Record<string, { text: string; suggestions?: string[] } | undefined>;
  /** 値の間違いを、キーごとに返す。AI の返答の値は、間違いがあると欄に入れない */
  check?: (values: FormValues) => Record<string, string | undefined>;
  /** 入力欄に書かれた文への返答。field は、いま聞いている項目 */
  reply: (text: string, context: { field?: FieldDef; values: FormValues }) => Promise<ChatFormReply>;
};

type Message = Omit<AiChatMessage, "choices"> & {
  /** 質問のとき、聞いている項目。すべて聞き終えた文は END */
  asks?: string;
  /** アプリ画面で入れた知らせのとき、その項目 */
  edited?: string;
};

type State = {
  values: FormValues;
  skipped: string[];
  /** キーごとの、読み取った元 */
  sources: Record<string, string | undefined>;
  log: Message[];
  nextId: number;
  /** チャットで入れる前の値 */
  history: FormValues[];
  /** 入力している途中の項目と、その前の値。inChat は、チャットの中の欄で入れているとき */
  editing: { fieldId: string; before: FormValues; inChat: boolean } | null;
  /** キーごとの間違い。チャットとアプリ画面の両方に出す */
  errors: Record<string, string | undefined>;
  /** 文を送った後に、利用者が入れたキー。返答の値で上書きしない */
  touched: string[];
  /** 画面に見せる項目 */
  reveal: { fieldId?: string; count: number };
  /** チャットから入ったばかりの項目 */
  filled: { fieldIds: string[]; count: number };
};

type Action =
  | { type: "edit"; key: string; value: FormValue; inChat: boolean }
  | { type: "settle"; leavesForm: boolean }
  | { type: "say"; text: string }
  | { type: "errors"; errors: State["errors"] }
  | { type: "reply"; reply: ChatFormReply; askedId?: string }
  | { type: "answer" | "skip" | "undo" | "restart" | "confirm" | "reveal" };

const END = "end";

const pick = (values: FormValues, keys: string[]): FormValues =>
  Object.fromEntries(keys.map((key) => [key, values[key]]));
const isSame = (a: FormValues, b: FormValues) =>
  Object.keys(a).every((key) => JSON.stringify(a[key] ?? "") === JSON.stringify(b[key] ?? ""));
const hasEmpty = (field: FieldDef, values: FormValues) => keysOf(field).some((key) => isEmpty(values[key]));

/** アプリ画面で直した値は、「ひとつ前の答えを取り消す」で戻さない */
const forget = (history: FormValues[], key: string) =>
  history
    .map((before) => pick(before, Object.keys(before).filter((item) => item !== key)))
    .filter((before) => Object.keys(before).length > 0);
const omit = <T,>(record: Record<string, T>, keys: string[]) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));
const quote = (fields: FieldDef[]) => fields.map((field) => `「${field.label}」`).join("");

/** 選ぶ項目は変えた時点、打ち込む項目は欄を離れた時点で、入れ終わったとみなす */
const isTyped = (field: FieldDef) => !["select", "radio", "checkboxes"].includes(field.type);

/** 会話に出す値 */
export function formatValue(field: FieldDef, value: FormValue | undefined): string {
  if (field.type === "grid" || isEmpty(value)) return "";
  if ("options" in field) {
    const chosen = Array.isArray(value) ? value : [value];
    return field.options.filter((option) => chosen.includes(option.value)).map((option) => option.label).join("、");
  }
  if (field.type === "number") return `${value!.toLocaleString("ja-JP")}${field.unit ? ` ${field.unit}` : ""}`;
  if (field.type === "date") return String(value).split("-").map(Number).join("/");
  return String(value);
}

/** 2 月 31 日のような、暦にない日付を除く */
function isDate(value: FormValue | undefined) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** AI が返した値が、項目の種類に合うか */
function accepts(field: FieldDef, value: FormValue | undefined) {
  if (isEmpty(value)) return false;
  switch (field.type) {
    case "number":
    case "grid":
      return Number.isFinite(value);
    case "select":
    case "radio":
      return field.options.some((option) => option.value === value);
    case "checkboxes":
      return Array.isArray(value) && value.every((item) => field.options.some((option) => option.value === item));
    case "date":
      return isDate(value);
    default:
      return typeof value === "string";
  }
}

type Rules = Pick<ChatFormOptions, "fields" | "questions" | "check">;

/** いま聞く項目。空いている項目のうち、いちばん上のもの。入力の途中では、次へ進まない */
function findAsking({ fields }: Rules, { values, skipped, editing }: State) {
  return fields.find((field) => {
    if (!isVisible(field, values) || skipped.includes(field.id)) return false;
    return hasEmpty(field, editing?.fieldId === field.id ? editing.before : values);
  });
}

function push(state: State, message: Omit<Message, "id">): State {
  return { ...state, nextId: state.nextId + 1, log: [...state.log, { ...message, id: String(state.nextId) }] };
}

const questionOf = ({ questions }: Pick<Rules, "questions">, field: FieldDef) =>
  questions?.[field.id]?.text ?? `${field.label}を教えてください。`;

/** 次に聞く項目が変わっていれば、質問を足す */
function ask(rules: Rules, state: State): State {
  const field = findAsking(rules, state);
  const asked = state.log.findLast((message) => message.asks)?.asks;
  if (asked === (field?.id ?? END)) return state;
  if (field) {
    return push(state, { role: "assistant", text: questionOf(rules, field), asks: field.id });
  }
  const left = rules.fields.filter((item) => isVisible(item, state.values) && hasEmpty(item, state.values));
  const note = left.length > 0 ? `後に回した ${left.length} 項目は、アプリ画面でいつでも入れられます。` : "";
  return push(state, { role: "assistant", text: `質問は以上です。内容を確かめて、保存してください。${note}`, asks: END });
}

function show(state: State, fieldId?: string): State {
  return { ...state, reveal: { fieldId, count: state.reveal.count + 1 } };
}

/** チャットから値を入れる。項目にない値と、間違いのある値は入れない */
function fill(rules: Rules, state: State, incoming: FormValues, source?: string) {
  const { fields, check } = rules;
  const touched = fields.filter((field) => keysOf(field).some((key) => key in incoming));
  const reasons = new Map<FieldDef, string | undefined>();
  let filled = touched;
  // 入れない値があると、ほかの値の間違いも変わるので、入れる値だけで確かめ直す
  for (let isSettled = false; !isSettled; ) {
    const merged = { ...state.values, ...pick(incoming, filled.flatMap(keysOf).filter((key) => key in incoming)) };
    const errors = check?.(merged) ?? {};
    const isValid = (field: FieldDef) =>
      isVisible(field, merged) &&
      keysOf(field).every((key) => !(key in incoming) || (accepts(field, incoming[key]) && !errors[key]));
    const next = filled.filter(isValid);
    for (const field of filled) {
      const wrongKey = keysOf(field).find((key) => key in incoming && errors[key]);
      if (!next.includes(field)) reasons.set(field, wrongKey && errors[wrongKey]);
    }
    isSettled = next.length === filled.length;
    filled = next;
  }
  const rejected = [...reasons].map(([field, reason]) => ({ field, reason }));

  const keys = filled.flatMap(keysOf).filter((key) => key in incoming);
  if (keys.length === 0) return { state, filled, rejected };
  // チャットの中の欄で打ちかけていた項目は、打つ前の値に戻せるようにする
  const isTyping = state.editing?.inChat && filled.some((field) => field.id === state.editing?.fieldId);
  const before = isTyping ? { ...state.values, ...state.editing?.before } : state.values;
  const next: State = {
    ...state,
    editing: isTyping ? null : state.editing,
    errors: omit(state.errors, keys),
    values: { ...state.values, ...pick(incoming, keys) },
    skipped: state.skipped.filter((id) => !filled.some((field) => field.id === id)),
    sources: { ...state.sources, ...Object.fromEntries(keys.map((key) => [key, source])) },
    history: [...state.history, pick(before, keys)],
    filled: { fieldIds: filled.map((field) => field.id), count: state.filled.count + 1 },
  };
  return { state: next, filled, rejected };
}

/** 値を残したまま次の質問へ進むとき、その項目の間違いを出す */
function flag(rules: Rules, state: State, field: FieldDef): State {
  const checked = rules.check?.(state.values) ?? {};
  return { ...state, errors: { ...omit(state.errors, keysOf(field)), ...pickErrors(checked, field) } };
}

const pickErrors = (errors: State["errors"], field: FieldDef) =>
  Object.fromEntries(keysOf(field).map((key) => [key, errors[key]]));

/** 搬入と搬出の日付のように、ほかの欄を直してなくなった間違いを消す */
function clearSolved({ check }: Rules, before: State, after: State): State {
  if (!check || before.values === after.values) return after;
  const old = check(before.values);
  const now = check(after.values);
  const solved = Object.keys(after.errors).filter((key) => after.errors[key] && after.errors[key] === old[key] && !now[key]);
  return solved.length > 0 ? { ...after, errors: omit(after.errors, solved) } : after;
}

/** チャットの中の欄に入れた値を、答えとして会話に残す */
function commit(state: State, field: FieldDef, before: FormValues): State {
  const text = formatValue(field, state.values[field.id]) || "入力しました";
  return {
    ...push(state, { role: "user", text }),
    editing: null,
    history: [...state.history, before],
    filled: { fieldIds: [field.id], count: state.filled.count + 1 },
  };
}

function settle(rules: Rules, state: State): State {
  const { editing, values } = state;
  const field = rules.fields.find((item) => item.id === editing?.fieldId);
  if (!editing || !field) return state;
  const next = { ...state, editing: null };
  if (isSame(editing.before, values) || keysOf(field).every((key) => isEmpty(values[key]))) return next;
  if (editing.inChat) return flag(rules, commit(state, field, editing.before), field);
  const shown = formatValue(field, values[field.id]);
  // 続けて選び直したときは、知らせを増やさずに書き換える
  const last = state.log.findLast((message) => !message.asks);
  const log = last?.edited === field.id ? state.log.filter((message) => message !== last) : state.log;
  return push(
    { ...next, log },
    { role: "note", text: `アプリ画面で「${field.label}」が入りました${shown && `: ${shown}`}`, edited: field.id },
  );
}

/** 入れなかった項目と、その理由を知らせる */
function explain(state: State, rejected: ReturnType<typeof fill>["rejected"]): State {
  return rejected.reduce(
    (next, { field, reason }) =>
      push(next, { role: "note", text: `「${field.label}」には入れていません。${reason ?? "項目に合わない値でした。"}` }),
    state,
  );
}

function applyReply(rules: Rules, state: State, { reply, askedId }: Extract<Action, { type: "reply" }>): State {
  let next = reply.text ? push(state, { role: "assistant", text: reply.text }) : state;
  // 返答を待つ間に利用者が入れた値は、そのまま残す
  const incoming = reply.values ?? {};
  const kept = rules.fields.filter((field) => keysOf(field).some((key) => key in incoming && state.touched.includes(key)));
  const result = fill(rules, next, pick(incoming, Object.keys(incoming).filter((key) => !state.touched.includes(key))), reply.source);
  next = result.state;
  if (kept.length > 0) next = push(next, { role: "note", text: `${quote(kept)}は、先に入れた値を残しました` });
  const others = result.filled.filter((field) => field.id !== askedId);
  if (others.length > 0) {
    const [first] = result.filled;
    const only = result.filled.length === 1 && first && formatValue(first, next.values[first.id]);
    next = push(next, { role: "note", text: `${quote(result.filled)}に入れました${only ? `: ${only}` : ""}` });
  }
  next = explain(next, result.rejected);
  const asked = rules.fields.find((field) => field.id === askedId);
  if (reply.skip && asked && !keysOf(asked).some((key) => state.touched.includes(key))) {
    const editing = next.editing?.fieldId === asked.id ? null : next.editing;
    next = flag(rules, { ...next, editing, skipped: [...next.skipped, asked.id] }, asked);
  }
  next = ask(rules, next);
  // 聞いていない項目に入れたときは、そこを見せる
  const isAnswer = result.filled.length === 0 || others.length < result.filled.length;
  if (!reply.values && !reply.skip) return next;
  return show(next, isAnswer ? findAsking(rules, next)?.id : others[0]?.id);
}

function start({ initialValues = {}, greeting, ...rules }: ChatFormOptions, values = initialValues): State {
  const state: State = {
    values,
    skipped: [],
    sources: {},
    log: [{ id: "0", role: "assistant", text: greeting }],
    nextId: 1,
    history: [],
    editing: null,
    errors: {},
    touched: [],
    reveal: { count: 1 },
    filled: { fieldIds: [], count: 0 },
  };
  return show(ask(rules, state), findAsking(rules, state)?.id);
}

/** いま聞いている項目を見せる */
const revealAsking = (rules: Rules, state: State) => show(state, findAsking(rules, state)?.id);

function edit(rules: Rules, current: State, { key, value, inChat }: Extract<Action, { type: "edit" }>): State {
  const field = rules.fields.find((item) => keysOf(item).includes(key));
  if (!field) return current;
  const isEditing = current.editing?.fieldId === field.id;
  // 別の項目を打ちかけていたら、先に入れ終える
  const state = isEditing ? current : settle(rules, current);
  const next: State = {
    ...state,
    values: { ...state.values, [key]: value },
    touched: [...state.touched, key],
    sources: { ...state.sources, [key]: undefined },
    skipped: state.skipped.filter((id) => id !== field.id),
    history: forget(state.history, key),
    errors: omit(state.errors, [key]),
    editing: { fieldId: field.id, before: (isEditing && state.editing?.before) || pick(state.values, keysOf(field)), inChat },
  };
  // チャットの中の欄は、「次へ」を押すまで入れ替えない
  return inChat || isTyped(field) ? next : ask(rules, settle(rules, next));
}

/** チャットの中の欄の「次へ」。空の欄と間違いがあれば、進まずに知らせる */
function answer(rules: Rules, state: State): State {
  const field = findAsking(rules, state);
  if (!field) return state;
  const keys = keysOf(field);
  // 任意の項目は、空のまま進める
  if (field.optional && keys.every((key) => isEmpty(state.values[key]))) return skip(rules, state);
  const checked = rules.check?.(state.values) ?? {};
  const errors = Object.fromEntries(
    keys.map((key) => [key, isEmpty(state.values[key]) ? "まだ入っていません。" : checked[key]]),
  );
  if (keys.some((key) => errors[key])) return { ...state, errors: { ...state.errors, ...errors } };
  const before = state.editing?.fieldId === field.id ? state.editing.before : pick(state.values, keys);
  return revealAsking(rules, ask(rules, commit(state, field, before)));
}

function skip(rules: Rules, state: State): State {
  const field = findAsking(rules, state);
  if (!field) return state;
  const next = flag(rules, push(state, { role: "user", text: "あとで入れる" }), field);
  return revealAsking(
    rules,
    ask(rules, {
      ...next,
      editing: null,
      skipped: [...state.skipped, field.id],
    }),
  );
}

function undo(rules: Rules, state: State): State {
  const before = state.history.at(-1);
  if (!before) return state;
  const labels = quote(rules.fields.filter((field) => keysOf(field).some((key) => key in before)));
  const next: State = {
    ...push(state, { role: "note", text: `${labels}を、入れる前に戻しました` }),
    // いまの質問に打ちかけていた値も、一緒に戻す
    values: { ...state.values, ...state.editing?.before, ...before },
    editing: null,
    errors: omit(state.errors, Object.keys({ ...state.editing?.before, ...before })),
    sources: { ...state.sources, ...Object.fromEntries(Object.keys(before).map((key) => [key, undefined])) },
    history: state.history.slice(0, -1),
  };
  return revealAsking(rules, ask(rules, next));
}

function leaveField(rules: Rules, state: State, leavesForm: boolean): State {
  if (!state.editing || state.editing.inChat) return state;
  const next = ask(rules, settle(rules, state));
  return leavesForm ? revealAsking(rules, next) : next;
}

/** 値を残したまま、会話を最初から始める */
function restart(options: ChatFormOptions, state: State): State {
  const next = start(options, state.values);
  return { ...next, sources: state.sources, reveal: { ...next.reveal, count: state.reveal.count + 1 } };
}

function reduce(options: ChatFormOptions, state: State, action: Action): State {
  switch (action.type) {
    case "edit":
      return edit(options, state, action);
    case "settle":
      return leaveField(options, state, action.leavesForm);
    case "say":
      return { ...push(state, { role: "user", text: action.text }), touched: [] };
    case "answer":
      return answer(options, state);
    case "errors":
      return { ...state, errors: action.errors };
    case "reply":
      return applyReply(options, state, action);
    case "skip":
      return skip(options, state);
    case "undo":
      return undo(options, state);
    case "restart":
      return restart(options, state);
    case "confirm":
      return { ...state, sources: {} };
    case "reveal":
      return revealAsking(options, state);
  }
}

/**
 * チャットとフォームで、同じ値を持つ。
 * チャットは空いている項目を上から聞き、答えはフォームに入る。フォームで入れた項目は、チャットが聞かずに飛ばす
 */
export function useChatForm(options: ChatFormOptions) {
  const [state, dispatch] = useReducer(
    (current: State, action: Action) => clearSolved(options, current, reduce(options, current, action)),
    options,
    (initial) => start(initial),
  );
  const [isResponding, setIsResponding] = useState(false);
  // 新しいチャットを始めた後に、前のチャットへの返答を入れない
  const conversation = useRef(0);

  const asking = findAsking(options, state);
  const suggestions = asking && options.questions?.[asking.id]?.suggestions;
  const messages = useMemo(
    () =>
      state.log.map(({ id, role, text }, index): AiChatMessage => {
        const isLast = index === state.log.length - 1;
        return { id, role, text, choices: isLast ? suggestions : undefined };
      }),
    [state.log, suggestions],
  );

  async function send(text: string) {
    const current = conversation.current;
    dispatch({ type: "say", text });
    setIsResponding(true);
    const reply = await options
      .reply(text, { field: asking, values: state.values })
      .catch((): ChatFormReply => ({ text: "返答を受け取れませんでした。もう一度送ってください。" }));
    if (current !== conversation.current) return;
    dispatch({ type: "reply", reply, askedId: asking?.id });
    setIsResponding(false);
  }

  return {
    values: state.values,
    skipped: state.skipped,
    sources: state.sources,
    reveal: state.reveal,
    filled: state.filled,
    messages,
    isResponding,
    /** いま聞いている項目 */
    asking,
    /** いま聞いている文 */
    question: asking ? questionOf(options, asking) : "",
    errors: state.errors,
    canUndo: state.history.length > 0,
    send,
    /** チャットの中の欄に入れた値で、次の質問へ進む */
    answer: () => dispatch({ type: "answer" }),
    skip: () => dispatch({ type: "skip" }),
    undo: () => dispatch({ type: "undo" }),
    /** アプリ画面の欄で値を変える */
    edit: (key: string, value: FormValue) => dispatch({ type: "edit", key, value, inChat: false }),
    /** チャットの中の欄で値を変える。アプリ画面の同じ欄にも、そのまま出る */
    editInChat: (key: string, value: FormValue) => dispatch({ type: "edit", key, value, inChat: true }),
    /** 保存したときに見つかった間違いを出す。直した欄から消える */
    setErrors: (errors: State["errors"]) => dispatch({ type: "errors", errors }),
    /** フォームの欄を離れた。チャットに移ったときは leavesForm を true にする */
    settle: (leavesForm: boolean) => dispatch({ type: "settle", leavesForm }),
    /** 値を残したまま、会話を最初から始める */
    restart: () => {
      conversation.current += 1;
      setIsResponding(false);
      dispatch({ type: "restart" });
    },
    /** 読み取った元の印を消す。保存したときなどに呼ぶ */
    confirmSources: () => dispatch({ type: "confirm" }),
    /** いま聞いている項目まで、フォームを動かす */
    revealAsking: () => dispatch({ type: "reveal" }),
  };
}

export type ChatForm = ReturnType<typeof useChatForm>;
