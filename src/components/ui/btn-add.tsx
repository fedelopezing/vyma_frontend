import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const BtnAdd = ({ text }: { text: string }) => {
  return (
    <Button className="btn-primary">
      <Plus /> Agregar {text}
    </Button>
  );
};

export default BtnAdd;
