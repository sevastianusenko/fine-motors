import { useRef, useState } from "react";
import type { ArrayOfObjectsInputProps, ObjectSchemaType, SchemaType } from "sanity";

// "Additional Photos" input: the stock photo grid plus a button that opens the
// file picker with multi-select, so a whole set of photos goes in at once.
// The grid already accepts several files by drag & drop or Ctrl+V, but that
// needs a mouse and a desktop; the lot's photos usually live on a phone.

type UploadEvent = Parameters<NonNullable<ArrayOfObjectsInputProps["onUpload"]>>[0];

function isImageType(t: SchemaType): boolean {
  let cur: SchemaType | undefined = t;
  while (cur) {
    if (cur.name === "image") return true;
    cur = cur.type;
  }
  return false;
}

export function GalleryUploadInput(props: ArrayOfObjectsInputProps) {
  const { onUpload, resolveUploader, schemaType, readOnly } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");

  const imageType = schemaType.of.find(isImageType) as ObjectSchemaType | undefined;
  const canPick = Boolean(onUpload && imageType && !readOnly);

  function handleFiles(list: FileList | null) {
    if (!list || !imageType || !onUpload) return;
    const files = Array.from(list);
    let started = 0;
    for (const file of files) {
      const uploader = resolveUploader(imageType, file);
      if (!uploader) continue;
      // Uploader<ObjectSchemaType> vs Uploader<SchemaType>: the Studio's own
      // drop handler passes exactly this value, the generic is just invariant.
      onUpload({ file, schemaType: imageType, uploader: uploader as unknown as UploadEvent["uploader"] });
      started++;
    }
    setNote(
      started === files.length
        ? `Uploading ${started} photo${started === 1 ? "" : "s"}…`
        : `Uploading ${started} of ${files.length} — the rest are not image files`,
    );
    // Allow picking the same files again later
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {props.renderDefault(props)}

      {canPick && (
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#f97316",
              color: "#fff",
              fontWeight: 600,
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            📷 Choose photos — pick several at once
          </button>
          <span style={{ fontSize: "12px", color: "#6b7280" }}>
            {note || "Hold Ctrl (or Shift) to select many files. Drag & drop into the grid works too."}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => handleFiles(e.currentTarget.files)}
          />
        </div>
      )}
    </div>
  );
}
