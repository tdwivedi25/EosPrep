import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProgramSkeleton() {
  return (
    <Card className="overflow-hidden h-full">
      <div className="flex flex-col md:flex-row h-full">
        <Skeleton className="w-full md:w-48 lg:w-56 h-48 md:h-auto flex-shrink-0" />
        <CardContent className="p-5 flex-1 flex flex-col">
          <Skeleton className="h-6 w-20 mb-3" />
          <Skeleton className="h-6 w-full mb-2" />
          <Skeleton className="h-6 w-3/4 mb-3" />
          <div className="space-y-2 mb-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="h-10 w-full flex-1" />
        </CardContent>
      </div>
    </Card>
  );
}
