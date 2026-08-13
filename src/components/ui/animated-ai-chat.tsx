"use client";

import { useEffect, useRef, useCallback, useTransition } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
    ImageIcon,
    Frame,
    MonitorIcon,
    ArrowLeft,
    Paperclip,
    SendIcon,
    XIcon,
    LoaderIcon,
    Sparkles,
    Command,
    ChevronsUpDown,
    Check,
    Activity,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react";
import Link from "next/link";
import type { ChatMessage, ModelOption, RouteEvent } from "@/lib/types";
import { fetchModels, streamChat } from "@/lib/chat-client";

interface UseAutoResizeTextareaProps {
    minHeight: number;
    maxHeight?: number;
}

function useAutoResizeTextarea({
    minHeight,
    maxHeight,
}: UseAutoResizeTextareaProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = useCallback(
        (reset?: boolean) => {
            const textarea = textareaRef.current;
            if (!textarea) return;

            if (reset) {
                textarea.style.height = `${minHeight}px`;
                textarea.style.overflowY = "hidden";
                return;
            }

            // Collapse first so scrollHeight reflects deleted content (ChatGPT/Slack pattern).
            textarea.style.height = "auto";
            const next = Math.max(
                minHeight,
                Math.min(
                    textarea.scrollHeight,
                    maxHeight ?? Number.POSITIVE_INFINITY,
                ),
            );
            textarea.style.height = `${next}px`;
            textarea.style.overflowY =
                maxHeight != null && textarea.scrollHeight > maxHeight
                    ? "auto"
                    : "hidden";
        },
        [minHeight, maxHeight],
    );

    useEffect(() => {
        const handleResize = () => adjustHeight();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [adjustHeight]);

    return { textareaRef, adjustHeight };
}

interface CommandSuggestion {
    icon: React.ReactNode;
    label: string;
    description: string;
    prefix: string;
}

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, containerClassName, showRing = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);

    return (
      <div className={cn(
        "relative",
        containerClassName
      )}>
        <textarea
          className={cn(
            "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "[field-sizing:content]",
            "placeholder:text-muted-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50",
            showRing ? "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0" : "",
            className
          )}
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />

        {showRing && isFocused && (
          <motion.span
            className="absolute inset-0 rounded-md pointer-events-none ring-2 ring-offset-0 ring-violet-500/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}

        {props.onChange && (
          <div
            className="absolute bottom-2 right-2 opacity-0 w-2 h-2 bg-violet-500 rounded-full"
            style={{
              animation: 'none',
            }}
            id="textarea-ripple"
          />
        )}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

type ThreadMessage = ChatMessage & { routeEvents?: RouteEvent[] };

function uid() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ModelPicker({
    value,
    options,
    disabled,
    onChange,
    hint,
}: {
    value: string;
    options: ModelOption[];
    disabled?: boolean;
    onChange: (id: string) => void;
    hint?: string;
}) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const selected = options.find((m) => m.id === value) ?? options[0];

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: MouseEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div ref={rootRef} className="relative min-w-0">
            <button
                type="button"
                disabled={disabled}
                title={hint}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className={cn(
                    "max-w-[11rem] sm:max-w-[15rem] w-full",
                    "inline-flex items-center gap-1.5",
                    "bg-white/[0.04] hover:bg-white/[0.07]",
                    "border border-white/[0.08] hover:border-white/[0.14]",
                    "rounded-lg px-2.5 py-1.5",
                    "text-xs text-white/70 hover:text-white/90",
                    "transition-colors disabled:opacity-50",
                    open && "bg-white/[0.08] border-white/[0.16] text-white/90",
                )}
            >
                <span className="truncate text-left flex-1">
                    {selected?.label ?? "Select model"}
                </span>
                <ChevronsUpDown className="w-3.5 h-3.5 shrink-0 text-white/35" />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        role="listbox"
                        aria-label="AI model"
                        className={cn(
                            "absolute left-0 bottom-full mb-2 z-50",
                            "w-[min(20rem,calc(100vw-2.5rem))]",
                            "backdrop-blur-xl bg-black/90 rounded-lg",
                            "shadow-lg border border-white/10 overflow-hidden",
                        )}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                    >
                        <div className="px-3 py-2 border-b border-white/[0.06]">
                            <p className="text-[10px] uppercase tracking-wider text-white/30">
                                Model
                            </p>
                            {hint && (
                                <p className="mt-0.5 text-[11px] text-white/40 leading-snug">
                                    {hint}
                                </p>
                            )}
                        </div>
                        <ul className="max-h-56 overflow-y-auto py-1 bg-black/95 scroll-hidden">
                            {options.map((m, index) => {
                                const active = m.id === value;
                                return (
                                    <li key={m.id}>
                                        <button
                                            type="button"
                                            role="option"
                                            aria-selected={active}
                                            onClick={() => {
                                                onChange(m.id);
                                                setOpen(false);
                                            }}
                                            className={cn(
                                                "w-full flex items-center gap-2 px-3 py-2 text-left",
                                                "text-xs transition-colors",
                                                active
                                                    ? "bg-white/10 text-white"
                                                    : "text-white/70 hover:bg-white/5 hover:text-white/90",
                                            )}
                                        >
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate font-medium">
                                                    {m.label}
                                                </span>
                                                {m.id !== m.label && (
                                                    <span className="block truncate text-[10px] text-white/30 font-mono mt-0.5">
                                                        {m.id}
                                                    </span>
                                                )}
                                            </span>
                                            {active ? (
                                                <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400/80" />
                                            ) : (
                                                <span className="text-[10px] text-white/20 shrink-0 tabular-nums">
                                                    #{index + 1}
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function AnimatedAIChat() {
    const [value, setValue] = useState("");
    const [attachments, setAttachments] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [, startTransition] = useTransition();
    const [activeSuggestion, setActiveSuggestion] = useState<number>(-1);
    const [showCommandPalette, setShowCommandPalette] = useState(false);
    const [recentCommand, setRecentCommand] = useState<string | null>(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const { textareaRef, adjustHeight } = useAutoResizeTextarea({
        minHeight: 60,
        maxHeight: 200,
    });
    const [inputFocused, setInputFocused] = useState(false);
    const commandPaletteRef = useRef<HTMLDivElement>(null);

    const [messages, setMessages] = useState<ThreadMessage[]>([]);
    const [modelOptions, setModelOptions] = useState<ModelOption[]>([]);
    const [selectedModel, setSelectedModel] = useState("auto");
    const [gatewayMode, setGatewayMode] = useState<"omniroute" | "demo">("demo");
    const [routeLogOpen, setRouteLogOpen] = useState(false);
    const turnRef = useRef(0);
    const abortRef = useRef<AbortController | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const threadRef = useRef<HTMLDivElement>(null);
    const stickToBottomRef = useRef(true);

    const routeLog = messages.flatMap((m) =>
        (m.routeEvents ?? []).map((e) => ({
            ...e,
            messageId: m.id,
            model: m.model,
        })),
    );

    // Resize after React commits the controlled value (grow + shrink).
    useEffect(() => {
        adjustHeight();
    }, [value, adjustHeight]);

    useEffect(() => {
        const ac = new AbortController();
        void fetchModels(ac.signal)
            .then((data) => {
                setModelOptions(data.models);
                setSelectedModel(data.defaultModel);
                setGatewayMode(data.mode);
            })
            .catch(() => {
                setModelOptions([
                    { id: "auto", label: "Auto (quality chain)", rank: 10000, available: true },
                ]);
            });
        return () => ac.abort();
    }, []);

    const commandSuggestions: CommandSuggestion[] = [
        {
            icon: <ImageIcon className="w-4 h-4" />,
            label: "Clone UI",
            description: "Generate a UI from a screenshot",
            prefix: "/clone"
        },
        {
            icon: <Frame className="w-4 h-4" />,
            label: "Import Figma",
            description: "Import a design from Figma",
            prefix: "/figma"
        },
        {
            icon: <MonitorIcon className="w-4 h-4" />,
            label: "Create Page",
            description: "Generate a new web page",
            prefix: "/page"
        },
        {
            icon: <Sparkles className="w-4 h-4" />,
            label: "Improve",
            description: "Improve existing UI design",
            prefix: "/improve"
        },
    ];

    useEffect(() => {
        if (value.startsWith('/') && !value.includes(' ')) {
            setShowCommandPalette(true);

            const matchingSuggestionIndex = commandSuggestions.findIndex(
                (cmd) => cmd.prefix.startsWith(value)
            );

            if (matchingSuggestionIndex >= 0) {
                setActiveSuggestion(matchingSuggestionIndex);
            } else {
                setActiveSuggestion(-1);
            }
        } else {
            setShowCommandPalette(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- matches source component behavior
    }, [value]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const commandButton = document.querySelector('[data-command-button]');

            if (commandPaletteRef.current &&
                !commandPaletteRef.current.contains(target) &&
                !commandButton?.contains(target)) {
                setShowCommandPalette(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        if (!stickToBottomRef.current) return;
        const el = threadRef.current;
        if (!el) return;
        el.scrollTop = el.scrollHeight;
    }, [messages, isTyping]);

    function handleThreadScroll() {
        const el = threadRef.current;
        if (!el) return;
        const distanceFromBottom =
            el.scrollHeight - el.scrollTop - el.clientHeight;
        stickToBottomRef.current = distanceFromBottom < 96;
    }

    async function relayMessage(text: string) {
        abortRef.current?.abort();
        const ac = new AbortController();
        abortRef.current = ac;

        const userMsg: ThreadMessage = {
            id: uid(),
            role: "user",
            content: text,
            createdAt: Date.now(),
        };
        const assistantId = uid();

        const next = [...messages, userMsg];
        setMessages([
            ...next,
            {
                id: assistantId,
                role: "assistant",
                content: "",
                model: selectedModel === "auto" ? "routing…" : selectedModel,
                createdAt: Date.now(),
            },
        ]);
        setValue("");
        adjustHeight(true);
        setAttachments([]);
        setIsTyping(true);
        stickToBottomRef.current = true;
        requestAnimationFrame(() => {
            const el = threadRef.current;
            if (el) el.scrollTop = el.scrollHeight;
        });

        let sawDone = false;

        try {
            await streamChat({
                messages: next.map(({ role, content }) => ({ role, content })),
                model: selectedModel,
                turn: turnRef.current,
                signal: ac.signal,
                callbacks: {
                    onMeta: ({ model, mode, routeEvents }) => {
                        setGatewayMode(mode);
                        setMessages((m) =>
                            m.map((msg) =>
                                msg.id === assistantId
                                    ? { ...msg, model, routeEvents }
                                    : msg,
                            ),
                        );
                    },
                    onDelta: (chunk) => {
                        setMessages((m) =>
                            m.map((msg) =>
                                msg.id === assistantId
                                    ? { ...msg, content: msg.content + chunk }
                                    : msg,
                            ),
                        );
                    },
                    onDone: ({ model, routeEvents }) => {
                        sawDone = true;
                        turnRef.current += 1;
                        setMessages((m) =>
                            m.map((msg) =>
                                msg.id === assistantId
                                    ? { ...msg, model, routeEvents }
                                    : msg,
                            ),
                        );
                    },
                    onError: (message, routeEvents) => {
                        setMessages((m) =>
                            m.map((msg) =>
                                msg.id === assistantId
                                    ? {
                                          ...msg,
                                          content: msg.content || `오류: ${message}`,
                                          routeEvents,
                                      }
                                    : msg,
                            ),
                        );
                    },
                },
            });

            if (!sawDone) {
                setMessages((m) =>
                    m.map((msg) =>
                        msg.id === assistantId && !msg.content
                            ? { ...msg, content: "응답이 비어 있습니다." }
                            : msg,
                    ),
                );
            }
        } catch (err) {
            if (ac.signal.aborted) return;
            setMessages((m) =>
                m.map((msg) =>
                    msg.id === assistantId
                        ? {
                              ...msg,
                              content: `오류: ${err instanceof Error ? err.message : "unknown"}`,
                          }
                        : msg,
                ),
            );
        } finally {
            if (abortRef.current === ac) abortRef.current = null;
            setIsTyping(false);
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (showCommandPalette) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveSuggestion(prev =>
                    prev < commandSuggestions.length - 1 ? prev + 1 : 0
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveSuggestion(prev =>
                    prev > 0 ? prev - 1 : commandSuggestions.length - 1
                );
            } else if (e.key === 'Tab' || e.key === 'Enter') {
                e.preventDefault();
                if (activeSuggestion >= 0) {
                    const selectedCommand = commandSuggestions[activeSuggestion];
                    setValue(selectedCommand.prefix + ' ');
                    setShowCommandPalette(false);

                    setRecentCommand(selectedCommand.label);
                    setTimeout(() => setRecentCommand(null), 3500);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setShowCommandPalette(false);
            }
        } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) {
                handleSendMessage();
            }
        }
    };

    const handleSendMessage = () => {
        if (value.trim() && !isTyping) {
            startTransition(() => {
                void relayMessage(value.trim());
            });
        }
    };

    const handleAttachFile = () => {
        const mockFileName = `file-${Math.floor(Math.random() * 1000)}.pdf`;
        setAttachments(prev => [...prev, mockFileName]);
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const selectCommandSuggestion = (index: number) => {
        const selectedCommand = commandSuggestions[index];
        setValue(selectedCommand.prefix + ' ');
        setShowCommandPalette(false);

        setRecentCommand(selectedCommand.label);
        setTimeout(() => setRecentCommand(null), 2000);
    };

    const hasThread = messages.length > 0;

    return (
        <div className="fixed inset-0 flex h-dvh w-full flex-col overflow-hidden bg-[#06060a] text-white">
            {/* Fixed viewport background — never scrolls with the thread */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
                <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-violet-500/10 mix-blend-normal blur-[128px] filter animate-pulse" />
                <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-indigo-500/10 mix-blend-normal blur-[128px] filter animate-pulse delay-700" />
                <div className="absolute top-1/4 right-1/3 h-64 w-64 rounded-full bg-fuchsia-500/10 mix-blend-normal blur-[96px] filter animate-pulse delay-1000" />
            </div>

            <Link
                href="/"
                className="fixed top-5 left-5 z-30 inline-flex items-center gap-1.5 text-sm text-white/30 transition-colors hover:text-white/80"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                OpenRelay
                {recentCommand && (
                    <span className="ml-1 text-xs text-white/20">· {recentCommand}</span>
                )}
            </Link>

            <button
                type="button"
                onClick={() => setRouteLogOpen(true)}
                className={cn(
                    "fixed top-5 right-5 z-30",
                    "inline-flex items-center gap-2",
                    "rounded-lg px-3 py-1.5 text-xs",
                    "border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl",
                    "text-white/45 hover:bg-white/[0.06] hover:text-white/85",
                    "transition-colors",
                )}
            >
                <Activity className="h-3.5 w-3.5" />
                Route log
                {routeLog.length > 0 && (
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] tabular-nums text-white/60">
                        {routeLog.length}
                    </span>
                )}
            </button>

            {/* Scrollable message column only */}
            <div
                ref={threadRef}
                onScroll={handleThreadScroll}
                className="relative z-10 min-h-0 flex-1 overflow-y-auto px-6 pt-16"
            >
                <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col">
                    <AnimatePresence mode="wait">
                        {!hasThread ? (
                            <motion.div
                                key="empty"
                                className="flex flex-1 flex-col items-center justify-center space-y-3 py-16 text-center"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.4 }}
                            >
                                <div className="inline-block">
                                    <h1 className="bg-gradient-to-r from-white/90 to-white/40 bg-clip-text pb-1 text-3xl font-medium tracking-tight text-transparent">
                                        How can I help today?
                                    </h1>
                                    <motion.div
                                        className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                        initial={{ width: 0, opacity: 0 }}
                                        animate={{ width: "100%", opacity: 1 }}
                                        transition={{ delay: 0.5, duration: 0.8 }}
                                    />
                                </div>
                                <p className="text-sm text-white/40">
                                    Type a command or ask a question
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
                                    {commandSuggestions.map((suggestion, index) => (
                                        <motion.button
                                            key={suggestion.prefix}
                                            type="button"
                                            onClick={() => selectCommandSuggestion(index)}
                                            className="group relative flex items-center gap-2 rounded-lg bg-white/[0.02] px-3 py-2 text-sm text-white/60 transition-all hover:bg-white/[0.05] hover:text-white/90"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            {suggestion.icon}
                                            <span>{suggestion.label}</span>
                                            <motion.div
                                                className="absolute inset-0 rounded-lg border border-white/[0.05]"
                                                initial={false}
                                                animate={{
                                                    opacity: [0, 1],
                                                    scale: [0.98, 1],
                                                }}
                                                transition={{
                                                    duration: 0.3,
                                                    ease: "easeOut",
                                                }}
                                            />
                                        </motion.button>
                                    ))}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="thread"
                                className="space-y-5 pb-6"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.4 }}
                            >
                                {messages.map((m) => (
                                    <motion.div
                                        key={m.id}
                                        className={cn(
                                            "max-w-[85%]",
                                            m.role === "user" ? "ml-auto" : "mr-auto",
                                        )}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35, ease: "easeOut" }}
                                    >
                                        {m.role === "assistant" && m.model && (
                                            <p className="mb-1 pl-1 font-mono text-[10px] tracking-wider text-white/25 uppercase">
                                                {m.model}
                                            </p>
                                        )}
                                        <div
                                            className={cn(
                                                "rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                                                m.role === "user"
                                                    ? "bg-white text-[#0A0A0B] shadow-lg shadow-white/10"
                                                    : "border border-white/[0.05] bg-white/[0.03] text-white/80 backdrop-blur-2xl",
                                            )}
                                        >
                                            {m.content || (isTyping ? "…" : "")}
                                        </div>
                                    </motion.div>
                                ))}
                                <div ref={bottomRef} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Composer pinned to viewport bottom */}
            <div className="relative z-20 shrink-0 px-6 pb-5 pt-2">
                <AnimatePresence>
                    {isTyping && (
                        <motion.div
                            className="mx-auto mb-3 flex w-fit items-center gap-3 rounded-full border border-white/[0.05] bg-white/[0.02] px-4 py-2 shadow-lg backdrop-blur-2xl"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 12 }}
                        >
                            <div className="flex h-7 w-8 items-center justify-center rounded-full bg-white/[0.05] text-center">
                                <span className="mb-0.5 text-xs font-medium text-white/90">OR</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <span>Thinking</span>
                                <TypingDots />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.div
                    className="relative mx-auto w-full max-w-2xl rounded-2xl border border-white/[0.05] bg-white/[0.02] shadow-2xl backdrop-blur-2xl"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    <AnimatePresence>
                        {showCommandPalette && (
                            <motion.div
                                ref={commandPaletteRef}
                                className="absolute right-4 bottom-full left-4 z-50 mb-2 overflow-hidden rounded-lg border border-white/10 bg-black/90 shadow-lg backdrop-blur-xl"
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                transition={{ duration: 0.15 }}
                            >
                                <div className="bg-black/95 py-1">
                                    {commandSuggestions.map((suggestion, index) => (
                                        <motion.div
                                            key={suggestion.prefix}
                                            className={cn(
                                                "flex cursor-pointer items-center gap-2 px-3 py-2 text-xs transition-colors",
                                                activeSuggestion === index
                                                    ? "bg-white/10 text-white"
                                                    : "text-white/70 hover:bg-white/5",
                                            )}
                                            onClick={() => selectCommandSuggestion(index)}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: index * 0.03 }}
                                        >
                                            <div className="flex h-5 w-5 items-center justify-center text-white/60">
                                                {suggestion.icon}
                                            </div>
                                            <div className="font-medium">{suggestion.label}</div>
                                            <div className="ml-1 text-xs text-white/40">
                                                {suggestion.prefix}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="p-4">
                        <Textarea
                            ref={textareaRef}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onFocus={() => setInputFocused(true)}
                            onBlur={() => setInputFocused(false)}
                            placeholder="Ask OpenRelay a question..."
                            containerClassName="w-full"
                            className={cn(
                                "w-full px-4 py-3",
                                "resize-none",
                                "bg-transparent",
                                "border-none",
                                "text-sm text-white/90",
                                "focus:outline-none",
                                "placeholder:text-white/20",
                                "min-h-[60px] max-h-[200px]",
                            )}
                            showRing={false}
                        />
                    </div>

                    <AnimatePresence>
                        {attachments.length > 0 && (
                            <motion.div
                                className="flex flex-wrap gap-2 px-4 pb-3"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                            >
                                {attachments.map((file, index) => (
                                    <motion.div
                                        key={index}
                                        className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-1.5 text-xs text-white/70"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                    >
                                        <span>{file}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeAttachment(index)}
                                            className="text-white/40 transition-colors hover:text-white"
                                        >
                                            <XIcon className="h-3 w-3" />
                                        </button>
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex items-center justify-between gap-4 border-t border-white/[0.05] p-4">
                        <div className="flex min-w-0 items-center gap-3">
                            <motion.button
                                type="button"
                                onClick={handleAttachFile}
                                whileTap={{ scale: 0.94 }}
                                className="group relative shrink-0 rounded-lg p-2 text-white/40 transition-colors hover:text-white/90"
                            >
                                <Paperclip className="h-4 w-4" />
                                <motion.span
                                    className="absolute inset-0 rounded-lg bg-white/[0.05] opacity-0 transition-opacity group-hover:opacity-100"
                                    layoutId="button-highlight"
                                />
                            </motion.button>
                            <motion.button
                                type="button"
                                data-command-button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowCommandPalette((prev) => !prev);
                                }}
                                whileTap={{ scale: 0.94 }}
                                className={cn(
                                    "group relative shrink-0 rounded-lg p-2 text-white/40 transition-colors hover:text-white/90",
                                    showCommandPalette && "bg-white/10 text-white/90",
                                )}
                            >
                                <Command className="h-4 w-4" />
                                <motion.span
                                    className="absolute inset-0 rounded-lg bg-white/[0.05] opacity-0 transition-opacity group-hover:opacity-100"
                                    layoutId="button-highlight"
                                />
                            </motion.button>
                            <div className="flex min-w-0 items-center gap-2">
                                <ModelPicker
                                    value={selectedModel}
                                    options={modelOptions}
                                    disabled={isTyping}
                                    onChange={setSelectedModel}
                                    hint={
                                        gatewayMode === "omniroute"
                                            ? "품질순 폴백 — 토큰 소진 시 다음 모델"
                                            : "Demo mode — OmniRoute offline"
                                    }
                                />
                                <span
                                    className={cn(
                                        "hidden shrink-0 text-[10px] tracking-wider uppercase sm:inline",
                                        gatewayMode === "omniroute"
                                            ? "text-emerald-400/60"
                                            : "text-amber-300/50",
                                    )}
                                >
                                    {gatewayMode === "omniroute" ? "live" : "demo"}
                                </span>
                            </div>
                        </div>

                        <motion.button
                            type="button"
                            onClick={handleSendMessage}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={isTyping || !value.trim()}
                            className={cn(
                                "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all",
                                value.trim()
                                    ? "bg-white text-[#0A0A0B] shadow-lg shadow-white/10"
                                    : "bg-white/[0.05] text-white/40",
                            )}
                        >
                            {isTyping ? (
                                <LoaderIcon className="h-4 w-4 animate-[spin_2s_linear_infinite]" />
                            ) : (
                                <SendIcon className="h-4 w-4" />
                            )}
                            <span>Send</span>
                        </motion.button>
                    </div>
                </motion.div>
            </div>

            {inputFocused && (
                <motion.div
                    className="pointer-events-none fixed z-0 h-[50rem] w-[50rem] rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 opacity-[0.02] blur-[96px]"
                    animate={{
                        x: mousePosition.x - 400,
                        y: mousePosition.y - 400,
                    }}
                    transition={{
                        type: "spring",
                        damping: 25,
                        stiffness: 150,
                        mass: 0.5,
                    }}
                />
            )}

            <RouteLogDrawer
                open={routeLogOpen}
                onClose={() => setRouteLogOpen(false)}
                events={routeLog}
                mode={gatewayMode}
            />
        </div>
    );
}

function RouteLogDrawer({
    open,
    onClose,
    events,
    mode,
}: {
    open: boolean;
    onClose: () => void;
    events: Array<RouteEvent & { messageId: string; model?: string }>;
    mode: "omniroute" | "demo";
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.button
                        type="button"
                        aria-label="Close route log"
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />
                    <motion.aside
                        role="dialog"
                        aria-modal="true"
                        aria-label="Route log"
                        className={cn(
                            "fixed top-0 right-0 z-50 h-full w-[min(22rem,92vw)]",
                            "flex flex-col",
                            "border-l border-white/[0.08]",
                            "bg-[#07070a]/95 backdrop-blur-2xl",
                            "shadow-[-24px_0_60px_rgba(0,0,0,0.45)]",
                        )}
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 28, stiffness: 280 }}
                    >
                        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4 border-b border-white/[0.06]">
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-white/30">
                                    Experiment
                                </p>
                                <h2 className="mt-1 text-sm font-medium text-white/90">
                                    Route log
                                </h2>
                                <p className="mt-1 text-[11px] text-white/35 leading-snug">
                                    모델 전환·폴백 이벤트 · {mode}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-1.5 rounded-lg text-white/35 hover:text-white/80 hover:bg-white/[0.05] transition-colors"
                            >
                                <XIcon className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 min-h-0 overflow-y-auto scroll-hidden px-4 py-4 space-y-3">
                            {events.length === 0 ? (
                                <p className="text-xs text-white/30 leading-relaxed px-1">
                                    메시지를 보내면 라우팅·폴백 이벤트가 여기에 쌓입니다.
                                </p>
                            ) : (
                                [...events].reverse().map((e, i) => (
                                    <article
                                        key={`${e.messageId}-${e.at}-${i}`}
                                        className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
                                    >
                                        <p className="text-[10px] font-mono text-white/30">
                                            {new Date(e.at).toLocaleTimeString()}
                                        </p>
                                        <p className="mt-1 text-xs font-mono text-white/75 break-all">
                                            {e.from ? `${e.from} → ${e.to}` : e.to}
                                        </p>
                                        <p className="mt-1 text-[11px] text-white/40 leading-snug">
                                            {e.reason}
                                        </p>
                                    </article>
                                ))
                            )}
                        </div>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}

function TypingDots() {
    return (
        <div className="flex items-center ml-1">
            {[1, 2, 3].map((dot) => (
                <motion.div
                    key={dot}
                    className="w-1.5 h-1.5 bg-white/90 rounded-full mx-0.5"
                    initial={{ opacity: 0.3 }}
                    animate={{
                        opacity: [0.3, 0.9, 0.3],
                        scale: [0.85, 1.1, 0.85]
                    }}
                    transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: dot * 0.15,
                        ease: "easeInOut",
                    }}
                    style={{
                        boxShadow: "0 0 4px rgba(255, 255, 255, 0.3)"
                    }}
                />
            ))}
        </div>
    );
}
