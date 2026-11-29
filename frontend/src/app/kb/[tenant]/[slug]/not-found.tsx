import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
    return(
        <main className="mx-auto max-w-xl px-6 py-16">
            <Card>
                <CardHeader>
                    <CardTitle>Article not found</CardTitle>
                    <CardDescription>
                        The requested knowledge base article does not exist or is no longer published.
                    </CardDescription>
                </CardHeader>
                <CardFooter className="gap-3">
                    <Button asChild>
                        <Link href="/">Back home</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/sandbox">Open Sandbox</Link>
                    </Button>
                </CardFooter>
            </Card>
        </main>
    )
}