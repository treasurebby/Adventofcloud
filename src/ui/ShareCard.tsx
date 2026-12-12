import { useEffect, useRef, useState } from "preact/hooks";
import { Character } from "../characters";
import { canShareFile, downloadBlob, drawCard, type CardSpec } from "../share";
import { Button } from "./Button";

interface Props {
  /** Character registry key drawn on the card. */
  character: string;
  spec: Omit<CardSpec, "art">;
  caption: string;
  filename: string;
  label?: string;
}

/** "Make share card": draws the image, then offers Share, Download, Copy caption and WhatsApp. */
export function ShareCard({ character, spec, caption, filename, label = "Make share card" }: Props) {
  const art = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "drawing" | "ready" | "error">("idle");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (state !== "drawing") return;
    let gone = false;
    drawCard({ ...spec, art: art.current?.querySelector("svg") ?? null })
      .then((blob) => {
        if (gone) return;
        setFile(new File([blob], filename, { type: "image/png" }));
        setPreview(URL.createObjectURL(blob));
        setState("ready");
      })
      .catch(() => !gone && setState("error"));
    return () => { gone = true; };
  }, [state]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: caption });
      setNote("Shared.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote("Sharing did not work here. Download the image instead.");
    }
  }

  return (
    <div class="share-card">
      {state === "drawing" && (
        <div class="share-art" aria-hidden="true" ref={art}><Character id={character} expression="celebrating" size={240} /></div>
      )}
      {state !== "ready" && (
        <Button onClick={() => setState("drawing")} disabled={state === "drawing"}>
          {state === "drawing" ? "Drawing…" : label}
        </Button>
      )}
      {state === "error" && <p class="bad small">The card could not be drawn in this browser. Copy the caption instead.</p>}
      {state === "ready" && file && (
        <div class="share-ready">
          <img src={preview} width={270} height={338} alt={`Share card: ${spec.title}`} class="share-preview" />
          <div class="share-actions">
            {canShareFile(file) && <Button variant="primary" onClick={share}>Share image</Button>}
            <Button onClick={() => { downloadBlob(file, filename); setNote("Image saved. Post it with the caption below."); }}>Download image</Button>
            <Button onClick={() => navigator.clipboard?.writeText(caption).then(() => setNote("Caption copied."), () => undefined)}>Copy caption</Button>
            <a class="btn" href={`https://wa.me/?text=${encodeURIComponent(caption)}`} target="_blank" rel="noopener noreferrer">Send caption on WhatsApp</a>
            <p class="small muted share-caption">{caption}</p>
            {note && <p class="small" role="status">{note}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
