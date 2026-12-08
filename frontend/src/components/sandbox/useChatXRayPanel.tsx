import { streamChat } from "@/lib/apis/chat";
import { XRayTrace } from "@/lib/types/chat";
import { SubmitEvent, useRef, useState } from "react";
import { useSandboxApiKey } from "./SandboxContext";
import config from "@/config";
import { ApiProblemDetail } from "@/lib/types/error";
import { isApiError } from "@/lib/utils/error";
import { NotifyErrorFunc, XRayUpdateFunc } from "./sandbox.types";

export function useChatXRayPanel(onNotifyError: NotifyErrorFunc, onXRayUpdate: XRayUpdateFunc) {
    const [prompt, setPrompt] = useState("");
    const [answer, setAnswer] = useState("");
    const [streaming, setStreaming] = useState(false);
    const [xray, setXRay] = useState<XRayTrace | null>(null);
    const [problem, setProblem] = useState<ApiProblemDetail | null>(null);

    const abortRef = useRef<AbortController | null>(null);
    const apiKey = useSandboxApiKey();
    
    const stopStream = () => {
        abortRef.current?.abort();
        abortRef.current = null;
        setStreaming(false);
    };

    const handleSend = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if(!prompt.trim() || streaming) {
            return;
        }

        setAnswer("");
        setXRay(null);
        setProblem(null);
        setStreaming(true);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            await streamChat({
                prompt: prompt.trim(),
                source: config.client.USAGE_SOURCE,
            }, {
                onError(err: Error) {
                    if (isApiError(err) && err.problem) {
                        setProblem(err.problem);
                    } else {
                        setProblem({ title: "An error occurred", detail: err.message });
                    }
                    onNotifyError(problem?.title ?? "An error occurred", problem?.traceId);
                },
                onToken(token: string) {
                    setAnswer(prev => prev + token);
                },
                onXRay(xray: XRayTrace) {
                    setXRay(xray);
                    onXRayUpdate(xray);
                }
            }, {
                signal: controller.signal,
                apiKey,
            });
        } finally {
            abortRef.current = null;
            setStreaming(false);
        }
    };

    return { 
        prompt, 
        setPrompt, 
        answer, 
        setAnswer, 
        streaming, 
        xray, 
        setXRay,
        problem, 
        stopStream, 
        handleSend 
    };
}