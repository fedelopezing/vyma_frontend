import { Loader2 } from "lucide-react";
import { Button } from "./button";

type Props = {
  isPending: boolean;
  submitText: string;
  loadingText: string;
};

const ButtonLoader = ({ isPending, submitText, loadingText }: Props) => (
    <Button className='w-full font-medium mt-6' disabled={isPending}>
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

export {ButtonLoader}