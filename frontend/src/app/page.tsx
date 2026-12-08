import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const revalidated = 300;

export default function HomePage() {
    return (
        <main className="mx-auto max-w-4xl px-6 py-12 space-y-8">
            <section className="space-y-3">
                <Badge variant="secondary">DocGuard X-Ray</Badge>
                <h1 className="text-3xl font-bold tracking-tight">
                    Knowledge Base &amp; X-Ray Workspace
                </h1>
                <p className="text-muted-foreground max-w-2xl">
                    Browse ISR-cached public articles,
                    or open interactive sandbox for stream chat
                    with PII redaction and X-Ray telemetry.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                    <Button asChild>
                        <Link href="/sandbox">Open Sandbox</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/kb/acme-fintech/refund-policy">Sample Article</Link>
                    </Button>
                </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Public Knowledge Base</CardTitle>
                        <CardDescription>
                            Server-rendered ISR articles with SEO metadata
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild variant="secondary" size="sm">
                            <Link href="/kb/acme-fintech/refund-policy">Browse FinTech Sample Doc</Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Live X-Ray Sandbox</CardTitle>
                        <CardDescription>
                            Stream SSE responses, inspect PII redaction and pgvector matches,
                            and monitor token quotas
                        </CardDescription>
                        <CardContent>
                            <Button asChild variant="secondary" size="sm">
                                <Link href="/sandbox">Launch Workspace</Link>
                            </Button>
                        </CardContent>
                    </CardHeader>
                </Card>
            </section>
        </main>
    );
}
