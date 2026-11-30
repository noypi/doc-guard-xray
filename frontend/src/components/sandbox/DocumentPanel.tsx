"use client";

import { NotifyErrorFunc, useDocumentPanel } from "./useDocumentPanel";
import { Card } from "@/components/ui/card";

interface DocumentPanelProps {
    onNotifyError: NotifyErrorFunc
}

export function DocumentPanel({ onNotifyError }: DocumentPanelProps) {
    const {} = useDocumentPanel(onNotifyError);

    return (
        <Card className="flex flex-col">

        </Card>
    );
}