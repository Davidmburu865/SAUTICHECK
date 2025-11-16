import { parseExplanationText } from "@/lib/utils";

interface FormattedExplanationProps {
  text: string;
}

export function FormattedExplanation({ text }: FormattedExplanationProps) {
  const sections = parseExplanationText(text);

  return (
    <div className="space-y-4">
      {sections.map((section, idx) => (
        <div key={idx} className="mb-4">
          <h5 className="text-base font-bold text-gray-900 dark:text-gray-50 mb-2 flex items-start gap-2">
            <span className="text-accent">▸</span>
            {section.title}
          </h5>
          <div className="ml-5 space-y-2">
            {section.content.split('\n').map((line, i) => {
              // Check if line starts with a number (1. 2. 3. etc)
              const numberedMatch = line.match(/^(\d+)\.\s+(.*)/);
              if (numberedMatch) {
                return (
                  <div key={i} className="flex gap-3 text-sm text-gray-900 dark:text-gray-100 leading-relaxed">
                    <span className="font-semibold text-accent min-w-fit">{numberedMatch[1]}.</span>
                    <span>{numberedMatch[2]}</span>
                  </div>
                );
              }
              
              if (line.trim()) {
                return (
                  <p key={i} className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed">
                    {line}
                  </p>
                );
              }
              return null;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
