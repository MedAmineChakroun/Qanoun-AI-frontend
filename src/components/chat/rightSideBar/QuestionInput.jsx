import { SendIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button.jsx';

export function QuestionInput({ disabled, onSubmit, placeholder }) {
  const { t } = useTranslation();
  const InputRef = useRef(null);
  const navigate = useNavigate();
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const Input = InputRef?.current;
      if (Input && Input.value.trim().length > 0) {
        if (onSubmit) {
          onSubmit(Input.value);
        }
        Input.value = '';
      }
    },
    [onSubmit],
  );
  const handleEnterKey = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        handleSubmit(e);
      }
    },
    [handleSubmit],
  );
  return (
    <div className="fixed bottom-0 left-1/4 right-24 flex items-center justify-center py-6 px-8 ">
      <div className="flex w-full items-center justify-center relative">
        <textarea
          ref={InputRef}
          dir="auto"
          onKeyUp={handleEnterKey}
          disabled={disabled}
          className="h-[48px] ring-1 w-full pr-12 focus-visible:outline-none rounded-lg border-1 border-gray-300 p-2"
          placeholder={
            placeholder?.length > 0 ? placeholder : t('chat.defaultPlaceholder')
          }
        />
        <Button
          className="absolute right-0 top-0 h-full w-12 flex items-center rounded-lg justify-center text-black cursor-pointer bg-cyan-100"
          onClick={handleSubmit}
          disabled={disabled}
        >
          <SendIcon className="w-8 h-8" />
        </Button>
      </div>
    </div>
  );
}
