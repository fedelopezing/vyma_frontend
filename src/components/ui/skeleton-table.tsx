import {Skeleton} from "@/components/ui/skeleton";

const SkeletonTable = () => {
    return (
        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            <Skeleton className="h-8 w-60 rounded-sm" />
            <Skeleton className="h-8 w-20 rounded-sm" />
          </div>
          <Skeleton className="h-10 w-full rounded-sm" />
        </div>
    );
}
export default SkeletonTable;