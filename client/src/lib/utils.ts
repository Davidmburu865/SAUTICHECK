import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function parseExplanationText(text: string) {
  // Split by ## headers to get sections
  const sections = text.split(/##\s+/).filter(s => s.trim());
  
  return sections.map(section => {
    const lines = section.split('\n');
    const title = lines[0].trim();
    const content = lines.slice(1).join('\n').trim();
    
    return { title, content };
  });
}

