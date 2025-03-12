import React, { useState } from 'react';
import {Search, X} from 'lucide-react';
import {Input} from "@/components/ui/input";

const InputSearch = () => {
  const [value, setValue] = useState('');

  const handleClear = () => {
    setValue('');
  };

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search size={16} className="text-gray-400" />
      </div>
      <Input
          type="text"
          placeholder="Buscar..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="px-10"
      />
      {value && (
          <button
              onClick={handleClear}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X size={16} className="text-gray-400 hover:text-gray-600" />
          </button>
      )}
    </div>
  );
};

export default InputSearch;