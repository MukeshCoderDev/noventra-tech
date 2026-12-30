/** Inline script that runs before first paint: flags JS availability and applies the saved theme. */
export function ThemeScript() {
  const source = [
    "(function(){",
    "var d=document.documentElement;d.classList.add('js');",
    "try{var t=localStorage.getItem('nv-theme');",
    "if(t!=='dark'&&t!=='light'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}",
    "d.setAttribute('data-theme',t)}catch(e){d.setAttribute('data-theme','light')}",
    "})();",
  ].join("\n");
  return <script dangerouslySetInnerHTML={{ __html: source }} />;
}
