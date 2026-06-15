import { Loader2 } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

type Props = {
  isPending: boolean;
  submitText: string;
  loadingText: string;
  className?: string;
};

const ButtonLoader = ({ isPending, submitText, loadingText, className }: Props) => (
  <Button className={cn("w-full font-medium mt-6", className)} disabled={isPending}>
    {isPending ? (
      <>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        {loadingText}
      </>
    ) : (
      submitText
    )}
  </Button>
);

export { ButtonLoader };

