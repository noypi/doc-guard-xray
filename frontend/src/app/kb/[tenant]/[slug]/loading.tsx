import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <main className="mx-auto max-w-3xl px-6 py-10 space-y-6">
            <div className="flex justify-between">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-28" />
            </div>
            <Card>
                <CardHeader className="space-y-3">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-8 w-2/3" />
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-11/12" />
                    <Skeleton className="h-4 w-4/5" />
                </CardContent>
            </Card>
        </main>
    )
}