export interface Project {
  id: number;
  title: string;
  category: string;
  year: string;
  description: string;
  drawTexture: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  tags: string[];
  url?: string;
  imageUrl?: string;
}
