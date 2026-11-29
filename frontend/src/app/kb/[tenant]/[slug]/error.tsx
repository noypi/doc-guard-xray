"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

interface ErrorPageProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
    useEffect(() => {
        console.error("KB route error:", error);
    }, [error]);

    return (
        <main className="mx-auto max-w-xl px-6 py-16">
            <Card>
                <CardHeader>
                    <CardTitle>Unable to load this page</CardTitle>
                    <CardDescription>
                        A network, timeout, or server error occurred while loading data.
                    </CardDescription>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {error.message || "Unexpected error"}
                        </p>
                    </CardContent>
                    <CardFooter className="gap-3">
                        <Button onClick={reset}>Try again</Button>
                    </CardFooter>
                </CardHeader>
            </Card>
        </main>
    )
}