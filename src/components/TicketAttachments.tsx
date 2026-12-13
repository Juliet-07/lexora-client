import { useRef } from "react";
import { Paperclip, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { TicketAttachment } from "@/lib/service-desk-api";

export const MAX_TICKET_FILES = 5;

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Uploads are served from the API's own origin as /uploads/...
const resolveUploadUrl = (url: string) => {
  if (url.startsWith("http")) return url;
  const base = (api.defaults.baseURL as string | undefined) ?? "/api";
  return `${new URL(base, window.location.origin).origin}${url}`;
};

// The paperclip / "Attach files" button.
export function AttachButton({
  files,
  onChange,
  disabled,
  compact,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
  // icon-only button, for the one-line reply bar
  compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        className="hidden"
        data-testid="ticket-attachment-input"
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (picked.length) {
            onChange([...files, ...picked].slice(0, MAX_TICKET_FILES));
          }
        }}
      />
      <Button
        type="button"
        size={compact ? "icon" : "sm"}
        variant="outline"
        className={compact ? "h-9 w-9 shrink-0" : undefined}
        title="Attach files"
        aria-label="Attach files"
        disabled={disabled || files.length >= MAX_TICKET_FILES}
        onClick={() => input.current?.click()}
      >
        <Paperclip className={compact ? "h-4 w-4" : "mr-1.5 h-3.5 w-3.5"} />
        {!compact &&
          (files.length >= MAX_TICKET_FILES
            ? `Attach (max ${MAX_TICKET_FILES})`
            : "Attach files")}
      </Button>
    </>
  );
}

// The chosen files, each with a remove button.
export function SelectedFiles({
  files,
  onChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
}) {
  if (!files.length) return null;
  return (
    <ul className="space-y-1">
      {files.map((f, i) => (
        <li
          key={`${f.name}-${i}`}
          className="flex items-center gap-2 rounded border bg-muted/30 px-2 py-1 text-xs"
        >
          <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{f.name}</span>
          <span className="text-muted-foreground">{formatSize(f.size)}</span>
          <button
            type="button"
            aria-label={`Remove ${f.name}`}
            className="text-muted-foreground hover:text-foreground"
            onClick={() => onChange(files.filter((_, j) => j !== i))}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

// Button + list together, for roomy forms.
export function AttachmentPicker(props: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <AttachButton {...props} />
      <SelectedFiles files={props.files} onChange={props.onChange} />
    </div>
  );
}

// Files already on a ticket or reply — click to open in a new tab.
export function AttachmentLinks({
  attachments,
}: {
  attachments?: TicketAttachment[];
}) {
  if (!attachments?.length) return null;
  return (
    <ul className="mt-1.5 flex flex-wrap gap-2">
      {attachments.map((a) => (
        <li key={a._id ?? a.fileUrl}>
          <a
            href={resolveUploadUrl(a.fileUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded border bg-muted/30 px-2 py-1 text-xs hover:bg-muted"
          >
            <Paperclip className="h-3 w-3" />
            <span className="max-w-[14rem] truncate">{a.name}</span>
            <span className="text-muted-foreground">{formatSize(a.size)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
