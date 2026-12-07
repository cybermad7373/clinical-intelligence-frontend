import { Fragment } from 'react';
import type { CitationRef } from '@/services/api/types';

interface CitationTextProps {
  text: string;
  citations: Record<string, CitationRef>;
  onSelectCitation: (citationKey: string) => void;
}

const CITATION_TOKEN_REGEX = /(\[ref:[^\]]+\])/g;
const CITATION_KEY_REGEX = /^\[ref:([^\]]+)\]$/;

/**
 * Renders assistant synthesis text with interactive [ref:KEY] citation chips.
 * Pure React rendering with no HTML injection; unresolved keys are explicitly
 * marked rather than fabricated into clickable links.
 */
export function CitationText({ text, citations, onSelectCitation }: CitationTextProps) {
  if (!text) {
    return null;
  }

  const parts = text.split(CITATION_TOKEN_REGEX);

  return (
    <p className="whitespace-pre-wrap leading-relaxed text-slate-800 dark:text-slate-200">
      {parts.map((part, index) => {
        const match = part.match(CITATION_KEY_REGEX);
        if (!match) {
          return <Fragment key={index}>{part}</Fragment>;
        }

        const key = match[1].trim();
        const resolved = citations[key];

        if (!resolved) {
          return (
            <span
              key={index}
              title="Unresolved citation reference"
              className="mx-0.5 inline-flex items-center rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-mono text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
            >
              [unresolved:{key}]
            </span>
          );
        }

        return (
          <button
            key={index}
            type="button"
            onClick={() => onSelectCitation(key)}
            aria-label={`Inspect citation ${key}: ${resolved.title}`}
            className="mx-0.5 inline-flex items-center rounded border border-clinical-500/40 bg-clinical-50 px-1.5 py-0.5 font-mono text-xs font-medium text-clinical-700 transition-colors hover:bg-clinical-100 dark:bg-clinical-700/20 dark:text-clinical-100 dark:hover:bg-clinical-700/35"
          >
            [ref:{key}]
          </button>
        );
      })}
    </p>
  );
}
