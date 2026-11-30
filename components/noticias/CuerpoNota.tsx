import { Marked, Renderer, type Tokens } from "marked";

const markedNota = new Marked({ gfm: true, breaks: false });

markedNota.use({
  renderer: {
    table(this: Renderer, token: Tokens.Table) {
      const html = Renderer.prototype.table.call(this, token);
      return `<div class="tabla-scroll">${html}</div>`;
    },
  },
});

/** HTML del cuerpo: párrafos, H2, listas, links y tablas de Markdown. */
export function htmlCuerpoNota(markdown: string): string {
  return markedNota.parse(markdown, { async: false }) as string;
}

/** Render seguro del cuerpo Markdown (párrafos, H2, listas, links y tablas). */
export function CuerpoNota({ markdown }: { markdown: string }) {
  return <article className="nota-cuerpo" dangerouslySetInnerHTML={{ __html: htmlCuerpoNota(markdown) }} />;
}
