import { useRef, useState } from "react";
import { useFormBuilder } from "sanity";
import type { ArrayOfObjectsInputProps, AssetSource, SchemaType } from "sanity";

// "Additional Photos" input: a big "Choose photos" button above the stock photo
// grid. It opens the file picker with multi-select, so a whole set of photos
// goes in with one click + OK instead of one "Add item" per photo.
//
// It feeds the files into the exact same path the Studio uses when several
// files are dropped onto the grid: `onSelectFile` (one call per file) with the
// workspace's image asset source. Sanity 5 does NOT pass `onUpload` to custom
// array inputs any more, so that older hook must not be relied on.

function isImageType(t: SchemaType): boolean {
  let cur: SchemaType | undefined = t;
  while (cur) {
    if (cur.name === "image") return true;
    cur = cur.type;
  }
  return false;
}

export function GalleryUploadInput(props: ArrayOfObjectsInputProps) {
  const { onSelectFile, schemaType, readOnly } = props;
  const formBuilder = useFormBuilder();
  const inputRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");

  const imageType = schemaType.of.find(isImageType);

  // Same pick the Studio's own drop zone makes: the configured image asset
  // sources, preferring one that can upload directly (the default source does).
  const { assetSources, directUploads } = formBuilder.__internal.image;
  const uploadSource: AssetSource | undefined =
    assetSources.find((s) => Boolean(s.Uploader)) ?? assetSources[0];

  const canPick = Boolean(onSelectFile && imageType && uploadSource && directUploads && !readOnly);

  function handleFiles(list: FileList | null) {
    if (!list || !imageType || !uploadSource || !onSelectFile) return;
    const files = Array.from(list);
    const images = files.filter((f) => f.type.startsWith("image/"));
    for (const file of images) {
      onSelectFile({ assetSource: uploadSource, schemaType: imageType, file });
    }
    const n = images.length;
    setNote(
      n === files.length
        ? `Adding ${n} photo${n === 1 ? "" : "s"}… they appear in the grid below as they upload.`
        : `Adding ${n} of ${files.length} — the rest are not image files.`,
    );
    // Allow picking the same files again later
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {canPick && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            padding: "12px",
            borderRadius: "10px",
            border: "1px dashed #f97316",
            background: "rgba(249, 115, 22, 0.06)",
          }}
        >
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 18px",
              borderRadius: "8px",
              border: "none",
              background: "#f97316",
              color: "#fff",
              fontWeight: 700,
              fontSize: "15px",
              cursor: "pointer",
            }}
          >
            📷 Choose photos
          </button>
          <span style={{ fontSize: "13px", color: "#6b7280", flex: "1 1 240px" }}>
            {note ||
              "Pick as many as you like in one go (Ctrl-click / Shift-click, or tap several on a phone), then OK. Dragging files onto the grid works too."}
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

      {props.renderDefault(props)}
    </div>
  );
}
