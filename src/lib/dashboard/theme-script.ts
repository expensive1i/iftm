/* Set the saved theme on <html> before the page paints, so dark mode
   never flashes light first. Used by the dashboard and admin layouts. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("ftm.theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
