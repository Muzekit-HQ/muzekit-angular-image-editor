import { Component, signal } from "@angular/core";
import { MuzekitEditorComponent } from "./muzekit-editor.component";

interface Design {
  name: string;
  size: string;
  edited: string;
  color: string;
}

// Your app around the editor: a header, your designs in a panel, and the
// editor filling the rest. The data is placeholder; the editor fills its box.
@Component({
  selector: "app-root",
  imports: [MuzekitEditorComponent],
  template: `
    <header class="header">
      <a class="brand" href="#">
        <span class="logo" aria-hidden="true"></span>
        Your app
      </a>
      <label class="search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3" /></svg>
        <input type="search" placeholder="Search designs" aria-label="Search designs" />
      </label>
      <div class="header-actions">
        <a href="#" class="button">Invite</a>
        <span class="avatar" aria-hidden="true">DU</span>
      </div>
    </header>

    <div class="body">
      <aside class="designs" aria-label="Your designs">
        <div class="designs-title">
          Designs
          <span class="count">{{ designs().length }}</span>
        </div>
        @for (design of designs(); track design.name; let first = $first) {
          <a href="#" class="design" [attr.aria-current]="first ? 'page' : null">
            <span class="thumb" [style.background]="design.color"></span>
            <span class="design-text">
              <span class="design-name">{{ design.name }}</span>
              <span class="design-meta">{{ design.size }} · {{ design.edited }}</span>
            </span>
          </a>
        }
      </aside>

      <main class="editor">
        <app-muzekit-editor />
      </main>
    </div>
  `,
})
export class App {
  protected readonly designs = signal<Design[]>([
    { name: "State of Design report", size: "A4", edited: "now", color: "linear-gradient(135deg, #c2410c, #fb923c)" },
    { name: "Spring sale story", size: "1080 × 1920", edited: "2h ago", color: "linear-gradient(135deg, #f97316, #facc15)" },
    { name: "Webinar banner", size: "1200 × 628", edited: "Yesterday", color: "linear-gradient(135deg, #0ea5e9, #22c55e)" },
    { name: "Product launch post", size: "1080 × 1080", edited: "Mon", color: "linear-gradient(135deg, #ec4899, #8b5cf6)" },
    { name: "Team offsite invite", size: "1080 × 1350", edited: "Last week", color: "linear-gradient(135deg, #111827, #6d28d9)" },
  ]);
}
