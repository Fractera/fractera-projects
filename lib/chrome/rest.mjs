// THE FIRST FRAME OF THE HOME (core step 1043, order T). The page is made beforehand and is one for everybody, so the card «Проверяю браузер…» stands in it and is seen before any script of ours has woken up. A person who has turned the browser off, or whose node has
// nobody to check it, must not read there that it is being checked: this line, printed above the card, marks the page by what was kept in their phone, and the card keeps its place unseen until the screen wakes up (`state.client.ts` takes the mark away).
export const KEPT = 'tg-browser-is', REST = 'data-browser-rest'
export const restStart = () => `try{if(JSON.parse(localStorage.getItem(${JSON.stringify(KEPT)})||"{}").rest)document.documentElement.setAttribute(${JSON.stringify(REST)},"")}catch(e){}`
