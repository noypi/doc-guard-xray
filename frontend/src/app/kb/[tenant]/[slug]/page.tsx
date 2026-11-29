import config from "@/config";
import { fetchPublicKbArticle } from "@/lib/apis/document";
import { Metadata } from "next";
import { ApiError } from "next/dist/server/api-utils";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const revalidated = 300;

interface KbArticlePageProps {
    params: Promise<{
        tenant: string;
        slug: string;
    }>;
}

async function fetchArticle(tenant: string, slug: string) {
    try {
        return await fetchPublicKbArticle(
            tenant, 
            slug,
            AbortSignal.timeout(config.client.REQUEST_TIMEOUT_MS),
        );
    } catch (err) {
        if (err instanceof ApiError && err.statusCode == 404) {
            notFound();
        }

        throw err;
    }
}

export async function generateMetadata({
    params
}: KbArticlePageProps): Promise<Metadata> {
    const { tenant, slug } = await params;

    try {
        const article = await fetchPublicKbArticle(
            tenant, 
            slug, 
            AbortSignal.timeout(config.client.REQUEST_TIMEOUT_MS)
        );

        const title = `${article?.title} | ${tenant}`;
        const description = article?.summary ?? `${article?.title} - ${tenant} knoledge base article.`;

        return {
            title,
            description,
            openGraph: {
                title,
                description,
                type: "article",
            },
        };
    } catch {
        return {
            title: `${slug} | ${tenant}`,
            description: `${tenant} knowledge base article.`,
        }
    }
}

export default async function KbArticlePage({ params }: KbArticlePageProps) {
    const { tenant, slug } = await params;
    const article = await fetchArticle(tenant, slug);

    if (!article) {
        notFound();
    }

    return (
        <main className="mx-auto max-w-3xl px-6 py-10 space-y-6">
            <div className="flex items-center justify-between gap-4">
                <Button asChild variant="ghost" size="sm">
                    <Link href="/">Back</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                    <Link href="/sandbox">Ask In Sandbox</Link>
                </Button>
            </div>

            <Card>
                <CardHeader className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="uppercase">
                            {tenant}
                        </Badge>
                        {article.updatedAt && (
                            <span className="text-xs text-muted-foreground">
                                Updated {new Date(article.updatedAt).toLocaleDateString()}
                            </span>
                        )}
                    </div>
                    <CardTitle className="text-3xl tracking-tight">
                        {article.title}
                    </CardTitle>
                </CardHeader>

                <Separator />

                <CardContent className="pt-6">
                    <div className="prose dark:prose-invert max-w-none">
                        <Markdown rehypePlugins={[rehypeSanitize]}>
                            {article.content}
                        </Markdown>
                    </div>
                </CardContent>
            </Card>
        </main>
    )
}