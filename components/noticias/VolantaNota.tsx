import { CATEGORIA_LABEL, TIPO_LABEL, type Nota } from "@/lib/noticias";

export function VolantaNota({ nota, as: Tag = "p" }: { nota: Nota; as?: "p" | "span" }) {
  return (
    <Tag className="vol">
      {TIPO_LABEL[nota.tipo]} <span className="t">· {CATEGORIA_LABEL[nota.categoria]}</span>
    </Tag>
  );
}
