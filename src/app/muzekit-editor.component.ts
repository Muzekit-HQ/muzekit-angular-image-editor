import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from "@angular/core";

declare global { interface Window { Muzekit: any } }

@Component({ selector: "app-muzekit-editor", standalone: true, template: '<div #host style="height: 100%"></div>' })
export class MuzekitEditorComponent implements AfterViewInit, OnDestroy {
  @ViewChild("host") host!: ElementRef<HTMLDivElement>;
  private editor: any;

  async ngAfterViewInit() {
    if (!window.Muzekit) {
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://editor.muzekit.com/sdk/v1.js";
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    this.editor = window.Muzekit.mount(this.host.nativeElement, {
      fetchClientSecret: () =>
        fetch("/api/muzekit-session", { method: "POST" })
          .then((r) => r.json())
          .then((s) => s.client_secret),
      on: {
        ready: () => console.log("Muzekit editor ready"),
        save: (e: any) => console.log("Saved", e.template, e.revision),
        error: (e: any) => console.error("Muzekit", e.code, e.message),
      },
    });
  }

  ngOnDestroy() {
    this.editor?.destroy();
  }
}
