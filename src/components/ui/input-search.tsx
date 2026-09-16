import React, { useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface InputSearchProps {
  onSearch: (term: string) => void;
  value: string;
}

const InputSearch: React.FC<InputSearchProps> = ({ onSearch, value: externalValue }) => {
  const [prevExternalValue, setPrevExternalValue] = useState(externalValue);
  const [value, setValue] = useState(externalValue);

  if (prevExternalValue !== externalValue) {
    setPrevExternalValue(externalValue);
    setValue(externalValue);
  }

  const handleClear = () => {
    setValue("");
    onSearch("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={16} className="text-gray-400" />
        </div>
        <Input
          type="text"
          placeholder="Buscar..."
          value={value}
          className="px-10"
          onChange={(e) => setValue(e.target.value)}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X size={16} className="text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>
    </form>
  );
};

export default InputSearch;
